const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const test = require('node:test');
const { getChecksum, getMigrationFiles } = require('../scripts/migrate');
const { createApp, getAllowedOrigins } = require('../src/app');

async function withServer(app, run) {
    const server = app.listen(0, '127.0.0.1');
    await new Promise((resolve, reject) => {
        server.once('listening', resolve);
        server.once('error', reject);
    });
    try {
        const address = server.address();
        await run(`http://127.0.0.1:${address.port}`);
    } finally {
        await new Promise((resolve, reject) => {
            server.close(error => error ? reject(error) : resolve());
        });
    }
}

function createDatabase({ failConnection = false, migrations = [] } = {}) {
    return {
        async query(sql) {
            if (sql === 'SELECT 1 AS database_ok') {
                if (failConnection) throw new Error('test database unavailable');
                return [[{ database_ok: 1 }], []];
            }
            if (sql === 'SELECT migration_name, checksum FROM schema_migrations') {
                return [migrations, []];
            }
            throw new Error(`Unexpected SQL in health probe: ${sql}`);
        },
    };
}

test('live health is independent of database readiness', async () => {
    const app = createApp({ database: createDatabase({ failConnection: true }) });
    await withServer(app, async baseUrl => {
        const response = await fetch(`${baseUrl}/health/live`);
        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), { status: 'live' });

        const readiness = await fetch(`${baseUrl}/health/ready`);
        assert.equal(readiness.status, 503);
        assert.deepEqual(await readiness.json(), {
            status: 'not_ready',
            code: 'DATABASE_UNAVAILABLE',
            checks: { database: 'failed', schema: 'unknown' },
        });
    });
});

test('readiness distinguishes an unavailable schema from an unavailable database', async () => {
    const app = createApp({ database: createDatabase() });
    await withServer(app, async baseUrl => {
        const response = await fetch(`${baseUrl}/health/ready`);
        assert.equal(response.status, 503);
        assert.deepEqual(await response.json(), {
            status: 'not_ready',
            code: 'SCHEMA_NOT_CURRENT',
            checks: { database: 'ok', schema: 'failed' },
            missingMigrations: (await getMigrationFiles()).map(file => file.name),
            changedMigrations: [],
        });
    });
});

test('readiness requires every migration checksum to match the checked-in schema', async () => {
    const migrations = await Promise.all((await getMigrationFiles()).map(async file => ({
        migration_name: file.name,
        checksum: getChecksum(await fs.readFile(file.path)),
    })));
    const app = createApp({ database: createDatabase({ migrations }) });
    await withServer(app, async baseUrl => {
        const response = await fetch(`${baseUrl}/health/ready`);
        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), {
            status: 'ready',
            checks: { database: 'ok', schema: 'ok' },
        });
    });
});

test('CORS allows configured frontend origins and omits access for other origins', async () => {
    const app = createApp({
        database: createDatabase({ failConnection: true }),
        allowedOrigins: ['https://shop.example.test'],
    });
    await withServer(app, async baseUrl => {
        const allowed = await fetch(`${baseUrl}/health/live`, {
            headers: { Origin: 'https://shop.example.test' },
        });
        assert.equal(allowed.headers.get('access-control-allow-origin'), 'https://shop.example.test');

        const denied = await fetch(`${baseUrl}/health/live`, {
            headers: { Origin: 'https://attacker.example.test' },
        });
        assert.equal(denied.headers.get('access-control-allow-origin'), null);
    });
});

test('frontend origin configuration supports comma-separated origins and a local default', () => {
    assert.deepEqual(getAllowedOrigins('https://one.test, https://two.test'), [
        'https://one.test',
        'https://two.test',
    ]);
    assert.deepEqual(getAllowedOrigins(''), ['http://localhost:3000']);
});
