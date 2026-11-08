# Order, payment, shipping, and stock contract

## Order snapshots

Migration `020_commerce.sql` adds nullable snapshots to `Order` for backwards
compatibility with imported sample orders:

- `subtotal_amount`, `discount_amount`, `shipping_fee`, and `total_amount` are
  DECIMAL VND values.
- `currency` is `VND`.
- `shipping_option_id`, `shipping_recipient`, `shipping_phone`, and
  `shipping_address` preserve the buyer's checkout choice and address.
- `payment_method` records the selected method independently from the payment
  result.
- `idempotency_key` is unique per buyer when present. New checkout reads the order
  back by `Buyer_ID` and this key, never by newest order or global latest ID.

`Payment.idempotency_key` is unique when present. A newly inserted payment must
be read back using its idempotency key on the same connection/transaction.

`Shipping.Tracking_num` is unique. Checkout reads back the exact demo shipping row
using its tracking key. Custom databases must resolve duplicate tracking numbers
before applying migration 020.

`Cart_Item.source_bundle_id` and `Order_Detail.source_bundle_id` are nullable
`VARCHAR(36)` values. They intentionally have no foreign key in migration 020;
the bundle table is introduced later and a later migration may add its foreign key.

## State values

- Order: `pending`, `confirmed`, `processing`, `shipping`, `delivered`, `canceled`.
- Payment: `pending`, `success`, `failed`, `canceled`.
- Shipping: `pending`, `shipping`, `delivered`.

Admin order updates allow `pending -> confirmed -> processing`. Shipping updates
advance `processing -> shipping -> delivered`. Skips and backwards transitions are
rejected. Buyers may cancel only their own pending orders. Admins may cancel
pending, confirmed, or processing orders; successful payments cannot be canceled
until a refund flow is implemented.

Payment outcomes never overwrite order or shipping states. COD stays pending until
collection. `SIMULATED` outcomes are explicitly demo-only. Migration
`036_order_inventory_restoration.sql` adds the `Order.inventory_restored` guard.
Cancellation locks the order, restores each `Order_Detail` quantity through the
shared stock service, and sets the guard in the same transaction. Repeating
cancellation does not restore stock again; details and payment history are kept.

Checkout stores the buyer's request key in `Order.idempotency_key`. A retry returns
the original order for that buyer/key. The server rebuilds the quote under locks
and compares it with `expectedQuote`; client totals are comparison data only and
never determine the persisted amount.

## Inventory locking and adjustment

`Order_Detail` insert/update triggers are the single automatic stock decrement
path for order items. The insert guard locks the corresponding Book row and rejects
invalid quantities or insufficient stock before the AFTER INSERT trigger
decrements it. Deleting an order detail restores its quantity once. Do not also
decrement stock in checkout service code.

Admin stock changes use:

```js
adjustStock(bookId, delta, { connection, reason })
```

`delta` is a signed integer; negative values reduce stock and are rejected if they
would make inventory negative. The service uses `SELECT ... FOR UPDATE`. When a
caller supplies a connection, it participates in the caller's transaction;
otherwise it owns and commits/rolls back its transaction. Admins use
`PATCH /books/:id/stock` with a delta and reason; catalog description edits cannot
write `Stock_quantity` directly, so a stale absolute form value cannot overwrite a
concurrent checkout decrement.

Deleting a shipping record removes only its `Order_Shipping` link and the shipping
row. It must not delete the associated order, order details, or payment.
