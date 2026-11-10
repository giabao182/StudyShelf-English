const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {readBooks,outputs}=require('../scripts/build-learning-seeds.cjs');
const {filterCandidates}=require('../src/services/recommendation/filterCandidates');
const {resolvePrerequisites}=require('../src/services/recommendation/prerequisites');
const {validatePrerequisites}=require('../scripts/seed-learning.cjs');
const books=readBooks();
test('seed rejects missing ISBN references, duplicate prerequisites and cycles before SQL',()=>{
 const a={isbn:'a',prerequisiteIsbns:'b'},b={isbn:'b',prerequisiteIsbns:''};
 assert.doesNotThrow(()=>validatePrerequisites([a,b]));
 assert.throws(()=>validatePrerequisites([a]),/Unknown prerequisite/);
 assert.throws(()=>validatePrerequisites([a,{...b,prerequisiteIsbns:'a'}]),/cycle/);
 assert.throws(()=>validatePrerequisites([{...a,prerequisiteIsbns:'b|b'},b]),/Duplicate/);
});
test('32 sourced editions are balanced, valid ISBNs and match generated SQL',()=>{
 assert.equal(books.length,32); assert.equal(new Set(books.map(b=>b.isbn)).size,32);
 for(const goal of ['GENERAL','IELTS']) assert.equal(books.filter(b=>b.goal===goal).length,16);
 for(const b of books){
  assert.equal(b.commercialData,'DEMO'); assert.equal(b.durationBasis,'EDITORIAL_ESTIMATE');
  assert.match(b.sourceUrl,/^https:\/\/(assets\.cambridge\.org|shop\.cambridge\.org|www\.cambridgeenglish\.org|www\.cambridgebookshop\.co\.uk)\//);
  const sum=b.isbn.slice(0,12).split('').reduce((sum,n,i)=>sum+Number(n)*(i%2?3:1),0);
  assert.equal((10-sum%10)%10,Number(b.isbn[12]),b.isbn);
 }
 for(const [file,sql]of Object.entries(outputs()))assert.equal(fs.readFileSync(path.join(__dirname,'../seeds',file),'utf8').replace(/\r\n/g,'\n'),sql);
});
test('real edition metadata yields >15 candidates and all prerequisite references resolve',()=>{
 const ids=new Map(books.map((b,i)=>[b.isbn,`BOK${String(i+1).padStart(3,'0')}`]));
 const catalog=books.map(b=>({id:ids.get(b.isbn),status:'active',stock:Number(b.stock),priceVnd:Number(b.priceVnd),learning:{levelMin:b.levelMin,levelMax:b.levelMax,goals:[b.goal],stage:b.stage,role:b.role,skills:b.skills.split('|'),language:b.language,estimatedMinutes:Number(b.estimatedMinutes),prerequisiteBookIds:b.prerequisiteIsbns?b.prerequisiteIsbns.split('|').map(isbn=>{assert(ids.has(isbn));return ids.get(isbn);}):[],isRecommendable:true}}));
 const p={goal:'GENERAL',level:'B1',skills:['GRAMMAR','VOCABULARY','READING','LISTENING','WRITING','SPEAKING','PRONUNCIATION'],language:'EN_VI',budgetVnd:20000000,availableDays:365,dailyMinutes:600,completedBookIds:[]};
 assert.equal(filterCandidates(p,catalog).candidateCount,16);
 for(const b of catalog)assert(!resolvePrerequisites(p,[b.id],catalog).violations.some(v=>['PREREQUISITE_CYCLE','MISSING_PREREQUISITE','BOOK_INELIGIBLE'].includes(v.code)));
});
