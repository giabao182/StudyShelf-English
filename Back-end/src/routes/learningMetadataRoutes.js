const express = require('express');
const controller = require('../controllers/learningMetadataController');
const { verifyToken, checkAdmin } = require('../middleWare/authMiddleware');
const router = express.Router();

router.get('/learning/taxonomies', controller.getPublicTaxonomies);
router.get('/admin/learning/taxonomies', verifyToken, checkAdmin, controller.getAdminTaxonomies);
router.get('/admin/books/:bookId/learning-metadata', verifyToken, checkAdmin, controller.getBookMetadata);
router.put('/admin/books/:bookId/learning-metadata', verifyToken, checkAdmin, controller.putBookMetadata);

module.exports = router;
