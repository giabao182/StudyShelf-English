const {test}=require('node:test');
const assert=require('node:assert/strict');
const {validateProfileDTO}=require('../src/services/recommendation/profileValidation');
const {filterCandidates}=require('../src/services/recommendation/filterCandidates');
const {scoreBook,scoreBooks}=require('../src/services/recommendation/scoreBooks');
const {resolvePrerequisites,compareCombos}=require('../src/services/recommendation/prerequisites');
const profile=(x={})=>({goal:'GENERAL',level:'A2',skills:['GRAMMAR','READING'],language:'EN',budgetVnd:500000,availableDays:60,dailyMinutes:30,completedBookIds:[],...x});
const book=(id,goal,lo,hi,stage,role,skills,price,minutes,pre=[])=>({id,status:'active',stock:1,priceVnd:price,learning:{levelMin:lo,levelMax:hi,goals:[goal],stage,role,skills,language:'EN',estimatedMinutes:minutes,prerequisiteBookIds:pre,isRecommendable:true}});
const fixture=()=>[
 book('BOK001','GENERAL','A1','A2','FOUNDATION','COURSEBOOK',['GRAMMAR'],150000,900),
 book('BOK002','GENERAL','A2','B1','FOUNDATION','WORKBOOK',['VOCABULARY','READING'],120000,600),
 book('BOK003','GENERAL','A2','A2','FOUNDATION','GRADED_READER',['READING'],60000,300),
 book('BOK004','GENERAL','A2','B1','CORE','COURSEBOOK',['LISTENING'],140000,600),
 book('BOK005','IELTS','B1','B2','CORE','COURSEBOOK',['READING','LISTENING','WRITING','SPEAKING'],250000,1500),
 book('BOK006','IELTS','B1','B2','EXAM_PRACTICE','WORKBOOK',['WRITING'],120000,900,['BOK005']),
 book('BOK007','IELTS','B1','B2','CORE','WORKBOOK',['READING'],60000,300),
 book('BOK008','IELTS','B1','B2','CORE','COURSEBOOK',['LISTENING'],140000,600),
];
test('ProfileDTO enforces boundary types, active goals, no extra identity fields and completed IDs',()=>{
 for(const patch of [{goal:'TOEIC'},{goal:'unknown'},{level:'C2'},{skills:[]},{skills:['READING','READING']},{budgetVnd:'500000'},{availableDays:0},{dailyMinutes:601},{userId:'USR002'},{isAdmin:true},{completedBookIds:['BOK001','BOK001']},{completedBookIds:['F01']},{completedBookIds:Array.from({length:101},(_,i)=>`BOK${String(i).padStart(3,'0')}`)}]) assert.throws(()=>validateProfileDTO(profile(patch)),{status:400});
 const dto=profile(); delete dto.completedBookIds;
 assert.deepEqual(validateProfileDTO(dto).completedBookIds,[]);
});
test('production scores and closure totals preserve all three contract examples',()=>{
 const b=fixture(), p=profile();
 assert.deepEqual(b.slice(0,4).map(x=>scoreBook(p,x).score),[87,87.6,88.8,72.2]);
 const complete=resolvePrerequisites(p,['BOK001','BOK003'],b);
 assert.equal(complete.valid,true); assert.equal(complete.totalPriceVnd,210000); assert.equal(complete.estimatedMinutes,1200); assert.equal(complete.coveragePercent,100); assert.equal(complete.score,87.9);
 const ielts=profile({goal:'IELTS',level:'B1',skills:['READING','LISTENING','WRITING'],budgetVnd:200000,availableDays:90,dailyMinutes:40});
 assert.deepEqual(b.slice(4).map(x=>scoreBook(ielts,x).score),[90,75.7,83.7,79.7]);
 const partial=resolvePrerequisites(ielts,['BOK007','BOK008'],b);
 assert.equal(partial.valid,true); assert.equal(partial.coveragePercent,200/3); assert.deepEqual(partial.missingSkills,['WRITING']);
 const none=profile({goal:'IELTS',level:'B1',skills:['WRITING'],budgetVnd:150000,availableDays:30,dailyMinutes:30});
 assert(resolvePrerequisites(none,['BOK005'],b).violations.some(x=>x.code==='OVER_BUDGET'));
 assert.equal(resolvePrerequisites(none,['BOK006'],b).valid,false);
 assert.equal(resolvePrerequisites({...none,completedBookIds:['BOK005']},['BOK006'],b).valid,true);
});
test('GENERAL fallback requires FOUNDATION on both sides and language/completed/metadata gates apply',()=>{
 const b=fixture(), p=profile({goal:'IELTS',level:'A2'});
 assert(filterCandidates(p,b).candidates.some(x=>x.id==='BOK001'));
 assert(!filterCandidates(p,b).candidates.some(x=>x.id==='BOK004'));
 assert.equal(scoreBook(p,b[3]).components.T,0);
 assert(!filterCandidates({...p,level:'B1'},b).candidates.some(x=>x.id==='BOK001'));
 b[0].learning.language='EN_VI';
 assert(!filterCandidates(p,b).candidates.some(x=>x.id==='BOK001'));
 assert(filterCandidates({...p,language:'EN_VI'},b).candidates.some(x=>x.id==='BOK001'));
 b[0].status='hidden'; assert(!filterCandidates({...p,language:'EN_VI'},b).candidates.some(x=>x.id==='BOK001'));
 assert(!filterCandidates(profile({completedBookIds:['BOK003','BOK999']}),b).candidates.some(x=>x.id==='BOK003'));
});
test('candidate threshold retains expensive and long books; scoring is stable and free price finite',()=>{
 const b=Array.from({length:16},(_,i)=>book(`BOK${String(i+1).padStart(3,'0')}`,'GENERAL','A2','B1','CORE','REFERENCE',['READING'],9000000,900000));
 assert.equal(filterCandidates(profile(),b).candidateCount,16);
 b[0].priceVnd=0;
 assert.equal(scoreBook(profile(),b[0]).components.B,1);
 assert.deepEqual(scoreBooks(profile(),b).map(x=>x.id),scoreBooks(profile(),b.reverse()).map(x=>x.id));
});
test('closure counts shared prerequisite once, includes its skills/scores and permits other goal/level',()=>{
 const b=fixture(); b[6].learning.prerequisiteBookIds=['BOK001']; b[7].learning.prerequisiteBookIds=['BOK001'];
 const p=profile({goal:'IELTS',level:'B2',skills:['GRAMMAR','READING','LISTENING'],budgetVnd:500000});
 const result=resolvePrerequisites(p,['BOK007','BOK008'],b);
 assert.equal(result.valid,true); assert.equal(result.items.length,3); assert.equal(result.totalPriceVnd,350000); assert.equal(result.coveragePercent,100);
 const prerequisite=result.items.find(x=>x.id==='BOK001'); assert.equal(prerequisite.components.T,0); assert.equal(prerequisite.components.L,0);
 assert.equal(result.score,result.items.reduce((sum,b)=>sum+b.score,0)/3);
});
test('closure rejects missing/ineligible prerequisites, duplicate inputs and long cycles',()=>{
 const b=fixture(); b[5].learning.prerequisiteBookIds=['BOK999'];
 assert(resolvePrerequisites(profile(),['BOK006'],b).violations.some(x=>x.code==='MISSING_PREREQUISITE'));
 b[5].learning.prerequisiteBookIds=['BOK005']; b[4].stock=0;
 assert(resolvePrerequisites(profile(),['BOK006'],b).violations.some(x=>x.code==='OUT_OF_STOCK'));
 assert(resolvePrerequisites(profile(),['BOK001','BOK001'],b).violations.some(x=>x.code==='DUPLICATE_BOOK'));
 const chain=Array.from({length:20},(_,i)=>book(`BOK${String(i+1).padStart(3,'0')}`,'GENERAL','A2','A2','FOUNDATION','REFERENCE',['READING'],1,1,i?[`BOK${String(i).padStart(3,'0')}`]:[]));
 const long=resolvePrerequisites(profile(),['BOK020'],chain);
 assert(long.violations.some(x=>x.code==='TOO_MANY_BOOKS')); assert.equal(long.orderedBookIds.length,20);
 chain[0].learning.prerequisiteBookIds=['BOK020'];
 const cycle=resolvePrerequisites(profile(),['BOK020'],chain);
 assert(cycle.violations.some(x=>x.code==='PREREQUISITE_CYCLE')); assert.deepEqual(cycle.orderedBookIds,[]);
});
test('Kahn reprioritizes newly ready books instead of processing layers',()=>{
 const a=book('BOK001','GENERAL','A2','A2','FOUNDATION','COURSEBOOK',['READING'],1,1);
 const b=book('BOK002','GENERAL','A2','A2','FOUNDATION','COURSEBOOK',['READING'],1,1,['BOK001']);
 const c=book('BOK003','GENERAL','A2','A2','CORE','REFERENCE',['READING'],1,1);
 assert.deepEqual(resolvePrerequisites(profile(),[c.id,b.id],[c,b,a]).orderedBookIds,[a.id,b.id,c.id]);
 a.learning.prerequisiteBookIds=['BOK999'];
 assert.equal(resolvePrerequisites(profile({completedBookIds:[a.id]}),[b.id],[a,b]).valid,true);
});
test('regression: 27.45 decimal rounding, combo mean score and lexicographic tie-break',()=>{
 const p=profile({goal:'GENERAL',level:'C1',skills:['GRAMMAR','READING'],language:'EN',budgetVnd:20000000});
 const prereq=book('BOK099','IELTS','B2','B2','EXAM_PRACTICE','WORKBOOK',['VOCABULARY'],100000,300);
 const scoredPrereq=scoreBook(p,prereq);
 assert.deepEqual(scoredPrereq.components,{T:0,L:0.5,K:0,R:0.5,B:0.995});
 assert.equal(scoredPrereq.score,27.5);

 const mainA=book('BOK098','GENERAL','C1','C1','CORE','COURSEBOOK',['GRAMMAR','READING'],0,600,['BOK099']);
 assert.equal(scoreBook(p,mainA).score,100);

 const comboA=resolvePrerequisites(p,[mainA.id],[mainA,prereq]);
 assert.equal(comboA.valid,true);
 assert.equal(comboA.items.length,2);
 assert.equal(comboA.score,63.75); // (100 + 27.5) / 2 = 63.75, not 63.7

 // Combo B has lower mean score (63.7) but cheaper price (50,000 < 100,000)
 const bLower1=book('BOK091','GENERAL','C1','C1','CORE','COURSEBOOK',['GRAMMAR'],50000,300);
 const bLower2=book('BOK092','GENERAL','C1','C1','CORE','COURSEBOOK',['READING'],0,300);
 const comboB={
  valid:true, items:[bLower1,bLower2], orderedBookIds:['BOK091','BOK092'],
  totalPriceVnd:50000, estimatedMinutes:600, coveragePercent:100,
  coveredSkills:['GRAMMAR','READING'], missingSkills:[], score:63.7, violations:[]
 };
 // Higher mean score (63.75 > 63.7) beats cheaper price
 assert(compareCombos(comboA,comboB) < 0);

 // When coverage, book count AND mean score are equal: lower price wins
 const comboPriceCheaper={ ...comboA, totalPriceVnd:80000 };
 const comboPriceCostlier={ ...comboA, totalPriceVnd:120000 };
 assert(compareCombos(comboPriceCheaper,comboPriceCostlier) < 0);

 // When coverage, book count, mean score AND price are equal: smaller sorted IDs wins
 const comboIdEarlier={ ...comboA, items:[{id:'BOK001'},{id:'BOK002'}] };
 const comboIdLater={ ...comboA, items:[{id:'BOK001'},{id:'BOK003'}] };
 assert(compareCombos(comboIdEarlier,comboIdLater) < 0);
});
module.exports={fixture,profile};
