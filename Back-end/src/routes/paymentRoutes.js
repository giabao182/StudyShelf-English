const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController'); 
const { verifyToken } = require('../middleWare/authMiddleware');

router.post('/payment', verifyToken, paymentController.legacyPaymentUnavailable);
router.post('/payments/:orderId/simulated-outcome', verifyToken, paymentController.simulatePaymentOutcome);
router.post('/payments/:orderId/retry', verifyToken, paymentController.retrySimulatedPayment);

module.exports = router;
