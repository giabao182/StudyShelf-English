const express = require('express');
const router = express.Router();
// Gọi controller mà bạn vừa tạo lúc nãy
const categoryController = require('../controllers/categoryController');
const { verifyToken, checkPermission } = require('../middleWare/authMiddleware');

// Định nghĩa đường dẫn: GET /books
router.get('/category', categoryController.getAllCategories);
// Thứ tự: Token -> Kiểm tra Role -> Xử lý Controller
router.post('/category', verifyToken, 
    checkPermission([
        'Admin', 'SuperAdmin', 'DefaultAdmin', 
        'SystemAdmin', 'ContentManager', 'CategoryManager'
    ]), 
    categoryController.createCategory
);
router.delete('/category/:id', verifyToken, 
    checkPermission([
        'Admin', 'SuperAdmin', 'DefaultAdmin', 
        'SystemAdmin', 'ContentManager', 'CategoryManager'
    ]), 
    categoryController.deleteCategory
);
router.get('/category/:id', categoryController.getOneCategory); // Không cần checkPermission
router.put('/category/:id', verifyToken, 
    checkPermission([
        'Admin', 'SuperAdmin', 'DefaultAdmin', 
        'SystemAdmin', 'ContentManager', 'CategoryManager'
    ]), 
    categoryController.updateCategory
);

module.exports = router;