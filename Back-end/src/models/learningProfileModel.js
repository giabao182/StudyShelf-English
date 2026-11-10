const db = require('../config/db');
const { createHash } = require('node:crypto');
const { recordServerEvent } = require('../services/recommendationEvents');
const { validateProfileDTO } = require('../services/recommendation/profileValidation');
const { getTaxonomies } = require('./learningMetadataModel');
async function readProfile(connection, userId) {
  const [[row]] = await connection.query('SELECT * FROM Learning_Profile WHERE User_ID=?',[userId]);
  if (!row) return null;
  const [skills] = await connection.query('SELECT Skill_code FROM Learning_Profile_Skill WHERE User_ID=? ORDER BY Skill_code',[userId]);
  const [completed] = await connection.query('SELECT Book_ID FROM Learning_Profile_Completed_Book WHERE User_ID=? ORDER BY Book_ID',[userId]);
  return { goal:row.Goal_code, level:row.Level_code, language:row.Language_code,
    budgetVnd:Number(row.Budget_vnd), availableDays:Number(row.Available_days), dailyMinutes:Number(row.Daily_minutes),
    skills:skills.map(row=>row.Skill_code), completedBookIds:completed.map(row=>row.Book_ID) };
}
async function getProfile(userId) {
  const connection=await db.getConnection();
  try {
    await connection.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
    await connection.query('START TRANSACTION READ ONLY');
    const profile=await readProfile(connection,userId);
    await connection.commit(); return {profile};
  } catch(error) { await connection.rollback(); throw error; }
  finally { connection.release(); }
}
async function saveProfile(userId,input) {
  validateProfileDTO(input);
  const connection=await db.getConnection();
  try {
    await connection.beginTransaction();
    const [users]=await connection.query('SELECT User_ID FROM User WHERE User_ID=? FOR UPDATE',[userId]);
    if (!users.length) throw Object.assign(new Error('Phiên đăng nhập không còn hợp lệ.'),{status:401,code:'UNKNOWN_USER'});
    const taxonomy=await getTaxonomies({includeInactive:true,connection});
    const profile=validateProfileDTO(input,taxonomy);
    if (profile.completedBookIds.length) {
      const [known]=await connection.query(`SELECT Book_ID FROM Book WHERE Book_ID IN (${profile.completedBookIds.map(()=>'?').join(',')})`,profile.completedBookIds);
      const ids=new Set(known.map(book=>book.Book_ID));
      profile.completedBookIds=profile.completedBookIds.filter(id=>ids.has(id));
    }
    await connection.query(`INSERT INTO Learning_Profile
      (User_ID,Goal_code,Level_code,Language_code,Budget_vnd,Available_days,Daily_minutes)
      VALUES (?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE Goal_code=VALUES(Goal_code),Level_code=VALUES(Level_code),
      Language_code=VALUES(Language_code),Budget_vnd=VALUES(Budget_vnd),Available_days=VALUES(Available_days),Daily_minutes=VALUES(Daily_minutes)`,
    [userId,profile.goal,profile.level,profile.language,profile.budgetVnd,profile.availableDays,profile.dailyMinutes]);
    for (const [table,column,values] of [['Learning_Profile_Skill','Skill_code',profile.skills],['Learning_Profile_Completed_Book','Book_ID',profile.completedBookIds]]) {
      await connection.query(`DELETE FROM ${table} WHERE User_ID=?`,[userId]);
      if (values.length) await connection.query(`INSERT INTO ${table} (User_ID,${column}) VALUES ${values.map(()=>'(?,?)').join(',')}`,values.flatMap(value=>[userId,value]));
    }
    const saved=await readProfile(connection,userId);
    const signature = createHash('sha256').update(JSON.stringify(saved)).digest('hex').slice(0, 48);
    await recordServerEvent(connection, { userId, eventType: 'SURVEY_COMPLETED', requestId: `profile-${signature}` });
    await connection.commit(); return {profile:saved};
  } catch(error) { await connection.rollback(); throw error; }
  finally { connection.release(); }
}
module.exports={getProfile,saveProfile};
