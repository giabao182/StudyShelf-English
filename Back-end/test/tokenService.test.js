const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const test = require('node:test');
const {
    createAccessToken,
    createPasswordResetToken,
    getJwtSecret,
    verifyAccessToken,
    verifyPasswordResetToken,
} = require('../src/services/tokenService');

const testSecret = 'test-only-random-secret-long-enough-for-jwt';

test('requires a unique secret of at least 32 characters', () => {
    const previousSecret = process.env.JWT_SECRET;
    try {
        delete process.env.JWT_SECRET;
        assert.throws(getJwtSecret, { code: 'JWT_SECRET_CONFIGURATION' });
        process.env.JWT_SECRET = 'short';
        assert.throws(getJwtSecret, { code: 'JWT_SECRET_CONFIGURATION' });
        process.env.JWT_SECRET = 'replace_with_a_unique_random_secret_at_least_32_characters_long';
        assert.throws(getJwtSecret, { code: 'JWT_SECRET_CONFIGURATION' });
    } finally {
        if (previousSecret === undefined) {
            delete process.env.JWT_SECRET;
        } else {
            process.env.JWT_SECRET = previousSecret;
        }
    }
});

test('access and password-reset tokens are only valid for their own purpose', () => {
    const previousSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = testSecret;
    try {
        const accessToken = createAccessToken('USR001', true);
        const resetToken = createPasswordResetToken('USR001');

        assert.equal(verifyAccessToken(accessToken).tokenType, 'access');
        assert.equal(verifyPasswordResetToken(resetToken).tokenType, 'password_reset');
        assert.throws(() => verifyAccessToken(resetToken), /Invalid token purpose/);
        assert.throws(() => verifyPasswordResetToken(accessToken), /Invalid token purpose/);
        assert.throws(() => verifyAccessToken(`${accessToken}tampered`), /signature/i);
    } finally {
        if (previousSecret === undefined) {
            delete process.env.JWT_SECRET;
        } else {
            process.env.JWT_SECRET = previousSecret;
        }
    }
});

test('expired access tokens are rejected', () => {
    const previousSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = testSecret;
    try {
        const expiredToken = jwt.sign(
            { id: 'USR001', tokenType: 'access' },
            testSecret,
            {
                expiresIn: -1,
                issuer: 'studyshelf-english',
                audience: 'studyshelf-api',
            }
        );
        assert.throws(() => verifyAccessToken(expiredToken), { name: 'TokenExpiredError' });
    } finally {
        if (previousSecret === undefined) {
            delete process.env.JWT_SECRET;
        } else {
            process.env.JWT_SECRET = previousSecret;
        }
    }
});
