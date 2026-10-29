const test = require('node:test');
const assert = require('node:assert/strict');
const { createCatalogService, parseFilters, validateBook } = require('../src/services/catalogService');
const { referenceValues, createReferenceService } = require('../src/services/catalogReferenceService');

function fixture({ failOn = '', rows = [{ Book_ID: 'BOK001', Price: '180000.00', Stock_quantity: 3, Status: 'active', Title: 'Grammar' }] } = {}) {
    const calls = []; let commits = 0; let rollbacks = 0; let releases = 0;
    const query = async (sql, params = []) => {
        calls.push({ sql, params });
        if (failOn && sql.includes(failOn)) throw Object.assign(new Error('fixture failure'), { code: 'ER_NO_REFERENCED_ROW_2' });
        if (sql.startsWith('SELECT B.*')) return [rows];
        if (sql.startsWith('SELECT BA.Book_ID')) return [[{ Book_ID: 'BOK001', Author_ID: 'AUT001', Name: 'Alex Reader' }]];
        if (sql.startsWith('SELECT BC.Book_ID')) return [[{ Book_ID: 'BOK001', Category_ID: 'CAT001', Name: 'English' }]];
        if (sql.startsWith('SELECT Book_ID FROM Book')) return [[{ Book_ID: 'BOK001' }]];
        if (sql.startsWith('SELECT Author_ID FROM Author')) return [[{ Author_ID: 'AUT001' }]];
        return [{ affectedRows: 1 }];
    };
    const connection = { query, beginTransaction: async () => {}, commit: async () => { commits++; }, rollback: async () => { rollbacks++; }, release: () => { releases++; } };
    return { db: { query, getConnection: async () => connection }, calls, state: () => ({ commits, rollbacks, releases }) };
}
const bookInput = { title: 'Grammar', isbn: '9780000000001', price: 180000, stock_quantity: 3, authors: ['AUT001'], categories: ['CAT001'] };
const taxonomy = {
    goals: [{ code: 'GENERAL', isActive: true }, { code: 'IELTS', isActive: true }],
    skills: [{ code: 'GRAMMAR' }],
    levels: ['A1', 'A2', 'B1', 'B2', 'C1'].map((code, rank) => ({ code, rank })),
    languages: [{ code: 'EN' }, { code: 'EN_VI' }],
};

test('query rejects invalid prices, nested inputs and arbitrary sort SQL', () => {
    for (const input of [{ goal: 'unknown' }, { skill: 'unknown' }, { language: 'unknown' }]) assert.throws(() => parseFilters(input), { code: 'INVALID_INPUT' });
    for (const input of [{ minPrice: '-1' }, { minPrice: '1.5' }, { minPrice: '200', maxPrice: '100' }, { search: {} }, { inStock: 'yes' }, { sort: 'Price; DROP TABLE Book' }, { sort: ['price_asc'] }, { level: 'beginner' }]) assert.throws(() => parseFilters(input), { code: 'INVALID_INPUT' });
    assert.deepEqual(parseFilters({ minPrice: '0', maxPrice: '200000', sort: 'price_asc', inStock: 'true' }), { minPrice: 0, maxPrice: 200000, sort: 'price_asc', inStock: true });
});
test('book validation rejects negative/fractional money, invalid references and active content URLs', () => {
    for (const change of [{ price: -1 }, { price: 1.2 }, { stock_quantity: -2 }, { stock_quantity: true }, { authors: [] }, { authors: [''] }, { status: 'deleted' }, { publication_date: '2026-02-30' }, { cover_url: 'javascript:alert(1)' }, { cover_url: '//example.com/x' }]) assert.throws(() => validateBook({ ...bookInput, ...change }, true));
    assert.equal(validateBook({ ...bookInput, price: 0, cover_url: '/books/cover.webp' }, true).price, 0);
    assert.deepEqual(validateBook({ ...bookInput, authors: ['AUT001','AUT001'] }, true).authors, ['AUT001']);
});
test('editing descriptions cannot overwrite stock or accept arbitrary update fields', () => {
    assert.throws(() => validateBook({ title: 'New title', stock_quantity: 10 }), { code: 'STOCK_UPDATE_REQUIRED', status: 409 });
    assert.throws(() => validateBook({ isAdmin: true }), { code: 'INVALID_INPUT' });
    assert.deepEqual(validateBook({ description: 'New description', isAdmin: true }), { description: 'New description' });
});
test('public catalog enforces active status and parameterizes search, price and category together', async () => {
    const f = fixture(); const service = createCatalogService({ db: f.db });
    const rows = await service.list({ search: "reader%' OR 1=1 --", minPrice: '100', maxPrice: '200000', category: 'CAT001', sort: 'price_asc', inStock: 'true', includeHidden: 'true' });
    const query = f.calls[0];
    assert.match(query.sql, /B.Status = 'active'/); assert.match(query.sql, /B.Price >= \?/); assert.match(query.sql, /B.Stock_quantity > 0/);
    assert.match(query.sql, /ORDER BY B.Price ASC, B.Book_ID ASC/); assert.ok(!query.sql.includes('OR 1=1 --'));
    assert.equal(query.params[0], "%reader!%' OR 1=1 --%"); assert.equal(query.params.at(-1), 'CAT001');
    assert.equal(rows[0].Price, 180000); assert.deepEqual(rows[0].Author_IDs, ['AUT001']); assert.deepEqual(rows[0].Categories, ['English']);
});
test('admin catalog can include hidden books only through the server option', async () => {
    const f = fixture(); await createCatalogService({ db: f.db }).list({}, { admin: true });
    assert.match(f.calls[0].sql, /WHERE 1=1/);
});
test('public detail includes both active-status and book-ID conditions; missing book is 404', async () => {
    const f = fixture({ rows: [] }); const service = createCatalogService({ db: f.db });
    await assert.rejects(service.get('BOK404'), { status: 404 });
    assert.match(f.calls[0].sql, /B.Status = 'active' AND B.Book_ID = \?/); assert.equal(f.calls[0].params[0], 'BOK404');
});
test('learning filters report an unavailable integration instead of fabricating metadata', async () => {
    const f = fixture(); const service = createCatalogService({ db: f.db });
    await assert.rejects(service.list({ goal: 'IELTS' }), { code: 'LEARNING_METADATA_UNAVAILABLE', status: 503 });
    assert.equal(f.calls.length, 0); assert.equal(service.capabilities().learningMetadata, false);
});
test('metadata integration combines goal, skill, level and language without losing authors', async () => {
    const f = fixture();
    const service = createCatalogService({ db: f.db, taxonomyReader: async () => taxonomy, metadataReader: async ids => new Map([[ids[0], { goals: ['GENERAL'], skills: ['GRAMMAR'], levelMin: 'A1', levelMax: 'B1', language: 'EN' }]]) });
    const result = await service.list({ goal: 'GENERAL', skill: 'GRAMMAR', level: 'A2', language: 'EN' });
    assert.equal(result.length, 1); assert.equal(result[0].Authors[0], 'Alex Reader');
    assert.equal((await service.list({ goal: 'IELTS' })).length, 0);
    assert.equal((await service.list({ level: 'C1' })).length, 0);
});

test('catalog accepts canonical EN_VI metadata and does not pass a pool as a transaction', async () => {
    const f = fixture(); let args;
    const service = createCatalogService({ db: f.db, taxonomyReader: async () => taxonomy, metadataReader: async (...received) => {
        args = received;
        return new Map([['BOK001', { goals: ['GENERAL'], skills: ['GRAMMAR'], levelMin: 'A1', levelMax: 'B1', language: 'EN_VI' }]]);
    } });
    assert.equal((await service.list({ language: 'EN_VI' })).length, 1);
    assert.deepEqual(args, [['BOK001']]);
    for (const query of [{ language: 'BILINGUAL' }, { language: 'VI' }, { level: 'C2' }, { goal: 'TOEIC' }]) {
        await assert.rejects(service.list(query), { code: 'INVALID_INPUT' });
    }
});

test('catalog checks goal readiness using public taxonomy before querying books', async () => {
    const f = fixture();
    const service = createCatalogService({ db: f.db, metadataReader: async () => new Map(), taxonomyReader: async () => ({ goals: [] }) });
    await assert.rejects(service.list({ goal: 'GENERAL' }), { status: 400, code: 'INVALID_INPUT' });
    assert.equal(f.calls.length, 0);
});

test('ready goals and supported skill/level/language filters work together', async () => {
    const f = fixture();
    const service = createCatalogService({ db: f.db,
        taxonomyReader: async () => taxonomy,
        metadataReader: async () => new Map([['BOK001', { goals: ['GENERAL'], skills: ['GRAMMAR'], levelMin: 'A1', levelMax: 'B1', language: 'EN_VI' }]]),
    });
    assert.equal((await service.list({ goal: 'GENERAL', skill: 'GRAMMAR', level: 'A2', language: 'EN_VI', minPrice: 100000 })).length, 1);
});

test('catalog uses shared taxonomy codes and level ranks rather than a separate enum', async () => {
    const f = fixture();
    const shared = { ...taxonomy, goals: [{ code: 'NEW_GOAL', isActive: true }],
        levels: [{ code: 'LOW', rank: 10 }, { code: 'MID', rank: 20 }, { code: 'HIGH', rank: 30 }] };
    const service = createCatalogService({ db: f.db, taxonomyReader: async () => shared,
        metadataReader: async () => new Map([['BOK001', { goals: ['NEW_GOAL'], levelMin: 'LOW', levelMax: 'MID' }]]) });
    assert.equal((await service.list({ goal: 'NEW_GOAL', level: 'MID' })).length, 1);
    assert.equal((await service.list({ level: 'HIGH' })).length, 0);
    shared.levels[1].rank = NaN;
    await assert.rejects(service.list({ level: 'MID' }), { status: 503, code: 'LEARNING_TAXONOMY_UNAVAILABLE' });
});

test('learning filters require the shared taxonomy reader as well as metadata', async () => {
    const f = fixture();
    const service = createCatalogService({ db: f.db, metadataReader: async () => new Map() });
    assert.equal(service.capabilities().learningMetadata, false);
    await assert.rejects(service.list({ language: 'EN_VI' }), { status: 503 });
    assert.equal(f.calls.length, 0);
});
test('archive uses a status update and never deletes orders, reviews or books', async () => {
    const f = fixture(); await createCatalogService({ db: f.db }).archive('BOK001');
    assert.ok(f.calls.some(call => call.sql === 'UPDATE Book SET Status = ? WHERE Book_ID = ?' && call.params[0] === 'hidden'));
    assert.ok(f.calls.every(call => !/DELETE|DROP/i.test(call.sql)));
    assert.deepEqual(f.state(), { commits: 1, rollbacks: 0, releases: 1 });
});
test('create obtains the book by its unique ISBN and commits relationships together', async () => {
    const f = fixture(); const result = await createCatalogService({ db: f.db }).create(bookInput);
    assert.equal(result.bookId, 'BOK001'); assert.ok(f.calls.some(call => call.sql === 'SELECT Book_ID FROM Book WHERE ISBN = ?'));
    assert.ok(f.calls.some(call => call.sql.startsWith('INSERT INTO Book_Author')));
    assert.ok(f.calls.every(call => !/ORDER BY.*LIMIT 1/.test(call.sql)));
    assert.deepEqual(f.state(), { commits: 1, rollbacks: 0, releases: 1 });
});
test('invalid relationship rolls back the entire create and releases the connection', async () => {
    const f = fixture({ failOn: 'INSERT INTO Book_Author' });
    await assert.rejects(createCatalogService({ db: f.db }).create(bookInput));
    assert.deepEqual(f.state(), { commits: 0, rollbacks: 1, releases: 1 });
});
test('stock changes delegate to the commerce service with the same transaction', async () => {
    const f = fixture(); let received;
    const service = createCatalogService({ db: f.db, adjustStock: async (...args) => { received = args; } });
    await service.stock('BOK001', { delta: -2, reason: 'Kiểm kê' });
    assert.deepEqual(received.slice(0, 2), ['BOK001', -2]); assert.ok(received[2].connection); assert.equal(received[2].reason, 'Kiểm kê');
    await assert.rejects(service.stock('BOK001', { delta: true, reason: 'No' }), { code: 'INVALID_INPUT' });
    await assert.rejects(createCatalogService({ db: f.db }).stock('BOK001', { delta: 1, reason: 'New stock' }), { code: 'STOCK_ADJUSTMENT_UNAVAILABLE' });
});
test('reference validation rejects invalid author years and category levels', () => {
    assert.throws(() => referenceValues('authors', { first_name: 'Alex', last_name: '', yob: 3000 }));
    assert.throws(() => referenceValues('authors', { first_name: 'Alex', last_name: 'Reader', yob: 3000 }));
    assert.throws(() => referenceValues('categories', { name: 'English', level: 0 }));
    assert.deepEqual(referenceValues('categories', { name: ' English ', level: '2', isAdmin: true }), { name: 'English', level: 2 });
});
test('reference deletes preserve FK errors instead of cascading into book data', async () => {
    const service = createReferenceService({ query: async () => { throw Object.assign(new Error('in use'), { code: 'ER_ROW_IS_REFERENCED_2' }); } }, 'authors');
    await assert.rejects(service.remove('AUT001'), { code: 'ER_ROW_IS_REFERENCED_2' });
});
