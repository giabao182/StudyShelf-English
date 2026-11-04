const SHIPPING_OPTIONS = Object.freeze({
    STANDARD: Object.freeze({
        id: 'STANDARD',
        label: 'Tiêu chuẩn (demo)',
        feeVnd: 30000,
        eta: '3-5 ngày làm việc',
        isDemo: true,
    }),
    EXPRESS: Object.freeze({
        id: 'EXPRESS',
        label: 'Nhanh (demo)',
        feeVnd: 50000,
        eta: '1-2 ngày làm việc',
        isDemo: true,
    }),
});

function createPricingError(code, message) {
    const error = new Error(message);
    error.code = code;
    return error;
}

function parseVnd(value, label) {
    const amount = Number(value);
    if (!Number.isSafeInteger(amount) || amount < 0) {
        throw createPricingError('INVALID_PRICE', `${label} must be a non-negative integer VND amount.`);
    }
    return amount;
}

function normalizeItems(items) {
    if (!Array.isArray(items) || items.length === 0) {
        throw createPricingError('EMPTY_CART', 'At least one book is required to calculate a price.');
    }

    const quantities = new Map();
    for (const item of items) {
        if (!item || typeof item.bookId !== 'string' || item.bookId.trim().length === 0) {
            throw createPricingError('INVALID_BOOK_ID', 'Each price item must have a book ID.');
        }
        if (!Number.isSafeInteger(item.quantity) || item.quantity <= 0) {
            throw createPricingError('INVALID_QUANTITY', 'Book quantity must be a positive safe integer.');
        }

        const bookId = item.bookId.trim();
        const quantity = (quantities.get(bookId) || 0) + item.quantity;
        if (!Number.isSafeInteger(quantity)) {
            throw createPricingError('INVALID_QUANTITY', 'Combined book quantity exceeds the supported range.');
        }
        quantities.set(bookId, quantity);
    }

    return [...quantities].map(([bookId, quantity]) => ({ bookId, quantity }));
}

function calculateLineTotal(priceVnd, quantity) {
    const lineTotal = BigInt(priceVnd) * BigInt(quantity);
    if (lineTotal > BigInt(Number.MAX_SAFE_INTEGER)) {
        throw createPricingError('PRICE_LIMIT_EXCEEDED', 'Book line total exceeds the supported VND range.');
    }
    return Number(lineTotal);
}

async function loadBookPrices(bookIds, connection, lock = false) {
    const sql = lock
        ? `SELECT Book_ID, Price
           FROM Book
           WHERE Book_ID IN (?)
           ORDER BY Book_ID
           FOR UPDATE`
        : 'SELECT Book_ID, Price FROM Book WHERE Book_ID IN (?)';
    const [books] = await connection.query(
        sql,
        [bookIds]
    );
    const prices = new Map(books.map(book => [book.Book_ID, parseVnd(book.Price, `Price for ${book.Book_ID}`)]));

    const missingBookIds = bookIds.filter(bookId => !prices.has(bookId));
    if (missingBookIds.length > 0) {
        throw createPricingError('BOOK_NOT_FOUND', `Books not found: ${missingBookIds.join(', ')}.`);
    }
    return prices;
}

async function calculateBookSubtotal(items, options = {}) {
    const normalizedItems = normalizeItems(items);
    const connection = options.connection || require('../config/db');
    const prices = await loadBookPrices(
        normalizedItems.map(item => item.bookId),
        connection,
        options.lock === true
    );

    const pricedItems = normalizedItems.map(item => {
        const unitPriceVnd = prices.get(item.bookId);
        return {
            ...item,
            unitPriceVnd,
            lineTotalVnd: calculateLineTotal(unitPriceVnd, item.quantity),
        };
    });
    const subtotalBigInt = pricedItems.reduce(
        (subtotal, item) => subtotal + BigInt(item.lineTotalVnd),
        0n
    );
    if (subtotalBigInt > BigInt(Number.MAX_SAFE_INTEGER)) {
        throw createPricingError('PRICE_LIMIT_EXCEEDED', 'Book subtotal exceeds the supported VND range.');
    }

    return { items: pricedItems, subtotalVnd: Number(subtotalBigInt) };
}

function parsePercentHundredths(value) {
    const match = String(value).match(/^(\d+)(?:\.(\d{1,2}))?$/);
    if (!match) {
        throw createPricingError('INVALID_COUPON', 'Coupon percentage must be a valid non-negative number.');
    }
    const hundredths = Number(match[1]) * 100 + Number((match[2] || '').padEnd(2, '0') || 0);
    if (!Number.isSafeInteger(hundredths) || hundredths > 10000) {
        throw createPricingError('INVALID_COUPON', 'Coupon percentage must not exceed 100%.');
    }
    return hundredths;
}

function calculateDiscountVnd(subtotalVnd, coupon) {
    const subtotal = parseVnd(subtotalVnd, 'Subtotal');
    const minimumOrderVnd = parseVnd(coupon.Min_order_value ?? 0, 'Coupon minimum order');
    if (subtotal < minimumOrderVnd) {
        throw createPricingError('COUPON_MINIMUM_NOT_MET', 'The book subtotal does not meet the coupon minimum.');
    }

    const discountValue = coupon.Discount_value;
    let discountVnd;
    if (coupon.Discount_type === 'percent') {
        const percentHundredths = parsePercentHundredths(discountValue);
        const roundedDiscount = (
            BigInt(subtotal) * BigInt(percentHundredths) + 5000n
        ) / 10000n;
        discountVnd = Number(roundedDiscount);
    } else if (coupon.Discount_type === 'amount') {
        discountVnd = parseVnd(discountValue, 'Coupon discount');
    } else {
        throw createPricingError('INVALID_COUPON', 'Coupon discount type is not supported.');
    }

    return Math.min(discountVnd, subtotal);
}

async function loadCoupon(code, connection, lock = false) {
    const [coupons] = await connection.query(
        `SELECT Code, Discount_type, Discount_value, Min_order_value, Status,
                (Valid_from <= CURRENT_DATE()) AS IsStarted,
                (Valid_to >= CURRENT_DATE()) AS IsNotExpired
         FROM Coupon
         WHERE Code = ?${lock ? ' FOR UPDATE' : ''}`,
        [code]
    );
    if (coupons.length === 0) {
        throw createPricingError('COUPON_NOT_FOUND', 'Coupon code was not found.');
    }

    const coupon = coupons[0];
    if (coupon.Status !== 'active' || Number(coupon.IsStarted) !== 1 || Number(coupon.IsNotExpired) !== 1) {
        throw createPricingError('COUPON_NOT_VALID', 'Coupon is inactive, not started, or expired.');
    }
    return coupon;
}

function getShippingOptions() {
    return Object.values(SHIPPING_OPTIONS).map(option => ({ ...option }));
}

async function calculatePrice({ items, shippingOptionId = 'STANDARD', couponCode }, options = {}) {
    const shippingOption = SHIPPING_OPTIONS[shippingOptionId];
    if (!shippingOption) {
        throw createPricingError('INVALID_SHIPPING_OPTION', 'Shipping option is not supported.');
    }

    const { items: pricedItems, subtotalVnd } = await calculateBookSubtotal(items, options);
    const connection = options.connection || require('../config/db');
    let discountVnd = 0;
    let appliedCouponCode = null;
    if (couponCode !== undefined && couponCode !== null && String(couponCode).trim() !== '') {
        const coupon = await loadCoupon(String(couponCode).trim(), connection, options.lock === true);
        discountVnd = calculateDiscountVnd(subtotalVnd, coupon);
        appliedCouponCode = coupon.Code;
    }

    const shippingFeeVnd = parseVnd(shippingOption.feeVnd, 'Shipping fee');
    const totalBigInt = BigInt(subtotalVnd) - BigInt(discountVnd) + BigInt(shippingFeeVnd);
    if (totalBigInt < 0n || totalBigInt > BigInt(Number.MAX_SAFE_INTEGER)) {
        throw createPricingError('PRICE_LIMIT_EXCEEDED', 'Order total is outside the supported VND range.');
    }

    return {
        currency: 'VND',
        items: pricedItems,
        subtotalVnd,
        discountVnd,
        couponCode: appliedCouponCode,
        shippingOption: { ...shippingOption },
        shippingFeeVnd,
        totalVnd: Number(totalBigInt),
    };
}

module.exports = {
    calculateBookSubtotal,
    calculateDiscountVnd,
    calculatePrice,
    getShippingOptions,
};
