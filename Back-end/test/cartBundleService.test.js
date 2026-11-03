const assert = require('node:assert/strict');
const test = require('node:test');
const { createCartService } = require('../src/services/cartService');
const { createCartBundleService } = require('../src/services/cartBundleService');
const pricingService = require('../src/services/pricingService');

const userId = 'USR001';
const cartId = 'CRT001';
const bundleId = '00000000-0000-4000-8000-000000000001';
const requestId = '00000000-0000-4000-8000-000000000002';

class BundleDatabase {
    constructor() {
        this.buyers = new Map([[userId, cartId], ['USR002', 'CRT002']]);
        this.books = new Map([
            ['BOK001', { Book_ID: 'BOK001', Title: 'Book One', Price: '100000.00', Stock_quantity: 3, Status: 'active' }],
            ['BOK002', { Book_ID: 'BOK002', Title: 'Book Two', Price: '75000.00', Stock_quantity: 2, Status: 'active' }],
        ]);
        this.bundles = new Map([[
            bundleId,
            {
                Bundle_ID: bundleId,
                Session_ID: 'SESSION001',
                User_ID: userId,
                Selection_version: 1,
                Status: 'COMPLETE',
                Summary: { budgetVnd: 300000 },
                Profile_snapshot: { budgetVnd: 300000 },
            },
        ]]);
        this.bundleItems = [
            { Bundle_ID: bundleId, Book_ID: 'BOK001', Kind: 'CURRENT', Step_no: 1, Price_vnd_snapshot: 100000 },
        ];
        this.cartItems = [];
        this.requests = new Map();
        this.nextCartItemId = 1;
        this.connection = this.createConnection();
    }

    async getConnection() {
        return this.connection;
    }

    snapshot() {
        return {
            cartItems: this.cartItems.map(item => ({ ...item })),
            requests: new Map([...this.requests].map(([key, value]) => [key, { ...value }])),
            nextCartItemId: this.nextCartItemId,
        };
    }

    createConnection() {
        return {
            database: this,
            backup: null,
            async beginTransaction() {
                this.backup = this.database.snapshot();
            },
            async commit() {
                this.backup = null;
            },
            async rollback() {
                if (!this.backup) return;
                this.database.cartItems = this.backup.cartItems;
                this.database.requests = this.backup.requests;
                this.database.nextCartItemId = this.backup.nextCartItemId;
                this.backup = null;
            },
            release() {},
            async query(sql, values = []) {
                if (sql.includes('FROM Buyer WHERE User_ID = ?')) {
                    const cartId = this.database.buyers.get(values[0]);
                    return [cartId ? [{ Cart_ID: cartId }] : [], []];
                }
                if (sql.includes('FROM Cart_Bundle_Request')) {
                    const record = this.database.requests.get(`${values[0]}:${values[1]}`);
                    return [record ? [{ ...record }] : [], []];
                }
                if (sql.includes('FROM Bundle') && sql.includes('Recommendation_Session')) {
                    const bundle = this.database.bundles.get(values[0]);
                    return [bundle && bundle.User_ID === values[1] ? [{ ...bundle }] : [], []];
                }
                if (sql.includes('FROM Bundle_Item')) {
                    return [this.database.bundleItems
                        .filter(item => item.Bundle_ID === values[0] && item.Kind === 'CURRENT')
                        .map(({ Book_ID, Step_no, Price_vnd_snapshot }) => ({ Book_ID, Step_no, Price_vnd_snapshot })), []];
                }
                if (sql.includes('SELECT Book_ID, Price, Stock_quantity, Status') && sql.includes('FROM Book')) {
                    const ids = sql.includes('IN (?)') ? values[0] : [values[0]];
                    return [[...this.database.books.values()].filter(book => ids.includes(book.Book_ID)), []];
                }
                if (sql.includes('SELECT Book_ID, Price FROM Book')) {
                    const ids = values[0];
                    return [[...this.database.books.values()]
                        .filter(book => ids.includes(book.Book_ID))
                        .map(({ Book_ID, Price }) => ({ Book_ID, Price })), []];
                }
                if (sql.includes('FROM Buyer') && sql.includes('LEFT JOIN Cart_Item')) {
                    const ownerCartId = this.database.buyers.get(values[0]);
                    if (!ownerCartId) return [[], []];
                    const items = this.database.cartItems.filter(item => item.Cart_ID === ownerCartId);
                    if (!items.length) return [[{ Cart_ID: ownerCartId, Cart_Item_ID: null }], []];
                    return [items.map(item => {
                        const book = this.database.books.get(item.Book_ID);
                        return {
                            Cart_ID: ownerCartId,
                            Cart_Item_ID: item.Cart_Item_ID,
                            Book_ID: item.Book_ID,
                            Quantity: item.Quantity,
                            source_bundle_id: item.source_bundle_id,
                            Book_Title: book.Title,
                            Current_Price: book.Price,
                            Stock_quantity: book.Stock_quantity,
                        };
                    }), []];
                }
                if (sql.includes('SELECT Cart_Item_ID, Quantity, source_bundle_id') && sql.includes('FROM Cart_Item')) {
                    const [ownerCartId, bookId] = values;
                    return [this.database.cartItems
                        .filter(item => item.Cart_ID === ownerCartId && item.Book_ID === bookId)
                        .map(({ Cart_Item_ID, Quantity, source_bundle_id }) => ({ Cart_Item_ID, Quantity, source_bundle_id })), []];
                }
                if (sql.startsWith('INSERT INTO Cart_Item')) {
                    const [ownerCartId, Book_ID, Quantity, Price, source_bundle_id] = values;
                    const Cart_Item_ID = `CI${String(this.database.nextCartItemId++).padStart(3, '0')}`;
                    this.database.cartItems.push({ Cart_Item_ID, Cart_ID: ownerCartId, Book_ID, Quantity, Price, source_bundle_id });
                    return [{ affectedRows: 1 }, []];
                }
                if (sql.startsWith('UPDATE Cart_Item SET Quantity')) {
                    const [Quantity, Price, itemId, ownerCartId] = values;
                    const item = this.database.cartItems.find(row =>
                        row.Cart_Item_ID === itemId && row.Cart_ID === ownerCartId
                    );
                    if (item) Object.assign(item, { Quantity, Price });
                    return [{ affectedRows: item ? 1 : 0 }, []];
                }
                if (sql.startsWith('INSERT INTO Cart_Bundle_Request')) {
                    const [ownerId, requestKey, savedBundleId, version] = values;
                    this.database.requests.set(`${ownerId}:${requestKey}`, {
                        Bundle_ID: savedBundleId,
                        Selection_version: version,
                    });
                    return [{ affectedRows: 1 }, []];
                }
                throw new Error(`Unexpected SQL: ${sql}`);
            },
        };
    }
}

function createFixture() {
    const database = new BundleDatabase();
    const cart = createCartService(database);
    const service = createCartBundleService({ db: database, cart, pricing: pricingService });
    return { database, service };
}

test('adds all saved bundle books with current server prices and source provenance', async () => {
    const { database, service } = createFixture();
    database.bundleItems.push({
        Bundle_ID: bundleId,
        Book_ID: 'BOK002',
        Kind: 'CURRENT',
        Step_no: 2,
        Price_vnd_snapshot: 75000,
    });

    const cart = await service.addBundle(userId, bundleId, requestId);
    assert.equal(cart.items.length, 2);
    assert.equal(cart.subtotalVnd, 175000);
    assert.deepEqual(cart.items.map(item => item.sourceBundleId), [bundleId, bundleId]);
    assert.equal(database.requests.size, 1);
});

test('retries with the same request ID do not add duplicate bundle items', async () => {
    const { database, service } = createFixture();
    await service.addBundle(userId, bundleId, requestId);
    const cart = await service.addBundle(userId, bundleId, requestId);

    assert.equal(cart.items.length, 1);
    assert.equal(cart.items[0].quantity, 1);
    assert.equal(database.requests.size, 1);
});

test('rejects a bundle owned by another user without changing either cart', async () => {
    const { database, service } = createFixture();
    await assert.rejects(
        service.addBundle('USR002', bundleId, requestId),
        { code: 'BUNDLE_NOT_FOUND', status: 404 }
    );
    assert.equal(database.cartItems.length, 0);
    assert.equal(database.requests.size, 0);
});

test('a single unavailable book rejects the whole bundle atomically', async () => {
    const { database, service } = createFixture();
    database.bundleItems.push({
        Bundle_ID: bundleId,
        Book_ID: 'BOK002',
        Kind: 'CURRENT',
        Step_no: 2,
        Price_vnd_snapshot: 75000,
    });
    database.books.get('BOK002').Stock_quantity = 0;

    await assert.rejects(
        service.addBundle(userId, bundleId, requestId),
        { code: 'OUT_OF_STOCK', status: 409 }
    );
    assert.equal(database.cartItems.length, 0);
    assert.equal(database.requests.size, 0);
});

test('asks the user to review changed prices and rejects a newly exceeded budget', async t => {
    await t.test('price changed but still within budget', async () => {
        const { database, service } = createFixture();
        database.books.get('BOK001').Price = '110000.00';
        await assert.rejects(
            service.addBundle(userId, bundleId, requestId),
            { code: 'PRICE_CHANGED', status: 409 }
        );
        assert.equal(database.cartItems.length, 0);
    });

    await t.test('current price exceeds saved budget', async () => {
        const { database, service } = createFixture();
        database.bundles.get(bundleId).Summary.budgetVnd = 105000;
        database.bundles.get(bundleId).Profile_snapshot.budgetVnd = 105000;
        database.books.get('BOK001').Price = '110000.00';
        await assert.rejects(
            service.addBundle(userId, bundleId, requestId),
            { code: 'BUDGET_EXCEEDED', status: 409 }
        );
        assert.equal(database.cartItems.length, 0);
    });
});

test('rejects reusing a request ID for a different bundle', async () => {
    const { database, service } = createFixture();
    await service.addBundle(userId, bundleId, requestId);
    await assert.rejects(
        service.addBundle(userId, '00000000-0000-4000-8000-000000000003', requestId),
        { code: 'IDEMPOTENCY_CONFLICT', status: 409 }
    );
    assert.equal(database.cartItems.length, 1);
});
