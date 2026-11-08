# Commerce regression verification

## Automated coverage

Run the backend unit/contract suite without connecting to MySQL:

```powershell
npm --prefix Back-end test
```

The suite covers:

- access-token purpose, expiration, malformed/tampered token rejection, and authentication failures (`Back-end/tests/auth/`);
- buyer-scoped bundle/cart and order operations, stale quote/price handling, server-side totals, stock checks, rollback, and checkout idempotency (`Back-end/test/cartBundleService.test.js`, `checkoutService.test.js`);
- coupon validity, minimum order, discount caps, integer VND arithmetic, and supported shipping options (`Back-end/test/pricingService.test.js`, `Back-end/tests/commerce/`);
- payment ownership, payable order state, amount consistency, retry restrictions, cancel behavior, exactly-once stock restoration, and forward-only shipping/order transitions (`Back-end/test/paymentService.test.js`, `orderStateService.test.js`);
- migration ordering, checksums, and additive order inventory restoration (`Back-end/test/migrate.test.js`).

Run the database integration checks only when their isolated test database
prerequisites are available:

```powershell
npm --prefix Back-end run test:integration
npm --prefix Back-end run test:commerce:integration
```

These integration checks create and remove only their specifically named
`studyshelf_learning_test_*` databases. The learning and checkout integration
tests both use the same safe naming prefix; do not point them at production or
use the demo database as a disposable fixture.

## Required MySQL checkout concurrency verification

The normal backend suite uses deterministic mock transactions. The MySQL
integration test creates an isolated fixture from the base seed, applies every
checked-in migration in order, and runs two concurrent checkouts for the last
copy of the same book. It asserts exactly one order succeeds, the losing cart
remains unchanged, retries are idempotent, cancellation restores inventory
once, and a forced payment failure rolls back the full order and stock change.

The test hashes the live `BookHubVN` schema/data before and after as a
read-only safety check. All writes and migrations occur in a randomly named
`studyshelf_learning_test_*` fixture, which is dropped by exact name.

## Current evidence

- Backend unit/contract suite: 106 passed, 0 skipped, 0 failed on 2026-11-08.
- MySQL ordered migrations and checkout race/idempotency/cancel/rollback:
  passed on 2026-11-08 using an isolated fixture; `BookHubVN` was unchanged.
- Frontend suite: 58 tests passed; production build passed.
- Docker Compose configuration validation and backend/frontend image builds
  passed. The full application profile was not started against the existing
  demo database because that would apply migrations to user/demo data.
- Full browser purchase flows remain environment-dependent and are not
  represented as passed here.
