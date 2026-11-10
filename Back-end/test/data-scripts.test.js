const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { getFixtureConfig } = require('../scripts/fixture-config.cjs');
const { getCatalogConfig } = require('../scripts/seed-catalog.cjs');
const fixture = { FIXTURE_DB_HOST: '127.0.0.1', FIXTURE_DB_USER: 'fixture', FIXTURE_DB_PASSWORD: 'fixture-only', FIXTURE_DB_NAME: 'studyshelf_fixture_demo' };
test('fixture overwrite never falls back to application DB credentials', () => {
    assert.throws(() => getFixtureConfig({ DB_NAME: 'BookHubVN', ALLOW_POPULATE_DATA: 'true' }, []), /FIXTURE_DB_NAME/);
    for (const name of ['BookHubVN', 'production', 'studyshelf_fixture_', 'studyshelf_fixture_demo;DROP']) {
        assert.throws(() => getFixtureConfig({ ...fixture, FIXTURE_DB_NAME: name }, ['--confirm-overwrite']), /FIXTURE_DB_NAME/);
    }
    assert.throws(() => getFixtureConfig(fixture, []), /confirm-overwrite/);
    assert.throws(() => getFixtureConfig({ ...fixture, NODE_ENV: 'production' }, ['--confirm-overwrite']), /production/);
    assert.throws(() => getFixtureConfig({ ...fixture, FIXTURE_DB_PASSWORD: undefined }, ['--confirm-overwrite']), /explicitly/);
    assert.equal(getFixtureConfig(fixture, ['--confirm-overwrite']).database, fixture.FIXTURE_DB_NAME);
});
test('additive application seeding requires explicit opt in and packaged CSV matches the source', () => {
    const env = { DB_NAME: 'BookHubVN', DB_HOST: 'mysql', DB_USER: 'fixture', DB_PASSWORD: 'fixture-only' };
    assert.throws(() => getCatalogConfig(env, []), /confirm-add-catalog/);
    assert.throws(() => getCatalogConfig({ ...env, DB_NAME: '' }, ['--confirm-add-catalog']), /DB_NAME/);
    assert.equal(getCatalogConfig(env, ['--confirm-add-catalog']).database, 'BookHubVN');
    const root = path.join(__dirname, '../..');
    assert.equal(fs.readFileSync(path.join(root, 'Back-end/seeds/english-books.csv'), 'utf8'), fs.readFileSync(path.join(root, 'docs/data/english-books.csv'), 'utf8'));
});
