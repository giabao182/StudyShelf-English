const test = require('node:test');
const assert = require('node:assert/strict');
const { snapshot, snapshotColumns } = require('../tests/learning-migration.test.cjs');

test('migration snapshots compare existing values while allowing additive catalog columns', async () => {
    let expanded = false;
    let price = 180000;
    const queries = [];
    const connection = { async query(sql) {
        queries.push(sql);
        if (sql.includes('information_schema.COLUMNS')) return [[
            { TABLE_NAME: 'Book', COLUMN_NAME: 'Book_ID' },
            { TABLE_NAME: 'Book', COLUMN_NAME: 'Price' },
        ]];
        const row = { Book_ID: 'BOK001', Price: price };
        if (expanded && sql.includes('SELECT *')) row.Description = 'added column';
        return [[row]];
    } };
    const columns = await snapshotColumns(connection, 'fixture', ['Book']);
    const before = await snapshot(connection, 'fixture', ['Book'], columns);
    expanded = true;
    assert.deepEqual(await snapshot(connection, 'fixture', ['Book'], columns), before);
    assert(queries.at(-1).includes('SELECT `Book_ID`,`Price`'));
    price = 190000;
    assert.notDeepEqual(await snapshot(connection, 'fixture', ['Book'], columns), before);
    await assert.rejects(snapshot(connection, 'fixture', ['Book'], { Book: ['Price; DROP TABLE Book'] }), assert.AssertionError);
});
