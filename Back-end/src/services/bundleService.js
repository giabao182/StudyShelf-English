const db = require('../config/db');
const bundleModel = require('../models/bundleModel');
const { getProfile } = require('../models/learningProfileModel');
const { selectBundle } = require('./recommendation/selectBundle');
const { evaluateBundle, getAlternatives } = require('./recommendation/evaluateBundle');
const { recordServerEvent } = require('./recommendationEvents');

/**
 * PHONG-14: bundleService
 */

/**
 * Sinh đề xuất bundle mới dựa trên profile của user
 */
async function generateBundle(userId, profileOverride = null) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    let profile = profileOverride;
    if (!profile) {
      const stored = await getProfile(userId);
      profile = stored.profile;
      if (!profile) {
        throw Object.assign(new Error('Người dùng chưa tạo hồ sơ học tập.'), { status: 400, code: 'PROFILE_REQUIRED' });
      }
    }

    const catalog = await bundleModel.loadCatalog(connection);
    const result = selectBundle(profile, catalog);

    const saved = await bundleModel.createRecommendationSession(userId, profile, result, connection);
    await recordServerEvent(connection, {
      userId, eventType: 'RECOMMENDATION_GENERATED', sessionId: saved.sessionId,
      bundleId: saved.bundleId, requestId: `generation-${saved.sessionId}`, metadata: { status: saved.status },
    });

    await connection.commit();
    return saved;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Đọc chi tiết bundle của user
 */
async function getBundle(userId, bundleId) {
  const connection = await db.getConnection();
  try {
    const bundle = await bundleModel.getBundleForUser(userId, bundleId, connection);
    if (!bundle) {
      throw Object.assign(new Error('Không tìm thấy combo sách hoặc không có quyền truy cập.'), { status: 404, code: 'BUNDLE_NOT_FOUND' });
    }
    return bundle;
  } finally {
    connection.release();
  }
}

function validateBookIds(bookIds) {
  if (!Array.isArray(bookIds) || bookIds.length === 0 || bookIds.some(id => !id || typeof id !== 'string' || id.trim().length === 0)) {
    throw Object.assign(new Error('Danh sách sách không được rỗng hoặc chứa phần tử không hợp lệ.'), {
      status: 400,
      code: 'INVALID_BOOK_IDS'
    });
  }
}

/**
 * Xem trước (preview) kết quả khi thay đổi sách trong bundle mà chưa lưu
 */
async function previewBundleChange(userId, bundleId, bookIds) {
  validateBookIds(bookIds);

  const connection = await db.getConnection();
  try {
    const bundle = await bundleModel.getBundleForUser(userId, bundleId, connection);
    if (!bundle) throw Object.assign(new Error('Không tìm thấy combo sách.'), { status: 404, code: 'BUNDLE_NOT_FOUND' });

    const catalog = await bundleModel.loadCatalog(connection);
    const preview = evaluateBundle(bundle.profile, bookIds, catalog);

    return {
      bundleId,
      preview,
    };
  } finally {
    connection.release();
  }
}

/**
 * Cập nhật bundle với danh sách sách mới (chỉ cho phép lưu khi hợp lệ)
 */
async function updateBundle(userId, bundleId, bookIds) {
  validateBookIds(bookIds);

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const bundle = await bundleModel.getBundleForUser(userId, bundleId, connection);
    if (!bundle) throw Object.assign(new Error('Không tìm thấy combo sách.'), { status: 404, code: 'BUNDLE_NOT_FOUND' });

    const catalog = await bundleModel.loadCatalog(connection);
    const evaluated = evaluateBundle(bundle.profile, bookIds, catalog);

    if (!evaluated.valid || evaluated.status === 'NONE') {
      throw Object.assign(new Error(evaluated.status === 'NONE' ? 'Lựa chọn sách không tạo thành combo hợp lệ.' : 'Lựa chọn sách vi phạm ràng buộc cứng.'), {
        status: 400,
        code: 'INVALID_BUNDLE_CHANGE',
        violations: evaluated.violations || []
      });
    }

    const updated = await bundleModel.updateCurrentBundle(userId, bundleId, evaluated, connection);

    await connection.commit();
    return updated;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Reset bundle về bản INITIAL snapshot ban đầu
 */
async function resetBundle(userId, bundleId) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const reset = await bundleModel.resetBundleToInitial(userId, bundleId, connection);
    await connection.commit();
    return reset;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Lấy danh sách sách thay thế cho 1 cuốn sách trong bundle
 */
async function getAlternativesForBook(userId, bundleId, bookId) {
  const connection = await db.getConnection();
  try {
    const bundle = await bundleModel.getBundleForUser(userId, bundleId, connection);
    if (!bundle) throw Object.assign(new Error('Không tìm thấy combo sách.'), { status: 404, code: 'BUNDLE_NOT_FOUND' });

    const catalog = await bundleModel.loadCatalog(connection);
    const alternatives = getAlternatives(bundle.profile, bookId, bundle.bookIds, catalog);

    return {
      bookId,
      alternatives: alternatives.map(a => ({
        id: a.book?.id || a.id,
        title: a.book?.title || a.title,
        priceVnd: a.book?.priceVnd ?? a.priceVnd ?? a.price ?? 0,
        score: a.score ?? a.book?.score ?? 0,
        skills: a.sharedSkills || a.skills || [],
        sharedSkills: a.sharedSkills || a.skills || [],
        coveragePercent: a.coveragePercent,
        priceDifferenceVnd: a.priceDifferenceVnd || 0,
        reasons: a.reasons || a.book?.reasons || [],
      })),
    };
  } finally {
    connection.release();
  }
}

/**
 * Helper cho KHOI-09: Thêm cả combo vào giỏ hàng
 * Cung cấp: loadBundleForUser(userId, bundleId, { connection? })
 */
async function loadBundleForUser(userId, bundleId, options = {}) {
  const conn = options.connection || await db.getConnection();
  const shouldRelease = !options.connection;
  try {
    const bundle = await bundleModel.getBundleForUser(userId, bundleId, conn);
    if (!bundle) {
      throw Object.assign(new Error('Không tìm thấy combo sách.'), { status: 404, code: 'BUNDLE_NOT_FOUND' });
    }
    return {
      bundleId: bundle.bundleId,
      sessionId: bundle.sessionId,
      profile: bundle.profile,
      bookIds: bundle.bookIds,
      selectionVersion: bundle.selectionVersion,
      status: bundle.status,
      items: bundle.items,
    };
  } finally {
    if (shouldRelease) conn.release();
  }
}

module.exports = {
  generateBundle,
  getBundle,
  previewBundleChange,
  updateBundle,
  resetBundle,
  getAlternativesForBook,
  loadBundleForUser,
};

