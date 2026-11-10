const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { verifyToken, checkAdmin } = require('../middleWare/authMiddleware');

// Ghi nhận sự kiện hành vi đề xuất
router.post('/analytics/events', verifyToken, analyticsController.recordEvent);

// Lấy số liệu phễu chuyển đổi (chỉ dành cho admin)
router.get('/analytics/funnel', verifyToken, checkAdmin, analyticsController.getFunnelMetrics);

// Lấy toàn bộ số liệu tổng quan, doanh số, lượt mua, sách bán chạy (chỉ dành cho admin)
router.get('/analytics/dashboard', verifyToken, checkAdmin, analyticsController.getDashboardMetrics);

module.exports = router;

