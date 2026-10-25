# Backend migrations

Migrations are SQL files named `<version>_<description>.sql`, for example
`020_commerce.sql`. Use a unique, zero-padded numeric version and add new files;
do not edit or renumber migrations after they have been applied.

From the repository root, run:

```powershell
npm --prefix Back-end run migrate
npm --prefix Back-end test
```

The runner reads the database connection from `Back-end/.env` using `DB_HOST`,
`DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME`. It applies files in version
order and records each file's SHA-256 checksum in `schema_migrations`. Running it
again skips migrations already recorded with the same checksum. A changed applied
migration is reported as an error; create a new migration instead.

Migrations run against the configured database and are not wrapped in a
transaction because MySQL schema changes can commit implicitly. Keep each
migration safe to inspect and repair if an interruption happens before its
history row is recorded. The runner does not drop or recreate the database.

Backend tests use Node's built-in test runner. Put `*.test.js` files under
`Back-end/test/`; use temporary fixtures for filesystem-based tests so tests do
not modify the configured database.
