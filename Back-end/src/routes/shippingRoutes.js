const express = require('express');
const router = express.Router();
const shippingController = require('../controllers/shippingController'); 
const { verifyToken, checkPermission } = require('../middleWare/authMiddleware');

// POST /shipping - Tạo bản ghi vận chuyển mới (Cần Admin/Logistics Role)
router.post('/shipping', 
    verifyToken, 
    checkPermission(['SuperAdmin', 'OrderManager', 'Admin', 'DefaultAdmin', 'SystemAdmin']),
    shippingController.createShippingRecord
);

router.get('/shipping', 
    verifyToken, 
    checkPermission(['SuperAdmin', 'OrderManager', 'Admin', 'DefaultAdmin', 'SystemAdmin']), 
    shippingController.getAllShippingRecords
);

router.get('/user/shipping', verifyToken, shippingController.getUserShippingHistory);
router.get('/shipping/:orderId', verifyToken, shippingController.getShippingDetails);

router.put('/admin/shipping/:id', 
    verifyToken, 
    checkPermission(['SuperAdmin', 'OrderManager', 'Admin', 'DefaultAdmin', 'SystemAdmin']), 
    shippingController.updateShippingStatus
);
router.delete('/admin/shipping/:id', 
    verifyToken, 
    checkPermission(['SuperAdmin', 'OrderManager', 'Admin', 'DefaultAdmin', 'SystemAdmin']), 
    shippingController.deleteShipping
);

module.exports = router;