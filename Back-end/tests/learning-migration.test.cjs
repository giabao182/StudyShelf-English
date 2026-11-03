// Integration test: creates/drops only randomly named studyshelf_learning_test_* databases.
// Uses the existing MySQL server, never starts/stops Docker or writes to BookHubVN.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { createHash, randomBytes } = require('node:crypto');
const mysql = require('mysql2/promise');

const backend = resolve(__dirname, '..');
const migration = (name) => readFileSync(resolve(backend, 'migrations', name), 'utf8').replace(/\r\n/g, '\n');
const fresh = migration('030_learning.sql');
// The same 030 file installs fresh databases and upgrades the earlier draft.
const upgrade = fresh;
const testNames = [];
const safeName = (name) => {
  assert.match(name, /^studyshelf_learning_test_[a-z0-9_]+$/);
  return `\`${name}\``;
};

// Use the production runner's parser so integration cannot hide runner incompatibility.
const { executeScript, runMigrations, getMigrationFiles } = require('../scripts/migrate');

async function rows(conn, sql, values) { return (await conn.query(sql, values))[0]; }
async function count(conn, table) { return Number((await rows(conn, `SELECT COUNT(*) n FROM ${table}`))[0].n); }
async function rejected(conn, sql, code, values) {
  await assert.rejects(conn.query(sql, values), (error) => error.code === code,
    `Expected ${code}: ${sql}`);
}
async function snapshotColumns(conn, schema, tables) {
  const columns = await rows(conn, 'SELECT TABLE_NAME, COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=? ORDER BY ORDINAL_POSITION', [schema]);
  return Object.fromEntries(tables.map(table => [table, columns.filter(row => row.TABLE_NAME === table).map(row => row.COLUMN_NAME)]));
}
async function snapshot(conn, schema, tables, columnNames) {
  const result = {};
  for (const table of tables) {
    assert.match(table, /^[A-Za-z0-9_]+$/);
    const columns = columnNames?.[table];
    if (columns) columns.forEach(column => assert.match(column, /^[A-Za-z0-9_]+$/));
    const selected = columns ? columns.map(column => `\`${column}\``).join(',') : '*';
    const data = await rows(conn, `SELECT ${selected} FROM \`${schema}\`.\`${table}\``);
    result[table] = createHash('sha256').update(data.map((r) => JSON.stringify(r)).sort().join('\n')).digest('hex');
  }
  return result;
}
async function baseTables(conn, schema) {
  return (await rows(conn, 'SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA=? AND TABLE_TYPE=\'BASE TABLE\' ORDER BY TABLE_NAME', [schema])).map((r) => r.TABLE_NAME);
}
async function structure(conn, schema) {
  // SHOW CREATE is normalized by the server, so compare actual constraints, not just row counts.
  const tables = await baseTables(conn, schema);
  const result = {};
  for (const table of tables) {
    const data = await rows(conn, `SHOW CREATE TABLE \`${table}\``);
    // Physical ordering of indexes/constraints and a newly added column is immaterial.
    // Compare their server-rendered definitions as a sorted set.
    const ddl = data[0]['Create Table'].split('\n');
    result[table] = [ddl[0], ...ddl.slice(1,-1).map((line) => line.trim().replace(/,$/, '')).sort(), ddl.at(-1)];
  }
  const views = await rows(conn, 'SELECT TABLE_NAME FROM information_schema.VIEWS WHERE TABLE_SCHEMA=? ORDER BY TABLE_NAME', [schema]);
  for (const { TABLE_NAME } of views) {
    result[TABLE_NAME] = (await rows(conn, `SHOW CREATE VIEW \`${TABLE_NAME}\``))[0]['Create View'].replaceAll(`\`${schema}\`.`, '');
  }
  result.triggers = await rows(conn, 'SELECT TRIGGER_NAME, ACTION_STATEMENT FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=? ORDER BY TRIGGER_NAME', [schema]);
  return result;
}

async function createFixture(conn, suffix, createdNames = testNames) {
  const name = `studyshelf_learning_test_${Date.now()}_${randomBytes(3).toString('hex')}_${suffix}`;
  await conn.query(`CREATE DATABASE ${safeName(name)} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  createdNames.push(name);
  await conn.changeUser({ database: name });
  let seed = readFileSync(resolve(backend, 'BookHubVN.sql'), 'utf8');
  const header = /^\uFEFF?DROP DATABASE IF EXISTS BookHubVN;\s*CREATE DATABASE BookHubVN;\s*USE BookHubVN;/;
  assert.match(seed, header, 'Seed header changed: review isolation before running');
  seed = seed.replace(header, '');
  assert.doesNotMatch(seed, /\b(?:USE|CREATE\s+DATABASE|DROP\s+DATABASE|BookHubVN)\b/i,
    'Seed must not switch databases or reference the live schema');
  await executeScript(conn, seed);
  await conn.query('SET FOREIGN_KEY_CHECKS=1');
  await conn.query('SET SESSION SQL_SAFE_UPDATES=0');
  return name;
}

async function exercise(conn) {
  const previousItems = await count(conn, 'Bundle_Item');
  const books = (await rows(conn, 'SELECT Book_ID FROM Book ORDER BY Book_ID LIMIT 20')).map((r) => r.Book_ID);
  const users = (await rows(conn, 'SELECT User_ID FROM User ORDER BY User_ID LIMIT 2')).map((r) => r.User_ID);
  assert.equal(books.length, 20);
  await conn.beginTransaction();
  try {
    await rejected(conn, 'INSERT INTO Book_Prerequisite VALUES (?,?)', 'ER_CHECK_CONSTRAINT_VIOLATED', [books[0], books[0]]);
    await rejected(conn, 'INSERT INTO Book_Prerequisite VALUES (?,?)', 'ER_NO_REFERENCED_ROW_2', [books[0], 'NOT_A_BOOK']);
    for (let i = 0; i < 19; i++) await conn.query('INSERT INTO Book_Prerequisite VALUES (?,?)', [books[i], books[i + 1]]);
    assert.equal(await count(conn, 'v_book_prerequisite_cycles'), 0, 'long DAG is not a cycle');
    await conn.query('INSERT INTO Book_Prerequisite VALUES (?,?)', [books[19], books[0]]);
    assert.equal(await count(conn, 'v_book_prerequisite_cycles'), 20, 'cycle beyond 15 edges');
    await conn.query('DELETE FROM Book_Prerequisite');
    await conn.query('INSERT INTO Book_Prerequisite VALUES (?,?),(?,?)', [books[0], books[1], books[1], books[0]]);
    assert.equal(await count(conn, 'v_book_prerequisite_cycles'), 2);
    await conn.query('DELETE FROM Book_Prerequisite');
    await conn.query('INSERT INTO Book_Prerequisite VALUES (?,?)', [books[0], books[1]]);
    await conn.query('INSERT INTO Book_Prerequisite VALUES (?,?)', [books[1], books[2]]);
    await conn.query('SET SESSION cte_max_recursion_depth=1');
    await rejected(conn, 'SELECT * FROM v_book_prerequisite_cycles', 'ER_CTE_MAX_RECURSION_DEPTH');
    await conn.query('SET SESSION cte_max_recursion_depth=1000');

    const baselineMissing = await count(conn, 'v_learning_metadata_missing');
    assert.equal(baselineMissing, await count(conn, 'Book'));
    await conn.query(`INSERT INTO Book_Learning_Metadata
      (Book_ID,Level_min,Level_max,Stage_code,Role_code,Estimated_minutes)
      VALUES (?,'B2','A1','CORE','COURSEBOOK',60)`, [books[0]]);
    assert.equal(await count(conn, 'v_learning_metadata_invalid'), 1);
    await conn.query("UPDATE Book_Learning_Metadata SET Level_min='A1' WHERE Book_ID=?", [books[0]]);
    await conn.query("INSERT INTO Book_Learning_Goal VALUES (?,'GENERAL')", [books[0]]);
    await conn.query("INSERT INTO Book_Learning_Skill VALUES (?,'READING')", [books[0]]);
    assert.equal(await count(conn, 'v_learning_metadata_missing'), baselineMissing - 1);
    await rejected(conn, 'UPDATE Book_Learning_Metadata SET Estimated_minutes=0', 'ER_CHECK_CONSTRAINT_VIOLATED');
    await rejected(conn, `INSERT INTO Learning_Profile
      (User_ID,Goal_code,Level_code,Budget_vnd,Available_days,Daily_minutes)
      VALUES (?,'GENERAL','A1',100000,30,0)`, 'ER_CHECK_CONSTRAINT_VIOLATED', [users[0]]);

    await conn.query("INSERT INTO Recommendation_Session (Session_ID,User_ID,Profile_snapshot,Status) VALUES ('s1',?,'{}','COMPLETE'),('s2',?,'{}','PARTIAL'),('s3',?,'{}','NONE')", [users[0], users[0], users[1]]);
    const bundle = "INSERT INTO Bundle (Bundle_ID,Session_ID,User_ID,Status,Summary) VALUES (?,?,?,?,'{}')";
    await rejected(conn, bundle, 'ER_NO_REFERENCED_ROW_2', ['wrong', 's1', users[1], 'COMPLETE']);
    await rejected(conn, bundle, 'WARN_DATA_TRUNCATED', ['invalid', 's1', users[0], 'INVALID']);
    await rejected(conn, bundle, 'WARN_DATA_TRUNCATED', ['none', 's1', users[0], 'NONE']);
    await conn.query(bundle, ['b1', 's1', users[0], 'COMPLETE']);
    await rejected(conn, bundle, 'ER_DUP_ENTRY', ['duplicate', 's1', users[0], 'PARTIAL']);
    await rejected(conn, "UPDATE Bundle SET Selection_version=0 WHERE Bundle_ID='b1'", 'ER_CHECK_CONSTRAINT_VIOLATED');
    const item = `INSERT INTO Bundle_Item (Bundle_ID,Book_ID,Kind,Step_no,Score,Price_vnd_snapshot,Estimated_minutes_snapshot,Reasons)
      VALUES ('b1',?,?,?,?,100000,60,'[]')`;
    await rejected(conn, item, 'ER_CHECK_CONSTRAINT_VIOLATED', [books[0], 'CURRENT', 1, 101]);
    await rejected(conn, item, 'ER_CHECK_CONSTRAINT_VIOLATED', [books[0], 'CURRENT', 0, 80]);
    for (const kind of ['INITIAL', 'CURRENT']) await conn.query(item, [books[0], kind, 1, 80]);
    await rejected(conn, item, 'ER_DUP_ENTRY', [books[1], 'CURRENT', 1, 80]);
    await rejected(conn, "UPDATE Bundle_Item SET Score=70 WHERE Bundle_ID='b1' AND Kind='INITIAL'", 'ER_SIGNAL_EXCEPTION');
    await rejected(conn, "DELETE FROM Bundle_Item WHERE Bundle_ID='b1' AND Kind='INITIAL'", 'ER_SIGNAL_EXCEPTION');
    await rejected(conn, "UPDATE Bundle_Item SET Kind='INITIAL', Step_no=2 WHERE Bundle_ID='b1' AND Kind='CURRENT'", 'ER_SIGNAL_EXCEPTION');
    await conn.query("UPDATE Bundle_Item SET Score=70 WHERE Bundle_ID='b1' AND Kind='CURRENT'");
    await conn.query("DELETE FROM Bundle_Item WHERE Bundle_ID='b1' AND Kind='CURRENT'");
    await conn.query(item, [books[0], 'CURRENT', 1, 75]);
    assert.equal(Number((await rows(conn, "SELECT Score FROM Bundle_Item WHERE Bundle_ID='b1' AND Kind='INITIAL'"))[0].Score), 80);
    // Parent deletion is the documented exception for lifecycle cleanup.
    await conn.query("DELETE FROM Bundle WHERE Bundle_ID='b1'");
    assert.equal(await count(conn, 'Bundle_Item'), previousItems);
  } finally {
    await conn.query('SET SESSION cte_max_recursion_depth=1000');
    await conn.rollback();
  }
}

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.LEARNING_TEST_DB_HOST || '127.0.0.1',
    port: Number(process.env.LEARNING_TEST_DB_PORT || 3307),
    user: process.env.LEARNING_TEST_DB_USER || 'root',
    password: process.env.LEARNING_TEST_DB_PASSWORD || 'bookhub_root_local',
    multipleStatements: true, charset: 'utf8mb4_unicode_ci',
  });
  try {
    const liveTables = await baseTables(conn, 'BookHubVN');
    assert(liveTables.length > 0, 'Live baseline database not found');
    const liveBefore = await snapshot(conn, 'BookHubVN', liveTables);
    const freshName = await createFixture(conn, 'fresh');
    const oldTables = await baseTables(conn, freshName);
    const oldColumns = await snapshotColumns(conn, freshName, oldTables);
    const before = await snapshot(conn, freshName, oldTables, oldColumns);
    const expectedMigrations = (await getMigrationFiles()).map(file => file.name);
    assert.deepEqual(await runMigrations(conn), expectedMigrations);
    const schema = await structure(conn, freshName);
    const taxonomy = await snapshot(conn, freshName, ['Learning_Level','Learning_Goal','Learning_Skill','Learning_Stage','Learning_Role','Learning_Topic']);
    assert.deepEqual(await runMigrations(conn), [], 'runner skips already applied migrations');
    assert.deepEqual(await structure(conn, freshName), schema, 'schema after rerun');
    assert.deepEqual(await snapshot(conn, freshName, Object.keys(taxonomy)), taxonomy, 'taxonomy after rerun');
    await exercise(conn);
    assert.deepEqual(await snapshot(conn, freshName, oldTables, oldColumns), before, 'existing business values unchanged after all migrations');
    console.log('PASS consolidated 030 fresh/rerun, constraints, cycles, immutable snapshots, legacy baseline');

    // Reproduce the prior draft schema in another disposable database.
    const legacyName = await createFixture(conn, 'upgrade');
    let legacy = fresh.replace(/-- BEGIN DRAFT SCHEMA UPGRADE[\s\S]*?-- END DRAFT SCHEMA UPGRADE/, '')
      .replace(/-- INITIAL snapshots[\s\S]*?DELIMITER ;/, '')
      .replace(/  Estimated_minutes_snapshot INT UNSIGNED\s+NOT NULL,\n/, '')
      .replace(/  UNIQUE KEY uq_bundle_item_step[^\n]*\n/, '')
      .replace(/  CONSTRAINT chk_bi_(?:score|step|minutes)[^\n]*\n/g, '')
      .replace(/,\n  UNIQUE KEY uq_session_owner[^\n]*/, '')
      .replace(/  UNIQUE KEY uq_bundle_session[^\n]*\n/, '')
      .replace(/  CONSTRAINT fk_bundle_session_owner[\s\S]*?CONSTRAINT chk_bundle_version CHECK \(Selection_version > 0\)/,
        '  CONSTRAINT fk_bundle_session FOREIGN KEY (Session_ID) REFERENCES Recommendation_Session(Session_ID) ON DELETE CASCADE,\n  CONSTRAINT fk_bundle_user FOREIGN KEY (User_ID) REFERENCES User(User_ID) ON DELETE CASCADE')
      .replace("ENUM('COMPLETE', 'PARTIAL', 'NONE')", "ENUM('COMPLETE', 'PARTIAL', 'NONE', 'INVALID')")
      .replace("ENUM('COMPLETE', 'PARTIAL')", "ENUM('COMPLETE', 'PARTIAL', 'NONE', 'INVALID')")
      .replace('fk_bp_book FOREIGN KEY (Book_ID)              REFERENCES Book(Book_ID)', 'fk_bp_book FOREIGN KEY (Book_ID)              REFERENCES Book(Book_ID) ON DELETE CASCADE')
      .replace('fk_bi_book   FOREIGN KEY (Book_ID)   REFERENCES Book(Book_ID)', 'fk_bi_book   FOREIGN KEY (Book_ID)   REFERENCES Book(Book_ID) ON DELETE CASCADE');
    assert.doesNotMatch(legacy, /Estimated_minutes_snapshot/, 'Legacy fixture must not include the new duration column');
    await executeScript(conn, legacy);
    // Non-empty old snapshots require an explicit backfill and must stop before DDL.
    const [{ User_ID }] = await rows(conn, 'SELECT User_ID FROM User LIMIT 1');
    const [{ Book_ID }] = await rows(conn, 'SELECT Book_ID FROM Book LIMIT 1');
    await conn.query("INSERT INTO Recommendation_Session (Session_ID,User_ID,Profile_snapshot,Status) VALUES ('legacy',?,'{}','COMPLETE')", [User_ID]);
    await conn.query("INSERT INTO Bundle (Bundle_ID,Session_ID,User_ID,Status,Summary) VALUES ('legacy','legacy',?,'COMPLETE','{}')", [User_ID]);
    await conn.query("INSERT INTO Bundle_Item (Bundle_ID,Book_ID,Kind,Step_no,Price_vnd_snapshot) VALUES ('legacy',?,'INITIAL',1,100000)", [Book_ID]);
    const legacyBefore = await structure(conn, legacyName);
    await assert.rejects(executeScript(conn, upgrade), /historical duration missing/);
    assert.deepEqual(await structure(conn, legacyName), legacyBefore, 'failed preflight must not alter tables/views/triggers');
    await conn.query('ALTER TABLE Bundle_Item ADD COLUMN Estimated_minutes_snapshot INT UNSIGNED NULL');
    const nullableSchema = await structure(conn, legacyName);
    await assert.rejects(executeScript(conn, upgrade), /incomplete duration backfill/);
    assert.deepEqual(await structure(conn, legacyName), nullableSchema);
    // Deliberately different from current metadata: preserve explicitly recovered history.
    await conn.query("UPDATE Bundle_Item SET Estimated_minutes_snapshot=45 WHERE Bundle_ID='legacy'");
    const legacyTables = await baseTables(conn, legacyName);
    const legacyColumns = await snapshotColumns(conn, legacyName, legacyTables);
    const legacyData = await snapshot(conn, legacyName, legacyTables, legacyColumns);
    assert.deepEqual(await runMigrations(conn), expectedMigrations);
    const upgraded = await structure(conn, legacyName);
    assert.deepEqual(upgraded, schema, 'upgraded schema must match fresh installation');
    await executeScript(conn, upgrade);
    assert.deepEqual(await structure(conn, legacyName), upgraded);
    assert.deepEqual(await snapshot(conn, legacyName, legacyTables, legacyColumns), legacyData, 'upgrade preserves existing snapshots and business values even when columns are added');
    await exercise(conn);
    assert.deepEqual(await snapshot(conn, 'BookHubVN', liveTables), liveBefore, 'live database unchanged');
    console.log('PASS old draft -> consolidated 030, preflight/backfill guard, schema parity, rerun; live BookHubVN rows unchanged');
  } finally {
    await conn.changeUser({ database: 'information_schema' });
    for (const name of testNames) await conn.query(`DROP DATABASE ${safeName(name)}`);
    await conn.end();
  }
}
// Shared only by local integration tests; requiring this module never runs a migration.
module.exports = { executeScript, createFixture, snapshot, snapshotColumns, baseTables, safeName };
if (require.main === module && (!process.env.NODE_TEST_CONTEXT || process.env.LEARNING_INTEGRATION === '1')) {
  main().catch((error) => { console.error(error.message); process.exitCode = 1; });
} else if (require.main === module && process.env.NODE_TEST_CONTEXT) {
  require('node:test')('learning migration MySQL integration (run npm run test:integration)', { skip: true }, () => {});
}
