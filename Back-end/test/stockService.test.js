const assert = require('node:assert/strict');
const Module = require('node:module');
const test = require('node:test');
const { adjustStock } = require('../src/services/stockService');

class StockConnection {
    constructor(stock = 8, exists = true) {
        this.stock = stock;
        this.exists = exists;
        this.queries = [];
        this.committed = false;
        this.rolledBack = false;
        this.released = false;
    }

    async beginTransaction() {}

    async commit() {
        this.committed = true;
    }

    async rollback() {
        this.rolledBack = true;
    }

    release() {
        this.released = true;
    }

    async query(sql, values) {
        this.queries.push({ sql, values });
        if (sql.startsWith('SELECT Stock_quantity')) {
            return [this.exists ? [{ Stock_quantity: this.stock }] : [], []];
        }
        if (sql.startsWith('UPDATE Book SET Stock_quantity')) {
            this.stock = values[0];
            return [{ affectedRows: 1 }, []];
        }
        return [{ affectedRows: 0 }, []];
    }
}

test('adjusts stock while holding a row lock on a caller transaction', async () => {
    const connection = new StockConnection();
    const result = await adjustStock('BOK001', 4, {
        connection,
        reason: 'admin_book_update',
    });

    assert.deepEqual(result, {
        bookId: 'BOK001',
        previousStock: 8,
        stock: 12,
        delta: 4,
        reason: 'admin_book_update',
    });
    assert.match(connection.queries[0].sql, /FOR UPDATE/);
    assert.equal(connection.stock, 12);
    assert.equal(connection.committed, false);
});

test('uses and releases a transaction when no connection is provided', async () => {
    const connection = new StockConnection();
    const databasePath = require.resolve('../src/config/db');
    const previousModule = require.cache[databasePath];
    const mockModule = new Module(databasePath);
    mockModule.filename = databasePath;
    mockModule.loaded = true;
    mockModule.exports = { getConnection: async () => connection };
    require.cache[databasePath] = mockModule;

    try {
        const result = await adjustStock('BOK001', -3, { reason: 'stock_count_correction' });
        assert.equal(result.stock, 5);
        assert.equal(connection.committed, true);
    } finally {
        if (previousModule) {
            require.cache[databasePath] = previousModule;
        } else {
            delete require.cache[databasePath];
        }
    }
    assert.equal(connection.released, true);
});

test('rejects invalid deltas and missing books', async () => {
    const connection = new StockConnection(8, false);

    await assert.rejects(
        adjustStock('BOK001', 0, { connection, reason: 'test' }),
        { code: 'INVALID_STOCK_DELTA' }
    );
    await assert.rejects(
        adjustStock('BOK001', 1, { connection, reason: 'test' }),
        { code: 'BOOK_NOT_FOUND' }
    );
});

test('rejects an adjustment that would make stock negative', async () => {
    const connection = new StockConnection(2);

    await assert.rejects(
        adjustStock('BOK001', -3, { connection, reason: 'test' }),
        { code: 'INSUFFICIENT_STOCK' }
    );
    assert.equal(connection.stock, 2);
    assert.equal(connection.rolledBack, false);
});
