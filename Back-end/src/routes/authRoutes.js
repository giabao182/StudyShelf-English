const express = require('express');
const router = express.Router();
// Gọi controller xử lý đăng nhập
const authController = require('../controllers/authController');
const {verifyToken} = require('../middleWare/authMiddleware');

// Định nghĩa đường dẫn: POST /login

router.get('/profile', verifyToken, authController.getProfile);
router.post('/login', authController.login);
router.post('/register', authController.register);
router.post('/forgot-password', authController.passwordRecoveryUnavailable);
router.post('/reset-password', authController.passwordRecoveryUnavailable);

module.exports = router;