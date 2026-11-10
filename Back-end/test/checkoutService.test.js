const assert = require('node:assert/strict');
const test = require('node:test');
const { createCheckoutService } = require('../src/services/checkoutService');

const requestId = 'c0ffee00-0000-4000-8000-000000000001';

class CheckoutDatabase {
    constructor({ stock = 4, failOnDetails = false } = {}) {
        this.cart = [
            {
                Cart_ID: 'CRT001',
                Cart_Item_ID: 'CI001',
                Book_ID: 'BOK001',
                Quantity: 2,
                source_bundle_id: 'bundle-1',
                Title: 'Book One',
            },
        ];
        this.books = [{
            Book_ID: 'BOK001',
            Price: '120000.00',
            Stock_quantity: stock,
            Status: 'active',
        }];
        this.bundles = [{ Bundle_ID: 'BND001', User_ID: 'USR001', Status: 'COMPLETE', Profile_snapshot: { budgetVnd: 300000 }, Summary: { budgetVnd: 300000 } }];
        this.bundleItems = [{ Bundle_ID: 'BND001', Book_ID: 'BOK001', Kind: 'CURRENT', Step_no: 1, Title: 'Book One' }];
        this.events = [];
        this.orders = [];
        this.details = [];
        this.shipments = [];
        this.payments = [];
        this.failOnDetails = failOnDetails;
        this.nextOrder = 1;
        this.connection = this.createConnection();
    }

    async getConnection() {
        return this.connection;
    }

    async query(sql, values = []) {
        return this.connection.query(sql, values);
    }

    createConnection() {
        return {
            database: this,
            backup: null,
            async beginTransaction() {
                this.backup = {
                    cart: this.database.cart.map(row => ({ ...row })),
                    orders: this.database.orders.map(row => ({ ...row })),
                    details: this.database.details.map(row => ({ ...row })),
                    shipments: this.database.shipments.map(row => ({ ...row })),
                    payments: this.database.payments.map(row => ({ ...row })),
                    nextOrder: this.database.nextOrder,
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
                if (sql.includes('SELECT Cart_ID FROM Buyer WHERE User_ID = ?')) {
                    return [[{ Cart_ID: 'CRT001' }], []];
                }
                if (sql.includes('FROM Buyer') && sql.includes('LEFT JOIN Cart_Item')) {
                    return [db.cart.map(row => ({ ...row })), []];
                }
                if (sql.includes('SELECT Book_ID, Price, Stock_quantity, Status')) {
                    const ids = values[0];
                    return [db.books.filter(book => ids.includes(book.Book_ID)), []];
                }
                if (sql.includes('SELECT Order_ID, Status, total_amount, payment_method')) {
                    const order = db.orders.find(row =>
                        row.Buyer_ID === values[0] && row.idempotency_key === values[1]
                    );
                    return [order ? [{ ...order }] : [], []];
                }
                if (sql.startsWith('INSERT INTO `Order`')) {
                    const [Buyer_ID, subtotal_amount, discount_amount, shipping_fee, total_amount,
                        shipping_option_id, shipping_recipient, shipping_phone, shipping_address,
                        payment_method, idempotency_key, request_fingerprint] = values;
                    db.orders.push({
                        Order_ID: `ORD${String(db.nextOrder++).padStart(3, '0')}`,
                        Buyer_ID,
                        Status: 'pending',
                        subtotal_amount,
                        discount_amount,
                        shipping_fee,
                        total_amount,
                        shipping_option_id,
                        shipping_recipient,
                        shipping_phone,
                        shipping_address,
                        payment_method,
                        idempotency_key,
                        request_fingerprint,
                    });
                    return [{ affectedRows: 1 }, []];
                }
                if (sql.startsWith('INSERT INTO Order_Detail')) {
                    if (db.failOnDetails) throw new Error('injected detail failure');
                    db.details.push(values);
                    return [{ affectedRows: 1 }, []];
                }
                if (sql.startsWith('INSERT INTO Shipping')) {
                    db.shipments.push({ tracking: values[2], address: values[0] });
                    return [{ affectedRows: 1 }, []];
                }
                if (sql.includes('SELECT Shipping_ID FROM Shipping')) {
                    return [[{ Shipping_ID: 'SHP001' }], []];
                }
                if (sql.startsWith('INSERT INTO Order_Shipping')) {
                    return [{ affectedRows: 1 }, []];
                }
                if (sql.startsWith('INSERT INTO Payment')) {
                    db.payments.push({ method: values[0], amount: values[1], key: values[2] });
                    return [{ affectedRows: 1 }, []];
                }
                if (sql.includes('SELECT Payment_ID FROM Payment')) {
                    return [[{ Payment_ID: 'PAY001' }], []];
                }
                if (sql.startsWith('INSERT INTO Order_Payment')) {
                    return [{ affectedRows: 1 }, []];
                }
                if (sql.includes('FROM Bundle') && sql.includes('Recommendation_Session')) {
                    const bundle = db.bundles?.find(b => b.Bundle_ID === values[0] && b.User_ID === values[1]);
                    return [bundle ? [bundle] : [], []];
                }
                if (sql.includes('FROM Bundle_Item')) {
                    const items = db.bundleItems?.filter(bi => bi.Bundle_ID === values[0] && bi.Kind === 'CURRENT') || [];
                    return [items, []];
                }
                if (sql.includes('Recommendation_Event')) {
                    db.events.push(values);
                    return [{ affectedRows: 1 }, []];
                }
                if (sql.startsWith('DELETE FROM Cart_Item')) {
                    db.cart = [];
                    return [{ affectedRows: 1 }, []];
                }
                throw new Error(`Unexpected SQL: ${sql}`);
            },
        };
    }
}

const testPricing = {
    getShippingOptions: () => [],
    async calculatePrice({ items, shippingOptionId = 'STANDARD', couponCode }) {
        const subtotalVnd = items.reduce((sum, item) => sum + item.quantity * 120000, 0);
        const shippingOption = {
            id: shippingOptionId,
            label: 'Tiêu chuẩn (demo)',
            feeVnd: 30000,
            eta: '3-5 ngày làm việc',
            isDemo: true,
        };
        const discountVnd = couponCode ? 10000 : 0;
        return {
            items: items.map(item => ({
                ...item,
                unitPriceVnd: 120000,
                lineTotalVnd: item.quantity * 120000,
            })),
            subtotalVnd,
            discountVnd,
            couponCode: couponCode || null,
            shippingOption,
            shippingFeeVnd: shippingOption.feeVnd,
            totalVnd: subtotalVnd - discountVnd + shippingOption.feeVnd,
            currency: 'VND',
        };
    },
};

async function getQuote(service) {
    return service.getQuote('USR001', { shippingOptionId: 'STANDARD' });
}

test('checkout quote uses cart ownership, current server prices, stock, and bundle provenance', async () => {
    const database = new CheckoutDatabase();
    const service = createCheckoutService({ database, priceService: testPricing });
    const quote = await getQuote(service);

    assert.equal(quote.subtotalVnd, 240000);
    assert.equal(quote.shippingFeeVnd, 30000);
    assert.equal(quote.totalVnd, 270000);
    assert.equal(quote.items[0].sourceBundleId, 'bundle-1');
    assert.equal(quote.items[0].unitPriceVnd, 120000);
});

test('checkout is atomic and retries with the same request ID return the original order', async () => {
    const database = new CheckoutDatabase();
    const service = createCheckoutService({ database, priceService: testPricing });
    const expectedQuote = await getQuote(service);
    const input = {
        requestId,
        recipient: 'Buyer One',
        phone: '+84901234567',
        address: '1 Main Street, Hanoi',
        shippingOptionId: 'STANDARD',
        paymentMethod: 'COD',
        totalVnd: 1,
        expectedQuote,
    };

    const result = await service.createOrder('USR001', input);
    assert.equal(result.orderId, 'ORD001');
    assert.equal(result.totalVnd, 270000);
    assert.equal(database.orders[0].total_amount, 270000);
    assert.equal(result.paymentStatus, 'pending');
    assert.equal(database.details.length, 1);
    assert.equal(database.details[0][4], 'bundle-1');
    assert.equal(database.shipments.length, 1);
    assert.equal(database.payments.length, 1);
    assert.equal(database.cart.length, 0);

    const replay = await service.createOrder('USR001', input);
    assert.equal(replay.orderId, result.orderId);
    assert.equal(replay.replayed, true);
    assert.equal(database.details.length, 1);
});

test('checkout rejects a price change and leaves the cart untouched', async () => {
    const database = new CheckoutDatabase();
    const service = createCheckoutService({ database, priceService: testPricing });
    const expectedQuote = await getQuote(service);
    expectedQuote.items[0].unitPriceVnd = 1;

    await assert.rejects(
        service.createOrder('USR001', {
            requestId,
            recipient: 'Buyer One',
            phone: '+84901234567',
            address: '1 Main Street, Hanoi',
            shippingOptionId: 'STANDARD',
            paymentMethod: 'COD',
            expectedQuote,
        }),
        { code: 'PRICE_CHANGED', status: 409 }
    );
    assert.equal(database.orders.length, 0);
    assert.equal(database.cart.length, 1);
});

test('checkout rejects insufficient stock and rolls back every write on a later failure', async () => {
    const healthyDatabase = new CheckoutDatabase();
    const healthyService = createCheckoutService({ database: healthyDatabase, priceService: testPricing });
    const expectedQuote = await getQuote(healthyService);

    const outOfStockDb = new CheckoutDatabase({ stock: 1 });
    const outOfStockService = createCheckoutService({ database: outOfStockDb, priceService: testPricing });
    await assert.rejects(
        outOfStockService.createOrder('USR001', {
            requestId,
            recipient: 'Buyer One',
            phone: '+84901234567',
            address: '1 Main Street, Hanoi',
            shippingOptionId: 'STANDARD',
            paymentMethod: 'COD',
            expectedQuote,
        }),
        { code: 'OUT_OF_STOCK', status: 409 }
    );
    assert.equal(outOfStockDb.orders.length, 0);

    const rollbackDb = new CheckoutDatabase({ failOnDetails: true });
    const rollbackService = createCheckoutService({ database: rollbackDb, priceService: testPricing });
    const rollbackQuote = await getQuote(rollbackService);
    await assert.rejects(
        rollbackService.createOrder('USR001', {
            requestId,
            recipient: 'Buyer One',
            phone: '+84901234567',
            address: '1 Main Street, Hanoi',
            shippingOptionId: 'STANDARD',
            paymentMethod: 'COD',
            expectedQuote: rollbackQuote,
        }),
        /injected detail failure/
    );
    assert.equal(rollbackDb.orders.length, 0);
    assert.equal(rollbackDb.shipments.length, 0);
    assert.equal(rollbackDb.payments.length, 0);
    assert.equal(rollbackDb.cart.length, 1);
});

test('direct bundle checkout purchases only bundle items and preserves user cart', async () => {
    const db = new CheckoutDatabase();
    const service = createCheckoutService({ database: db, priceService: testPricing });

    // Initial cart has 1 item
    assert.equal(db.cart.length, 1);

    // Get quote for bundle directly
    const bundleQuote = await service.getQuote('USR001', { bundleId: 'BND001', shippingOptionId: 'STANDARD' });
    assert.equal(bundleQuote.isDirectBundle, true);
    assert.equal(bundleQuote.bundleId, 'BND001');
    assert.equal(bundleQuote.items.length, 1);
    assert.equal(bundleQuote.items[0].sourceBundleId, 'BND001');

    // Create order for the bundle
    const directRequestId = 'c0ffee00-0000-4000-8000-000000000099';
    const result = await service.createOrder('USR001', {
        requestId: directRequestId,
        bundleId: 'BND001',
        recipient: 'Combo Buyer',
        phone: '+84901234567',
        address: '123 Learning Path, Hanoi',
        shippingOptionId: 'STANDARD',
        paymentMethod: 'COD',
        expectedQuote: bundleQuote,
    });

    assert.equal(result.orderStatus, 'pending');
    assert.equal(result.replayed, false);
    assert.equal(db.orders.length, 1);

    // Detail was created with source_bundle_id
    assert.equal(db.details.length, 1);
    assert.equal(db.details[0][4], 'BND001'); // source_bundle_id

    // CRITICAL: User's existing cart must still contain its items!
    assert.equal(db.cart.length, 1);
    assert.equal(db.cart[0].Book_ID, 'BOK001');
});

test('checkout rejects a reused key with another bundle or a changed delivery payload', async () => {
    const db = new CheckoutDatabase();
    db.bundles.push({ ...db.bundles[0], Bundle_ID: 'BND002' });
    db.bundleItems.push({ ...db.bundleItems[0], Bundle_ID: 'BND002' });
    const service = createCheckoutService({ database: db, priceService: testPricing });
    const input = { requestId, recipient: 'Buyer One', phone: '0901234567', address: 'Fixture Address',
        shippingOptionId: 'STANDARD', paymentMethod: 'COD', bundleId: 'BND001',
        expectedQuote: await service.getQuote('USR001', { bundleId: 'BND001' }) };
    const first = await service.createOrder('USR001', input);
    assert.equal((await service.createOrder('USR001', input)).orderId, first.orderId);
    await assert.rejects(service.createOrder('USR001', { ...input, bundleId: 'BND002',
        expectedQuote: await service.getQuote('USR001', { bundleId: 'BND002' }) }), { code: 'IDEMPOTENCY_CONFLICT', status: 409 });
    await assert.rejects(service.createOrder('USR001', { ...input, address: 'Another Address' }), { code: 'IDEMPOTENCY_CONFLICT', status: 409 });
    assert.equal(db.orders.length, 1);
    assert.equal(db.details[0][4], 'BND001');
});

test('direct quote and order recheck the saved book budget without adding shipping to it', async () => {
    const db = new CheckoutDatabase();
    const service = createCheckoutService({ database: db, priceService: testPricing });
    db.bundles[0].Profile_snapshot.budgetVnd = 120000;
    const quote = await service.getQuote('USR001', { bundleId: 'BND001' });
    assert.equal(quote.totalVnd, 150000); // shipping may exceed the book-only budget
    db.bundles[0].Profile_snapshot.budgetVnd = 100000;
    await assert.rejects(service.getQuote('USR001', { bundleId: 'BND001' }), { code: 'BUDGET_EXCEEDED', status: 409 });
    await assert.rejects(service.createOrder('USR001', { requestId, recipient: 'Buyer', phone: '0901234567',
        address: 'Fixture Address', paymentMethod: 'COD', bundleId: 'BND001', expectedQuote: quote }),
    { code: 'BUDGET_EXCEEDED', status: 409 });
    assert.equal(db.orders.length, 0);
    assert.equal(db.cart.length, 1);
});

test('direct checkout rejects foreign, empty and invalid saved bundles', async () => {
    const db = new CheckoutDatabase(), service = createCheckoutService({ database: db, priceService: testPricing });
    await assert.rejects(service.getQuote('USR002', { bundleId: 'BND001' }), { code: 'BUNDLE_NOT_FOUND' });
    db.bundles[0].Status = 'INVALID';
    await assert.rejects(service.getQuote('USR001', { bundleId: 'BND001' }), { code: 'INVALID_BUNDLE' });
    db.bundles[0].Status = 'COMPLETE';
    db.bundleItems = [];
    await assert.rejects(service.getQuote('USR001', { bundleId: 'BND001' }), { code: 'EMPTY_BUNDLE' });
});
