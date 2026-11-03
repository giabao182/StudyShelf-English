const express = require('express');
const router = express.Router();
// Import Controller và Middleware
const cartController = require('../controllers/cartController'); 
const { verifyToken } = require('../middleWare/authMiddleware'); 

// Route: POST /cart - Thêm sản phẩm vào giỏ hàng (Cần Token)
router.post('/cart', verifyToken, cartController.addItemToCart);
router.post('/cart/bundles', verifyToken, cartController.addBundleToCart);
router.post('/cart/bundle', verifyToken, cartController.addBundleToCart);
router.get('/cart', verifyToken, cartController.getCartContents);
router.patch('/cart/:itemId', verifyToken, cartController.setItemQuantity);
router.delete('/cart/:itemId', verifyToken, cartController.removeItemFromCart);

module.exports = router;
