const express = require('express');
const router = express.Router();
const wishlistController = require('../controllers/wishlistController');
const { verifyToken } = require('../middleWare/authMiddleware');

// GET /wishlist - Xem danh sách yêu thích (Cần Token)
router.get('/wishlist', verifyToken, wishlistController.getWishlist);
router.post('/wishlist', verifyToken, wishlistController.addToWishlist);
router.delete('/wishlist/:wishlistId/book/:bookId', verifyToken, wishlistController.removeFromWishlist);
router.post('/wishlist/new', verifyToken, wishlistController.createNamedWishlist);
router.put('/wishlist/:id', verifyToken, wishlistController.updateWishlist);
router.delete('/wishlist/:wishlistId', verifyToken, wishlistController.deleteWishlist);

module.exports = router;