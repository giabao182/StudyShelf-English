const OUTCOMES = new Map([
    ['success', 'success'],
    ['failure', 'failed'],
    ['cancel', 'canceled'],
]);

function createPaymentError(code, message, status = 400) {
    const error = new Error(message);
    error.code = code;
    error.status = status;
    return error;
}

const defaultDatabase = {
    getConnection: (...args) => require('../config/db').getConnection(...args),
};

function createPaymentService(database = defaultDatabase) {
    async function withPayment(userId, orderId, action) {
        if (typeof orderId !== 'string' || orderId.trim().length === 0) {
            throw createPaymentError('INVALID_ORDER_ID', 'Order ID is required.');
        }
        const connection = await database.getConnection();
        let started = false;
        try {
            await connection.beginTransaction();
            started = true;
            const [payments] = await connection.query(
                `SELECT O.Order_ID, O.Status AS Order_Status, O.total_amount,
                        P.Payment_ID, P.Payment_method, P.Amount, P.Pay_Status
                 FROM \`Order\` O
                 JOIN Order_Payment OP ON OP.Order_ID = O.Order_ID
                 JOIN Payment P ON P.Payment_ID = OP.Payment_ID
                 WHERE O.Order_ID = ? AND O.Buyer_ID = ?
                 FOR UPDATE`,
                [orderId, userId]
            );
            if (payments.length === 0) {
                throw createPaymentError('ORDER_NOT_FOUND', 'Order or payment was not found.', 404);
            }
            const result = await action(connection, payments[0]);
            await connection.commit();
            started = false;
            return result;
        } catch (error) {
            if (started) await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    async function simulateOutcome(userId, orderId, outcome) {
        const nextStatus = OUTCOMES.get(outcome);
        if (!nextStatus) {
            throw createPaymentError('INVALID_PAYMENT_OUTCOME', 'Choose success, failure, or cancel.');
        }

        return withPayment(userId, orderId, async (connection, payment) => {
            if (payment.Payment_method !== 'SIMULATED') {
                throw createPaymentError('SIMULATION_NOT_ALLOWED', 'Only simulated payments accept demo outcomes.', 409);
            }
            if (Number(payment.Amount) !== Number(payment.total_amount)) {
                throw createPaymentError('PAYMENT_AMOUNT_MISMATCH', 'The payment amount does not match the order total.', 409);
            }
            if (payment.Pay_Status === nextStatus) {
                return {
                    orderId: payment.Order_ID,
                    paymentStatus: nextStatus,
                    orderStatus: payment.Order_Status,
                    replayed: true,
                    simulated: true,
                };
            }
            if (payment.Order_Status === 'canceled') {
                throw createPaymentError('ORDER_CANCELED', 'A canceled order cannot be paid.', 409);
            }
            if (!['pending', 'confirmed'].includes(payment.Order_Status)) {
                throw createPaymentError('ORDER_NOT_PAYABLE', 'This order is no longer awaiting payment.', 409);
            }
            if (payment.Pay_Status !== 'pending') {
                throw createPaymentError('PAYMENT_ALREADY_FINAL', 'Restart the simulated payment before trying another outcome.', 409);
            }

            await connection.query(
                'UPDATE Payment SET Pay_Status = ? WHERE Payment_ID = ? AND Pay_Status = ?',
                [nextStatus, payment.Payment_ID, 'pending']
            );
            return {
                orderId: payment.Order_ID,
                paymentStatus: nextStatus,
                orderStatus: payment.Order_Status,
                replayed: false,
                simulated: true,
            };
        });
    }

    async function retrySimulatedPayment(userId, orderId) {
        return withPayment(userId, orderId, async (connection, payment) => {
            if (payment.Payment_method !== 'SIMULATED') {
                throw createPaymentError('SIMULATION_NOT_ALLOWED', 'Only simulated payments can be retried.', 409);
            }
            if (payment.Order_Status === 'canceled') {
                throw createPaymentError('ORDER_CANCELED', 'A canceled order cannot be paid.', 409);
            }
            if (!['pending', 'confirmed'].includes(payment.Order_Status)) {
                throw createPaymentError('ORDER_NOT_PAYABLE', 'This order is no longer awaiting payment.', 409);
            }
            if (!['failed', 'canceled'].includes(payment.Pay_Status)) {
                throw createPaymentError('PAYMENT_NOT_RETRYABLE', 'Only failed or canceled simulated payments can be retried.', 409);
            }
            await connection.query(
                'UPDATE Payment SET Pay_Status = ? WHERE Payment_ID = ? AND Pay_Status = ?',
                ['pending', payment.Payment_ID, payment.Pay_Status]
            );
            return {
                orderId: payment.Order_ID,
                paymentStatus: 'pending',
                orderStatus: payment.Order_Status,
                simulated: true,
            };
        });
    }

    return { simulateOutcome, retrySimulatedPayment };
}

const service = createPaymentService();

module.exports = {
    createPaymentService,
    ...service,
};
