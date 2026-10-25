# Learning migrations — 24/10/2026

## Choose the correct path

- New database: base schema → 010/020 when available → `030_learning.sql`.
- Database with the earlier draft 030: run the same revised `030_learning.sql`.
  Its conditional upgrade section completes the old tables before installing triggers.
  Creation and upgrade are consolidated in this single file at the user's request.
- If a future runner already records 030 as applied, explicitly reapply this revised
  file using its supported mechanism; skipping a recorded migration cannot upgrade
  the draft. The runner is not yet present in this checkout.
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

KHOI-01 runner and 010/020 are not present in this checkout. Full ordered integration
must still run when available; this standalone check does not mark that work complete.
