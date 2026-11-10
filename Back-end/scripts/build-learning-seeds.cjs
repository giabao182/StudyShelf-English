const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../..');
function parseCsv(text) {
  const rows = []; let row = [], value = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') { if (quoted && text[i+1] === '"') { value += '"'; i++; } else quoted = !quoted; }
    else if (!quoted && (c === ',' || c === '\n')) {
      row.push(value.replace(/\r$/, '')); value = '';
      if (c === '\n') { if (row.some(Boolean)) rows.push(row); row = []; }
    } else value += c;
  }
  assert(!quoted, 'Unclosed CSV quote');
  if (value || row.length) { row.push(value.replace(/\r$/, '')); rows.push(row); }
  const headers = rows.shift();
  return rows.map(cells => { assert.equal(cells.length,headers.length); return Object.fromEntries(headers.map((h,i) => [h,cells[i]])); });
}
const sql = value => `'${String(value).replaceAll('\\','\\\\').replaceAll("'","''")}'`;
const list = value => value ? value.split('|') : [];
function readBooks() {
  const source = path.join(root, 'docs/data/english-books.csv');
  const packaged = path.join(__dirname, '../seeds/english-books.csv');
  return parseCsv(fs.readFileSync(fs.existsSync(source) ? source : packaged, 'utf8'));
}
function buildBooks(books) {
  const out = ['-- Generated from docs/data/english-books.csv. Run through seed-learning.cjs.',
    '-- No persistent DDL, transaction boundary, price update or stock reset here.',
    'DROP TEMPORARY TABLE IF EXISTS seed_learning_new_books;',
    'CREATE TEMPORARY TABLE seed_learning_new_books (Book_ID VARCHAR(10) PRIMARY KEY) ENGINE=InnoDB;'];
  for (const b of books) {
    out.push(`-- ISBN ${b.isbn}`,
      `SET @seed_new = NOT EXISTS (SELECT 1 FROM Book WHERE ISBN=${sql(b.isbn)});`,
      `INSERT INTO Publisher (Name) SELECT ${sql(b.publisher)} WHERE @seed_new AND NOT EXISTS (SELECT 1 FROM Publisher WHERE Name=${sql(b.publisher)});`,
      `SET @seed_publisher=(SELECT MIN(Publisher_ID) FROM Publisher WHERE Name=${sql(b.publisher)});`,
      `INSERT INTO Book (Title,ISBN,Price,Stock_quantity,PID,Description,Status) SELECT ${sql(b.title)},${sql(b.isbn)},${Number(b.priceVnd)},${Number(b.stock)},@seed_publisher,${sql('Dữ liệu demo học tập; xem nguồn metadata và giả định tại docs/data/sources.md.')},'active' WHERE @seed_new;`,
      `SET @seed_book=(SELECT Book_ID FROM Book WHERE ISBN=${sql(b.isbn)});`,
      'INSERT INTO seed_learning_new_books SELECT @seed_book WHERE @seed_new;');
    for (const author of list(b.authors)) {
      const split = author.lastIndexOf(' '), first = author.slice(0,split), last = author.slice(split+1);
      const match = `First_name=${sql(first)} AND Last_name=${sql(last)}`;
      out.push(`INSERT INTO Author (First_name,Last_name) SELECT ${sql(first)},${sql(last)} WHERE @seed_new AND NOT EXISTS (SELECT 1 FROM Author WHERE ${match});`,
        `INSERT INTO Book_Author (Book_ID,Author_ID) SELECT @seed_book,MIN(Author_ID) FROM Author WHERE ${match} HAVING @seed_new;`);
    }
    out.push(`INSERT INTO Book_Learning_Metadata (Book_ID,Level_min,Level_max,Stage_code,Role_code,Estimated_minutes,Language_code,Is_recommendable) SELECT @seed_book,${sql(b.levelMin)},${sql(b.levelMax)},${sql(b.stage)},${sql(b.role)},${Number(b.estimatedMinutes)},${sql(b.language)},1 WHERE @seed_new;`);
    for (const [table,column,values] of [['Book_Learning_Goal','Goal_code',[b.goal]],['Book_Learning_Skill','Skill_code',list(b.skills)],['Book_Learning_Topic','Topic_code',list(b.topics)]]) {
      for (const code of values) out.push(`INSERT INTO ${table} (Book_ID,${column}) SELECT @seed_book,${sql(code)} WHERE @seed_new;`);
    }
  }
  for (const b of books) for (const pre of list(b.prerequisiteIsbns)) {
    out.push(`INSERT INTO Book_Prerequisite (Book_ID,Prerequisite_book_ID) SELECT b.Book_ID,p.Book_ID FROM Book b JOIN seed_learning_new_books n ON n.Book_ID=b.Book_ID JOIN Book p ON p.ISBN=${sql(pre)} WHERE b.ISBN=${sql(b.isbn)};`);
  }
  out.push('DROP TEMPORARY TABLE seed_learning_new_books;');
  return out.join('\n')+'\n';
}
function buildPaths() {
  const out = ['-- Reviewed demo templates. Only create missing template IDs; never reset edits.'];
  for (const [goal,level,stages] of [['GENERAL','B1',['FOUNDATION','CORE']],['IELTS','B2',['FOUNDATION','CORE','EXAM_PRACTICE']]]) {
    const id = `V1_${goal}`;
    out.push(`SET @seed_path_new=NOT EXISTS (SELECT 1 FROM Learning_Path WHERE Path_ID=${sql(id)});`,
      `INSERT INTO Learning_Path (Path_ID,Goal_code,Target_level_code,Title) SELECT ${sql(id)},${sql(goal)},${sql(level)},${sql(`Lộ trình mẫu ${goal} — metadata, không bảo đảm đầu ra`)} WHERE @seed_path_new;`);
    stages.forEach((stage,index) => {
      const step = `${id}_${index+1}`;
      out.push(`INSERT INTO Learning_Path_Step (Step_ID,Path_ID,Step_order,Stage_code,Title) SELECT ${sql(step)},${sql(id)},${index+1},${sql(stage)},${sql(stage === 'FOUNDATION' ? 'Ôn nền tảng và thói quen học' : stage === 'CORE' ? 'Luyện kỹ năng trọng tâm' : 'Làm quen dạng bài và luyện đề')} WHERE @seed_path_new;`);
      const skills = stage === 'FOUNDATION' ? ['GRAMMAR','VOCABULARY','PRONUNCIATION'] : ['READING','LISTENING','WRITING','SPEAKING'];
      for (const skill of skills) out.push(`INSERT INTO Learning_Path_Step_Skill (Step_ID,Skill_code) SELECT ${sql(step)},${sql(skill)} WHERE @seed_path_new;`);
    });
  }
  return out.join('\n')+'\n';
}
function outputs() { return { '030_english_books.sql':buildBooks(readBooks()), '031_learning_paths.sql':buildPaths() }; }
if (require.main === module) {
  for (const [file,contents] of Object.entries(outputs())) {
    const target = path.join(root,'Back-end/seeds',file);
    if (process.argv.includes('--check')) assert.equal(fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n'),contents,`${file} differs from CSV/generator`);
    else { fs.mkdirSync(path.dirname(target),{recursive:true}); fs.writeFileSync(target,contents); }
  }
  const catalog = fs.readFileSync(path.join(root, 'docs/data/english-books.csv'), 'utf8');
  const packaged = path.join(root, 'Back-end/seeds/english-books.csv');
  if (process.argv.includes('--check')) assert.equal(fs.readFileSync(packaged, 'utf8').replace(/\r\n/g, '\n'), catalog.replace(/\r\n/g, '\n'), 'Packaged catalog differs from source CSV');
  else fs.writeFileSync(packaged, catalog);
  console.log(process.argv.includes('--check') ? 'Seed SQL matches CSV and templates.' : 'Generated learning seed SQL.');
}
module.exports = { parseCsv, readBooks, outputs };
