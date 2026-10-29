const router = require('express').Router();
const authors = require('../controllers/authorController');
const { verifyToken, checkPermission } = require('../middleWare/authMiddleware');
const admin = [verifyToken, checkPermission(['SuperAdmin', 'ContentManager', 'BookManager', 'Admin', 'CategoryManager', 'DefaultAdmin'])];
router.get('/authors', authors.getAllAuthors);
router.post('/authors', ...admin, authors.createAuthor);
router.put('/authors/:id', ...admin, authors.updateAuthor);
router.delete('/authors/:id', ...admin, authors.deleteAuthor);
module.exports = router;
