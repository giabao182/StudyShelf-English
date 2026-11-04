const crypto = require('crypto');
const cartService = require('../services/cartService');
const cartBundleService = require('../services/cartBundleService');

function handleCartError(error, res) {
    if (error.status) {
        return res.status(error.status).json({
            code: error.code,
            error: error.message,
            ...(error.details ? { details: error.details } : {}),
        });
    }
    console.error('Cart request failed:', error.code || error.message);
    return res.status(500).json({
        code: 'CART_ERROR',
        error: 'Không thể cập nhật giỏ hàng. Vui lòng thử lại.',
    });
}

exports.getCartContents = async (req, res) => {
    try {
        return res.status(200).json(await cartService.getCart(req.user.id));
    } catch (error) {
        return handleCartError(error, res);
    }
};

exports.addItemToCart = async (req, res) => {
    try {
        const cart = await cartService.addBook(req.user.id, req.body);
        return res.status(200).json(cart);
    } catch (error) {
        return handleCartError(error, res);
    }
};

exports.setItemQuantity = async (req, res) => {
    try {
        const body = req.body || {};
        const cart = await cartService.setQuantity(
            req.user.id,
            req.params.itemId,
            body.quantity
        );
        return res.status(200).json(cart);
    } catch (error) {
        return handleCartError(error, res);
    }
};

exports.removeItemFromCart = async (req, res) => {
    try {
        const cart = await cartService.removeItem(req.user.id, req.params.itemId);
        return res.status(200).json(cart);
    } catch (error) {
        return handleCartError(error, res);
    }
};

exports.addBundleToCart = async (req, res) => {
    try {
        const body = req.body || {};
        const cart = await cartBundleService.addBundle(
            req.user.id,
            body.bundleId,
            (typeof body.requestId === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.requestId.trim()))
                ? body.requestId.trim()
                : crypto.randomUUID()
        );
        return res.status(200).json(cart);
    } catch (error) {
        return handleCartError(error, res);
    }
};
