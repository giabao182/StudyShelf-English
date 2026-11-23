const stockService = require('./stockService');

const defaultDatabase = {
    getConnection: (...args) => require('../config/db').getConnection(...args),
};

const ADMIN_TRANSITIONS = new Map([
    ['pending', new Set(['confirmed', 'canceled'])],
    ['confirmed', new Set(['processing', 'canceled'])],
    ['processing', new Set(['canceled'])],
]);
const SHIPPING_TRANSITIONS = new Map([
    ['pending', 'shipping'],
    ['shipping', 'delivered'],
]);

function createOrderStateError(code, message, status = 400) {
    const error = new Error(message);
    error.code = code;
    error.status = status;
    return error;
}

function createOrderStateService({ database = defaultDatabase, stock = stockService } = {}) {
    async function withTransaction(callback) {
        const connection = await database.getConnection();
        let started = false;
        try {
            await connection.beginTransaction();
            started = true;
            const result = await callback(connection);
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

    async function cancelOrder(orderId, actor) {
        if (!actor || typeof actor.userId !== 'string' || actor.userId.length === 0) {
            throw createOrderStateError('UNAUTHORIZED', 'An authenticated user is required.', 401);
        }

        return withTransaction(async connection => {
            const params = actor.isAdmin ? [orderId] : [orderId, actor.userId];
            const ownershipClause = actor.isAdmin ? '' : ' AND Buyer_ID = ?';
            const [orders] = await connection.query(
                `SELECT Order_ID, Buyer_ID, Status, inventory_restored
                 FROM \`Order\`
                 WHERE Order_ID = ?${ownershipClause}
                 FOR UPDATE`,
                params
            );
            if (orders.length === 0) {
                throw createOrderStateError('ORDER_NOT_FOUND', 'Order was not found.', 404);
            }
            const order = orders[0];
            if (order.Status === 'canceled') {
                return { orderId, status: 'canceled', replayed: true };
            }

            const allowedStatuses = actor.isAdmin
                ? new Set(['pending', 'confirmed', 'processing'])
                : new Set(['pending']);
            if (!allowedStatuses.has(order.Status)) {
                throw createOrderStateError(
                    'ORDER_NOT_CANCELLABLE',
                    actor.isAdmin
                        ? 'Only pending, confirmed, or processing orders can be canceled before shipping.'
                        : 'Buyers can cancel only pending orders.',
                    409
                );
            }

            const [payments] = await connection.query(
                `SELECT P.Payment_ID, P.Pay_Status
                 FROM Order_Payment OP
                 JOIN Payment P ON P.Payment_ID = OP.Payment_ID
                 WHERE OP.Order_ID = ?
                 FOR UPDATE`,
                [orderId]
            );
            if (payments.some(payment => payment.Pay_Status === 'success')) {
                throw createOrderStateError(
                    'PAYMENT_REFUND_REQUIRED',
                    'A paid order cannot be canceled until a refund workflow is available.',
                    409
                );
            }
            for (const payment of payments) {
                if (payment.Pay_Status === 'pending') {
                    await connection.query(
                        'UPDATE Payment SET Pay_Status = ? WHERE Payment_ID = ? AND Pay_Status = ?',
                        ['canceled', payment.Payment_ID, 'pending']
                    );
                }
            }

            if (Number(order.inventory_restored) !== 1) {
                const [details] = await connection.query(
                    `SELECT Book_ID, SUM(Quantity) AS Quantity
                     FROM Order_Detail
                     WHERE Order_ID = ?
                     GROUP BY Book_ID
                     ORDER BY Book_ID`,
                    [orderId]
                );
                for (const detail of details) {
                    await stock.adjustStock(detail.Book_ID, Number(detail.Quantity), {
                        connection,
                        reason: 'order_cancelled',
                    });
                }
                await connection.query(
                    'UPDATE `Order` SET Status = ?, inventory_restored = TRUE WHERE Order_ID = ? AND inventory_restored = FALSE',
                    ['canceled', orderId]
                );
            } else {
                await connection.query(
                    'UPDATE `Order` SET Status = ? WHERE Order_ID = ?',
                    ['canceled', orderId]
                );
            }
            return { orderId, status: 'canceled', replayed: false };
        });
    }

    async function updateOrderStatus(orderId, status) {
        if (status === 'canceled') {
            throw createOrderStateError('USE_CANCEL_ACTION', 'Use the cancellation action to restore inventory safely.', 400);
        }
        return withTransaction(async connection => {
            const [orders] = await connection.query(
                'SELECT Order_ID, Status FROM `Order` WHERE Order_ID = ? FOR UPDATE',
                [orderId]
            );
            if (orders.length === 0) {
                throw createOrderStateError('ORDER_NOT_FOUND', 'Order was not found.', 404);
            }
            const current = orders[0].Status;
            if (current === status) return { orderId, status, replayed: true };
            if (!ADMIN_TRANSITIONS.get(current)?.has(status)) {
                throw createOrderStateError(
                    'INVALID_ORDER_TRANSITION',
                    `Order cannot move from ${current} to ${status}.`,
                    409
                );
            }
            await connection.query(
                'UPDATE `Order` SET Status = ? WHERE Order_ID = ? AND Status = ?',
                [status, orderId, current]
            );
            return { orderId, status, replayed: false };
        });
    }

    async function updateShipping(shippingId, changes) {
        const hasAttributes = ['trackingNum', 'address', 'logisticPartner'].some(
            field => changes[field] !== undefined
        );
        if (changes.status === undefined && !hasAttributes) {
            throw createOrderStateError('EMPTY_SHIPPING_UPDATE', 'Provide a status or shipping field to update.');
        }
        if (
            changes.status !== undefined
            && !['pending', 'shipping', 'delivered'].includes(changes.status)
        ) {
            throw createOrderStateError('INVALID_SHIPPING_STATUS', 'Shipping status is not supported.');
        }

        return withTransaction(async connection => {
            const [records] = await connection.query(
                `SELECT S.Shipping_ID, S.Ship_Status, S.Address, S.Tracking_num,
                        S.Logistic_partner, OS.Order_ID, O.Status AS Order_Status
                 FROM Shipping S
                 JOIN Order_Shipping OS ON OS.Shipping_ID = S.Shipping_ID
                 JOIN \`Order\` O ON O.Order_ID = OS.Order_ID
                 WHERE S.Shipping_ID = ?
                 FOR UPDATE`,
                [shippingId]
            );
            if (records.length === 0) {
                throw createOrderStateError('SHIPPING_NOT_FOUND', 'Shipping record was not found.', 404);
            }
            if (records.length !== 1) {
                throw createOrderStateError(
                    'AMBIGUOUS_SHIPPING_RECORD',
                    'Shipping record must be associated with exactly one order.',
                    409
                );
            }
            const record = records[0];
            const targetStatus = changes.status ?? record.Ship_Status;
            const orderUpdates = {
                shipping: 'shipping',
                delivered: 'delivered',
            };
            if (
                targetStatus !== record.Ship_Status
                && SHIPPING_TRANSITIONS.get(record.Ship_Status) !== targetStatus
            ) {
                throw createOrderStateError(
                    'INVALID_SHIPPING_TRANSITION',
                    `Shipping cannot move from ${record.Ship_Status} to ${targetStatus}.`,
                    409
                );
            }
            if (targetStatus !== record.Ship_Status && targetStatus === 'shipping' && record.Order_Status !== 'processing') {
                throw createOrderStateError('ORDER_NOT_READY_TO_SHIP', 'Confirm and process the order before shipping it.', 409);
            }
            if (targetStatus !== record.Ship_Status && targetStatus === 'delivered' && record.Order_Status !== 'shipping') {
                throw createOrderStateError('ORDER_NOT_IN_TRANSIT', 'The order must be in transit before delivery.', 409);
            }

            const fields = [];
            const values = [];
            if (changes.status !== undefined && targetStatus !== record.Ship_Status) {
                fields.push('Ship_Status = ?');
                values.push(targetStatus);
                if (targetStatus === 'delivered') fields.push('Delivery_date = CURRENT_DATE()');
            }
            for (const [field, column, maxLength] of [
                ['trackingNum', 'Tracking_num', 50],
                ['address', 'Address', 200],
                ['logisticPartner', 'Logistic_partner', 100],
            ]) {
                if (changes[field] !== undefined) {
                    if (typeof changes[field] !== 'string' || changes[field].trim().length === 0
                        || changes[field].trim().length > maxLength) {
                        throw createOrderStateError('INVALID_SHIPPING_INPUT', `${field} is invalid.`);
                    }
                    fields.push(`${column} = ?`);
                    values.push(changes[field].trim());
                }
            }
            if (fields.length > 0) {
                values.push(shippingId);
                await connection.query(
                    `UPDATE Shipping SET ${fields.join(', ')} WHERE Shipping_ID = ?`,
                    values
                );
            }

            const nextOrderStatus = orderUpdates[targetStatus];
            if (nextOrderStatus && targetStatus !== record.Ship_Status) {
                const [orderResult] = await connection.query(
                    'UPDATE `Order` SET Status = ? WHERE Order_ID = ? AND Status = ?',
                    [nextOrderStatus, record.Order_ID, record.Order_Status]
                );
                if (orderResult.affectedRows !== 1) {
                    throw createOrderStateError('ORDER_STATE_CHANGED', 'The order state changed during the shipping update.', 409);
                }
                if (targetStatus === 'delivered') {
                    await connection.query(
                        `UPDATE Payment P
                         INNER JOIN Order_Payment OP ON OP.Payment_ID = P.Payment_ID
                         SET P.Pay_Status = 'success'
                         WHERE OP.Order_ID = ? AND P.Pay_Status = 'pending'`,
                        [record.Order_ID]
                    );
                }
            }
            return {
                shippingId,
                shippingStatus: targetStatus,
                orderId: record.Order_ID,
                orderStatus: nextOrderStatus || record.Order_Status,
            };
        });
    }

    return { cancelOrder, updateOrderStatus, updateShipping };
}

const service = createOrderStateService();

module.exports = {
    createOrderStateService,
    ...service,
};
