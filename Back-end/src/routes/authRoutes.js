const express = require('express');
const router = express.Router();
// Gọi controller xử lý đăng nhập
const authController = require('../controllers/authController');
const {verifyToken} = require('../middleWare/authMiddleware');

// Định nghĩa đường dẫn: POST /login

router.get('/profile', verifyToken, authController.getProfile);
router.post('/login', authController.login);
router.post('/register', authController.register);
router.post('/forgot-password', authController.forgotPassword);
router.post('/verify-reset-code', authController.verifyResetCode);
router.post('/reset-password', authController.resetPassword);
router.post('/support/contact', authController.contactSupport);
router.get('/support/recent-emails', authController.getRecentDevEmails);


module.exports = router;