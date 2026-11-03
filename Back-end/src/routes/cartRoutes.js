const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController'); 
const { verifyToken } = require('../middleWare/authMiddleware'); 

// Route: POST /cart - Thêm sản phẩm vào giỏ hàng (Cần Token)
router.post('/cart', verifyToken, cartController.addItemToCart);
router.post('/cart/bundle', verifyToken, cartController.addBundleToCart);
router.get('/cart', verifyToken, cartController.getCartContents);
router.delete('/cart/:itemId', verifyToken, cartController.removeItemFromCart);

module.exports = router;
