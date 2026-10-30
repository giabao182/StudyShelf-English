const model=require('../models/learningProfileModel');
const endpoint=work=>async(req,res)=>{
  try { res.json(await work(req)); }
  catch(error) {
    if(error.status) return res.status(error.status).json({code:error.code,error:error.message,details:error.details||[]});
    if(['ER_LOCK_DEADLOCK','ER_LOCK_WAIT_TIMEOUT'].includes(error.code)) return res.status(409).json({code:'PROFILE_WRITE_CONFLICT',error:'Hồ sơ đang được cập nhật. Vui lòng thử lại.',details:[]});
    console.error('Learning profile request failed:',error.code||error.message);
    res.status(500).json({code:'INTERNAL_ERROR',error:'Chưa xử lý được hồ sơ học tập.',details:[]});
  }
};
exports.getProfile=endpoint(req=>model.getProfile(req.user.id));
exports.putProfile=endpoint(req=>model.saveProfile(req.user.id,req.body));
