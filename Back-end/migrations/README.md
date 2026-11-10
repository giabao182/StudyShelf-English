# Backend migrations

Migrations are SQL files named `<version>_<description>.sql`, for example
`020_commerce.sql`. Use a unique, zero-padded numeric version and add new files;
do not edit or renumber migrations after they have been applied.

Commerce/learning migrations are ordered as `020_commerce.sql`,
`030_learning.sql`, `035_cart_bundle_requests.sql`, then
`036_order_inventory_restoration.sql`. The bundle migration stores per-user
combo-add request IDs; the order migration records exactly-once stock restoration
when a new unpaid/eligible order is canceled.

`040_recommendation_events.sql` stores analytics events. New forward migrations
`041_password_reset_challenges.sql` and `042_checkout_request_fingerprint.sql`
add a durable one-time reset challenge shared by OTP/JWT and bind checkout keys
to the original request. Apply both before starting the updated backend. Old
reset links require reissue; legacy checkout keys without a fingerprint fail
with a conflict rather than replaying an unverified payload.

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

Backend unit/contract tests use Node's built-in test runner. Put service/migration
tests under `Back-end/test/`, auth tests under `Back-end/tests/auth/`, and
commerce regressions under `Back-end/tests/commerce/`. The `npm test` script
collects those directories and the isolated recommendation contract fixture,
but does not run database integration files.

`npm --prefix Back-end test` runs unit/contract tests without MySQL.
Run `npm --prefix Back-end run test:integration` explicitly for disposable MySQL
fixtures. Automatic `node --test` discovery does not start the learning DB tests;
set `LEARNING_INTEGRATION=1` only when intentionally enabling them under that runner.
The SQL runner handles standalone `DELIMITER` directives and executes each complete
statement on the same connection, including procedure and trigger bodies.

## Learning migrations

## Choose the correct path

- New database: base schema → apply the checked-in migrations in numeric order
  with the runner.
- Database with the earlier draft 030: run the same revised `030_learning.sql`.
  Its conditional upgrade section completes the old tables before installing triggers.
  Creation and upgrade are consolidated in this single file at the user's request.
- If the runner already records a different 030 checksum, it refuses the changed
  file. Do not delete migration history or force reapply it; released schema changes
  require a separately reviewed forward migration. An unrecorded draft can use
  the conditional upgrade in this 030 after schema inspection.
- Do not DROP/recreate tables to update the draft. `BookHubVN.sql` is a destructive
  initialization seed, not a migration; never import it into an existing database.

030 preserves existing business rows, but tightens enum/FK/check
constraints and replaces the cycle view. Take a backup and stop application writes
before applying: MySQL DDL auto-commits, so this is not an all-or-nothing transaction.
It can be retried after a partial DDL failure. Confirm SHOW CREATE TABLE/VIEW and
constraints afterward; `IF NOT EXISTS` alone does not establish schema compatibility.

The migration expects `Book.Book_ID` and `User.User_ID` to be `VARCHAR(10)`, InnoDB,
`utf8mb4_unicode_ci`. These were confirmed on local MySQL 8.4.13 on 24/10/2026.
Do not silently change the parent tables' charset/collation if another database differs.

The conditional upgrade preflight rejects invalid stored statuses, duplicate sessions/steps, mismatched
owners, bad scores/versions, and missing historical duration snapshots. For existing
items without duration, recover **historical** minutes from a trustworthy original
record, add `Estimated_minutes_snapshot INT UNSIGNED NULL`, backfill explicitly, and
rerun 030. It rejects null/nonpositive backfills and then makes the column NOT NULL.
Do not substitute current book metadata for unknown historical values. Unknown
history needs a reviewed data correction; 030 does not guess or discard snapshots.

`INITIAL` cannot be updated, individually deleted, or created by converting CURRENT.
The future bundle service must insert all INITIAL/CURRENT items together in the
generation transaction and only modify CURRENT afterward. Initial insert completeness
and preventing late appends remain service invariants for PHONG-14. Deleting the parent
bundle/user may cascade the full snapshot set; books referenced by items are restricted.
Reset copies original IDs into CURRENT and reevaluates current price/stock/metadata.

The cycle view returns one `Book_ID` per cycle member (not a display path). It uses
distinct reachable pairs, without the old 15-edge cutoff. Callers must propagate
recursion/query errors; never turn a failed audit into an empty successful result.
The missing-metadata view audits the entire catalog; active filtering awaits BAO-04.

## Repeatable checks in gsurf

From the repository root:

```powershell
(& 'C:\Users\Admin\anaconda3\shell\condabin\conda-hook.ps1')
conda activate gsurf
node Back-end/tests/recommendation-contract.test.cjs
node Back-end/tests/learning-migration.test.cjs
npm.cmd --prefix my-app test -- --watchAll=false --runInBand
npm.cmd --prefix my-app run build
```

The integration check uses the already running MySQL server at `127.0.0.1:3307`,
with the Compose demo root credentials. Override via `LEARNING_TEST_DB_HOST`,
`LEARNING_TEST_DB_PORT`, `LEARNING_TEST_DB_USER`, `LEARNING_TEST_DB_PASSWORD` when needed.
It only reads `BookHubVN` for a before/after hash baseline. All writes happen inside
random `studyshelf_learning_test_*` databases; those exact databases are dropped in
`finally`. Do not run this baseline check while someone else edits the live data.
It never starts/stops Docker or the app, and never applies 030 to `BookHubVN`.

Checks cover fresh/rerun schema and taxonomy equality, old-draft upgrade parity,
preflight refusal without table changes, FK/CHECK failures, snapshot immutability,
CURRENT reset, long acyclic chains, 2/20-node cycles, recursion-limit errors, and
unchanged legacy rows. Fixtures use the unmodified base seed in isolated databases.

The learning integration check runs the production runner against the seed
baseline and learning migration, verifies history and rerun skipping, and uses
its SQL parser for draft upgrade checks too. The separate
`npm --prefix Back-end run test:commerce:integration` check runs the full ordered
migration set against its own randomly named fixture, then exercises concurrent
last-copy checkout, idempotency, cancellation/inventory restoration, and
transaction rollback. Both checks hash `BookHubVN` before and after and drop
only their exact fixture database names. Neither applies migrations to the demo
database.
