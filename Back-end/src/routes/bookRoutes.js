const express = require('express');
const router = express.Router();
// Gọi controller mà bạn vừa tạo lúc nãy
const bookController = require('../controllers/bookControler');
const { verifyToken, checkPermission } = require('../middleWare/authMiddleware');

// Định nghĩa đường dẫn: GET /books
router.get('/books', bookController.getAllBooks);
router.get('/books/:id', bookController.getOneBook);
router.post('/books', verifyToken, 
    checkPermission([
        'SuperAdmin', 'ContentManager', 'BookManager', 
        'Admin', 'CategoryManager', 'DefaultAdmin'
    ]), 
bookController.createBook
);
router.delete('/books/:id', verifyToken, 
    checkPermission([
        'SuperAdmin', 'ContentManager', 'BookManager', 
        'Admin', 'CategoryManager', 'DefaultAdmin'
    ]), 
    bookController.deleteBook
);
router.put('/books/:id', verifyToken, 
    checkPermission([
        'SuperAdmin', 'ContentManager', 'BookManager',
         'Admin', 'CategoryManager', 'DefaultAdmin'
        ]), 
    bookController.updateBook
);

module.exports = router;