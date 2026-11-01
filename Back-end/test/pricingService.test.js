const assert = require('node:assert/strict');
const test = require('node:test');
const {
    calculateBookSubtotal,
    calculateDiscountVnd,
    calculatePrice,
    getShippingOptions,
} = require('../src/services/pricingService');

class PricingConnection {
    constructor({ books = [], coupons = [] } = {}) {
        this.books = books;
        this.coupons = coupons;
        this.queries = [];
    }

    async query(sql, values) {
        this.queries.push({ sql, values });
        if (sql.includes('FROM Book')) {
            const ids = values[0];
            return [this.books.filter(book => ids.includes(book.Book_ID)), []];
        }
        if (sql.includes('FROM Coupon')) {
            return [this.coupons.filter(coupon => coupon.Code === values[0]), []];
        }
        throw new Error(`Unexpected SQL query: ${sql}`);
    }
}

const activeCoupon = overrides => ({
    Code: 'SAVE10',
    Discount_type: 'percent',
    Discount_value: '10.00',
    Min_order_value: '1000.00',
    Status: 'active',
    IsStarted: 1,
    IsNotExpired: 1,
    ...overrides,
});

test('calculates current server book prices and ignores client-supplied amounts', async () => {
    const connection = new PricingConnection({
        books: [
            { Book_ID: 'BOK001', Price: '120000.00' },
            { Book_ID: 'BOK002', Price: '50000.00' },
        ],
    });
    const result = await calculateBookSubtotal([
        { bookId: 'BOK001', quantity: 1, priceVnd: 1 },
        { bookId: 'BOK002', quantity: 2, priceVnd: 0 },
    ], { connection });

    assert.deepEqual(result, {
        items: [
            { bookId: 'BOK001', quantity: 1, unitPriceVnd: 120000, lineTotalVnd: 120000 },
            { bookId: 'BOK002', quantity: 2, unitPriceVnd: 50000, lineTotalVnd: 100000 },
        ],
        subtotalVnd: 220000,
    });
    assert.deepEqual(connection.queries[0].values, [['BOK001', 'BOK002']]);
});

test('uses the same server pricing calculation for books, coupon, and shipping', async () => {
    const connection = new PricingConnection({
        books: [{ Book_ID: 'BOK001', Price: '120000.00' }],
        coupons: [activeCoupon({ Discount_value: '12.50' })],
    });
    const result = await calculatePrice({
        items: [{ bookId: 'BOK001', quantity: 2 }],
        shippingOptionId: 'EXPRESS',
        couponCode: 'SAVE10',
    }, { connection });

    assert.equal(result.subtotalVnd, 240000);
    assert.equal(result.discountVnd, 30000);
    assert.equal(result.shippingFeeVnd, 50000);
    assert.equal(result.totalVnd, 260000);
    assert.equal(result.couponCode, 'SAVE10');
});

test('caps fixed coupon discount at subtotal and never returns a negative total', () => {
    assert.equal(calculateDiscountVnd(5000, {
        Discount_type: 'amount',
        Discount_value: '9000',
        Min_order_value: '0',
    }), 5000);
});

test('rejects expired, inactive, and below-minimum coupons', async t => {
    await t.test('expired coupon', async () => {
        const connection = new PricingConnection({
            books: [{ Book_ID: 'BOK001', Price: 10000 }],
            coupons: [activeCoupon({ IsNotExpired: 0 })],
        });
        await assert.rejects(
            calculatePrice({
                items: [{ bookId: 'BOK001', quantity: 1 }],
                couponCode: 'SAVE10',
            }, { connection }),
            { code: 'COUPON_NOT_VALID' }
        );
    });

    await t.test('inactive coupon', async () => {
        const connection = new PricingConnection({
            books: [{ Book_ID: 'BOK001', Price: 10000 }],
            coupons: [activeCoupon({ Status: 'disabled' })],
        });
        await assert.rejects(
            calculatePrice({
                items: [{ bookId: 'BOK001', quantity: 1 }],
                couponCode: 'SAVE10',
            }, { connection }),
            { code: 'COUPON_NOT_VALID' }
        );
    });

    await t.test('minimum not met', async () => {
        const connection = new PricingConnection({
            books: [{ Book_ID: 'BOK001', Price: 10000 }],
            coupons: [activeCoupon({ Min_order_value: '20000.00' })],
        });
        await assert.rejects(
            calculatePrice({
                items: [{ bookId: 'BOK001', quantity: 1 }],
                couponCode: 'SAVE10',
            }, { connection }),
            { code: 'COUPON_MINIMUM_NOT_MET' }
        );
    });
});

test('rejects invalid quantities, missing books, invalid coupons, and unknown shipping options', async () => {
    const connection = new PricingConnection({
        books: [{ Book_ID: 'BOK001', Price: 10000 }],
        coupons: [activeCoupon({ Discount_value: '101.00' })],
    });
    await assert.rejects(
        calculateBookSubtotal([{ bookId: 'BOK001', quantity: 0 }], { connection }),
        { code: 'INVALID_QUANTITY' }
    );
    await assert.rejects(
        calculateBookSubtotal([{ bookId: 'BOK404', quantity: 1 }], { connection }),
        { code: 'BOOK_NOT_FOUND' }
    );
    await assert.rejects(
        calculatePrice({
            items: [{ bookId: 'BOK001', quantity: 1 }],
            couponCode: 'SAVE10',
        }, { connection }),
        { code: 'INVALID_COUPON' }
    );
    await assert.rejects(
        calculatePrice({
            items: [{ bookId: 'BOK001', quantity: 1 }],
            shippingOptionId: 'CLIENT_SUPPLIED_FEE',
        }, { connection }),
        { code: 'INVALID_SHIPPING_OPTION' }
    );
});

test('exposes stable demo shipping options with integer VND fees', () => {
    const options = getShippingOptions();
    assert.deepEqual(options.map(({ id, feeVnd }) => [id, feeVnd]), [
        ['STANDARD', 30000],
        ['EXPRESS', 50000],
    ]);
    assert.ok(options.every(option => option.isDemo && Number.isSafeInteger(option.feeVnd)));
});
