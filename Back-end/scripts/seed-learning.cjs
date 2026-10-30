const assert = require('node:assert/strict');
const { outputs, readBooks } = require('./build-learning-seeds.cjs');
const { executeScript } = require('./migrate');
function validatePrerequisites(books) {
  const byIsbn=new Map(books.map(book=>[book.isbn,book]));
  const visited=new Set(), visiting=new Set();
  function visit(isbn) {
    assert(byIsbn.has(isbn),`Unknown prerequisite ISBN ${isbn}`);
    assert(!visiting.has(isbn),`Prerequisite cycle at ISBN ${isbn}`);
    if (visited.has(isbn)) return;
    visiting.add(isbn);
    const parents=byIsbn.get(isbn).prerequisiteIsbns?.split('|').filter(Boolean)||[];
    assert.equal(new Set(parents).size,parents.length,`Duplicate prerequisite ISBN ${isbn}`);
    parents.forEach(visit); visiting.delete(isbn); visited.add(isbn);
  }
  books.forEach(book=>visit(book.isbn));
}
async function seedLearning(connection) {
  const books = readBooks();
  assert.equal(books.length,32);
  assert.equal(new Set(books.map(b=>b.isbn)).size,32);
  validatePrerequisites(books);
  await connection.beginTransaction();
  try {
    const [lock] = await connection.query("SELECT Stage_code FROM Learning_Stage WHERE Stage_code='FOUNDATION' FOR UPDATE");
    assert.equal(lock.length,1,'Apply learning migration first');
    // Existing books are never modified. Refuse ambiguous identities and malformed data.
    for (const b of books) {
      assert(/^\d{13}$/.test(b.isbn));
      const checksum = b.isbn.split('').slice(0,12).reduce((n,d,i)=>n+Number(d)*(i%2?3:1),0);
      assert.equal((10-checksum%10)%10,Number(b.isbn[12]),`Invalid ISBN ${b.isbn}`);
      // ISBN is the identity. Existing rows (including admin title/price edits) stay untouched.
      const [publishers] = await connection.query('SELECT Publisher_ID FROM Publisher WHERE Name=?',[b.publisher]);
      assert(publishers.length <= 1,`Ambiguous publisher ${b.publisher}`);
      for (const author of b.authors.split('|')) {
        const split=author.lastIndexOf(' ');
        const [authors]=await connection.query('SELECT Author_ID FROM Author WHERE First_name=? AND Last_name=?',[author.slice(0,split),author.slice(split+1)]);
        assert(authors.length <= 1,`Ambiguous author ${author}`);
      }
    }
    const [[sequence]] = await connection.query("SELECT Next_Val FROM ID_Sequence WHERE Table_Name='Book' FOR UPDATE");
    const [existingBooks] = await connection.query(`SELECT ISBN FROM Book WHERE ISBN IN (${books.map(()=>'?').join(',')})`,books.map(b=>b.isbn));
    assert(Number(sequence.Next_Val)+books.length-existingBooks.length-1<=999,'Book ID capacity exceeded; do not truncate IDs');
    for (const contents of Object.values(outputs())) await executeScript(connection,contents);
    await connection.commit();
    return { editions:books.length, insertedBooks:books.length-existingBooks.length };
  } catch(error) { await connection.rollback(); throw error; }
}
if (require.main === module) {
  const database = process.argv[process.argv.indexOf('--database')+1];
  if (!process.argv.includes('--database') || !/^studyshelf_learning_(test|preview)_[a-z0-9_]+$/.test(database)) {
    console.error('Pass --database studyshelf_learning_test_... or studyshelf_learning_preview_...; application DB is refused.'); process.exitCode=1;
  } else {
    const mysql=require('mysql2/promise');
    (async()=>{
      const connection=await mysql.createConnection({host:process.env.LEARNING_TEST_DB_HOST||'127.0.0.1',port:Number(process.env.LEARNING_TEST_DB_PORT||3307),user:process.env.LEARNING_TEST_DB_USER||'root',password:process.env.LEARNING_TEST_DB_PASSWORD||'bookhub_root_local',database});
      try { console.log(await seedLearning(connection)); } finally { await connection.end(); }
    })().catch(error=>{console.error(error.message);process.exitCode=1;});
  }
}
module.exports={seedLearning,validatePrerequisites};
