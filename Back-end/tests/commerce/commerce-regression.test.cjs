const assert = require('node:assert/strict');
const test = require('node:test');
const { calculateDiscountVnd } = require('../../src/services/pricingService');

test('coupon discounts stay within subtotal for boundary values and fractional percentages', () => {
    const coupons = [
        { Discount_type: 'percent', Discount_value: '0' },
        { Discount_type: 'percent', Discount_value: '12.5' },
        { Discount_type: 'percent', Discount_value: '100' },
        { Discount_type: 'amount', Discount_value: 999999999 },
    ];

    for (const subtotal of [0, 1, 99, 100, 101, 999999]) {
        for (const coupon of coupons) {
            const discount = calculateDiscountVnd(subtotal, {
                Min_order_value: 0,
                ...coupon,
            });
            assert.ok(Number.isSafeInteger(discount));
            assert.ok(discount >= 0);
            assert.ok(discount <= subtotal);
        }
    }
});

test('coupon minimum and invalid percentage boundaries fail closed', () => {
    assert.throws(
        () => calculateDiscountVnd(999, {
            Discount_type: 'amount',
            Discount_value: 100,
            Min_order_value: 1000,
        }),
        { code: 'COUPON_MINIMUM_NOT_MET' }
    );
    assert.throws(
        () => calculateDiscountVnd(1000, {
            Discount_type: 'percent',
            Discount_value: '100.01',
            Min_order_value: 0,
        }),
        { code: 'INVALID_COUPON' }
    );
});
