const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const test = require('node:test');
const db = require('../../src/config/db');
const { checkHierarchy, checkPermission, verifyToken } = require('../../src/middleWare/authMiddleware');
const {
    createAccessToken,
    createPasswordResetToken,
} = require('../../src/services/tokenService');

const secret = 'auth-regression-test-secret-that-is-long-enough';

async function authenticate(authorization) {
    const req = { headers: { authorization } };
    const response = {
        statusCode: null,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        },
    };
    let nextCalled = false;
    await verifyToken(req, response, () => { nextCalled = true; });
    return { req, response, nextCalled };
}

test('access-token middleware rejects missing, malformed, reset, expired, and tampered tokens', async () => {
    const previousSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = secret;
    try {
        const valid = createAccessToken('USR001', false);
        const reset = createPasswordResetToken('USR001');
        const expired = jwt.sign(
            { id: 'USR001', tokenType: 'access' },
            secret,
            {
                expiresIn: -1,
                issuer: 'studyshelf-english',
                audience: 'studyshelf-api',
            }
        );

        for (const header of [
            undefined,
            'Basic token',
            `Bearer ${reset}`,
            `Bearer ${expired}`,
            `Bearer ${valid}tampered`,
        ]) {
            const { response, nextCalled } = await authenticate(header);
            assert.equal(response.statusCode, 401);
            assert.equal(nextCalled, false);
        }

        const accepted = await authenticate(`Bearer ${valid}`);
        assert.equal(accepted.nextCalled, true);
        assert.equal(accepted.req.user.id, 'USR001');
        assert.equal(accepted.req.user.isAdmin, false);
    } finally {
        if (previousSecret === undefined) delete process.env.JWT_SECRET;
        else process.env.JWT_SECRET = previousSecret;
    }
});

test('permission middleware rejects buyers and hierarchy checks reject self or higher-level targets', async t => {
    const originalQuery = db.query;
    const makeResponse = () => ({
        statusCode: null,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        },
    });

    try {
        await t.test('buyer cannot use an administrator mutation', async () => {
            db.query = async () => [[{ Role_name: 'Buyer' }], []];
            const req = { user: { id: 'USR001' } };
            const response = makeResponse();
            let nextCalled = false;
            await checkPermission(['SuperAdmin'])(req, response, () => { nextCalled = true; });
            assert.equal(response.statusCode, 403);
            assert.equal(nextCalled, false);
        });

        await t.test('permitted administrator role is normalized and accepted', async () => {
            db.query = async () => [[{ Role_name: 'SuperAdmin' }], []];
            const req = { user: { id: 'USR001' } };
            const response = makeResponse();
            let nextCalled = false;
            await checkPermission(['superadmin'])(req, response, () => { nextCalled = true; });
            assert.equal(nextCalled, true);
            assert.equal(req.user.role, 'superadmin');
        });

        await t.test('cannot mutate self or a higher-level administrator', async () => {
            const middleware = checkHierarchy;
            const selfResponse = makeResponse();
            await middleware(
                { user: { id: 'USR001' }, params: { id: 'USR001' } },
                selfResponse,
                () => assert.fail('self hierarchy check must be denied')
            );
            assert.equal(selfResponse.statusCode, 403);

            db.query = async () => [[{ RequesterLevel: 1, TargetLevel: 2 }], []];
            const response = makeResponse();
            await middleware(
                { user: { id: 'USR001' }, params: { id: 'USR002' } },
                response,
                () => assert.fail('lower-level administrator must be denied')
            );
            assert.equal(response.statusCode, 403);
        });
    } finally {
        db.query = originalQuery;
    }
});
