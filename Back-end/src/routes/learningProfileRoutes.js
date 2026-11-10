const router=require('express').Router();
const {verifyToken}=require('../middleWare/authMiddleware');
const controller=require('../controllers/learningProfileController');
router.get('/learning/profile',verifyToken,controller.getProfile);
router.put('/learning/profile',verifyToken,controller.putProfile);
module.exports=router;
