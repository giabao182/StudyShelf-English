const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController'); 
const { verifyToken, checkPermission, checkHierarchy } = require('../middleWare/authMiddleware'); // Cần Middleware

// PUT /profile - Cập nhật thông tin người dùng
router.put('/profile', verifyToken, userController.updateUserProfile); 
router.delete('/profile', verifyToken, userController.deleteUserAccount);
router.get('/profile/phones', verifyToken, userController.getUserPhones); 
router.put('/profile/phones/:oldNumber', verifyToken, userController.updatePhoneNumber);
router.post('/profile/phones', verifyToken, userController.addPhoneNumber);
router.delete('/profile/phones/:number', verifyToken, userController.deletePhoneNumber);
router.get('/users', 
    verifyToken, 
    checkPermission(['SuperAdmin', 'UserManager', 'SystemAdmin', 'Admin', 'DefaultAdmin']), 
    userController.getAllUsers
);
router.post('/users', 
    verifyToken, 
    checkPermission(['SuperAdmin', 'UserManager']), 
    userController.createUserByAdmin
);

// 2. UPDATE: Sửa thông tin người dùng (Cần quyền Admin + Cấp bậc cao hơn)
router.put('/users/:id', 
    verifyToken, 
    checkPermission(['SuperAdmin', 'UserManager']), 
    checkHierarchy, // <-- BẢO VỆ: Không cho sửa người cấp cao hơn
    userController.updateUserByAdmin
);

// 3. DELETE: Xóa người dùng (Cần quyền Admin + Cấp bậc cao hơn)
router.delete('/users/:id', 
    verifyToken, 
    checkPermission(['SuperAdmin', 'SystemAdmin', 'UserManager']), 
    checkHierarchy, // <-- BẢO VỆ: Không cho xóa người cấp cao hơn
    userController.deleteUserByAdmin
);

module.exports = router;