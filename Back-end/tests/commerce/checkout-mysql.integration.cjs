const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const mysql = require('mysql2/promise');
const {
    createFixture,
    snapshot,
    baseTables,
    safeName,
} = require('../learning-migration.test.cjs');
const { runMigrations, getMigrationFiles } = require('../../scripts/migrate');

async function main() {
    const config = {
        host: process.env.COMMERCE_TEST_DB_HOST || process.env.LEARNING_TEST_DB_HOST || '127.0.0.1',
        port: Number(process.env.COMMERCE_TEST_DB_PORT || process.env.LEARNING_TEST_DB_PORT || 3307),
        user: process.env.COMMERCE_TEST_DB_USER || process.env.LEARNING_TEST_DB_USER || 'root',
        password: process.env.COMMERCE_TEST_DB_PASSWORD || process.env.LEARNING_TEST_DB_PASSWORD || 'bookhub_root_local',
        multipleStatements: true,
        charset: 'utf8mb4_unicode_ci',
    };
    const control = await mysql.createConnection(config);
    const created = [];
    let pool;

    try {
        const liveTables = await baseTables(control, 'BookHubVN');
        assert.ok(liveTables.length > 0, 'BookHubVN baseline is missing');
        const liveBefore = await snapshot(control, 'BookHubVN', liveTables);
        const database = await createFixture(control, 'commerce', created);
        const expectedMigrations = (await getMigrationFiles()).map(file => file.name);
        assert.deepEqual(await runMigrations(control), expectedMigrations);
        assert.deepEqual(await runMigrations(control), [], 'ordered migrations are idempotent');

        pool = mysql.createPool({ ...config, database, connectionLimit: 5 });
        const checkout = require('../../src/services/checkoutService').createCheckoutService({ database: pool });
        const orderState = require('../../src/services/orderStateService').createOrderStateService({ database: pool });

        const [buyers] = await pool.query(
            'SELECT User_ID, Cart_ID FROM Buyer WHERE User_ID IN (?, ?, ?) ORDER BY User_ID',
            ['USR001', 'USR002', 'USR003']
        );
        assert.equal(buyers.length, 3, 'seed must contain three buyer accounts');
        const bookId = 'BOK001';
        await pool.query(
            'UPDATE Book SET Stock_quantity = 1, Status = ? WHERE Book_ID = ?',
            ['active', bookId]
        );
        for (const buyer of buyers) {
            await pool.query('DELETE FROM Cart_Item WHERE Cart_ID = ?', [buyer.Cart_ID]);
            await pool.query(
                'INSERT INTO Cart_Item (Cart_ID, Book_ID, Quantity, Price) VALUES (?, ?, 1, 150000)',
                [buyer.Cart_ID, bookId]
            );
        }

        const makeInput = async (userId) => ({
            expectedQuote: await checkout.getQuote(userId),
            requestId: randomUUID(),
            recipient: 'Integration Test',
            phone: '0912345678',
            address: 'Isolated checkout test',
            shippingOptionId: 'STANDARD',
            paymentMethod: 'COD',
        });
        const inputs = await Promise.all(buyers.slice(0, 2).map(buyer => makeInput(buyer.User_ID)));
        const results = await Promise.allSettled(
            buyers.slice(0, 2).map((buyer, index) => checkout.createOrder(buyer.User_ID, inputs[index]))
        );
        const successful = results
            .map((result, index) => ({ result, buyer: buyers[index] }))
            .filter(entry => entry.result.status === 'fulfilled');
        const rejected = results.filter(result => result.status === 'rejected');
        assert.equal(successful.length, 1, 'exactly one concurrent checkout should reserve the final copy');
        assert.equal(rejected.length, 1);
        assert.equal(rejected[0].reason.code, 'OUT_OF_STOCK');

        const winner = successful[0];
        const winnerInput = inputs[buyers.findIndex(buyer => buyer.User_ID === winner.buyer.User_ID)];
        const replay = await checkout.createOrder(winner.buyer.User_ID, winnerInput);
        assert.equal(replay.orderId, winner.result.value.orderId);
        assert.equal(replay.replayed, true, 'retrying an idempotency key returns its original order');

        const [stockRows] = await pool.query('SELECT Stock_quantity FROM Book WHERE Book_ID = ?', [bookId]);
        assert.equal(Number(stockRows[0].Stock_quantity), 0);
        const [detailRows] = await pool.query(
            'SELECT SUM(Quantity) AS quantity FROM Order_Detail WHERE Order_ID = ?',
            [winner.result.value.orderId]
        );
        assert.equal(Number(detailRows[0].quantity), 1);
        const [raceOrders] = await pool.query(
            'SELECT COUNT(*) AS orders FROM `Order` WHERE idempotency_key IN (?, ?)',
            inputs.map(input => input.requestId)
        );
        assert.equal(Number(raceOrders[0].orders), 1, 'the race must create exactly one order');
        for (const buyer of buyers.slice(0, 2)) {
            const [cartRows] = await pool.query(
                'SELECT COUNT(*) AS items FROM Cart_Item WHERE Cart_ID = ?',
                [buyer.Cart_ID]
            );
            const expectedItems = buyer.User_ID === winner.buyer.User_ID ? 0 : 1;
            assert.equal(Number(cartRows[0].items), expectedItems, 'only the winning cart should be cleared');
        }

        const canceled = await orderState.cancelOrder(winner.result.value.orderId, { userId: winner.buyer.User_ID });
        assert.equal(canceled.status, 'canceled');
        assert.equal(canceled.replayed, false);
        const cancelReplay = await orderState.cancelOrder(
            winner.result.value.orderId,
            { userId: winner.buyer.User_ID }
        );
        assert.equal(cancelReplay.replayed, true);
        const [restoredRows] = await pool.query('SELECT Stock_quantity FROM Book WHERE Book_ID = ?', [bookId]);
        assert.equal(Number(restoredRows[0].Stock_quantity), 1, 'cancel replay must not restore inventory twice');

        const rollbackBuyer = buyers[2];
        const rollbackInput = await makeInput(rollbackBuyer.User_ID);
        const [beforeCounts] = await pool.query(`
            SELECT
              (SELECT COUNT(*) FROM \`Order\`) AS orders,
              (SELECT COUNT(*) FROM Order_Detail) AS details,
              (SELECT COUNT(*) FROM Shipping) AS shipping,
              (SELECT COUNT(*) FROM Payment) AS payments
        `);
        await control.query(`
            CREATE TRIGGER trg_test_checkout_rollback
            BEFORE INSERT ON Payment
            FOR EACH ROW
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'forced isolated integration rollback'
        `);
        await assert.rejects(
            checkout.createOrder(rollbackBuyer.User_ID, rollbackInput),
            error => error.code === 'ER_SIGNAL_EXCEPTION'
        );
        await control.query('DROP TRIGGER trg_test_checkout_rollback');
        const [afterCounts] = await pool.query(`
            SELECT
              (SELECT COUNT(*) FROM \`Order\`) AS orders,
              (SELECT COUNT(*) FROM Order_Detail) AS details,
              (SELECT COUNT(*) FROM Shipping) AS shipping,
              (SELECT COUNT(*) FROM Payment) AS payments
        `);
        assert.deepEqual(afterCounts[0], beforeCounts[0], 'failed checkout must roll back all writes');
        const [rollbackStock] = await pool.query('SELECT Stock_quantity FROM Book WHERE Book_ID = ?', [bookId]);
        assert.equal(Number(rollbackStock[0].Stock_quantity), 1, 'failed checkout must roll back inventory');
        const [rollbackCart] = await pool.query(
            'SELECT COUNT(*) AS items FROM Cart_Item WHERE Cart_ID = ?',
            [rollbackBuyer.Cart_ID]
        );
        assert.equal(Number(rollbackCart[0].items), 1, 'failed checkout must preserve its cart');

        assert.deepEqual(await snapshot(control, 'BookHubVN', liveTables), liveBefore, 'live demo database is unchanged');
        console.log('PASS MySQL ordered migrations, checkout race, idempotency, cancellation, and rollback on isolated fixture');
    } finally {
        if (pool) await pool.end();
        await control.changeUser({ database: 'information_schema' });
        for (const name of created) await control.query(`DROP DATABASE ${safeName(name)}`);
        await control.end();
    }
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
