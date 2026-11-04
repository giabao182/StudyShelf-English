const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { verifyToken, checkPermission } = require('../middleWare/authMiddleware');
const orderAdminRoles = ['SuperAdmin', 'OrderManager', 'Admin', 'DefaultAdmin', 'SystemAdmin'];

// The old checkout accepted no server quote and is retired until the new flow is available.
router.post('/order', verifyToken, orderController.legacyCheckoutUnavailable);

// Legacy path retained for admin clients; buyers cannot set order states.
router.put('/order/:orderId', verifyToken, checkPermission(orderAdminRoles), orderController.updateOrder);

// Xem danh sách đơn hàng (bonus)
router.get('/orders', verifyToken, orderController.getOrderHistory);
router.post('/orders/:orderId/cancel', verifyToken, orderController.cancelOwnOrder);

// Xem chi tiết 1 đơn hàng (bonus)
router.get('/order/:orderId', verifyToken, orderController.getOrderDetail);
router.get('/orders/admin/:orderId',
    verifyToken,
    checkPermission(orderAdminRoles),
    orderController.getAdminOrderDetail
);

router.delete('/orders/:id', 
    verifyToken, 
    checkPermission(orderAdminRoles),
    orderController.deleteOrderByAdmin
);

router.get('/orders/admin', 
    verifyToken, 
    checkPermission(orderAdminRoles),
    orderController.getAdminOrderOverview
);

router.put('/orders/:id', 
    verifyToken, 
    checkPermission(orderAdminRoles),
    orderController.updateOrderByAdmin
);
module.exports = router;