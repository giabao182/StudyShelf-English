const express = require('express');
const checkoutController = require('../controllers/checkoutController');
const { verifyToken } = require('../middleWare/authMiddleware');

const router = express.Router();

router.get('/checkout/shipping-options', checkoutController.getShippingOptions);
router.post('/checkout/quote', verifyToken, checkoutController.getQuote);
router.post('/checkout', verifyToken, checkoutController.createCheckout);

module.exports = router;
