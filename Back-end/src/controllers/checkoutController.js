const checkoutService = require('../services/checkoutService');
const pricingService = require('../services/pricingService');

function handleCheckoutError(error, res) {
    const conflictCodes = [
        'PRICE_CHANGED',
        'QUOTE_CHANGED',
        'CART_CHANGED',
        'OUT_OF_STOCK',
        'BOOK_UNAVAILABLE',
        'COUPON_CHANGED',
        'EMPTY_BUNDLE',
    ];
    const inputCodes = [
        'INVALID_CHECKOUT_INPUT',
        'INVALID_IDEMPOTENCY_KEY',
        'INVALID_PAYMENT_METHOD',
        'QUOTE_REQUIRED',
        'INVALID_SHIPPING_OPTION',
        'COUPON_NOT_FOUND',
        'COUPON_NOT_VALID',
        'COUPON_MINIMUM_NOT_MET',
        'BUNDLE_NOT_FOUND',
        'INVALID_BUNDLE',
    ];
    const status = error.status || (
        conflictCodes.includes(error.code) ? 409
            : inputCodes.includes(error.code) ? 400
                : 500
    );
    if (status >= 500) {
        console.error('Checkout request failed:', error.code || error.message);
    }
    return res.status(status).json({
        code: error.code || 'CHECKOUT_ERROR',
        error: status >= 500 ? 'Không thể xử lý checkout. Vui lòng thử lại.' : error.message,
        ...(error.details ? { details: error.details } : {}),
    });
}

exports.getShippingOptions = (req, res) => {
    return res.status(200).json({ options: pricingService.getShippingOptions() });
};

exports.getQuote = async (req, res) => {
    try {
        const quote = await checkoutService.getQuote(req.user.id, req.body || {});
        return res.status(200).json(quote);
    } catch (error) {
        return handleCheckoutError(error, res);
    }
};

exports.createCheckout = async (req, res) => {
    try {
        const result = await checkoutService.createOrder(req.user.id, req.body || {});
        return res.status(result.replayed ? 200 : 201).json(result);
    } catch (error) {
        return handleCheckoutError(error, res);
    }
};
