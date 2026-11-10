const { createHmac, randomInt, randomUUID, timingSafeEqual } = require('node:crypto');
const bcrypt = require('bcrypt');
const { createPasswordResetToken, verifyPasswordResetToken, getJwtSecret } = require('./tokenService');

const database = { getConnection: (...args) => require('../config/db').getConnection(...args) };
const TTL_MS = 15 * 60 * 1000;
const RESEND_MS = 60 * 1000;
const invalid = () => Object.assign(new Error('Mã khôi phục không hợp lệ, đã dùng hoặc đã hết hạn.'), {
    status: 400, code: 'INVALID_RESET_CHALLENGE',
});
const limited = () => Object.assign(new Error('Bạn đã nhập sai mã OTP quá số lần cho phép (tối đa 5 lần). Vui lòng yêu cầu mã mới.'), {
    status: 429, code: 'RESET_ATTEMPTS_EXCEEDED',
});
function otpHash(challengeId, otp) {
    return createHmac('sha256', getJwtSecret()).update(`${challengeId}:${otp}`).digest('hex');
}

function createPasswordResetService({ db = database, hashPassword = password => bcrypt.hash(password, 10), now = Date.now } = {}) {
    // Lock the account first, even when its challenge row does not exist yet.
    // Every worker and both credential paths use this lock and transaction order.
    async function transaction(userId, action) {
        const connection = await db.getConnection();
        let started = false;
        try {
            await connection.beginTransaction();
            started = true;
            const [users] = await connection.query('SELECT User_ID FROM User WHERE User_ID = ? FOR UPDATE', [userId]);
            if (!users.length) throw invalid();
            const [rows] = await connection.query('SELECT * FROM Password_Reset_Challenge WHERE User_ID = ? FOR UPDATE', [userId]);
            const result = await action(connection, rows[0]);
            await connection.commit();
            started = false;
            // Wrong attempts must commit before returning their validation error.
            if (result?.error) throw result.error;
            return result;
        } catch (error) {
            if (started) await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    async function issue(userId) {
        return transaction(userId, async (connection, previous) => {
            const issuedAt = now();
            if (previous && issuedAt - new Date(previous.Sent_at).getTime() < RESEND_MS) {
                throw Object.assign(new Error('Vui lòng chờ 60 giây trước khi yêu cầu mã mới.'), { status: 429, code: 'RESET_RESEND_LIMIT' });
            }
            const challengeId = randomUUID();
            const otp = String(randomInt(100000, 1000000));
            const expiresAt = Math.floor((issuedAt + TTL_MS) / 1000) * 1000;
            const token = createPasswordResetToken(userId, challengeId, expiresAt);
            await connection.query(
                `INSERT INTO Password_Reset_Challenge (User_ID, Challenge_ID, Otp_hash, Expires_at, Sent_at, Attempts, Used_at)
                 VALUES (?, ?, ?, ?, ?, 0, NULL)
                 ON DUPLICATE KEY UPDATE Challenge_ID = VALUES(Challenge_ID), Otp_hash = VALUES(Otp_hash),
                    Expires_at = VALUES(Expires_at), Sent_at = VALUES(Sent_at), Attempts = 0, Used_at = NULL`,
                [userId, challengeId, otpHash(challengeId, otp), new Date(expiresAt), new Date(issuedAt)]
            );
            return { challengeId, otp, token };
        });
    }

    async function resolveCredentials({ token, email, otp } = {}) {
        if (token) {
            try {
                const payload = verifyPasswordResetToken(token);
                if (typeof payload.jti !== 'string' || !payload.jti || !payload.id) throw invalid();
                return { userId: payload.id, challengeId: payload.jti };
            } catch { throw invalid(); }
        }
        if (typeof email !== 'string' || !email.trim() || typeof otp !== 'string' || !otp.trim()) throw invalid();
        const connection = await db.getConnection();
        try {
            const [users] = await connection.query(
                'SELECT User_ID FROM User WHERE TRIM(Email) = ? OR TRIM(Username) = ? LIMIT 1',
                [email.trim(), email.trim()]
            );
            if (!users.length) throw invalid();
            return { userId: users[0].User_ID, otp: otp.trim() };
        } finally { connection.release(); }
    }

    async function useChallenge(credentials, password) {
        const identity = await resolveCredentials(credentials);
        return transaction(identity.userId, async (connection, row) => {
            if (!row || row.Used_at || new Date(row.Expires_at).getTime() <= now()) throw invalid();
            if (row.Attempts >= 5) throw limited();
            if (identity.challengeId && identity.challengeId !== row.Challenge_ID) throw invalid();
            if (identity.otp) {
                const expected = Buffer.from(row.Otp_hash, 'hex');
                const received = Buffer.from(otpHash(row.Challenge_ID, identity.otp), 'hex');
                if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
                    const attempts = Number(row.Attempts) + 1;
                    await connection.query('UPDATE Password_Reset_Challenge SET Attempts = ? WHERE User_ID = ?', [attempts, identity.userId]);
                    return { error: attempts >= 5 ? limited() : Object.assign(new Error(`Mã OTP không chính xác. Bạn còn ${5 - attempts} lần thử.`), { status: 400, code: 'INVALID_RESET_OTP' }) };
                }
            }
            if (password === undefined) {
                return { token: createPasswordResetToken(identity.userId, row.Challenge_ID, new Date(row.Expires_at).getTime()) };
            }
            const hash = await hashPassword(password);
            await connection.query('UPDATE User SET Encrypted_password = ? WHERE User_ID = ?', [hash, identity.userId]);
            await connection.query('UPDATE Password_Reset_Challenge SET Used_at = ? WHERE User_ID = ?', [new Date(now()), identity.userId]);
            return { success: true };
        });
    }

    async function revoke(userId, challengeId) {
        await transaction(userId, async connection => {
            await connection.query('UPDATE Password_Reset_Challenge SET Used_at = ? WHERE User_ID = ? AND Challenge_ID = ?', [new Date(now()), userId, challengeId]);
        });
    }

    return { issue, verifyOtp: credentials => useChallenge(credentials), reset: (credentials, password) => useChallenge(credentials, password), revoke };
}

module.exports = { createPasswordResetService, ...createPasswordResetService() };
