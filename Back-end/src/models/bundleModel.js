const db = require('../config/db');
const crypto = require('crypto');

/**
 * PHONG-14: bundleModel
 * Tương tác CSDL với các bảng Recommendation_Session, Bundle, Bundle_Item
 */

function generateUuid() {
  return crypto.randomUUID();
}

/**
 * Đọc catalog sách hiện tại theo chuẩn BookDTO từ DB
 */
async function loadCatalog(connection) {
  const [books] = await connection.query(`
    SELECT 
      b.Book_ID AS id,
      b.Title AS title,
      b.Status AS status,
      b.Stock_quantity AS stock,
      CAST(b.Price AS SIGNED) AS priceVnd,
      blm.Level_min AS levelMin,
      blm.Level_max AS levelMax,
      blm.Stage_code AS stage,
      blm.Role_code AS role,
      blm.Language_code AS language,
      blm.Estimated_minutes AS estimatedMinutes,
      blm.Is_recommendable AS isRecommendable
    FROM Book b
    LEFT JOIN Book_Learning_Metadata blm ON b.Book_ID = blm.Book_ID
  `);

  const [goals] = await connection.query(`SELECT Book_ID, Goal_code FROM Book_Learning_Goal`);
  const [skills] = await connection.query(`SELECT Book_ID, Skill_code FROM Book_Learning_Skill`);
  const [prereqs] = await connection.query(`SELECT Book_ID, Prerequisite_book_ID FROM Book_Prerequisite`);

  const goalsMap = new Map();
  for (const row of goals) {
    if (!goalsMap.has(row.Book_ID)) goalsMap.set(row.Book_ID, []);
    goalsMap.get(row.Book_ID).push(row.Goal_code);
  }

  const skillsMap = new Map();
  for (const row of skills) {
    if (!skillsMap.has(row.Book_ID)) skillsMap.set(row.Book_ID, []);
    skillsMap.get(row.Book_ID).push(row.Skill_code);
  }

  const prereqMap = new Map();
  for (const row of prereqs) {
    if (!prereqMap.has(row.Book_ID)) prereqMap.set(row.Book_ID, []);
    prereqMap.get(row.Book_ID).push(row.Prerequisite_book_ID);
  }

  return books.map(b => ({
    id: b.id,
    title: b.title,
    status: b.status,
    stock: b.stock,
    priceVnd: Number(b.priceVnd),
    learning: b.levelMin ? {
      goals: goalsMap.get(b.id) || [],
      skills: skillsMap.get(b.id) || [],
      levelMin: b.levelMin,
      levelMax: b.levelMax,
      stage: b.stage,
      role: b.role,
      language: b.language,
      estimatedMinutes: b.estimatedMinutes,
      prerequisiteBookIds: prereqMap.get(b.id) || [],
      isRecommendable: Boolean(b.isRecommendable),
    } : null,
  }));
}

/**
 * Lưu recommendation session và bundle mới tạo
 */
async function createRecommendationSession(userId, profile, result, connection) {
  const sessionId = generateUuid();
  const rulesVersion = '1';

  await connection.query(`
    INSERT INTO Recommendation_Session (Session_ID, User_ID, Profile_snapshot, Rules_version, Status)
    VALUES (?, ?, ?, ?, ?)
  `, [sessionId, userId, JSON.stringify(profile), rulesVersion, result.status]);

  if (result.status === 'NONE' || !result.bundle) {
    return { sessionId, bundleId: null, status: result.status, result };
  }

  const bundleId = generateUuid();
  await connection.query(`
    INSERT INTO Bundle (Bundle_ID, Session_ID, User_ID, Selection_version, Status, Summary)
    VALUES (?, ?, ?, ?, ?, ?)
  `, [bundleId, sessionId, userId, 1, result.status, JSON.stringify(result.summary)]);

  // Lưu cả INITIAL và CURRENT snapshots trong cùng transaction theo invariant CSDL
  for (const kind of ['INITIAL', 'CURRENT']) {
    for (const item of result.bundle.items) {
      await connection.query(`
        INSERT INTO Bundle_Item 
          (Bundle_ID, Book_ID, Kind, Step_no, Score, Price_vnd_snapshot, Estimated_minutes_snapshot, Reasons)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        bundleId,
        item.id,
        kind,
        item.stepNo,
        item.score,
        item.priceVnd,
        item.learning.estimatedMinutes,
        JSON.stringify(item.reasons || [])
      ]);
    }
  }

  return { sessionId, bundleId, status: result.status, result };
}

/**
 * Đọc bundle của user (cho cả PHONG-14 và helper loadBundleForUser của KHOI-09)
 */
async function getBundleForUser(userId, bundleId, connection) {
  const [[bundle]] = await connection.query(`
    SELECT b.*, s.Profile_snapshot
    FROM Bundle b
    JOIN Recommendation_Session s ON b.Session_ID = s.Session_ID
    WHERE b.Bundle_ID = ? AND b.User_ID = ?
  `, [bundleId, userId]);

  if (!bundle) return null;

  const [items] = await connection.query(`
    SELECT bi.*, bk.Title, bk.Cover_URL
    FROM Bundle_Item bi
    JOIN Book bk ON bi.Book_ID = bk.Book_ID
    WHERE bi.Bundle_ID = ? AND bi.Kind = 'CURRENT'
    ORDER BY bi.Step_no ASC
  `, [bundleId]);

  return {
    bundleId: bundle.Bundle_ID,
    sessionId: bundle.Session_ID,
    userId: bundle.User_ID,
    selectionVersion: bundle.Selection_version,
    status: bundle.Status,
    summary: typeof bundle.Summary === 'string' ? JSON.parse(bundle.Summary) : bundle.Summary,
    profile: typeof bundle.Profile_snapshot === 'string' ? JSON.parse(bundle.Profile_snapshot) : bundle.Profile_snapshot,
    items: items.map(item => ({
      bookId: item.Book_ID,
      title: item.Title,
      coverUrl: item.Cover_URL,
      stepNo: item.Step_no,
      score: Number(item.Score),
      priceVnd: Number(item.Price_vnd_snapshot),
      estimatedMinutes: Number(item.Estimated_minutes_snapshot),
      reasons: typeof item.Reasons === 'string' ? JSON.parse(item.Reasons) : (item.Reasons || [])
    })),
    bookIds: items.map(item => item.Book_ID)
  };
}

/**
 * Cập nhật CURRENT selection của bundle
 */
async function updateCurrentBundle(userId, bundleId, newResult, connection) {
  const [[bundle]] = await connection.query(`
    SELECT * FROM Bundle WHERE Bundle_ID = ? AND User_ID = ? FOR UPDATE
  `, [bundleId, userId]);

  if (!bundle) throw Object.assign(new Error('Bundle not found'), { status: 404 });

  const nextVersion = bundle.Selection_version + 1;
  await connection.query(`
    UPDATE Bundle
    SET Selection_version = ?, Status = ?, Summary = ?
    WHERE Bundle_ID = ?
  `, [nextVersion, newResult.status, JSON.stringify(newResult.summary), bundleId]);

  // Xóa các dòng CURRENT cũ
  await connection.query(`DELETE FROM Bundle_Item WHERE Bundle_ID = ? AND Kind = 'CURRENT'`, [bundleId]);

  // Chèn lại các dòng CURRENT mới
  for (const item of newResult.bundle.items) {
    await connection.query(`
      INSERT INTO Bundle_Item 
        (Bundle_ID, Book_ID, Kind, Step_no, Score, Price_vnd_snapshot, Estimated_minutes_snapshot, Reasons)
      VALUES (?, ?, 'CURRENT', ?, ?, ?, ?, ?)
    `, [
      bundleId,
      item.id,
      item.stepNo,
      item.score,
      item.priceVnd,
      item.learning.estimatedMinutes,
      JSON.stringify(item.reasons || [])
    ]);
  }

  return getBundleForUser(userId, bundleId, connection);
}

/**
 * Reset bundle về bản INITIAL snapshot ban đầu
 */
async function resetBundleToInitial(userId, bundleId, connection) {
  const [[bundle]] = await connection.query(`
    SELECT * FROM Bundle WHERE Bundle_ID = ? AND User_ID = ? FOR UPDATE
  `, [bundleId, userId]);

  if (!bundle) throw Object.assign(new Error('Bundle not found'), { status: 404 });

  const [initialItems] = await connection.query(`
    SELECT * FROM Bundle_Item WHERE Bundle_ID = ? AND Kind = 'INITIAL' ORDER BY Step_no ASC
  `, [bundleId]);

  if (!initialItems || initialItems.length === 0) {
    throw Object.assign(new Error('Không tìm thấy snapshot khởi tạo của combo.'), { status: 404 });
  }

  // Nạp lại catalog và profile để đánh giá snapshot ban đầu trước mọi thao tác ghi
  const catalog = await loadCatalog(connection);
  const initialBookIds = initialItems.map(it => it.Book_ID);
  const [[session]] = await connection.query('SELECT Status, Profile_snapshot FROM Recommendation_Session WHERE Session_ID = ?', [bundle.Session_ID]);
  const profile = typeof session.Profile_snapshot === 'string' ? JSON.parse(session.Profile_snapshot) : session.Profile_snapshot;
  
  const { evaluateBundle } = require('../services/recommendation/evaluateBundle');
  const initialEval = evaluateBundle(profile, initialBookIds, catalog);

  if (!initialEval.valid || initialEval.status === 'NONE') {
    throw Object.assign(new Error('Không thể reset vì combo ban đầu không còn thoả mãn ràng buộc hiện tại.'), {
      status: 409,
      code: 'CANNOT_RESET_BUNDLE',
      violations: initialEval.violations || []
    });
  }

  // Chỉ ghi đè CURRENT khi valid
  const nextVersion = bundle.Selection_version + 1;
  await connection.query(`
    UPDATE Bundle 
    SET Selection_version = ?, Status = ?, Summary = ? 
    WHERE Bundle_ID = ?
  `, [nextVersion, initialEval.status, JSON.stringify(initialEval.summary), bundleId]);

  // Xóa CURRENT cũ
  await connection.query(`DELETE FROM Bundle_Item WHERE Bundle_ID = ? AND Kind = 'CURRENT'`, [bundleId]);

  // Ghi CURRENT mới theo kết quả evaluate ban đầu với giá/thời lượng cập nhật
  for (const item of initialEval.bundle.items) {
    await connection.query(`
      INSERT INTO Bundle_Item 
        (Bundle_ID, Book_ID, Kind, Step_no, Score, Price_vnd_snapshot, Estimated_minutes_snapshot, Reasons)
      VALUES (?, ?, 'CURRENT', ?, ?, ?, ?, ?)
    `, [
      bundleId,
      item.id,
      item.stepNo,
      item.score,
      item.priceVnd,
      item.learning?.estimatedMinutes || 0,
      JSON.stringify(item.reasons || [])
    ]);
  }

  return getBundleForUser(userId, bundleId, connection);
}

module.exports = {
  loadCatalog,
  createRecommendationSession,
  getBundleForUser,
  updateCurrentBundle,
  resetBundleToInitial,
};

