const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController'); 
const { verifyToken } = require('../middleWare/authMiddleware');

router.post('/payment', verifyToken, paymentController.legacyPaymentUnavailable);

module.exports = router;