# Order, payment, shipping, and stock contract

## Order snapshots

Migration `020_commerce.sql` adds nullable snapshots to `Order` for backwards
compatibility with the imported sample orders:

- `subtotal_amount`, `discount_amount`, `shipping_fee`, and `total_amount` are
  DECIMAL VND values.
- `currency` is `VND`.
- `shipping_option_id`, `shipping_recipient`, `shipping_phone`, and
  `shipping_address` preserve the buyer's checkout choice and address.
- `payment_method` records the selected method independently from the payment
  result.
- `idempotency_key` is unique per buyer when present. New checkout code must
  query an order by both `Buyer_ID` and this key; it must not select the newest
  order to discover an ID.

`Payment.idempotency_key` is unique when present. A newly inserted payment must
be read back using its idempotency key on the same connection/transaction, not
using `ORDER BY Date DESC` or a global latest-ID query.

`Shipping.Tracking_num` becomes unique for the existing create-shipping flow,
which reads back the exact row using that key. The bundled seed has no duplicate
tracking numbers; custom databases must resolve duplicates before applying this
migration.

`Cart_Item.source_bundle_id` and `Order_Detail.source_bundle_id` are nullable
`VARCHAR(36)` values. They intentionally have no foreign key in this migration;
the bundle table is introduced later and a later migration may add its foreign
key after that table exists.

## State values

- Order: `pending`, `confirmed`, `processing`, `shipping`, `delivered`, `canceled`.
- Payment: `pending`, `success`, `failed`, `canceled`.
- Shipping: `pending`, `shipping`, `delivered`.

The order lifecycle is `pending -> confirmed -> processing -> shipping ->
delivered`. A buyer cancellation endpoint must allow only its explicitly
documented early states; admin cancellation after processing but before shipping
must use a controlled transition. Payment outcomes do not overwrite order or
shipping states. Cancellation/rollback must restore inventory only once in the
later order-state service, not by manually incrementing stock alongside a
trigger.

## Inventory locking and adjustment

`Order_Detail` insert/update triggers are the single automatic stock decrement
path for order items. The insert guard locks the corresponding Book row and
rejects invalid quantities or insufficient stock before the AFTER INSERT trigger
decrements it. Deleting an order detail restores its quantity once. Do not also
decrement stock in checkout service code.

Admin stock changes use:

```js
adjustStock(bookId, delta, { connection, reason })
```

`delta` is a signed integer; negative values reduce stock and are rejected if
they would make inventory negative. The service uses `SELECT ... FOR UPDATE`.
When a caller supplies a connection, it participates in the caller's transaction;
otherwise it owns and commits/rolls back its transaction. Admins use
`PATCH /books/:id/stock` with a delta and reason; catalog description edits cannot
write `Stock_quantity` directly, so a stale absolute form value cannot overwrite
a concurrent checkout decrement.

Deleting a shipping record removes only its `Order_Shipping` link and the shipping
row. It must not delete the associated order, order details, or payment.
