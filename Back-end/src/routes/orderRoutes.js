const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { verifyToken, checkPermission } = require('../middleWare/authMiddleware');

// Đặt hàng
router.post('/order', verifyToken, orderController.placeOrder);

// Cập nhật trạng thái đơn hàng
router.put('/order/:orderId', verifyToken, orderController.updateOrder);

// Xem danh sách đơn hàng (bonus)
router.get('/orders', verifyToken, orderController.getOrderHistory);

// Xem chi tiết 1 đơn hàng (bonus)
router.get('/order/:orderId', verifyToken, orderController.getOrderDetail);

router.delete('/orders/:id', 
    verifyToken, 
    checkPermission(['SuperAdmin', 'OrderManager', 'Admin', 'DefaultAdmin', 'SystemAdmin']), 
    orderController.deleteOrderByAdmin
);

router.get('/orders/admin', 
    verifyToken, 
    checkPermission(['SuperAdmin', 'OrderManager', 'Admin', 'DefaultAdmin', 'SystemAdmin']), 
    orderController.getAdminOrderOverview
);

router.put('/orders/:id', 
    verifyToken, 
    checkPermission(['SuperAdmin', 'OrderManager', 'Admin', 'DefaultAdmin', 'SystemAdmin']), 
    orderController.updateOrderByAdmin
);
module.exports = router;