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
```

These integration checks create and remove only their specifically named
`studyshelf_learning_test_*` databases. Do not point them at production or use
the demo database as a disposable fixture.

## Required MySQL checkout concurrency verification

The normal backend suite uses deterministic mock transactions. It does not
prove InnoDB lock behavior under concurrent requests. Before claiming checkout
race verification, use a separate disposable MySQL test database, seeded with
the base schema and all migrations. Run two checkouts concurrently for the last
copy of the same book and verify that exactly one succeeds, stock never goes
negative, and the losing cart/order data remains unchanged.

The test database must be explicitly configured and must not be `BookHubVN`,
the local demo database, or any database containing user data. No migration or
concurrency test should clear or recreate a database unless it has first
verified the dedicated test database name.

## Current evidence

- Backend unit/contract suite: 106 passed, 0 skipped, 0 failed on 2026-11-08.
- Frontend suite and production build had passed for KHOI-10–16 before the
- health/deployment changes; the full frontend suite has since passed (58 tests)
  and the production build passed.
- Docker Compose configuration validation passed; image builds could not run
  because the Docker engine was unavailable in the validation environment.
- MySQL migration/checkout concurrency and full browser purchase flows remain
  environment-dependent checks and are not represented as passed here.
