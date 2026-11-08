const test = require('node:test');
const assert = require('node:assert/strict');
const authController = require('../src/controllers/authController');
const { createPasswordResetToken } = require('../src/services/tokenService');
const db = require('../src/config/db');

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

test('authController resetPassword rollback on failure', async (t) => {
    process.env.JWT_SECRET = 'test-only-random-secret-long-enough-for-jwt';
    const originalQuery = db.query;

    await t.test('releases token claim on DB error so user can retry', async () => {
        const token = createPasswordResetToken('USR001');
        let failDb = true;

        db.query = async (sql, params) => {
            if (failDb && sql.includes('UPDATE User SET Encrypted_password')) {
                throw new Error('Simulated database connection failure');
            }
            return [{ affectedRows: 1 }, []];
        };

        // Attempt 1: Fails with DB error -> should return 500 without crashing with ReferenceError
        const res1 = createMockResponse();
        await authController.resetPassword({
            body: { token, newPassword: 'newPassword123' }
        }, res1);

        assert.equal(res1.statusCode, 500);
        assert.equal(res1.body.error, 'Lỗi server khi cập nhật mật khẩu.');

        // Attempt 2: Retry with DB recovered -> should NOT be blocked by 400 (token claimed)
        failDb = false;
        const res2 = createMockResponse();
        await authController.resetPassword({
            body: { token, newPassword: 'newPassword123' }
        }, res2);

        assert.equal(res2.statusCode, 200);
        assert.equal(res2.body.success, true);
    });

    db.query = originalQuery;
});
