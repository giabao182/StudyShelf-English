const assert = require('node:assert/strict');
const test = require('node:test');
const { createOrderStateService } = require('../src/services/orderStateService');

class OrderStateDatabase {
    constructor({ orderStatus = 'pending', paymentStatus = 'pending', shipStatus = 'pending' } = {}) {
        this.order = {
            Order_ID: 'ORD001',
            Buyer_ID: 'USR001',
            Status: orderStatus,
            inventory_restored: 0,
        };
        this.payment = { Payment_ID: 'PAY001', Pay_Status: paymentStatus };
        this.shipping = {
            Shipping_ID: 'SHP001',
            Ship_Status: shipStatus,
            Address: '1 Main Street',
            Tracking_num: 'DEMO-TRACK',
            Logistic_partner: 'Demo',
            Order_ID: 'ORD001',
            Order_Status: orderStatus,
        };
        this.details = [{ Book_ID: 'BOK001', Quantity: 2 }];
        this.stock = 3;
        this.connection = this.createConnection();
    }

    async getConnection() {
        return this.connection;
    }

    createConnection() {
        return {
            database: this,
            backup: null,
            async beginTransaction() {
                this.backup = {
                    order: { ...this.database.order },
                    payment: { ...this.database.payment },
                    shipping: { ...this.database.shipping },
                    stock: this.database.stock,
                };
            },
            async commit() {
                this.backup = null;
            },
            async rollback() {
                if (!this.backup) return;
                Object.assign(this.database, this.backup);
                this.backup = null;
            },
            release() {},
            async query(sql, values = []) {
                const db = this.database;
                if (sql.includes('FROM `Order`') && sql.includes('FOR UPDATE')) {
                    const [orderId, buyerId] = values;
                    if (
                        db.order.Order_ID !== orderId
                        || (sql.includes('Buyer_ID = ?') && db.order.Buyer_ID !== buyerId)
                    ) return [[], []];
                    return [[{ ...db.order }], []];
                }
                if (sql.includes('FROM Order_Payment OP') && sql.includes('FOR UPDATE')) {
                    return [[{ ...db.payment }], []];
                }
                if (sql.includes('SELECT Book_ID, SUM(Quantity)')) {
                    return [db.details.map(row => ({ ...row })), []];
                }
                if (sql.startsWith('UPDATE Payment SET Pay_Status')) {
                    const [status] = values;
                    db.payment.Pay_Status = status;
                    return [{ affectedRows: 1 }, []];
                }
                if (sql.startsWith('UPDATE `Order` SET Status = ?, inventory_restored')) {
                    db.order.Status = values[0];
                    db.order.inventory_restored = 1;
                    return [{ affectedRows: 1 }, []];
                }
                if (sql.startsWith('UPDATE `Order` SET Status = ?')) {
                    db.order.Status = values[0];
                    db.shipping.Order_Status = values[0];
                    return [{ affectedRows: 1 }, []];
                }
                if (sql.includes('FROM Shipping S') && sql.includes('FOR UPDATE')) {
                    if (db.shipping.Shipping_ID !== values[0]) return [[], []];
                    return [[{ ...db.shipping }], []];
                }
                if (sql.startsWith('UPDATE Shipping SET')) {
                    const statusMatch = sql.match(/Ship_Status = \?/);
                    if (statusMatch) {
                        db.shipping.Ship_Status = values[0];
                    }
                    return [{ affectedRows: 1 }, []];
                }
                if (sql.includes('UPDATE Payment P') && sql.includes("SET P.Pay_Status = 'success'")) {
                    if (db.order.Order_ID === values[0] && db.payment.Pay_Status === 'pending') {
                        db.payment.Pay_Status = 'success';
                        return [{ affectedRows: 1 }, []];
                    }
                    return [{ affectedRows: 0 }, []];
                }
                throw new Error(`Unexpected SQL: ${sql}`);
            },
        };
    }
}

function createService(database) {
    return createOrderStateService({
        database,
        stock: {
            async adjustStock(bookId, delta) {
                assert.equal(bookId, 'BOK001');
                database.stock += delta;
            },
        },
    });
}

test('buyer cancellation restores inventory and cancels pending payment only once', async () => {
    const database = new OrderStateDatabase();
    const service = createService(database);

    const first = await service.cancelOrder('ORD001', { userId: 'USR001', isAdmin: false });
    const retry = await service.cancelOrder('ORD001', { userId: 'USR001', isAdmin: false });

    assert.equal(first.status, 'canceled');
    assert.equal(first.replayed, false);
    assert.equal(retry.replayed, true);
    assert.equal(database.stock, 5);
    assert.equal(database.payment.Pay_Status, 'canceled');
    assert.equal(database.order.inventory_restored, 1);
});

test('buyers cannot cancel another user order or a progressed order; paid orders require refund workflow', async t => {
    await t.test('another user', async () => {
        const service = createService(new OrderStateDatabase());
        await assert.rejects(
            service.cancelOrder('ORD001', { userId: 'USR002', isAdmin: false }),
            { code: 'ORDER_NOT_FOUND', status: 404 }
        );
    });

    await t.test('confirmed buyer order', async () => {
        const service = createService(new OrderStateDatabase({ orderStatus: 'confirmed' }));
        await assert.rejects(
            service.cancelOrder('ORD001', { userId: 'USR001', isAdmin: false }),
            { code: 'ORDER_NOT_CANCELLABLE', status: 409 }
        );
    });

    await t.test('paid order', async () => {
        const service = createService(new OrderStateDatabase({ paymentStatus: 'success' }));
        await assert.rejects(
            service.cancelOrder('ORD001', { userId: 'USR001', isAdmin: false }),
            { code: 'PAYMENT_REFUND_REQUIRED', status: 409 }
        );
    });
});

test('admin order transitions are forward-only and shipping advances the linked order', async () => {
    const database = new OrderStateDatabase();
    const service = createService(database);

    await service.updateOrderStatus('ORD001', 'confirmed');
    await service.updateOrderStatus('ORD001', 'processing');
    const shippingResult = await service.updateShipping('SHP001', { status: 'shipping' });
    assert.equal(shippingResult.orderStatus, 'shipping');
    assert.equal(database.order.Status, 'shipping');
    const delivered = await service.updateShipping('SHP001', { status: 'delivered' });
    assert.equal(delivered.orderStatus, 'delivered');
    assert.equal(database.shipping.Ship_Status, 'delivered');
    assert.equal(database.order.Status, 'delivered');
    assert.equal(database.payment.Pay_Status, 'success');
    await assert.rejects(
        service.updateOrderStatus('ORD001', 'confirmed'),
        { code: 'INVALID_ORDER_TRANSITION', status: 409 }
    );
    await assert.rejects(
        service.updateShipping('SHP001', { status: 'shipping' }),
        { code: 'INVALID_SHIPPING_TRANSITION', status: 409 }
    );
});

test('updating shipping details or replaying current status does not trigger transition errors', async () => {
    const database = new OrderStateDatabase({ orderStatus: 'shipping', shipStatus: 'shipping' });
    const service = createService(database);

    // Update tracking number without changing status
    const updated = await service.updateShipping('SHP001', { trackingNum: 'NEW-TRACK-123' });
    assert.equal(updated.orderStatus, 'shipping');
    assert.equal(updated.shippingStatus, 'shipping');

    // Replay same shipping status
    const replayed = await service.updateShipping('SHP001', { status: 'shipping' });
    assert.equal(replayed.orderStatus, 'shipping');
    assert.equal(replayed.shippingStatus, 'shipping');
});
