function getFixtureConfig(env, argv) {
    if (env.NODE_ENV === 'production') throw new Error('Fixture overwrite is disabled in production.');
    if (env.ALLOW_POPULATE_DATA !== 'true' && !argv.includes('--confirm-overwrite')) {
        throw new Error('Pass --confirm-overwrite only for a disposable fixture database.');
    }
    if (!/^studyshelf_fixture_[a-z0-9_]+$/.test(env.FIXTURE_DB_NAME || '')) {
        throw new Error('FIXTURE_DB_NAME must start with studyshelf_fixture_; application databases are refused.');
    }
    if (!env.FIXTURE_DB_HOST || !env.FIXTURE_DB_USER || env.FIXTURE_DB_PASSWORD === undefined) {
        throw new Error('Set FIXTURE_DB_HOST, FIXTURE_DB_USER and FIXTURE_DB_PASSWORD explicitly. No application .env is loaded.');
    }
    const port = Number(env.FIXTURE_DB_PORT || 3307);
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid FIXTURE_DB_PORT.');
    return { host: env.FIXTURE_DB_HOST, user: env.FIXTURE_DB_USER, password: env.FIXTURE_DB_PASSWORD,
        port, database: env.FIXTURE_DB_NAME, connectionLimit: 1 };
}
module.exports = { getFixtureConfig };
