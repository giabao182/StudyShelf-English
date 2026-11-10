const { randomUUID, createHash } = require('node:crypto');
const pricing = require('./pricingService');
const { readBundleBudget } = require('./bundleBudget');

const database = {
    getConnection: (...args) => require('../config/db').getConnection(...args),
    query: (...args) => require('../config/db').query(...args),
};

const PAYMENT_METHODS = new Set(['COD', 'SIMULATED']);

function createCheckoutError(code, message, status = 400, details) {
    const error = new Error(message);
    error.code = code;
    error.status = status;
    if (details !== undefined) error.details = details;
    return error;
}

function requireText(value, field, maxLength) {
    if (typeof value !== 'string' || value.trim().length === 0 || value.trim().length > maxLength) {
        throw createCheckoutError('INVALID_CHECKOUT_INPUT', `${field} is required and must be at most ${maxLength} characters.`);
    }
    return value.trim();
}

function requireUuid(value, field) {
    if (
        typeof value !== 'string'
        || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
    ) {
        throw createCheckoutError('INVALID_IDEMPOTENCY_KEY', `${field} must be a UUID.`);
    }
    return value.toLowerCase();
}

function aggregateItems(rows) {
    const quantities = new Map();
    for (const row of rows) {
        const quantity = Number(row.Quantity);
        if (!Number.isSafeInteger(quantity) || quantity <= 0) {
            throw createCheckoutError('INVALID_CART_DATA', 'The cart contains an invalid quantity.', 500);
        }
        quantities.set(row.Book_ID, (quantities.get(row.Book_ID) || 0) + quantity);
    }
    return [...quantities]
        .map(([bookId, quantity]) => ({ bookId, quantity }))
        .sort((left, right) => left.bookId.localeCompare(right.bookId));
}

function buildQuoteDto(rows, booksById, price, bundleId = null) {
    const items = rows.map(row => {
        const book = booksById.get(row.Book_ID);
        const unitPriceVnd = Number(book.Price);
        const quantity = Number(row.Quantity);
        const lineTotalBigInt = BigInt(unitPriceVnd) * BigInt(quantity);
        if (lineTotalBigInt > BigInt(Number.MAX_SAFE_INTEGER)) {
            throw createCheckoutError('PRICE_LIMIT_EXCEEDED', 'A cart line exceeds the supported VND range.', 422);
        }
        return {
            itemId: row.Cart_Item_ID,
            bookId: row.Book_ID,
            title: row.Title,
            quantity,
            unitPriceVnd,
            lineTotalVnd: Number(lineTotalBigInt),
            sourceBundleId: row.source_bundle_id || null,
            stock: Number(book.Stock_quantity),
        };
    });

    return {
        items,
        subtotalVnd: price.subtotalVnd,
        discountVnd: price.discountVnd,
        couponCode: price.couponCode,
        shippingOption: price.shippingOption,
        shippingFeeVnd: price.shippingFeeVnd,
        totalVnd: price.totalVnd,
        currency: price.currency,
        bundleId: bundleId || null,
        isDirectBundle: Boolean(bundleId),
    };
}

function assertQuoteMatches(expectedQuote, quote, requestedShippingOptionId) {
    if (!expectedQuote || typeof expectedQuote !== 'object' || !Array.isArray(expectedQuote.items)) {
        throw createCheckoutError('QUOTE_REQUIRED', 'Refresh the checkout quote before placing the order.');
    }

    if ((expectedQuote.bundleId || null) !== (quote.bundleId || null)) {
        throw createCheckoutError('QUOTE_CHANGED', 'The checkout target changed. Review the updated quote before placing the order.', 409, {
            quote,
        });
    }

    const expectedItems = expectedQuote.items;
    const currentItems = quote.items;
    const expectedIdentity = expectedItems
        .map(item => `${item.itemId}:${item.bookId}:${Number(item.quantity)}`)
        .sort();
    const currentIdentity = currentItems
        .map(item => `${item.itemId}:${item.bookId}:${item.quantity}`)
        .sort();
    if (
        expectedIdentity.length !== currentIdentity.length
        || expectedIdentity.some((item, index) => item !== currentIdentity[index])
    ) {
        throw createCheckoutError('CART_CHANGED', 'Your cart changed. Review the updated quote before placing the order.', 409);
    }

    const expectedPrices = new Map(expectedItems.map(item => [
        String(item.itemId),
        Number(item.unitPriceVnd),
    ]));
    if (currentItems.some(item => expectedPrices.get(item.itemId) !== item.unitPriceVnd)) {
        throw createCheckoutError('PRICE_CHANGED', 'A book price changed. Review the updated quote before placing the order.', 409, {
            quote,
        });
    }

    if (expectedQuote.shippingOption?.id !== requestedShippingOptionId) {
        throw createCheckoutError('QUOTE_CHANGED', 'Shipping selection changed. Review the updated quote before placing the order.', 409, {
            quote,
        });
    }

    const expectedSummary = [
        Number(expectedQuote.subtotalVnd),
        Number(expectedQuote.discountVnd),
        Number(expectedQuote.shippingFeeVnd),
        Number(expectedQuote.totalVnd),
    ];
    const currentSummary = [
        quote.subtotalVnd,
        quote.discountVnd,
        quote.shippingFeeVnd,
        quote.totalVnd,
    ];
    if (
        expectedSummary.some((amount, index) => amount !== currentSummary[index])
        || (expectedQuote.couponCode || null) !== quote.couponCode
    ) {
        throw createCheckoutError('PRICE_CHANGED', 'The checkout total changed. Review the updated quote before placing the order.', 409, {
            quote,
        });
    }
}

function createCheckoutService({ database: databaseClient = database, priceService = pricing } = {}) {
    async function readCart(userId, connection, lock = false) {
        const [rows] = await connection.query(
            `SELECT Buyer.Cart_ID, Cart_Item.Cart_Item_ID, Cart_Item.Book_ID,
                    Cart_Item.Quantity, Cart_Item.source_bundle_id, Book.Title
             FROM Buyer
             LEFT JOIN Cart_Item ON Cart_Item.Cart_ID = Buyer.Cart_ID
             LEFT JOIN Book ON Book.Book_ID = Cart_Item.Book_ID
             WHERE Buyer.User_ID = ?
             ORDER BY Cart_Item.Book_ID, Cart_Item.Cart_Item_ID${lock ? ' FOR UPDATE' : ''}`,
            [userId]
        );
        if (rows.length === 0) {
            throw createCheckoutError('CART_NOT_FOUND', 'No cart is associated with this account.', 404);
        }
        const items = rows.filter(row => row.Cart_Item_ID !== null);
        if (items.length === 0) {
            throw createCheckoutError('EMPTY_CART', 'Add at least one book before checkout.', 409);
        }
        return { cartId: rows[0].Cart_ID, items, isDirectBundle: false };
    }

    async function readBundleItems(userId, bundleId, connection, lock = false) {
        const [bundles] = await connection.query(
            `SELECT Bundle.Bundle_ID, Bundle.Status, Bundle.Summary, Recommendation_Session.Profile_snapshot
             FROM Bundle
             JOIN Recommendation_Session ON Recommendation_Session.Session_ID = Bundle.Session_ID
                AND Recommendation_Session.User_ID = Bundle.User_ID
             WHERE Bundle.Bundle_ID = ? AND Bundle.User_ID = ?${lock ? ' FOR UPDATE' : ''}`,
            [bundleId, userId]
        );
        if (bundles.length === 0) {
            throw createCheckoutError('BUNDLE_NOT_FOUND', 'Bundle was not found.', 404);
        }
        if (!['COMPLETE', 'PARTIAL'].includes(bundles[0].Status)) {
            throw createCheckoutError('INVALID_BUNDLE', 'This bundle is not available for checkout.', 422);
        }

        const [items] = await connection.query(
            `SELECT Bundle_Item.Book_ID, Bundle_Item.Step_no, Book.Title
             FROM Bundle_Item
             JOIN Book ON Book.Book_ID = Bundle_Item.Book_ID
             WHERE Bundle_Item.Bundle_ID = ? AND Bundle_Item.Kind = 'CURRENT'
             ORDER BY Bundle_Item.Step_no, Bundle_Item.Book_ID${lock ? ' FOR UPDATE' : ''}`,
            [bundleId]
        );
        if (items.length === 0 || items.length > 6 || new Set(items.map(item => item.Book_ID)).size !== items.length) {
            throw createCheckoutError('EMPTY_BUNDLE', 'The bundle has no items to purchase.', 422);
        }

        const mappedItems = items.map(row => ({
            Cart_Item_ID: `bundle-${bundleId}-${row.Book_ID}`,
            Book_ID: row.Book_ID,
            Quantity: 1,
            Title: row.Title,
            source_bundle_id: bundleId,
        }));

        return { isDirectBundle: true, bundleId, items: mappedItems, cartId: null, budgetVnd: readBundleBudget(bundles[0]) };
    }

    async function loadBooks(rows, connection, lock = false) {
        const bookIds = [...new Set(rows.map(row => row.Book_ID))].sort();
        const [books] = await connection.query(
            `SELECT Book_ID, Price, Stock_quantity, Status
             FROM Book
             WHERE Book_ID IN (?)
             ORDER BY Book_ID${lock ? ' FOR UPDATE' : ''}`,
            [bookIds]
        );
        const booksById = new Map(books.map(book => [book.Book_ID, book]));
        for (const bookId of bookIds) {
            const book = booksById.get(bookId);
            if (!book || book.Status !== 'active') {
                throw createCheckoutError('BOOK_UNAVAILABLE', 'A book in your cart is no longer available.', 409, [
                    { bookId },
                ]);
            }
            const stock = Number(book.Stock_quantity);
            if (!Number.isSafeInteger(stock) || stock < 0) {
                throw createCheckoutError('INVALID_INVENTORY', `Stock for ${bookId} is invalid.`, 500);
            }
        }

        const requested = aggregateItems(rows);
        const unavailable = requested.flatMap(item => {
            const available = Number(booksById.get(item.bookId).Stock_quantity);
            return available < item.quantity
                ? [{ bookId: item.bookId, requested: item.quantity, available }]
                : [];
        });
        if (unavailable.length > 0) {
            throw createCheckoutError('OUT_OF_STOCK', 'One or more requested quantities are no longer available.', 409, unavailable);
        }
        return { booksById, requested };
    }

    async function calculateQuote(rows, booksById, requested, input, connection, lock = false) {
        let price;
        try {
            price = await priceService.calculatePrice({
                items: requested,
                shippingOptionId: input.shippingOptionId || 'STANDARD',
                couponCode: input.couponCode,
            }, { connection, lock });
        } catch (error) {
            if (error.code === 'COUPON_NOT_FOUND' || error.code === 'COUPON_NOT_VALID'
                || error.code === 'COUPON_MINIMUM_NOT_MET' || error.code === 'INVALID_SHIPPING_OPTION') {
                error.status = 400;
            }
            throw error;
        }
        const pricesById = new Map(price.items.map(item => [item.bookId, item.unitPriceVnd]));
        if (input.budgetVnd !== undefined && price.subtotalVnd > input.budgetVnd) {
            throw createCheckoutError('BUDGET_EXCEEDED', 'Current book prices exceed the budget saved with this bundle.', 409, {
                budgetVnd: input.budgetVnd, currentSubtotalVnd: price.subtotalVnd,
            });
        }
        for (const [bookId, book] of booksById) {
            book.Price = pricesById.get(bookId);
        }
        return buildQuoteDto(rows, booksById, price, input.bundleId || null);
    }

    async function getQuote(userId, input = {}) {
        const connection = databaseClient;
        const isDirectBundle = Boolean(input.bundleId);
        const { items, budgetVnd } = isDirectBundle
            ? await readBundleItems(userId, input.bundleId, connection, false)
            : await readCart(userId, connection);
        const { booksById, requested } = await loadBooks(items, connection);
        return calculateQuote(items, booksById, requested, { ...input, budgetVnd }, connection);
    }

    async function findExistingOrder(userId, requestId, connection = databaseClient) {
        const [orders] = await connection.query(
            `SELECT Order_ID, Status, total_amount, payment_method, request_fingerprint
             FROM \`Order\`
             WHERE Buyer_ID = ? AND idempotency_key = ?`,
            [userId, requestId]
        );
        return orders[0] || null;
    }

    async function createOrder(userId, input = {}) {
        const requestId = requireUuid(input.requestId, 'requestId');
        const recipient = requireText(input.recipient, 'recipient', 100);
        const phone = requireText(input.phone, 'phone', 20);
        if (!/^[0-9+()\-\s]{6,20}$/.test(phone)) {
            throw createCheckoutError('INVALID_CHECKOUT_INPUT', 'phone must contain a valid phone number.');
        }
        const address = requireText(input.address, 'address', 200);
        const shippingOptionId = requireText(input.shippingOptionId || 'STANDARD', 'shippingOptionId', 32);
        if (!PAYMENT_METHODS.has(input.paymentMethod)) {
            throw createCheckoutError('INVALID_PAYMENT_METHOD', 'Choose COD or the clearly labeled simulated payment method.');
        }
        if (input.bundleId !== undefined && input.bundleId !== null
            && (typeof input.bundleId !== 'string' || !input.bundleId.trim() || input.bundleId.length > 36)) {
            throw createCheckoutError('INVALID_CHECKOUT_INPUT', 'bundleId is invalid.');
        }
        if (input.couponCode !== undefined && input.couponCode !== null && typeof input.couponCode !== 'string') {
            throw createCheckoutError('INVALID_CHECKOUT_INPUT', 'couponCode is invalid.');
        }
        if (!Array.isArray(input.expectedQuote?.items) || input.expectedQuote.items.some(item => !item || typeof item !== 'object')) {
            throw createCheckoutError('QUOTE_REQUIRED', 'Refresh the checkout quote before placing the order.');
        }
        const quoteItems = Array.isArray(input.expectedQuote?.items) ? input.expectedQuote.items : [];
        const fingerprint = createHash('sha256').update(JSON.stringify({
            bundleId: input.bundleId || null, recipient, phone, address, shippingOptionId,
            paymentMethod: input.paymentMethod, couponCode: input.couponCode?.trim().toUpperCase() || null,
            items: quoteItems.map(item => [item.itemId, item.bookId, Number(item.quantity), Number(item.unitPriceVnd)])
                .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))),
            totalVnd: input.expectedQuote?.totalVnd,
        })).digest('hex');
        const assertSameRequest = order => {
            if (order.request_fingerprint !== fingerprint) {
                throw createCheckoutError('IDEMPOTENCY_CONFLICT', 'This request ID belongs to a different checkout. Review the original order before creating a new request.', 409);
            }
        };

        const connection = await databaseClient.getConnection();
        let transactionStarted = false;
        try {
            await connection.beginTransaction();
            transactionStarted = true;

            const [buyers] = await connection.query(
                'SELECT Cart_ID FROM Buyer WHERE User_ID = ? FOR UPDATE',
                [userId]
            );
            if (buyers.length === 0) {
                throw createCheckoutError('CART_NOT_FOUND', 'No cart is associated with this account.', 404);
            }

            const priorOrder = await findExistingOrder(userId, requestId, connection);
            if (priorOrder) {
                assertSameRequest(priorOrder);
                await connection.commit();
                transactionStarted = false;
                return {
                    orderId: priorOrder.Order_ID,
                    orderStatus: priorOrder.Status,
                    totalVnd: Number(priorOrder.total_amount),
                    paymentMethod: priorOrder.payment_method,
                    replayed: true,
                };
            }

            const isDirectBundle = Boolean(input.bundleId);
            const { cartId, items, budgetVnd } = isDirectBundle
                ? await readBundleItems(userId, input.bundleId, connection, true)
                : await readCart(userId, connection, true);
            const { booksById, requested } = await loadBooks(items, connection, true);
            const quote = await calculateQuote(
                items,
                booksById,
                requested,
                { shippingOptionId, couponCode: input.couponCode, bundleId: input.bundleId || null, budgetVnd },
                connection,
                true
            );
            assertQuoteMatches(input.expectedQuote, quote, shippingOptionId);

            await connection.query(
                `INSERT INTO \`Order\`
                 (Buyer_ID, Status, subtotal_amount, discount_amount, shipping_fee,
                  total_amount, currency, shipping_option_id, shipping_recipient,
                  shipping_phone, shipping_address, payment_method, idempotency_key, request_fingerprint)
                 VALUES (?, 'pending', ?, ?, ?, ?, 'VND', ?, ?, ?, ?, ?, ?, ?)`,
                [
                    userId,
                    quote.subtotalVnd,
                    quote.discountVnd,
                    quote.shippingFeeVnd,
                    quote.totalVnd,
                    shippingOptionId,
                    recipient,
                    phone,
                    address,
                    input.paymentMethod,
                    requestId,
                    fingerprint,
                ]
            );
            const order = await findExistingOrder(userId, requestId, connection);
            if (!order) {
                throw createCheckoutError('ORDER_CREATE_FAILED', 'The order could not be read after insertion.', 500);
            }

            for (const row of items) {
                const book = booksById.get(row.Book_ID);
                await connection.query(
                    `INSERT INTO Order_Detail
                     (Book_ID, Order_ID, Quantity, Price, source_bundle_id)
                     VALUES (?, ?, ?, ?, ?)`,
                    [row.Book_ID, order.Order_ID, row.Quantity, book.Price, row.source_bundle_id || null]
                );
            }

            if (quote.couponCode) {
                const [coupons] = await connection.query(
                    'SELECT Coupon_ID FROM Coupon WHERE Code = ?',
                    [quote.couponCode]
                );
                if (coupons.length !== 1) {
                    throw createCheckoutError('COUPON_CHANGED', 'The selected coupon is no longer available.', 409);
                }
                await connection.query(
                    'INSERT INTO Order_Coupon (Order_ID, Coupon_ID) VALUES (?, ?)',
                    [order.Order_ID, coupons[0].Coupon_ID]
                );
            }

            const trackingNumber = `DEMO-${randomUUID()}`;
            const shippingOption = quote.shippingOption;
            await connection.query(
                `INSERT INTO Shipping (Address, Logistic_partner, Tracking_num, Ship_Status)
                 VALUES (?, ?, ?, 'pending')`,
                [address, shippingOption.label, trackingNumber]
            );
            const [shippingRows] = await connection.query(
                'SELECT Shipping_ID FROM Shipping WHERE Tracking_num = ?',
                [trackingNumber]
            );
            if (shippingRows.length !== 1) {
                throw createCheckoutError('SHIPPING_CREATE_FAILED', 'The shipping record could not be read after insertion.', 500);
            }
            await connection.query(
                'INSERT INTO Order_Shipping (Order_ID, Shipping_ID) VALUES (?, ?)',
                [order.Order_ID, shippingRows[0].Shipping_ID]
            );

            const paymentKey = `checkout:${userId}:${requestId}`;
            await connection.query(
                `INSERT INTO Payment
                 (Payment_method, Amount, Pay_Status, idempotency_key)
                 VALUES (?, ?, 'pending', ?)`,
                [input.paymentMethod, quote.totalVnd, paymentKey]
            );
            const [paymentRows] = await connection.query(
                'SELECT Payment_ID FROM Payment WHERE idempotency_key = ?',
                [paymentKey]
            );
            if (paymentRows.length !== 1) {
                throw createCheckoutError('PAYMENT_CREATE_FAILED', 'The payment record could not be read after insertion.', 500);
            }
            await connection.query(
                'INSERT INTO Order_Payment (Order_ID, Payment_ID) VALUES (?, ?)',
                [order.Order_ID, paymentRows[0].Payment_ID]
            );

            if (!isDirectBundle && cartId) {
                await connection.query('DELETE FROM Cart_Item WHERE Cart_ID = ?', [cartId]);
            }
            await connection.commit();
            transactionStarted = false;

            const attributedBundleIds = [...new Set(items.map(it => it.source_bundle_id).filter(Boolean))];
            for (const bId of attributedBundleIds) {
                try {
                    await connection.query(
                        `INSERT INTO Recommendation_Event
                            (User_ID, Event_Type, Bundle_ID, Request_ID, Metadata)
                         VALUES (?, 'PURCHASE_COMPLETED', ?, ?, ?)
                         ON DUPLICATE KEY UPDATE Event_ID = LAST_INSERT_ID(Event_ID)`,
                        [userId, bId, `order-${order.Order_ID}-${bId}`, JSON.stringify({ orderId: order.Order_ID })]
                    );
                } catch (err) {
                    // best-effort event attribution after commit
                }
            }

            return {
                orderId: order.Order_ID,
                orderStatus: 'pending',
                paymentStatus: 'pending',
                paymentMethod: input.paymentMethod,
                totalVnd: quote.totalVnd,
                currency: quote.currency,
                replayed: false,
            };
        } catch (error) {
            if (transactionStarted) await connection.rollback();
            if (error.code === 'ER_DUP_ENTRY') {
                const existing = await findExistingOrder(userId, requestId);
                if (existing) {
                    assertSameRequest(existing);
                    return {
                        orderId: existing.Order_ID,
                        orderStatus: existing.Status,
                        totalVnd: Number(existing.total_amount),
                        paymentMethod: existing.payment_method,
                        replayed: true,
                    };
                }
            }
            throw error;
        } finally {
            connection.release();
        }
    }

    return { getQuote, createOrder, findExistingOrder };
}

const service = createCheckoutService();

module.exports = {
    createCheckoutService,
    assertQuoteMatches,
    ...service,
};
