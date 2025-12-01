const express = require('express');
const router = express.Router();
const historyController = require('../controllers/historyController'); 
const { verifyToken } = require('../middleWare/authMiddleware'); 

router.post('/history/search', verifyToken, historyController.logSearchQuery);
router.get('/history/search', verifyToken, historyController.getSearchHistory);
router.delete('/history/search', verifyToken, historyController.clearSearchHistory);
router.delete('/history/search/:searchId', verifyToken, historyController.deleteSearchQuery);


// POST /history/browsing - Ghi lại sách vừa xem (Cần Token)
router.post('/history/browsing', verifyToken, historyController.logBrowsingActivity);

// GET /history/browsing - Lấy lịch sử duyệt web (Cần Token)
router.get('/history/browsing', verifyToken, historyController.getBrowsingHistory);

// DELETE /history/browsing - Xóa toàn bộ lịch sử duyệt web (Cần Token)
router.delete('/history/browsing', verifyToken, historyController.clearBrowsingHistory);

// DELETE /history/browsing/:browsingId - Xóa 1 record cụ thể (Cần Token)
router.delete('/history/browsing/:browsingId', verifyToken, historyController.deleteBrowsingRecord);


module.exports = router;