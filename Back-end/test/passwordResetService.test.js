const test = require('node:test');
const assert = require('node:assert/strict');
const { createPasswordResetService } = require('../src/services/passwordResetService');
const { verifyPasswordResetToken } = require('../src/services/tokenService');
const { createResetDatabase } = require('./helpers/passwordResetDatabase.cjs');
process.env.JWT_SECRET = 'reset-test-only-secret-longer-than-thirty-two-characters';

function fixture() {
    const db = createResetDatabase();
    let clock = Date.now();
    const options = { db, now: () => clock, hashPassword: async value => `hash:${value}` };
    return { db, service: createPasswordResetService(options), worker: () => createPasswordResetService(options), advance: ms => { clock += ms; } };
}
const credentials = challenge => ({ email: 'fixture@example.test', otp: challenge.otp });

test('JWT and OTP concurrently consume a shared challenge only once across workers', async () => {
    const f = fixture(), challenge = await f.service.issue('USR001');
    const results = await Promise.allSettled([
        f.service.reset({ token: challenge.token }, 'password-one'),
        f.worker().reset(credentials(challenge), 'password-two'),
    ]);
    assert.equal(results.filter(result => result.status === 'fulfilled').length, 1);
    assert.equal(results.filter(result => result.status === 'rejected' && result.reason.code === 'INVALID_RESET_CHALLENGE').length, 1);
    assert.equal(f.db.writes, 1);
});
test('OTP consumption stays consumed after 16 minutes and a service restart', async () => {
    const f = fixture(), challenge = await f.service.issue('USR001');
    const payload = verifyPasswordResetToken(challenge.token);
    assert.equal(payload.jti, challenge.challengeId);
    assert.equal(payload.exp - payload.iat, 15 * 60);
    assert.equal(new Date(f.db.row.Expires_at).getTime(), payload.exp * 1000);
    await f.service.reset(credentials(challenge), 'new-password');
    await assert.rejects(f.worker().reset({ token: challenge.token }, 'replay'), { code: 'INVALID_RESET_CHALLENGE' });
    f.advance(16 * 60 * 1000);
    await assert.rejects(f.worker().reset({ token: challenge.token }, 'replay'), { code: 'INVALID_RESET_CHALLENGE' });
    assert.equal(f.db.writes, 1);
});
test('a replacement challenge invalidates the previous token, and resend has a durable cooldown', async () => {
    const f = fixture(), old = await f.service.issue('USR001');
    await assert.rejects(f.worker().issue('USR001'), { code: 'RESET_RESEND_LIMIT', status: 429 });
    f.advance(61 * 1000);
    const current = await f.worker().issue('USR001');
    assert.notEqual(old.challengeId, current.challengeId);
    await assert.rejects(f.service.reset({ token: old.token }, 'old-link'), { code: 'INVALID_RESET_CHALLENGE' });
    await f.service.reset({ token: current.token }, 'current-link');
    assert.equal(f.db.writes, 1);
});
test('wrong OTP attempts are committed and shared across workers and both OTP endpoints', async () => {
    const f = fixture(), challenge = await f.service.issue('USR001');
    for (let attempt = 1; attempt <= 5; attempt++) {
        const worker = f.worker();
        const action = attempt % 2 ? worker.verifyOtp({ email: 'fixture@example.test', otp: '000000' })
            : worker.reset({ email: 'fixture@example.test', otp: '000000' }, 'wrong-password');
        await assert.rejects(action, { status: attempt === 5 ? 429 : 400 });
        assert.equal(f.db.row.Attempts, attempt);
    }
    await assert.rejects(f.worker().reset({ token: challenge.token }, 'locked'), { status: 429 });
    assert.equal(f.db.writes, 0);
});
test('a failed password write rolls back consumption for both credentials', async () => {
    for (const mode of ['token', 'otp']) {
        const f = fixture(), challenge = await f.service.issue('USR001');
        const input = mode === 'token' ? { token: challenge.token } : credentials(challenge);
        f.db.failUpdate = true;
        await assert.rejects(f.service.reset(input, 'retry-password'), /Simulated DB failure/);
        assert.equal(f.db.row.Used_at, null);
        f.db.failUpdate = false;
        await f.worker().reset(input, 'retry-password');
        assert.equal(f.db.writes, 1);
    }
});
test('OTP verification returns a token for the same challenge and never extends its expiry', async () => {
    const f = fixture(), challenge = await f.service.issue('USR001');
    f.advance(10 * 60 * 1000);
    const verified = await f.service.verifyOtp(credentials(challenge));
    assert.equal(verifyPasswordResetToken(verified.token).exp, verifyPasswordResetToken(challenge.token).exp);
    await f.worker().reset({ token: verified.token }, 'verified-password');
    await assert.rejects(f.service.reset(credentials(challenge), 'otp-replay'), { code: 'INVALID_RESET_CHALLENGE' });
});

test('an unused challenge expires for both OTP and token and is not revived by restart', async () => {
    const f = fixture(), challenge = await f.service.issue('USR001');
    f.advance(16 * 60 * 1000);
    await assert.rejects(f.worker().verifyOtp(credentials(challenge)), { code: 'INVALID_RESET_CHALLENGE' });
    await assert.rejects(f.worker().reset({ token: challenge.token }, 'expired-link'), { code: 'INVALID_RESET_CHALLENGE' });
    assert.equal(f.db.writes, 0);
});
