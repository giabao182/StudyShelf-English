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
| `POST /shipping` | Returns HTTP 410; checkout creates shipping atomically. |
| `DELETE /admin/shipping/:id` | Admin roles only; removes the shipping record/link but preserves the order and payment. |
| `PUT /orders/:id`, `PUT /order/:orderId` | Admin roles only; forward-only order transitions. |
| `DELETE /orders/:id` | Returns HTTP 410; order history is preserved and eligible orders are canceled instead. |
| `POST /coupon/apply` | Returns HTTP 410; discounts are calculated from the server-owned cart quote. |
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

## Checkout, payment, and order states

- `GET /checkout/shipping-options` returns the server-owned `STANDARD` and `EXPRESS`
  demo options with fee and ETA. They are not real carrier integrations.
- `POST /checkout/quote` requires authentication and accepts only
  `{ "shippingOptionId": "STANDARD", "couponCode": "SAVE10" }`. It reads the
  caller's cart, current Book prices and stock, and returns item/price snapshots,
  subtotal, discount, shipping fee, total, and currency. No client amount is used.
- `POST /checkout` requires authentication and accepts recipient, phone, address,
  shipping option, optional coupon, `paymentMethod` (`COD` or `SIMULATED`), a UUID
  `requestId`, and the previously returned `expectedQuote`. It re-locks the buyer,
  cart and books, recalculates everything, compares the quote, and atomically writes
  the order, order details, coupon/shipping/payment links, and cart deletion.
  `PRICE_CHANGED`, `CART_CHANGED`, and `OUT_OF_STOCK` require review/retry; repeating
  a successful request ID for that buyer returns the original order.
- `Order_Detail.Price` and `source_bundle_id` preserve checkout-time price and combo
  provenance. Stock is decremented by the `Order_Detail` insert trigger only.
- Checkout creates a pending payment and pending shipping record. COD remains
  pending until collection; `SIMULATED` is a demo only, with no gateway or real
  money movement.
- `POST /payments/:orderId/simulated-outcome` accepts only
  `{ "outcome": "success" | "failure" | "cancel" }`, and is scoped to the buyer's
  order. The server verifies the selected method and payment amount. Payment status
  remains independent of order/shipping status. A failed/canceled simulated payment
  can be restarted with `POST /payments/:orderId/retry`.
- Buyers may cancel only their own pending orders with `POST /orders/:orderId/cancel`.
  Admins may cancel pending, confirmed, or processing orders only; paid orders are
  blocked until a refund workflow exists. Cancellation uses a row lock and the
  `inventory_restored` guard with the shared stock service, restoring stock once
  while preserving order details.
- Admin order transitions are `pending -> confirmed -> processing`; cancellation
  is a separate action. Shipping transitions are `pending -> shipping -> delivered`
  and synchronize order status to `shipping` and `delivered`. Skips and reversals
  are rejected.
- `GET /orders` is buyer-scoped; `GET /order/:orderId` only returns the owner's
  order. Admins use `GET /orders/admin/:orderId` for authorized details.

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
