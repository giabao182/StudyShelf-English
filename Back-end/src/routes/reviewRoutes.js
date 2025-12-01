const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { verifyToken } = require('../middleWare/authMiddleware');

// POST /reviews - Tạo đánh giá mới (Cần Token)
router.post('/reviews', verifyToken, reviewController.createReview);

// GET /reviews/:bookId - Lấy tất cả đánh giá của một sách
router.get('/reviews/:bookId', reviewController.getBookReviews);

// DELETE /reviews/:reviewId - Xóa đánh giá (Cần Token)
router.delete('/reviews/:reviewId', verifyToken, reviewController.deleteReview);

module.exports = router;