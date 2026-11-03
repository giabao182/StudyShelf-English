# API contract

This document records the shared FE/BE contract for StudyShelf English. The
examples are fixtures for integration and UI work, not live server responses.

The complete implementation plan, task ownership, and proposed interfaces are
preserved in [the team handbook](TEAM-HANDBOOK.md), especially Part III. Planned
interfaces in the handbook do not imply that those endpoints are implemented.

## Shared HTTP behavior

- The FE base URL is `REACT_APP_API_URL`; local development defaults to
  `http://localhost:3001/api`.
- FE requests use `my-app/src/Services/httpClient.js`. It reads the current
  `access_token` from local storage and sends it as a Bearer token. Feature
  services should import this client instead of creating an Axios instance or
  reading the token independently.
- Failed requests preserve Axios `error.response.status` and expose
  `error.response.data` with a string `error`, a machine-readable `code`, and
  optional `details`. Existing `message` responses are adapted for compatibility.
- Status codes: 400 invalid input, 401 unauthenticated, 403/404 denied or absent,
  409 changed price/stock/idempotency/state, and 422 invalid bundle selection.

Example error:

```json
{
  "code": "OUT_OF_STOCK",
  "error": "Một sách trong lựa chọn vừa hết hàng.",
  "details": [{ "bookId": "BOK001", "available": 0 }]
}
```

## Authentication and catalog

- `POST /login` and `POST /register` keep the existing form field names.
- Successful login returns `{ "token": "...", "isAdmin": false, "name": "..." }`.
- `POST /forgot-password` and `POST /reset-password` return HTTP 410
  `PASSWORD_RECOVERY_UNAVAILABLE` until an email-verification flow is implemented;
  account identifiers alone must never issue a password-reset token.
- The session loads `GET /profile` to confirm `User_ID` and `isAdmin`; FE maps
  `User_ID` to its internal `id` instead of trusting a login flag.
- `GET /books` remains a JSON array for compatibility. The catalog service
  adapts legacy fields to this BookDTO shape:

```json
[
  {
    "id": "BOK001",
    "title": "Tên sách minh họa",
    "priceVnd": 180000,
    "stock": 5,
    "coverUrl": "/books/example.webp",
    "authors": ["Tác giả"],
    "learning": {
      "levelMin": "A2",
      "levelMax": "B1",
      "goals": ["GENERAL"],
      "skills": ["GRAMMAR", "READING"],
      "topics": ["BASIC_TENSES"],
      "stage": "FOUNDATION",
      "role": "COURSEBOOK",
      "estimatedMinutes": 600,
      "language": "EN",
      "prerequisiteBookIds": []
    }
  }
]
```

Prices are integer VND in FE DTOs. Metadata can be absent for sellable legacy
books; such books are not assumed eligible for recommendations.
Book description edits do not change stock. Admins adjust inventory separately
with `PATCH /books/:id/stock` and `{ "delta": 2, "reason": "..." }`; the server
applies the signed delta under a row lock and rejects negative inventory.

## Shared server-side pricing

- `Back-end/src/services/pricingService.js` exports `calculateBookSubtotal(items, { connection })`
  for combo previews and `calculatePrice({ items, shippingOptionId, couponCode }, { connection })`
  for the shared price calculation. Each item contains only `{ bookId, quantity }`;
  current book prices are loaded from `Book`, and client-supplied amounts are ignored.
- Coupon status and its inclusive validity dates are checked against the database's
  current date. The minimum applies to the book subtotal; percentage discounts are
  rounded to the nearest VND, and fixed discounts are capped at the subtotal.
- MVP combo discounts are zero and cannot be stacked with coupons. Coupons apply to
  the book subtotal only; shipping is added after discount.
- Demo shipping fees are server-owned: `STANDARD` is 30,000 VND and `EXPRESS` is
  50,000 VND. Both are explicitly demo options, not real carrier integrations.
- Price values and totals are non-negative safe integers in VND. The client must
  confirm a changed quote; it must never submit a trusted amount.

## Legacy commerce mutation access

| Route | Access and behavior |
|---|---|
| `POST /order` | Authenticated legacy route returns HTTP 410; checkout must use the quote flow. |
| `PUT /order/:orderId` | Admin roles only; buyers cannot set order/payment/delivery states. |
| `POST /payment` | Authenticated legacy route returns HTTP 410; callers cannot submit an amount or payment status. |
| `POST /shipping` | Admin roles only. |
| `DELETE /admin/shipping/:id` | Admin roles only; removes the shipping record/link but preserves the order and payment. |
| `PUT /orders/:id`, `DELETE /orders/:id` | Admin roles only. |
| `DELETE /reviews/:reviewId` | Deletes only when both review ID and authenticated buyer ID match. |
| Wishlist mutations | Operate on the authenticated user's wishlist; stored procedures verify ownership for supplied IDs. |

## Cart

- `GET /cart` returns a CartDTO with `items`, `subtotalVnd`, and bundle provenance
  when present.
- `POST /cart` accepts `{ "bookId": "BOK001", "quantity": 1 }`.
- `PATCH /cart/:itemId` accepts an absolute positive integer `quantity`.
- `DELETE /cart/:itemId` removes an item belonging to the authenticated user.
- `POST /cart/bundles` accepts `{ "bundleId": "uuid-bundle", "requestId": "uuid-request" }`.
  The server loads the saved bundle for the authenticated owner, adds its CURRENT
  books atomically, and records the request ID for safe retries.
- Cart mutations return the updated CartDTO. `OUT_OF_STOCK`, `PRICE_CHANGED`,
  `BUDGET_EXCEEDED`, and `IDEMPOTENCY_CONFLICT` responses use HTTP 409; a cart
  item or bundle that does not belong to the caller is returned as 404.
- Cart totals use current Book prices, not client amounts or stale cart-price
  snapshots. Quantity changes are absolute, validated against stock, and scoped
  to the caller's cart. Adding bundle books keeps `sourceBundleId` provenance
  separate from standalone book rows.

Cart fixture:

```json
{
  "items": [
    {
      "itemId": "cart-item-1",
      "bookId": "BOK001",
      "title": "Tên sách minh họa",
      "priceVnd": 180000,
      "quantity": 1,
      "lineTotalVnd": 180000,
      "sourceBundleId": null
    }
  ],
  "subtotalVnd": 180000
}
```

The server reads current price and stock; clients do not submit either as trusted
values. Successful cart mutations return the updated CartDTO.

## Recommendations

- `POST /recommendations` requires an authenticated user and accepts ProfileDTO.
- `GET /bundles/:bundleId` and bundle mutations are restricted to the bundle owner.
- Bundle item price and summary values are preview data; checkout checks current
  price and stock again.

Recommendation fixture:

```json
{
  "sessionId": "uuid-session",
  "bundleId": "uuid-bundle",
  "rulesVersion": "1",
  "status": "COMPLETE",
  "items": [
    {
      "bookId": "BOK001",
      "quantity": 1,
      "priceVnd": 180000,
      "score": 86,
      "step": 1,
      "reasons": ["Phù hợp giai đoạn nền tảng"]
    }
  ],
  "summary": {
    "bookSubtotalVnd": 180000,
    "budgetVnd": 500000,
    "remainingBudgetVnd": 320000,
    "estimatedMinutes": 600,
    "coveragePercent": 100,
    "coveredSkills": ["GRAMMAR", "READING"],
    "missingSkills": [],
    "prerequisitesValid": true
  },
  "warnings": [],
  "violations": []
}
```

Recommendation status is `COMPLETE`, `PARTIAL`, or `NONE`; an invalid preview may
return `INVALID` with violations and must not be saved. Coverage is tag coverage,
not a probability of exam success or language-level improvement.
