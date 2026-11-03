const assert = require('node:assert/strict');
const Module = require('node:module');
const test = require('node:test');

async function withMockedDatabase(database, callback) {
    const databasePath = require.resolve('../src/config/db');
    const controllerPath = require.resolve('../src/controllers/shippingController');
    const previousDatabase = require.cache[databasePath];
    const previousController = require.cache[controllerPath];
    const mockModule = new Module(databasePath);
    mockModule.filename = databasePath;
    mockModule.loaded = true;
    mockModule.exports = database;
    require.cache[databasePath] = mockModule;
    delete require.cache[controllerPath];

    try {
        await callback(require('../src/controllers/shippingController'));
    } finally {
        if (previousController) require.cache[controllerPath] = previousController;
        else delete require.cache[controllerPath];
        if (previousDatabase) require.cache[databasePath] = previousDatabase;
        else delete require.cache[databasePath];
    }
}

function createResponse() {
    return {
        statusCode: null,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        },
    };
}

test('deleting shipping removes only its link and row, never the order or payment', async () => {
    const queries = [];
    const connection = {
        async beginTransaction() {},
        async commit() { this.committed = true; },
        async rollback() { this.rolledBack = true; },
        release() { this.released = true; },
        async query(sql) {
            queries.push(sql);
            return [{ affectedRows: 1 }, []];
        },
    };
    const database = { getConnection: async () => connection };

    await withMockedDatabase(database, async controller => {
        const response = createResponse();
        await controller.deleteShipping({ params: { id: 'SHP001' } }, response);

        assert.equal(response.statusCode, 200);
        assert.equal(connection.committed, true);
        assert.deepEqual(queries, [
            'DELETE FROM Order_Shipping WHERE Shipping_ID = ?',
            'DELETE FROM Shipping WHERE Shipping_ID = ?',
        ]);
        assert.ok(!queries.some(sql => /DELETE FROM (?:`Order`|Order_Detail|Payment)/i.test(sql)));
    });
});

test('rolls back when the shipping record does not exist', async () => {
    const connection = {
        async beginTransaction() {},
        async commit() { this.committed = true; },
        async rollback() { this.rolledBack = true; },
        release() { this.released = true; },
        async query(sql) {
            return [sql.startsWith('DELETE FROM Shipping') ? { affectedRows: 0 } : { affectedRows: 1 }, []];
        },
    };

    await withMockedDatabase({ getConnection: async () => connection }, async controller => {
        const response = createResponse();
        await controller.deleteShipping({ params: { id: 'SHP404' } }, response);
        assert.equal(response.statusCode, 404);
        assert.equal(connection.rolledBack, true);
        assert.notEqual(connection.committed, true);
    });
});
