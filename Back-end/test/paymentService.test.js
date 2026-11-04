const assert = require('node:assert/strict');
const test = require('node:test');
const { createPaymentService } = require('../src/services/paymentService');

class PaymentDatabase {
    constructor(overrides = {}) {
        this.payment = {
            Order_ID: 'ORD001',
            Buyer_ID: 'USR001',
            Order_Status: 'pending',
            total_amount: 270000,
            Payment_ID: 'PAY001',
            Payment_method: 'SIMULATED',
            Amount: 270000,
            Pay_Status: 'pending',
            ...overrides,
        };
        this.connection = {
            database: this,
            async beginTransaction() {},
            async commit() {},
            async rollback() {},
            release() {},
            async query(sql, values) {
                if (sql.includes('FROM `Order` O') && sql.includes('FOR UPDATE')) {
                    if (
                        values[0] !== this.database.payment.Order_ID
                        || values[1] !== this.database.payment.Buyer_ID
                    ) return [[], []];
                    return [[{ ...this.database.payment }], []];
                }
                if (sql.startsWith('UPDATE Payment SET Pay_Status')) {
                    const [status, paymentId, expected] = values;
                    if (
                        paymentId === this.database.payment.Payment_ID
                        && expected === this.database.payment.Pay_Status
                    ) {
                        this.database.payment.Pay_Status = status;
                    }
                    return [{ affectedRows: 1 }, []];
                }
                throw new Error(`Unexpected SQL: ${sql}`);
            },
        };
    }

    async getConnection() {
        return this.connection;
    }
}

test('simulated payment outcomes are owner-scoped, amount-checked, and idempotent', async () => {
    const database = new PaymentDatabase();
    const service = createPaymentService(database);

    const result = await service.simulateOutcome('USR001', 'ORD001', 'success');
    assert.equal(result.paymentStatus, 'success');
    assert.equal(result.orderStatus, 'pending');
    assert.equal(database.payment.Pay_Status, 'success');

    const replay = await service.simulateOutcome('USR001', 'ORD001', 'success');
    assert.equal(replay.replayed, true);

    await assert.rejects(
        service.simulateOutcome('USR001', 'ORD001', 'failure'),
        { code: 'PAYMENT_ALREADY_FINAL', status: 409 }
    );
    await assert.rejects(
        service.simulateOutcome('USR002', 'ORD404', 'success'),
        { code: 'ORDER_NOT_FOUND', status: 404 }
    );
});

test('simulated failed or canceled payments can only be retried while the order remains payable', async () => {
    const database = new PaymentDatabase({ Pay_Status: 'failed' });
    const service = createPaymentService(database);

    const result = await service.retrySimulatedPayment('USR001', 'ORD001');
    assert.equal(result.paymentStatus, 'pending');
    assert.equal(database.payment.Pay_Status, 'pending');

    await assert.rejects(
        service.retrySimulatedPayment('USR001', 'ORD001'),
        { code: 'PAYMENT_NOT_RETRYABLE', status: 409 }
    );
});

test('COD, canceled orders, and mismatched totals cannot use simulated outcomes', async t => {
    await t.test('COD', async () => {
        const service = createPaymentService(new PaymentDatabase({ Payment_method: 'COD' }));
        await assert.rejects(
            service.simulateOutcome('USR001', 'ORD001', 'success'),
            { code: 'SIMULATION_NOT_ALLOWED', status: 409 }
        );
    });

    await t.test('canceled order', async () => {
        const service = createPaymentService(new PaymentDatabase({ Order_Status: 'canceled' }));
        await assert.rejects(
            service.simulateOutcome('USR001', 'ORD001', 'success'),
            { code: 'ORDER_CANCELED', status: 409 }
        );
    });

    await t.test('amount mismatch', async () => {
        const service = createPaymentService(new PaymentDatabase({ Amount: 1 }));
        await assert.rejects(
            service.simulateOutcome('USR001', 'ORD001', 'success'),
            { code: 'PAYMENT_AMOUNT_MISMATCH', status: 409 }
        );
    });
});
