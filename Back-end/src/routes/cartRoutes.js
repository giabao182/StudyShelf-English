const express = require('express');
const router = express.Router();
// Import Controller và Middleware
const cartController = require('../controllers/cartController'); 
const { verifyToken } = require('../middleWare/authMiddleware'); 

// Route: POST /cart - Thêm sản phẩm vào giỏ hàng (Cần Token)
router.post('/cart', verifyToken, cartController.addItemToCart);
router.get('/cart', verifyToken, cartController.getCartContents);
router.delete('/cart/:itemId', verifyToken, cartController.removeItemFromCart);

module.exports = router;