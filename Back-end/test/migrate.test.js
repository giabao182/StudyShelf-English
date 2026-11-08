const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const {
    getMigrationFiles,
    getMigrationVersion,
    runMigrations,
    splitSqlScript
} = require("../scripts/migrate");

test('SQL client delimiters keep routines intact and ignore quoted/comment delimiters', () => {
    assert.deepEqual(splitSqlScript(`-- header\nDELIMITER $$\nCREATE PROCEDURE p()\nBEGIN\n SELECT ';$$'; -- $$\n SELECT "a;";\nEND$$\nDELIMITER ;\nSELECT 2; SELECT 3;`), [
        `CREATE PROCEDURE p()\nBEGIN\n SELECT ';$$'; \n SELECT "a;";\nEND`,
        'SELECT 2', 'SELECT 3'
    ]);
    assert.throws(() => splitSqlScript("SELECT 'unfinished"), /Unterminated/);
    assert.throws(() => splitSqlScript('SELECT 1\nDELIMITER $$\n'), /unfinished/);
});

class MigrationConnection {
    constructor() {
        this.applied = new Map();
        this.executedMigrations = [];
    }

    async query(sql, values = []) {
        if (sql.includes("GET_LOCK")) {
            return [[{ acquired: 1 }], []];
        }
        if (sql.includes("RELEASE_LOCK")) {
            return [[{ released: 1 }], []];
        }
        if (sql.includes("SELECT migration_name, checksum")) {
            return [[...this.applied].map(([migration_name, checksum]) => ({
                migration_name,
                checksum
            })), []];
        }
        if (sql.includes("INSERT INTO schema_migrations")) {
            this.applied.set(values[0], values[1]);
            return [{ affectedRows: 1 }, []];
        }
        if (!sql.includes("CREATE TABLE IF NOT EXISTS schema_migrations")) {
            this.executedMigrations.push(sql);
        }
        return [{ affectedRows: 0 }, []];
    }
}

async function withMigrations(files, callback) {
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), "studyshelf-migrations-"));
    try {
        for (const [filename, contents] of Object.entries(files)) {
            await fs.writeFile(path.join(directory, filename), contents);
        }
        await callback(directory);
    } finally {
        await fs.rm(directory, { recursive: true, force: true });
    }
}

test("migration filenames require a numeric version and descriptive name", () => {
    assert.equal(getMigrationVersion("020_commerce.sql"), 20);
    assert.throws(() => getMigrationVersion("commerce.sql"), /Invalid migration filename/);
});

test("migration files are ordered by version", async () => {
    await withMigrations({
        "020_commerce.sql": "SELECT 20;",
        "000_migration_history.sql": "SELECT 0;",
        "010_auth.sql": "SELECT 10;"
    }, async directory => {
        const migrations = await getMigrationFiles(directory);
        assert.deepEqual(migrations.map(file => file.name), [
            "000_migration_history.sql",
            "010_auth.sql",
            "020_commerce.sql"
        ]);
    });
});

test('checkout inventory restoration migration follows commerce and bundle migrations', async () => {
    const migrations = await getMigrationFiles(
        path.join(__dirname, '..', 'migrations')
    );
    const names = migrations.map(file => file.name);
    const commerceIndex = names.indexOf('020_commerce.sql');
    const learningIndex = names.indexOf('030_learning.sql');
    const bundleRequestIndex = names.indexOf('035_cart_bundle_requests.sql');
    const inventoryRestorationIndex = names.indexOf('036_order_inventory_restoration.sql');
    assert.ok(commerceIndex >= 0 && learningIndex >= 0 && bundleRequestIndex >= 0 && inventoryRestorationIndex >= 0);
    assert.ok(commerceIndex < learningIndex && learningIndex < bundleRequestIndex && bundleRequestIndex < inventoryRestorationIndex);
});

test("running migrations twice only executes each migration once", async () => {
    await withMigrations({
        "000_migration_history.sql": "SELECT 'history';",
        "020_commerce.sql": "SELECT 'commerce';"
    }, async directory => {
        const connection = new MigrationConnection();

        assert.deepEqual(await runMigrations(connection, { directory }), [
            "000_migration_history.sql",
            "020_commerce.sql"
        ]);
        assert.deepEqual(await runMigrations(connection, { directory }), []);
        assert.equal(connection.executedMigrations.length, 2);
    });
});

test("changed applied migrations fail instead of silently reapplying", async () => {
    await withMigrations({
        "020_commerce.sql": "SELECT 'original';"
    }, async directory => {
        const connection = new MigrationConnection();
        await runMigrations(connection, { directory });
        await fs.writeFile(path.join(directory, "020_commerce.sql"), "SELECT 'changed';");

        await assert.rejects(
            runMigrations(connection, { directory }),
            /Applied migration was changed: 020_commerce\.sql/
        );
        assert.equal(connection.executedMigrations.length, 1);
    });
});

test("commerce migration defines snapshots, idempotency keys, and guarded stock triggers", async () => {
    const migration = await fs.readFile(
        path.join(__dirname, "..", "migrations", "020_commerce.sql"),
        "utf8"
    );

    for (const column of [
        "subtotal_amount",
        "discount_amount",
        "shipping_fee",
        "total_amount",
        "shipping_address",
        "idempotency_key",
        "source_bundle_id"
    ]) {
        assert.match(migration, new RegExp(column));
    }
    assert.match(migration, /FOR UPDATE/);
    assert.match(migration, /insufficient stock/);
    assert.match(migration, /AFTER DELETE ON Order_Detail/);
    assert.doesNotMatch(migration, /DROP DATABASE/i);
});

test('cart bundle migration scopes request idempotency to each authenticated user', async () => {
    const migration = await fs.readFile(
        path.join(__dirname, '..', 'migrations', '035_cart_bundle_requests.sql'),
        'utf8'
    );

    assert.match(migration, /CREATE TABLE IF NOT EXISTS Cart_Bundle_Request/);
    assert.match(migration, /PRIMARY KEY \(User_ID, Request_ID\)/);
    assert.match(migration, /FOREIGN KEY \(User_ID\) REFERENCES User\(User_ID\)/);
    assert.match(migration, /Selection_version INT UNSIGNED NOT NULL/);
    assert.match(migration, /CHECK \(Selection_version > 0\)/);
    assert.doesNotMatch(migration, /DROP DATABASE/i);
});

test('order inventory restoration migration is additive and idempotent', async () => {
    const migration = await fs.readFile(
        path.join(__dirname, '..', 'migrations', '036_order_inventory_restoration.sql'),
        'utf8'
    );

    assert.match(migration, /COLUMN_NAME = 'inventory_restored'/);
    assert.match(migration, /ADD COLUMN inventory_restored BOOLEAN NOT NULL DEFAULT FALSE/);
    assert.doesNotMatch(migration, /DROP DATABASE/i);
});
