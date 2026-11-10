const test = require('node:test');
const assert = require('node:assert/strict');
const db = require('../src/config/db');
const bundleModel = require('../src/models/bundleModel');
const bundleService = require('../src/services/bundleService');

test('generation events commit with the actual recommendation and roll back on event write failure', async () => {
    const original = { getConnection: db.getConnection, loadCatalog: bundleModel.loadCatalog,
        createRecommendationSession: bundleModel.createRecommendationSession };
    const profile = { goal: 'GENERAL', level: 'A2', skills: ['READING'], language: 'EN', budgetVnd: 200000,
        availableDays: 60, dailyMinutes: 30, completedBookIds: [] };
    let failEvent = false;
    const calls = [];
    db.getConnection = async () => ({ beginTransaction: async () => calls.push('begin'),
        commit: async () => calls.push('commit'), rollback: async () => calls.push('rollback'), release() {},
        query: async (sql, values) => {
            assert.match(sql, /INSERT INTO Recommendation_Event/);
            assert.deepEqual(values.slice(0, 5), ['USR001', 'RECOMMENDATION_GENERATED', 'session', null, 'generation-session']);
            calls.push('event');
            if (failEvent) throw new Error('event write failed');
            return [{ affectedRows: 1 }];
        } });
    bundleModel.loadCatalog = async () => [];
    bundleModel.createRecommendationSession = async (userId, dto, result) => {
        calls.push('session');
        assert.equal(result.status, 'NONE');
        return { sessionId: 'session', bundleId: null, status: 'NONE', result };
    };
    try {
        assert.equal((await bundleService.generateBundle('USR001', profile)).status, 'NONE');
        assert.deepEqual(calls, ['begin', 'session', 'event', 'commit']);
        calls.length = 0; failEvent = true;
        await assert.rejects(bundleService.generateBundle('USR001', profile), /event write failed/);
        assert.deepEqual(calls, ['begin', 'session', 'event', 'rollback']);
    } finally {
        db.getConnection = original.getConnection;
        bundleModel.loadCatalog = original.loadCatalog;
        bundleModel.createRecommendationSession = original.createRecommendationSession;
    }
});
