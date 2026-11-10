const test = require('node:test');
const assert = require('node:assert/strict');
const analyticsController = require('../src/controllers/analyticsController');

function createMockResponse() {
    return {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(payload) {
            this.body = payload;
            return this;
        },
    };
}

test('PHONG-19: Analytics Controller Unit Tests', async (t) => {
    await t.test('recordEvent rejects unauthenticated request', async () => {
        const req = { user: null, body: { eventType: 'SURVEY_COMPLETED', requestId: 'req-1' } };
        const res = createMockResponse();

        await analyticsController.recordEvent(req, res);

        assert.equal(res.statusCode, 401);
        assert.match(res.body.error, /đăng nhập/i);
    });

    await t.test('recordEvent rejects invalid eventType', async () => {
        const req = { user: { id: 1 }, body: { eventType: 'INVALID_TYPE', requestId: 'req-1' } };
        const res = createMockResponse();

        await analyticsController.recordEvent(req, res);

        assert.equal(res.statusCode, 400);
        assert.match(res.body.error, /eventType không hợp lệ/i);
    });

    await t.test('recordEvent rejects missing requestId', async () => {
        const req = { user: { id: 1 }, body: { eventType: 'SURVEY_COMPLETED', requestId: '' } };
        const res = createMockResponse();

        await analyticsController.recordEvent(req, res);

        assert.equal(res.statusCode, 400);
        assert.match(res.body.error, /requestId/i);
    });

    await t.test('getFunnelMetrics returns expected metrics schema and calculations', async () => {
        const db = require('../src/config/db');
        const origQuery = db.query;

        // Mock DB query responses
        db.query = async (sql) => {
            if (sql.includes('FROM Recommendation_Event')) {
                return [[
                    { Event_Type: 'SURVEY_COMPLETED', unique_actions: 10, unique_users: 8 },
                    { Event_Type: 'RECOMMENDATION_GENERATED', unique_actions: 8, unique_users: 7 },
                    { Event_Type: 'BUNDLE_ACCEPTED', unique_actions: 4, unique_users: 4 },
                ]];
            }
            if (sql.includes('FROM `Order` O')) {
                return [[
                    { attributed_orders: 2, attributed_buyers: 2, total_attributed_revenue_vnd: 500000 },
                ]];
            }
            return [[]];
        };

        try {
            const req = { user: { id: 1 } };
            const res = createMockResponse();

            await analyticsController.getFunnelMetrics(req, res);

            assert.equal(res.statusCode, 200);
            assert.equal(res.body.funnel.surveysCompleted, 10);
            assert.equal(res.body.funnel.recommendationsGenerated, 8);
            assert.equal(res.body.funnel.bundlesAccepted, 4);
            assert.equal(res.body.funnel.ordersAttributed, 2);
            assert.equal(res.body.funnel.attributedRevenueVnd, 500000);

            // Conversion rates:
            // generationRate: 8 / 10 * 100 = 80.0%
            // acceptanceRate: 4 / 8 * 100 = 50.0%
            // purchaseConversionRate: 2 / 4 * 100 = 50.0%
            // overallConversionRate: 2 / 8 * 100 = 25.0%
            assert.equal(res.body.conversionRates.generationRate, 80.0);
            assert.equal(res.body.conversionRates.acceptanceRate, 50.0);
            assert.equal(res.body.conversionRates.purchaseConversionRate, 50.0);
            assert.equal(res.body.conversionRates.overallConversionRate, 25.0);
            assert.match(res.body.attributionModel, /source_bundle_id/);
        } finally {
            db.query = origQuery;
        }
    });
});

test('client cannot fabricate survey or generation success, even with arbitrary IDs', async () => {
    for (const eventType of ['SURVEY_COMPLETED', 'RECOMMENDATION_GENERATED']) {
        const response = createMockResponse();
        await analyticsController.recordEvent({ user: { id: 'USR001' }, body: { eventType, requestId: 'fabricated' } }, response);
        assert.equal(response.statusCode, 400);
        assert.equal(response.body.code, 'SERVER_RECORDED_EVENT');
    }
});

test('acceptance requires a matching owned session/bundle and deduplicates different client keys', async () => {
    const db = require('../src/config/db'), original = db.query;
    const bundleId = '00000000-0000-4000-8000-000000000001';
    const sessionId = '00000000-0000-4000-8000-000000000002';
    const seen = new Set();
    let owned = false;
    db.query = async (sql, values) => {
        if (sql.includes('FROM Bundle B')) {
            assert.deepEqual(values, [bundleId, 'USR001', sessionId]);
            return [owned ? [{ Bundle_ID: bundleId }] : []];
        }
        if (sql.includes('INSERT INTO Recommendation_Event')) {
            const key = values[4];
            const duplicate = seen.has(key); seen.add(key);
            assert.equal(key, `accept-${bundleId}`);
            return [{ affectedRows: duplicate ? 0 : 1 }];
        }
        throw new Error('Unexpected analytics SQL');
    };
    try {
        const send = async body => { const r = createMockResponse(); await analyticsController.recordEvent({ user: { id: 'USR001' }, body: { eventType: 'BUNDLE_ACCEPTED', requestId: 'client-key', ...body } }, r); return r; };
        assert.equal((await send({})).statusCode, 400);
        assert.equal((await send({ bundleId, sessionId })).statusCode, 403);
        owned = true;
        assert.equal((await send({ bundleId, sessionId, requestId: 'first-key' })).statusCode, 200);
        assert.equal((await send({ bundleId, sessionId, requestId: 'another-key' })).statusCode, 200);
        assert.equal(seen.size, 1);
    } finally { db.query = original; }
});

