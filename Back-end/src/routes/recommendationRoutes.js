const router = require('express').Router();
const { verifyToken } = require('../middleWare/authMiddleware');
const controller = require('../controllers/recommendationController');

/**
 * PHONG-14: recommendationRoutes
 */

router.post('/recommendations/generate', verifyToken, controller.generate);
router.get('/recommendations/bundle/:bundleId', verifyToken, controller.getBundle);
router.post('/recommendations/bundle/:bundleId/preview', verifyToken, controller.preview);
router.put('/recommendations/bundle/:bundleId', verifyToken, controller.updateBundle);
router.post('/recommendations/bundle/:bundleId/reset', verifyToken, controller.resetBundle);
router.get('/recommendations/bundle/:bundleId/alternatives/:bookId', verifyToken, controller.getAlternatives);

module.exports = router;

