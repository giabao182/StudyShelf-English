const assert = require('node:assert/strict');
const test = require('node:test');
const { createCartService } = require('../src/services/cartService');

class CartDatabase {
    constructor() {
        this.buyers = new Map([['USR001', 'CRT001'], ['USR002', 'CRT002']]);
        this.books = new Map([
            ['BOK001', { Book_ID: 'BOK001', Title: 'Book One', Price: '120000.00', Stock_quantity: 3, Status: 'active' }],
            ['BOK002', { Book_ID: 'BOK002', Title: 'Book Two', Price: '50000.00', Stock_quantity: 0, Status: 'active' }],
            ['BOK003', { Book_ID: 'BOK003', Title: 'Book Three', Price: '40000.00', Stock_quantity: 4, Status: 'hidden' }],
        ]);
        this.items = [];
        this.nextItemId = 1;
        this.connection = this.createConnection();
    }

    async getConnection() {
        return this.connection;
    }

    createConnection() {
        return {
            backup: null,
            async beginTransaction() {
                this.backup = {
                    items: this.database.items.map(item => ({ ...item })),
                    nextItemId: this.database.nextItemId,
                };
            },
            async commit() {
                this.backup = null;
            },
            async rollback() {
                if (this.backup) {
                    this.database.items = this.backup.items;
                    this.database.nextItemId = this.backup.nextItemId;
                    this.backup = null;
                }
            },
            release() {},
            database: this,
            async query(sql, values = []) {
                if (sql.includes('FROM Buyer WHERE User_ID = ?')) {
                    const cartId = this.database.buyers.get(values[0]);
                    return [cartId ? [{ Cart_ID: cartId }] : [], []];
                }
                if (sql.includes('SELECT Book_ID, Price, Stock_quantity, Status') && sql.includes('FROM Book')) {
                    const ids = sql.includes('IN (?)') ? values[0] : [values[0]];
                    return [[...this.database.books.values()].filter(book => ids.includes(book.Book_ID)), []];
                }
                if (sql.includes('FROM Buyer') && sql.includes('LEFT JOIN Cart_Item')) {
                    const cartId = this.database.buyers.get(values[0]);
                    if (!cartId) return [[], []];
                    const items = this.database.items.filter(item => item.Cart_ID === cartId);
                    if (!items.length) return [[{ Cart_ID: cartId, Cart_Item_ID: null }], []];
                    return [items.map(item => {
                        const book = this.database.books.get(item.Book_ID);
                        return {
                            Cart_ID: cartId,
                            Cart_Item_ID: item.Cart_Item_ID,
                            Book_ID: item.Book_ID,
                            Quantity: item.Quantity,
                            Legacy_Item_Price: item.Price,
                            source_bundle_id: item.source_bundle_id,
                            Book_Title: book.Title,
                            Current_Price: book.Price,
                            Stock_quantity: book.Stock_quantity,
                            Book_Status: book.Status,
                        };
                    }), []];
                }
                if (sql.includes('SELECT Cart_Item_ID, Quantity, source_bundle_id') && sql.includes('FROM Cart_Item')) {
                    const [cartId, bookId] = values;
                    return [this.database.items
                        .filter(item => item.Cart_ID === cartId && item.Book_ID === bookId)
                        .map(({ Cart_Item_ID, Quantity, source_bundle_id }) => ({ Cart_Item_ID, Quantity, source_bundle_id })), []];
                }
                if (sql.includes('SELECT Cart_Item_ID, Book_ID') && sql.includes('FROM Cart_Item')) {
                    const [itemId, cartId] = values;
                    return [this.database.items
                        .filter(item => item.Cart_Item_ID === itemId && item.Cart_ID === cartId)
                        .map(({ Cart_Item_ID, Book_ID }) => ({ Cart_Item_ID, Book_ID })), []];
                }
                if (sql.includes('SELECT COALESCE(SUM(Quantity), 0)')) {
                    const [cartId, bookId, excludedItemId] = values;
                    const quantity = this.database.items
                        .filter(item => item.Cart_ID === cartId && item.Book_ID === bookId && item.Cart_Item_ID !== excludedItemId)
                        .reduce((sum, item) => sum + item.Quantity, 0);
                    return [[{ Quantity: quantity }], []];
                }
                if (sql.startsWith('INSERT INTO Cart_Item')) {
                    const [Cart_ID, Book_ID, Quantity, Price, source_bundle_id] = values;
                    const Cart_Item_ID = `CI${String(this.database.nextItemId++).padStart(3, '0')}`;
                    this.database.items.push({ Cart_Item_ID, Cart_ID, Book_ID, Quantity, Price, source_bundle_id });
                    return [{ affectedRows: 1, insertId: Cart_Item_ID }, []];
                }
                if (sql.startsWith('UPDATE Cart_Item SET Quantity')) {
                    const [Quantity, Price, itemId, cartId] = values;
                    const item = this.database.items.find(row => row.Cart_Item_ID === itemId && row.Cart_ID === cartId);
                    if (item) Object.assign(item, { Quantity, Price });
                    return [{ affectedRows: item ? 1 : 0 }, []];
                }
                if (sql.startsWith('DELETE FROM Cart_Item')) {
                    const [itemId, cartId] = values;
                    const index = this.database.items.findIndex(item =>
                        item.Cart_Item_ID === itemId && item.Cart_ID === cartId
                    );
                    if (index >= 0) this.database.items.splice(index, 1);
                    return [{ affectedRows: index >= 0 ? 1 : 0 }, []];
                }
                throw new Error(`Unexpected SQL: ${sql}`);
            },
        };
    }
}

function createFixture() {
    const database = new CartDatabase();
    database.connection.database = database;
    return { database, service: createCartService(database) };
}

test('adds a book at server price and returns a normalized cart DTO', async () => {
    const { service } = createFixture();
    const cart = await service.addBook('USR001', { bookId: 'BOK001', quantity: 2, priceVnd: 1 });

    assert.equal(cart.subtotalVnd, 240000);
    assert.deepEqual(cart.items[0], {
        itemId: 'CI001',
        bookId: 'BOK001',
        title: 'Book One',
        priceVnd: 120000,
        quantity: 2,
        lineTotalVnd: 240000,
        stock: 3,
        sourceBundleId: null,
        Cart_Item_ID: 'CI001',
        Book_ID: 'BOK001',
        Book_Title: 'Book One',
        Item_Price: 120000,
        Quantity: 2,
    });
});

test('merges repeated standalone adds and validates aggregate stock', async () => {
    const { database, service } = createFixture();
    await service.addBook('USR001', { bookId: 'BOK001', quantity: 1 });
    const cart = await service.addBook('USR001', { bookId: 'BOK001', quantity: 2 });
    assert.equal(database.items.length, 1);
    assert.equal(cart.items[0].quantity, 3);

    await assert.rejects(
        service.addBook('USR001', { bookId: 'BOK001', quantity: 1 }),
        { code: 'OUT_OF_STOCK', status: 409 }
    );
    assert.equal(database.items[0].Quantity, 3);
});

test('rejects invalid quantities, out-of-stock books, and hidden books', async () => {
    const { service } = createFixture();
    await assert.rejects(
        service.addBook('USR001', { bookId: 'BOK001', quantity: '2' }),
        { code: 'INVALID_QUANTITY' }
    );
    await assert.rejects(
        service.addBook('USR001', { bookId: 'BOK002', quantity: 1 }),
        { code: 'OUT_OF_STOCK', status: 409 }
    );
    await assert.rejects(
        service.addBook('USR001', { bookId: 'BOK003', quantity: 1 }),
        { code: 'BOOK_UNAVAILABLE', status: 409 }
    );
    await assert.rejects(
        service.addBook('USR001', { bookId: 'BOK404', quantity: 1 }),
        { code: 'BOOK_NOT_FOUND', status: 404 }
    );
});

test('sets an absolute quantity and prevents changes to another user cart', async () => {
    const { service } = createFixture();
    await service.addBook('USR001', { bookId: 'BOK001', quantity: 1 });
    const cart = await service.setQuantity('USR001', 'CI001', 2);
    assert.equal(cart.items[0].quantity, 2);

    await assert.rejects(
        service.setQuantity('USR002', 'CI001', 1),
        { code: 'CART_ITEM_NOT_FOUND', status: 404 }
    );
    await assert.rejects(
        service.setQuantity('USR001', 'CI001', 4),
        { code: 'OUT_OF_STOCK', status: 409 }
    );
});

test('removes only an owned cart item and returns a consistent empty DTO', async () => {
    const { service } = createFixture();
    await service.addBook('USR001', { bookId: 'BOK001', quantity: 1 });
    const cart = await service.removeItem('USR001', 'CI001');
    assert.deepEqual(cart, { items: [], subtotalVnd: 0 });

    await assert.rejects(
        service.removeItem('USR002', 'CI001'),
        { code: 'CART_ITEM_NOT_FOUND', status: 404 }
    );
});
