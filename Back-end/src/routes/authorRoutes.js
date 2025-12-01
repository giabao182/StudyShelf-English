const express = require('express');
const router = express.Router();
const authorController = require('../controllers/authorController');
// (Có thể thêm verifyToken nếu muốn bảo vệ, nhưng thường list tác giả là public hoặc admin)

// GET /authors - Lấy danh sách tác giả
router.get('/authors', authorController.getAllAuthors);

module.exports = router;