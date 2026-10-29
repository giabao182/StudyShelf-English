// Real HTTP + MySQL integration, isolated from the application database and server.
// --serve leaves this disposable fixture server available until Ctrl+C for manual checks.
const assert = require('node:assert/strict');
const http = require('node:http');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const mysql = require('mysql2/promise');
const { createAccessToken } = require('../src/services/tokenService');
const express = require('express');
const { executeScript, createFixture, snapshot, baseTables, safeName } = require('./learning-migration.test.cjs');

const backend = resolve(__dirname, '..');
const payload = (changes = {}) => ({
    levelMin: 'A2', levelMax: 'B1', goals: ['GENERAL'], skills: ['READING'],
    topics: ['SKIMMING_SCANNING'], stage: 'FOUNDATION', role: 'COURSEBOOK',
    estimatedMinutes: 600, language: 'EN', prerequisiteBookIds: [], isRecommendable: true,
    ...changes
});

function request(base, method, path, token, body) {
    return new Promise((resolveRequest, reject) => {
        const data = body === undefined ? undefined : JSON.stringify(body);
        const headers = {};
        if (token) headers.Authorization = `Bearer ${token}`;
        if (data !== undefined) { headers['Content-Type'] = 'application/json'; headers['Content-Length'] = Buffer.byteLength(data); }
        const req = http.request(`${base}${path}`, { method, headers }, res => {
            let text = '';
            res.setEncoding('utf8');
            res.on('data', part => { text += part; });
            res.on('end', () => {
                try { resolveRequest({ status: res.statusCode, body: JSON.parse(text) }); }
                catch { reject(new Error(`Non-JSON HTTP ${res.statusCode}: ${text.slice(0, 100)}`)); }
            });
        });
        req.setTimeout(15000, () => req.destroy(new Error('HTTP test timed out')));
        req.on('error', reject);
        if (data !== undefined) req.write(data);
        req.end();
    });
}

async function main() {
    const config = {
        host: process.env.LEARNING_TEST_DB_HOST || '127.0.0.1',
        port: Number(process.env.LEARNING_TEST_DB_PORT || 3307),
        user: process.env.LEARNING_TEST_DB_USER || 'root',
        password: process.env.LEARNING_TEST_DB_PASSWORD || 'bookhub_root_local',
        multipleStatements: true, charset: 'utf8mb4_unicode_ci'
    };
    const control = await mysql.createConnection(config);
    const created = [];
    let server, pool;
    try {
        const liveTables = await baseTables(control, 'BookHubVN');
        assert(liveTables.length > 0, 'BookHubVN baseline is missing');
        const liveBefore = await snapshot(control, 'BookHubVN', liveTables);
        const database = await createFixture(control, 'metadata', created);
        await executeScript(control, readFileSync(resolve(backend, 'migrations/030_learning.sql'), 'utf8'));
        const demoSource = readFileSync(resolve(backend, 'docker-demo-accounts.sql'), 'utf8');
        assert.equal((demoSource.match(/^USE BookHubVN;\r?$/gm) || []).length, 1, 'Review demo seed isolation if its schema header changes');
        const demo = demoSource.replace(/^USE BookHubVN;\r?$/gm, '');
        assert.doesNotMatch(demo, /\b(?:USE|CREATE\s+DATABASE|DROP\s+DATABASE|BookHubVN)\b/i);
        await executeScript(control, demo);
        // Set isolated DB settings BEFORE loading the actual pool/middleware/models.
        Object.assign(process.env, { DB_HOST: config.host, DB_PORT: String(config.port),
            DB_USER: config.user, DB_PASSWORD: config.password, DB_NAME: database,
            JWT_SECRET: 'isolated-metadata-test-secret-at-least-32-characters' });
        pool = require('../src/config/db');
        const model = require('../src/models/learningMetadataModel');
        const router = require('../src/routes/learningMetadataRoutes');
        const app = express();
        app.use(express.json());
        app.use('/api', require('../src/routes/authRoutes'));
        app.use('/api', router);
        const port = process.argv.includes('--serve') ? Number(process.env.LEARNING_TEST_HTTP_PORT || 0) : 0;
        server = await new Promise((yes, no) => {
            const listening = app.listen(port, '127.0.0.1', () => yes(listening));
            listening.once('error', no);
        });
        const base = `http://127.0.0.1:${server.address().port}/api`;
        const rows = async (sql, values) => (await control.query(sql, values))[0];
        const bookIds = (await rows('SELECT Book_ID FROM Book ORDER BY Book_ID LIMIT 8')).map(row => row.Book_ID);
        const [a, b, c, d, e, f] = bookIds;
        const route = id => `/admin/books/${id}/learning-metadata`;
        const addPath = async () => {
            await control.query("INSERT INTO Learning_Path (Path_ID,Goal_code,Target_level_code,Title) VALUES ('TEST_GENERAL','GENERAL','A2','Fixture path')");
            await control.query("INSERT INTO Learning_Path_Step (Step_ID,Path_ID,Step_order,Stage_code,Title) VALUES ('TEST_STEP','TEST_GENERAL',1,'FOUNDATION','Fixture step')");
            await control.query("INSERT INTO Learning_Path_Step_Skill VALUES ('TEST_STEP','READING')");
        };
        if (process.argv.includes('--serve')) {
            await model.saveBookMetadata(a, payload());
            await addPath();
            console.log(`Disposable metadata API: ${base}`);
            console.log(`Fixture book: ${a}; admin alice_n / Demo@123456; user hanh_h / Demo@123456`);
            console.log('Application BookHubVN is unchanged. Ctrl+C stops this server and removes its test DB.');
            await new Promise(yes => {
                const stop = () => { process.removeListener('SIGINT', stop); process.removeListener('SIGTERM', stop); yes(); };
                process.on('SIGINT', stop);
                process.on('SIGTERM', stop);
            });
            return;
        }
        let checks = 0;
        const check = async (name, work) => { await work(); checks++; console.log(`PASS ${name}`); };
        const adminLogin = await request(base, 'POST', '/login', null, { username: 'alice_n', password: 'Demo@123456' });
        const userLogin = await request(base, 'POST', '/login', null, { username: 'hanh_h', password: 'Demo@123456' });
        assert.equal(adminLogin.status, 200);
        assert.equal(userLogin.status, 200);
        const admin = adminLogin.body.token, user = userLogin.body.token;
        const legacyTables = (await baseTables(control, database)).filter(table => ![
            'Book_Learning_Metadata', 'Book_Learning_Goal', 'Book_Learning_Skill', 'Book_Learning_Topic', 'Book_Prerequisite',
            'Learning_Path', 'Learning_Path_Step', 'Learning_Path_Step_Skill'
        ].includes(table));
        const legacyBefore = await snapshot(control, database, legacyTables);

        await check('real login and DB-backed admin authorization on every private route', async () => {
            const [{ User_ID }] = await rows("SELECT User_ID FROM User WHERE Username='hanh_h'");
            const forgedFlag = createAccessToken(User_ID, true);
            for (const [method, path, body] of [
                ['GET', '/admin/learning/taxonomies'], ['GET', route(a)], ['PUT', route(a), payload()]
            ]) {
                assert.equal((await request(base, method, path, null, body)).status, 401);
                assert.equal((await request(base, method, path, 'invalid', body)).status, 401);
                assert.equal((await request(base, method, path, user, body)).status, 403);
                assert.equal((await request(base, method, path, forgedFlag, body)).status, 403);
            }
        });
        await check('public taxonomy hides unready goals; admin can see inactive TOEIC', async () => {
            const pub = await request(base, 'GET', '/learning/taxonomies');
            assert.equal(pub.status, 200);
            assert.deepEqual(pub.body.goals, []);
            assert.deepEqual(pub.body.languages.map(item => item.code), ['EN', 'EN_VI']);
            assert.deepEqual(pub.body.levels.map(item => item.code), ['A1', 'A2', 'B1', 'B2', 'C1']);
            const taxonomy = await request(base, 'GET', '/admin/learning/taxonomies', admin);
            assert.equal(taxonomy.status, 200);
            assert.deepEqual(taxonomy.body.goals.find(item => item.code === 'TOEIC').isActive, false);
        });
        await check('missing metadata is null; malformed and nonexistent books are distinguished', async () => {
            assert.deepEqual((await request(base, 'GET', route(a), admin)).body, { bookId: a, learning: null });
            assert.equal((await request(base, 'GET', route('bad'), admin)).status, 400);
            assert.equal((await request(base, 'GET', route('BOK999'), admin)).status, 404);
            assert.equal((await request(base, 'PUT', route('BOK999'), admin, payload())).status, 404);
        });
        await check('full replacement PUT is canonical/idempotent; optional fields reset to defaults', async () => {
            const input = payload({ goals: ['IELTS', 'GENERAL'], skills: ['READING', 'GRAMMAR'],
                topics: ['SKIMMING_SCANNING', 'BASIC_TENSES'], prerequisiteBookIds: [c, b] });
            const saved = await request(base, 'PUT', route(a), admin, input);
            assert.equal(saved.status, 200);
            assert.equal(saved.body.learning.estimatedMinutes, 600);
            assert.equal(saved.body.learning.isRecommendable, true);
            assert.deepEqual(saved.body.learning.goals, ['GENERAL', 'IELTS']);
            assert.deepEqual(saved.body.learning.skills, ['GRAMMAR', 'READING']);
            assert.deepEqual(saved.body.learning.topics, ['BASIC_TENSES', 'SKIMMING_SCANNING']);
            assert.deepEqual(saved.body.learning.prerequisiteBookIds, [b, c]);
            assert.deepEqual((await request(base, 'PUT', route(a), admin, input)).body, saved.body);
            assert.deepEqual((await request(base, 'GET', route(a), admin)).body, saved.body);
            const minimal = payload();
            delete minimal.topics; delete minimal.prerequisiteBookIds; delete minimal.isRecommendable;
            const replaced = await request(base, 'PUT', route(a), admin, minimal);
            assert.deepEqual(replaced.body.learning.topics, []);
            assert.deepEqual(replaced.body.learning.prerequisiteBookIds, []);
            assert.equal(replaced.body.learning.isRecommendable, true);
            await model.saveBookMetadata(a, payload());
        });
        await check('helper batches five SELECTs, omits missing rows, and preserves caller connection ownership', async () => {
            const conn = await pool.getConnection();
            await conn.beginTransaction();
            let calls = 0;
            const proxy = { query: (...args) => { calls++; return conn.query(...args); },
                commit: () => { throw new Error('Must not commit caller transaction'); },
                rollback: () => { throw new Error('Must not rollback caller transaction'); },
                release: () => { throw new Error('Must not release caller connection'); } };
            try {
                assert.equal((await model.getMetadataForBooks([], { connection: proxy })).size, 0);
                assert.equal(calls, 0);
                const one = await model.getMetadataForBooks([a], { connection: proxy });
                assert.equal(calls, 5);
                calls = 0;
                const many = await model.getMetadataForBooks([a, a, b, 'BOK999'], { connection: proxy });
                assert.equal(calls, 5);
                assert.deepEqual([...many.keys()], [a]);
                assert.deepEqual(many.get(a), one.get(a));
                // If helper committed, this rollback would fail to remove the row below.
                await conn.query(`INSERT INTO Book_Learning_Metadata
                    (Book_ID,Level_min,Level_max,Stage_code,Role_code,Estimated_minutes) VALUES (?,'A1','A2','FOUNDATION','WORKBOOK',10)`, [b]);
                const incomplete = await model.getMetadataForBooks([b], { connection: proxy });
                assert.deepEqual(incomplete.get(b).goals, []);
                assert.deepEqual(incomplete.get(b).skills, []);
                await conn.rollback();
                assert.equal((await model.getMetadataForBooks([b])).size, 0);
            } finally { await conn.rollback(); conn.release(); }
            await assert.rejects(model.getMetadataForBooks('BOK001'), error => error.status === 400);
            await assert.rejects(model.getMetadataForBooks(['BOK001 OR 1=1']), error => error.status === 400);
        });
        await check('public goal readiness requires metadata, active template, step and skill', async () => {
            assert.deepEqual((await model.getTaxonomies()).goals, []);
            await addPath();
            assert.deepEqual((await model.getTaxonomies()).goals.map(item => item.code), ['GENERAL']);
            await control.query("UPDATE Learning_Goal SET Is_active=0 WHERE Goal_code='GENERAL'");
            assert.deepEqual((await model.getTaxonomies()).goals, []);
            await control.query("UPDATE Learning_Goal SET Is_active=1 WHERE Goal_code='GENERAL'");
            await control.query("UPDATE Learning_Path SET Is_active=0 WHERE Path_ID='TEST_GENERAL'");
            assert.deepEqual((await model.getTaxonomies()).goals, []);
            await control.query("UPDATE Learning_Path SET Is_active=1 WHERE Path_ID='TEST_GENERAL'");
            await control.query("DELETE FROM Learning_Path_Step_Skill WHERE Step_ID='TEST_STEP'");
            assert.deepEqual((await model.getTaxonomies()).goals, []);
            await control.query("INSERT INTO Learning_Path_Step_Skill VALUES ('TEST_STEP','READING')");
            await model.saveBookMetadata(a, payload({ isRecommendable: false }));
            assert.deepEqual((await model.getTaxonomies()).goals, []);
            await model.saveBookMetadata(a, payload());
        });
        await check('field-level validation and forbidden price/stock never partially modify metadata', async () => {
            const before = await model.getBookMetadata(a);
            const invalid = [
                {}, [], payload({ levelMin: 'INVALID' }), payload({ levelMin: 'C1', levelMax: 'A1' }),
                payload({ estimatedMinutes: 0 }), payload({ estimatedMinutes: 1.5 }), payload({ estimatedMinutes: '60' }),
                payload({ language: 'VI' }), payload({ role: 'INVALID' }), payload({ stage: 'EXAM_PRACTICE' }),
                payload({ goals: [] }), payload({ goals: ['UNKNOWN'] }), payload({ skills: [] }),
                payload({ skills: ['READING', 'READING'] }), payload({ topics: ['BASIC_TENSES'] }),
                payload({ topics: ['UNKNOWN'] }), payload({ prerequisiteBookIds: [b, b] }),
                payload({ prerequisiteBookIds: ['BOK999'] }), payload({ prerequisiteBookIds: [a] }),
                payload({ isRecommendable: 'true' }), payload({ priceVnd: 1 }), payload({ stock: 1 })
            ];
            for (const body of invalid) {
                const response = await request(base, 'PUT', route(a), admin, body);
                assert.equal(response.status, 400, JSON.stringify(body));
                assert.equal(response.body.code, 'VALIDATION_ERROR');
                assert(response.body.details.length > 0);
                assert.equal(typeof response.body.details[0].field, 'string');
            }
            assert.throws(() => model.validateMetadataInput(null), error => error.status === 400);
            assert.deepEqual(await model.getBookMetadata(a), before);
            const reserved = await request(base, 'PUT', route(b), admin, payload({ goals: ['TOEIC'] }));
            assert.equal(reserved.status, 200);
            assert(!(await model.getTaxonomies()).goals.some(goal => goal.code === 'TOEIC'));
        });
        await check('cycle rejection covers direct, transitive and reachable legacy cycles', async () => {
            assert.equal((await request(base, 'PUT', route(c), admin, payload({ prerequisiteBookIds: [d] }))).status, 200);
            assert.equal((await request(base, 'PUT', route(d), admin, payload({ prerequisiteBookIds: [e] }))).status, 200);
            const cycle = await request(base, 'PUT', route(e), admin, payload({ prerequisiteBookIds: [c] }));
            assert.equal(cycle.status, 400);
            assert.equal(cycle.body.details[0].code, 'PREREQUISITE_CYCLE');
            await control.query('INSERT INTO Book_Prerequisite VALUES (?,?)', [e, d]);
            const legacyCycle = await request(base, 'PUT', route(f), admin, payload({ prerequisiteBookIds: [c] }));
            assert.equal(legacyCycle.status, 400);
            await control.query('DELETE FROM Book_Prerequisite WHERE Book_ID=?', [e]);
            for (const id of [c, d, e]) await model.saveBookMetadata(id, payload());
        });
        await check('concurrent A->B and B->A writes cannot commit a cycle', async () => {
            const responses = await Promise.all([
                request(base, 'PUT', route(c), admin, payload({ prerequisiteBookIds: [d] })),
                request(base, 'PUT', route(d), admin, payload({ prerequisiteBookIds: [c] }))
            ]);
            assert.deepEqual(responses.map(response => response.status).sort(), [200, 400]);
            assert.equal((await rows('SELECT * FROM v_book_prerequisite_cycles')).length, 0);
        });
        await check('failure after upsert/relationship changes rolls back the entire PUT', async () => {
            const before = await model.getBookMetadata(a);
            await control.query(`CREATE TRIGGER fixture_reject_skill BEFORE INSERT ON Book_Learning_Skill
                FOR EACH ROW BEGIN IF NEW.Skill_code='WRITING' THEN
                SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Fixture failure'; END IF; END`);
            try {
                const failed = await request(base, 'PUT', route(a), admin,
                    payload({ goals: ['IELTS'], skills: ['WRITING'], topics: [], estimatedMinutes: 777 }));
                assert.equal(failed.status, 500);
                assert.equal(failed.body.code, 'INTERNAL_ERROR');
                assert.deepEqual(await model.getBookMetadata(a), before);
            } finally { await control.query('DROP TRIGGER fixture_reject_skill'); }
        });
        await check('owned read transaction does not mix metadata and relations across a concurrent commit', async () => {
            const before = (await model.getBookMetadata(a)).learning;
            const originalGet = pool.getConnection.bind(pool);
            const conn = await originalGet();
            const originalQuery = conn.query.bind(conn);
            let injected = false;
            conn.query = async (sql, values) => {
                const result = await originalQuery(sql, values);
                if (!injected && sql.includes('FROM Book_Learning_Metadata')) {
                    injected = true;
                    await model.saveBookMetadata(a, payload({ goals: ['IELTS'], skills: ['GRAMMAR'], topics: ['BASIC_TENSES'], estimatedMinutes: 777 }));
                }
                return result;
            };
            const originalFactory = pool.getConnection;
            pool.getConnection = async () => { pool.getConnection = originalFactory; return conn; };
            try {
                const during = await model.getMetadataForBooks([a]);
                assert(injected);
                assert.deepEqual(during.get(a), before);
            } finally { pool.getConnection = originalFactory; conn.query = originalQuery; }
            assert.equal((await model.getBookMetadata(a)).learning.estimatedMinutes, 777);
        });
        await check('legacy tables/price/stock and live application database remain unchanged', async () => {
            // Exclude fixture-owned path rows; all commerce/auth/taxonomy data must match.
            assert.deepEqual(await snapshot(control, database, legacyTables), legacyBefore);
            assert.deepEqual(await snapshot(control, 'BookHubVN', liveTables), liveBefore);
        });
        console.log(`PASS ${checks} metadata integration groups; disposable HTTP server ${base}; no live database writes`);
    } finally {
        if (server) await new Promise((yes, no) => server.close(error => error ? no(error) : yes()));
        if (pool) await pool.end();
        await control.changeUser({ database: 'information_schema' });
        for (const name of created) await control.query(`DROP DATABASE ${safeName(name)}`);
        await control.end();
    }
}
if (require.main === module && (!process.env.NODE_TEST_CONTEXT || process.env.LEARNING_INTEGRATION === '1')) {
    main().catch(error => { console.error(error.stack || error.message); process.exitCode = 1; });
} else if (require.main === module && process.env.NODE_TEST_CONTEXT) {
    require('node:test')('metadata HTTP/MySQL integration (run npm run test:integration)', { skip: true }, () => {});
}
