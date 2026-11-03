// Explicit integration only; disposable databases, real HTTP/auth and no live writes.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const mysql=require('mysql2/promise');
const express=require('express');
const {createFixture,snapshot,baseTables,safeName,executeScript}=require('./learning-migration.test.cjs');
const {runMigrations}=require('../scripts/migrate');
const {seedLearning}=require('../scripts/seed-learning.cjs');
const {readBooks}=require('../scripts/build-learning-seeds.cjs');
const {filterCandidates}=require('../src/services/recommendation/filterCandidates');
function request(base,method,url,token,body) {
 return new Promise((resolve,reject)=>{
  const data=body===undefined?undefined:JSON.stringify(body);
  const headers={}; if(token)headers.Authorization=`Bearer ${token}`;
  if(data!==undefined){headers['Content-Type']='application/json';headers['Content-Length']=Buffer.byteLength(data);}
  const req=http.request(base+url,{method,headers},res=>{let text='';res.setEncoding('utf8');res.on('data',chunk=>{text+=chunk;});res.on('end',()=>{try{resolve({status:res.statusCode,body:JSON.parse(text)});}catch{reject(new Error(`Non-JSON ${res.statusCode}: ${text.slice(0,100)}`));}});});
  req.setTimeout(15000,()=>req.destroy(new Error('HTTP timeout')));req.on('error',reject);if(data!==undefined)req.write(data);req.end();
 });
}
const dto=(patch={})=>({goal:'GENERAL',level:'B1',skills:['GRAMMAR','READING'],language:'EN_VI',budgetVnd:500000,availableDays:60,dailyMinutes:30,completedBookIds:[],...patch});
async function main(){
 const control=await mysql.createConnection({host:process.env.LEARNING_TEST_DB_HOST||'127.0.0.1',port:Number(process.env.LEARNING_TEST_DB_PORT||3307),user:process.env.LEARNING_TEST_DB_USER||'root',password:process.env.LEARNING_TEST_DB_PASSWORD||'bookhub_root_local',multipleStatements:true});
 const created=[];let pool,server,checks=0;
 const check=async(name,work)=>{await work();checks++;console.log(`PASS ${name}`);};
 try{
  const liveTables=await baseTables(control,'BookHubVN'),liveBefore=await snapshot(control,'BookHubVN',liveTables);
  const database=await createFixture(control,'workflow',created);await runMigrations(control);
  const legacyTables=await baseTables(control,database),legacyBefore=await snapshot(control,database,legacyTables);
  const additiveLegacy={};
  for(const table of ['Book','Author','Publisher','Book_Author'])additiveLegacy[table]=(await control.query(`SELECT * FROM ${table}`))[0];
  await check('seed installs 32 sourced editions and two paths without changing legacy values',async()=>{
   const result=await seedLearning(control);assert.equal(result.insertedBooks,32);
   const after=await snapshot(control,database,legacyTables.filter(table=>!['Book','Author','Publisher','Book_Author','Book_Learning_Metadata','Book_Learning_Goal','Book_Learning_Skill','Book_Learning_Topic','Book_Prerequisite','Learning_Path','Learning_Path_Step','Learning_Path_Step_Skill','ID_Sequence'].includes(table)));
   for(const [table,hash]of Object.entries(after))assert.equal(hash,legacyBefore[table]);
   for(const [table,rows]of Object.entries(additiveLegacy)){
    const current=new Set((await control.query(`SELECT * FROM ${table}`))[0].map(row=>JSON.stringify(row)));
    for(const row of rows)assert(current.has(JSON.stringify(row)),`Existing ${table} row changed`);
   }
   const [books]=await control.query('SELECT Book_ID,ISBN FROM Book WHERE ISBN IN ('+readBooks().map(()=>'?').join(',')+')',readBooks().map(b=>b.isbn));assert.equal(books.length,32);
   const [[paths]]=await control.query('SELECT COUNT(*) n FROM Learning_Path');assert.equal(Number(paths.n),2);
  });
  await check('reseed preserves IDs, sequences, commercial and edited metadata/path values',async()=>{
   await control.query("UPDATE Book SET Price=123456,Stock_quantity=7,Title='Admin edited title' WHERE ISBN='9781108457651'");
   await control.query("UPDATE Book_Learning_Metadata m JOIN Book b ON b.Book_ID=m.Book_ID SET m.Estimated_minutes=321 WHERE b.ISBN='9781108457651'");
   await control.query("UPDATE Learning_Path SET Title='Admin edited path' WHERE Path_ID='V1_GENERAL'");
   const tables=await baseTables(control,database),before=await snapshot(control,database,tables);
   assert.equal((await seedLearning(control)).insertedBooks,0);
   assert.deepEqual(await snapshot(control,database,tables),before);
  });
  const demoSource=fs.readFileSync(path.join(__dirname,'../docker-demo-accounts.sql'),'utf8');
  assert.equal((demoSource.match(/^USE BookHubVN;\r?$/gm)||[]).length,1);
  const demo=demoSource.replace(/^USE BookHubVN;\r?$/gm,'');assert.doesNotMatch(demo,/\b(?:USE|CREATE\s+DATABASE|DROP\s+DATABASE|BookHubVN)\b/i);await executeScript(control,demo);
  Object.assign(process.env,{DB_HOST:process.env.LEARNING_TEST_DB_HOST||'127.0.0.1',DB_PORT:String(process.env.LEARNING_TEST_DB_PORT||3307),DB_USER:process.env.LEARNING_TEST_DB_USER||'root',DB_PASSWORD:process.env.LEARNING_TEST_DB_PASSWORD||'bookhub_root_local',DB_NAME:database,JWT_SECRET:'isolated-learning-workflow-test-secret-with-48-characters'});
  pool=require('../src/config/db');
  const app=express();app.use(require('cors')({origin:/^http:\/\/127\.0\.0\.1:\d+$/}));app.use(express.json());
  for(const routes of ['authRoutes','bookRoutes','learningMetadataRoutes','learningProfileRoutes','recommendationRoutes'])app.use('/api',require(`../src/routes/${routes}`));
  server=await new Promise(resolve=>{const listening=app.listen(0,'127.0.0.1',()=>resolve(listening));});
  const base=`http://127.0.0.1:${server.address().port}/api`;
  const a=(await request(base,'POST','/login',null,{username:'hanh_h',password:'Demo@123456'})).body.token;
  const b=(await request(base,'POST','/login',null,{username:'alice_n',password:'Demo@123456'})).body.token;
  assert(a&&b);
  if(process.argv.includes('--serve')){
   console.log(`Learning workflow preview: ${base}; DB=${database}`);
   console.log('Demo user hanh_h / Demo@123456; admin alice_n / Demo@123456. Ctrl+C removes the fixture.');
   await new Promise(resolve=>{process.once('SIGINT',resolve);process.once('SIGTERM',resolve);});return;
  }
  await check('seeded catalog uses real metadata/taxonomy and supplies >15 candidates',async()=>{
   const taxonomy=await request(base,'GET','/learning/taxonomies');assert.deepEqual(taxonomy.body.goals.map(g=>g.code).sort(),['GENERAL','IELTS']);
   const books=(await request(base,'GET','/books?goal=GENERAL&language=EN')).body;
   assert.equal(books.length,16);
   const canonical=rows=>rows.map(book=>({id:book.Book_ID,status:book.Status,stock:Number(book.Stock_quantity),priceVnd:Number(book.Price),learning:book.learning}));
   assert.equal(filterCandidates(dto(),canonical(books)).candidateCount,16);
   // The admin UI's PUT must affect the next engine read, with no price/stock write.
   const selected=books[0],path=`/admin/books/${selected.Book_ID}/learning-metadata`;
   const updated=await request(base,'PUT',path,b,{...selected.learning,isRecommendable:false});
   assert.equal(updated.status,200);
   const changed=(await request(base,'GET','/books?goal=GENERAL&language=EN')).body;
   assert.equal(filterCandidates(dto(),canonical(changed)).candidateCount,15);
   const current=changed.find(book=>book.Book_ID===selected.Book_ID);
   assert.equal(current.Price,selected.Price);assert.equal(current.Stock_quantity,selected.Stock_quantity);
   assert.equal((await request(base,'PUT',path,b,selected.learning)).status,200);
   assert.equal(filterCandidates(dto(),canonical((await request(base,'GET','/books?goal=GENERAL&language=EN')).body)).candidateCount,16);
  });
  await check('profile endpoints require auth and only access the token owner',async()=>{
   assert.equal((await request(base,'GET','/learning/profile')).status,401);
   assert.equal((await request(base,'PUT','/learning/profile',null,dto())).status,401);
   assert.deepEqual((await request(base,'GET','/learning/profile',a)).body,{profile:null});
   assert.equal((await request(base,'PUT','/learning/profile',a,dto())).status,200);
   assert.deepEqual((await request(base,'GET','/learning/profile',b)).body,{profile:null});
   assert.equal((await request(base,'PUT','/learning/profile',b,dto({goal:'IELTS',level:'B2',skills:['WRITING']}))).status,200);
   assert.equal((await request(base,'GET','/learning/profile?userId=USR001',a)).body.profile.goal,'GENERAL');
  });
  await check('full replacement, unknown valid completed IDs and repeated PUT are deterministic',async()=>{
   const saved=await request(base,'PUT','/learning/profile',a,dto({skills:['WRITING'],completedBookIds:['BOK001','BOK999']}));
   assert.equal(saved.status,200);assert.deepEqual(saved.body.profile.completedBookIds,['BOK001']);
   assert.deepEqual((await request(base,'PUT','/learning/profile',a,dto({skills:['WRITING'],completedBookIds:['BOK001','BOK999']}))).body,saved.body);
   assert.deepEqual((await request(base,'GET','/learning/profile',a)).body,saved.body);
  });
  await check('invalid/inactive goals, spoofed identity, duplicates and boundary errors never write',async()=>{
   const before=(await request(base,'GET','/learning/profile',a)).body;
   for(const patch of [{goal:'TOEIC'},{goal:'UNKNOWN'},{userId:'USR001'},{isAdmin:true},{budgetVnd:'500000'},{skills:[]},{skills:['READING','READING']},{completedBookIds:['BOK001','BOK001']},{completedBookIds:['bad']},{dailyMinutes:601},{availableDays:0}]){
    const result=await request(base,'PUT','/learning/profile',a,dto(patch));assert.equal(result.status,400);assert(result.body.details.length);
   }
   assert.deepEqual((await request(base,'GET','/learning/profile',a)).body,before);
  });
  await check('profile failure rolls back profile base and all relations',async()=>{
   const before=(await request(base,'GET','/learning/profile',a)).body;
   await control.query("CREATE TRIGGER workflow_profile_failure BEFORE INSERT ON Learning_Profile_Skill FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='fixture failure'");
   try{assert.equal((await request(base,'PUT','/learning/profile',a,dto({budgetVnd:600000,skills:['READING']}))).status,500);}
   finally{await control.query('DROP TRIGGER workflow_profile_failure');}
   assert.deepEqual((await request(base,'GET','/learning/profile',a)).body,before);
  });
  await check('concurrent profile writes remain complete snapshots',async()=>{
   const first=dto({budgetVnd:600000,skills:['READING']}),second=dto({budgetVnd:700000,skills:['WRITING']});
   assert.deepEqual((await Promise.all([request(base,'PUT','/learning/profile',a,first),request(base,'PUT','/learning/profile',a,second)])).map(r=>r.status),[200,200]);
   const saved=(await request(base,'GET','/learning/profile',a)).body.profile;
   assert([first,second].some(input=>JSON.stringify(input)===JSON.stringify({...input,...saved})));
  });
  const rollbackDb=await createFixture(control,'seed_rollback',created);await runMigrations(control);
  await check('mid-seed error rolls back books, metadata and ID sequences',async()=>{
   const tables=await baseTables(control,rollbackDb),before=await snapshot(control,rollbackDb,tables);
   await control.query("CREATE TRIGGER workflow_seed_failure BEFORE INSERT ON Book FOR EACH ROW BEGIN IF NEW.ISBN='9781107480612' THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='seed fixture failure'; END IF; END");
   await assert.rejects(seedLearning(control));
   assert.deepEqual(await snapshot(control,rollbackDb,tables),before);
  });
  assert.deepEqual(await snapshot(control,'BookHubVN',liveTables),liveBefore);
  console.log(`PASS ${checks} learning workflow groups; live BookHubVN unchanged.`);
 }finally{
  if(server)await new Promise(resolve=>server.close(resolve));if(pool)await pool.end();
  await control.changeUser({database:'information_schema'});
  for(const name of created)await control.query(`DROP DATABASE ${safeName(name)}`);
  await control.end();
 }
}
if(require.main===module&&(!process.env.NODE_TEST_CONTEXT||process.env.LEARNING_INTEGRATION==='1'))main().catch(error=>{console.error(error.stack||error.message);process.exitCode=1;});
else if(require.main===module&&process.env.NODE_TEST_CONTEXT)require('node:test')('learning workflow HTTP/MySQL (explicit integration only)',{skip:true},()=>{});
