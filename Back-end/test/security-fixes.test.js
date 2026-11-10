const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const userController = require('../src/controllers/userController');
const authController = require('../src/controllers/authController');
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

test('P2-01: userController.updateUserProfile password validation', async (t) => {
    await t.test('rejects passwords shorter than 6 characters', async () => {
        const req = {
            user: { id: 'USR001' },
            body: { password: '123' },
        };
        const res = createMockResponse();
        await userController.updateUserProfile(req, res);

        assert.equal(res.statusCode, 400);
        assert.equal(res.body.error, 'Mật khẩu mới phải có ít nhất 6 ký tự.');
    });

    await t.test('rejects passwords longer than 72 bytes', async () => {
        const req = {
            user: { id: 'USR001' },
            body: { password: 'a'.repeat(73) },
        };
        const res = createMockResponse();
        await userController.updateUserProfile(req, res);

        assert.equal(res.statusCode, 400);
        assert.equal(res.body.error, 'Mật khẩu quá dài (tối đa 72 byte).');
    });
});

test('P1-01: userController.createUserByAdmin privilege escalation protection', async (t) => {
    const originalGetConnection = db.getConnection;

    await t.test('blocks UserManager (level 1) from creating SuperAdmin (level 3)', async () => {
        let rolledBack = false;
        let committed = false;

        db.getConnection = async () => ({
            beginTransaction: async () => {},
            commit: async () => { committed = true; },
            rollback: async () => { rolledBack = true; },
            release: () => {},
            query: async (sql, params) => {
                if (sql.includes('INSERT INTO User')) return [{ affectedRows: 1 }];
                if (sql.includes('SELECT User_ID FROM User')) return [[{ User_ID: 'USR999' }]];
                if (sql.includes('SELECT Role_ID FROM Role')) return [[{ Role_ID: 1 }]];
                if (sql.includes('SELECT CAST(IFNULL(Approval_authority')) {
                    // Requester is UserManager with level 1
                    return [[{ requesterLevel: 1 }]];
                }
                return [[]];
            },
        });

        const req = {
            user: { id: 'USR_MGR_01' },
            body: {
                username: 'newadmin',
                password: 'password123',
                email: 'admin@test.com',
                role: 'SuperAdmin',
            },
        };
        const res = createMockResponse();
        await userController.createUserByAdmin(req, res);

        assert.equal(res.statusCode, 403);
        assert.equal(rolledBack, true);
        assert.equal(committed, false);
        assert.match(res.body.error, /không có quyền tạo hoặc gán vai trò quản trị/);
    });

    await t.test('blocks UserManager (level 1) from creating another UserManager (level 1)', async () => {
        let rolledBack = false;

        db.getConnection = async () => ({
            beginTransaction: async () => {},
            commit: async () => {},
            rollback: async () => { rolledBack = true; },
            release: () => {},
            query: async (sql, params) => {
                if (sql.includes('INSERT INTO User')) return [{ affectedRows: 1 }];
                if (sql.includes('SELECT User_ID FROM User')) return [[{ User_ID: 'USR999' }]];
                if (sql.includes('SELECT Role_ID FROM Role')) return [[{ Role_ID: 2 }]];
                if (sql.includes('SELECT CAST(IFNULL(Approval_authority')) {
                    // Requester level 1
                    return [[{ requesterLevel: 1 }]];
                }
                return [[]];
            },
        });

        const req = {
            user: { id: 'USR_MGR_01' },
            body: {
                username: 'newmgr',
                password: 'password123',
                email: 'mgr@test.com',
                role: 'UserManager',
            },
        };
        const res = createMockResponse();
        await userController.createUserByAdmin(req, res);

        assert.equal(res.statusCode, 403);
        assert.equal(rolledBack, true);
    });

    await t.test('allows SuperAdmin (level 3) to create a UserManager (level 1)', async () => {
        let committed = false;
        let insertedAdmin = false;

        db.getConnection = async () => ({
            beginTransaction: async () => {},
            commit: async () => { committed = true; },
            rollback: async () => {},
            release: () => {},
            query: async (sql, params) => {
                if (sql.includes('INSERT INTO User')) return [{ affectedRows: 1 }];
                if (sql.includes('SELECT User_ID FROM User')) return [[{ User_ID: 'USR999' }]];
                if (sql.includes('SELECT Role_ID FROM Role')) return [[{ Role_ID: 2 }]];
                if (sql.includes('SELECT CAST(IFNULL(Approval_authority')) {
                    // Requester is SuperAdmin with level 3
                    return [[{ requesterLevel: 3 }]];
                }
                if (sql.includes('INSERT INTO Administrator')) {
                    insertedAdmin = true;
                    return [{ affectedRows: 1 }];
                }
                return [[]];
            },
        });

        const req = {
            user: { id: 'USR_SUPER' },
            body: {
                username: 'newmgr2',
                password: 'password123',
                email: 'mgr2@test.com',
                role: 'UserManager',
            },
        };
        const res = createMockResponse();
        await userController.createUserByAdmin(req, res);

        assert.equal(res.statusCode, 201);
        assert.equal(committed, true);
        assert.equal(insertedAdmin, true);
    });

    db.getConnection = originalGetConnection;
});

test('P1-02: authController OTP attempt limiting and brute force defense', async (t) => {
    const originalQuery = db.query;
    const originalGetConnection = db.getConnection;
    db.getConnection = require('./helpers/passwordResetDatabase.cjs').createResetDatabase().getConnection;
    const previousSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = 'test-only-security-fixes-secret-that-is-long-enough-for-jwt';

    await t.test('verifyResetCode rejects after 5 failed attempts with 429', async () => {
        const testEmail = 'bruteforce_test@example.com';
        db.query = async (sql, params) => {
            if (sql.includes('SELECT User_ID')) {
                return [[{
                    User_ID: 'USR_TEST_BF',
                    Username: 'bftest',
                    Email: testEmail,
                    First_name: 'BF',
                }]];
            }
            return [[]];
        };

        // Step 1: Trigger forgotPassword to register OTP in memory
        const forgotRes = createMockResponse();
        await authController.forgotPassword({
            body: { identifier: testEmail }
        }, forgotRes);
        assert.equal(forgotRes.statusCode, 200);

        // Step 2: Attempt wrong OTP 4 times -> should return 400 with remaining attempts
        for (let i = 1; i <= 4; i++) {
            const res = createMockResponse();
            await authController.verifyResetCode({
                body: { email: testEmail, otp: '000000' }
            }, res);
            assert.equal(res.statusCode, 400);
            assert.match(res.body.error, new RegExp(`còn ${5 - i} lần thử`));
        }

        // Step 3: Attempt 5th wrong OTP -> should return 429 (rate limited) and invalidate record
        const res5 = createMockResponse();
        await authController.verifyResetCode({
            body: { email: testEmail, otp: '000000' }
        }, res5);
        assert.equal(res5.statusCode, 429);
        assert.match(res5.body.error, /quá số lần cho phép/);

        // Step 4: Subsequent call -> OTP record was cleared, returns 400 (not found/expired)
        const res6 = createMockResponse();
        await authController.verifyResetCode({
            body: { email: testEmail, otp: '000000' }
        }, res6);
        assert.equal(res6.statusCode, 429);
    });

    db.query = originalQuery;
    db.getConnection = originalGetConnection;
    if (previousSecret !== undefined) {
        process.env.JWT_SECRET = previousSecret;
    } else {
        delete process.env.JWT_SECRET;
    }
});

