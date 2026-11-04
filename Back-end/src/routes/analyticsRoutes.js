const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { verifyToken } = require('../middleWare/authMiddleware');

// Ghi nhận sự kiện hành vi đề xuất
router.post('/analytics/events', verifyToken, analyticsController.recordEvent);

// Lấy số liệu phễu chuyển đổi (admin hoặc buyer)
router.get('/analytics/funnel', verifyToken, analyticsController.getFunnelMetrics);

// Lấy toàn bộ số liệu tổng quan, doanh số, lượt mua, sách bán chạy
router.get('/analytics/dashboard', verifyToken, analyticsController.getDashboardMetrics);

module.exports = router;

