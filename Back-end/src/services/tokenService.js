const jwt = require('jsonwebtoken');
const { randomUUID } = require('node:crypto');

const TOKEN_ISSUER = 'studyshelf-english';
const TOKEN_AUDIENCE = 'studyshelf-api';
const ACCESS_TOKEN_TYPE = 'access';
const PASSWORD_RESET_TOKEN_TYPE = 'password_reset';

function getJwtSecret() {
    const secret = process.env.JWT_SECRET;
    if (
        typeof secret !== 'string'
        || secret.length < 32
        || secret.toLowerCase().includes('replace_with')
        || secret === 'your-secret-key'
    ) {
        const error = new Error(
            'JWT_SECRET must be set to a unique random value of at least 32 characters.'
        );
        error.code = 'JWT_SECRET_CONFIGURATION';
        throw error;
    }
    return secret;
}

function signToken(payload, tokenType, expiresIn) {
    return jwt.sign(
        { ...payload, tokenType },
        getJwtSecret(),
        {
            ...(expiresIn === undefined ? {} : { expiresIn }),
            issuer: TOKEN_ISSUER,
            audience: TOKEN_AUDIENCE,
        }
    );
}

function verifyToken(token, expectedType) {
    const payload = jwt.verify(token, getJwtSecret(), {
        issuer: TOKEN_ISSUER,
        audience: TOKEN_AUDIENCE,
    });
    if (payload.tokenType !== expectedType) {
        throw new jwt.JsonWebTokenError('Invalid token purpose');
    }
    return payload;
}

function createAccessToken(userId, isAdmin) {
    return signToken({ id: userId, isAdmin: Boolean(isAdmin) }, ACCESS_TOKEN_TYPE, '1h');
}

function createPasswordResetToken(userId, challengeId = randomUUID(), expiresAt = Date.now() + 15 * 60 * 1000) {
    return signToken({ id: userId, jti: challengeId, exp: Math.floor(expiresAt / 1000) }, PASSWORD_RESET_TOKEN_TYPE);
}

function verifyAccessToken(token) {
    return verifyToken(token, ACCESS_TOKEN_TYPE);
}

function verifyPasswordResetToken(token) {
    return verifyToken(token, PASSWORD_RESET_TOKEN_TYPE);
}

module.exports = {
    createAccessToken,
    createPasswordResetToken,
    getJwtSecret,
    verifyAccessToken,
    verifyPasswordResetToken,
};
