const express = require('express');
const router = express.Router();
const couponController = require('../controllers/couponController');
const { verifyToken, checkPermission } = require('../middleWare/authMiddleware');

router.get('/coupons/:code', verifyToken, couponController.checkCouponValidity);

router.get('/couponsForAdmin', 
    verifyToken, 
    checkPermission(['SuperAdmin', 'MarketingManager']), 
    couponController.getAllCoupons
);

// POST /coupons - Tạo mã giảm giá mới (Cần Admin/Marketing Role)
router.post('/coupons', 
    verifyToken, 
    checkPermission(['SuperAdmin', 'MarketingManager']), 
    couponController.createCoupon
);

// PUT /coupons/:code - Cập nhật Coupon (Cần Admin Role)
router.put('/coupons/:code', 
    verifyToken, 
    checkPermission(['SuperAdmin', 'MarketingManager']), 
    couponController.updateCoupon
);

// DELETE /coupons/:code - Xóa Coupon (Cần Admin Role)
router.delete('/coupons/:code', 
    verifyToken, 
    checkPermission(['SuperAdmin', 'MarketingManager']), 
    couponController.deleteCoupon
);

//  CÔNG KHAI - Xem tất cả mã giảm giá (không cần đăng nhập)
router.get('/coupons', couponController.getAvailableCoupons);

//  CẦN ĐĂNG NHẬP - Kiểm tra mã cụ thể
router.get('/coupon/:code', verifyToken, couponController.checkCouponValidity);

//  CẦN ĐĂNG NHẬP - Áp dụng mã giảm giá (tính toán)
router.post('/coupon/apply', verifyToken, couponController.applyCoupon);

module.exports = router;