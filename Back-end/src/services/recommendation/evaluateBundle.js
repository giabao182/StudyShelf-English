const { taxonomy: defaults } = require('../../config/recommendationRules');
const { validateProfileDTO } = require('./profileValidation');
const { resolvePrerequisites } = require('./prerequisites');
const { filterCandidates } = require('./filterCandidates');
const { scoreBook } = require('./scoreBooks');

/**
 * PHONG-13, F09: Đánh giá lại combo khi người dùng thêm / xóa sách
 * @param {Object} profile 
 * @param {Array<string>} bookIds Danh sách ID các sách hiện tại người dùng muốn có trong combo
 * @param {Array} catalog Toàn bộ catalog sách
 * @param {Object} options
 */
function evaluateBundle(profile, bookIds, catalog, { taxonomy = defaults, isEdit = true, autoResolve } = {}) {
  profile = validateProfileDTO(profile, taxonomy);

  // F09: Khi đánh giá danh sách sách do người dùng gửi lên (bookIds),
  // phân biệt giữa việc sinh lộ trình mới và việc sửa:
  // nếu sách người dùng chọn bị thiếu sách tiên quyết (người dùng vừa xóa tiên quyết của sách khác),
  // không tự động dùng DFS kéo lại sách đã bị xóa mà phải ghi nhận violation MISSING_PREREQUISITE.
  const shouldAutoResolve = autoResolve !== undefined ? autoResolve : !isEdit;

  // Đóng tiên quyết và kiểm tra các ràng buộc cứng (§5)
  const closure = resolvePrerequisites(profile, bookIds, catalog, {
    taxonomy,
    autoResolve: shouldAutoResolve,
  });

  const status = !closure.valid
    ? 'INVALID'
    : closure.coveragePercent >= 100
      ? 'COMPLETE'
      : closure.coveragePercent > 0
        ? 'PARTIAL'
        : 'NONE';

  const itemsMap = new Map(closure.items.map(item => [item.id, item]));
  const orderedItems = closure.orderedBookIds.map((id, index) => ({
    ...itemsMap.get(id),
    stepNo: index + 1,
  }));

  return {
    status,
    valid: closure.valid,
    violations: closure.violations || [],
    bundle: {
      items: orderedItems,
      orderedBookIds: closure.orderedBookIds,
      totalPriceVnd: closure.totalPriceVnd,
      estimatedMinutes: closure.estimatedMinutes,
      coveragePercent: Math.round(closure.coveragePercent * 10) / 10,
      coveredSkills: closure.coveredSkills,
      missingSkills: closure.missingSkills,
      meanScore: Math.round(closure.score * 10) / 10,
    },
    summary: {
      coveragePercent: Math.round(closure.coveragePercent * 10) / 10,
      totalPriceVnd: closure.totalPriceVnd,
      estimatedMinutes: closure.estimatedMinutes,
      itemCount: orderedItems.length,
      missingSkills: closure.missingSkills,
      coveredSkills: closure.coveredSkills,
      meanScore: Math.round(closure.score * 10) / 10,
    }
  };
}

/**
 * PHONG-13: Gợi ý các sách thay thế (alternatives) cho một cuốn sách trong combo
 * Tìm các sách cùng đáp ứng kỹ năng, cùng hoặc gần trình độ, còn hàng và không vi phạm ràng buộc
 * @param {Object} profile
 * @param {string} targetBookId Sách cần tìm sách thay thế
 * @param {Array<string>} currentBundleIds Các sách hiện tại trong combo
 * @param {Array} catalog
 * @param {Object} options
 */
function getAlternatives(profile, targetBookId, currentBundleIds, catalog, { taxonomy = defaults } = {}) {
  profile = validateProfileDTO(profile, taxonomy);
  const targetBook = catalog.find(b => b.id === targetBookId);
  if (!targetBook) {
    return [];
  }

  const { candidates } = filterCandidates(profile, catalog, { taxonomy });
  const targetSkills = new Set(targetBook.learning ? targetBook.learning.skills : []);
  const currentSet = new Set(currentBundleIds);

  const alternatives = [];

  for (const candidate of candidates) {
    if (candidate.id === targetBookId || currentSet.has(candidate.id)) {
      continue;
    }

    // Kiểm tra xem ứng viên có chung ít nhất 1 kỹ năng mục tiêu với sách cần đổi không
    const candSkills = candidate.learning ? candidate.learning.skills : [];
    const sharedSkills = candSkills.filter(s => targetSkills.has(s));
    if (sharedSkills.length === 0) {
      continue;
    }

    // Thử thay thế vào combo và kiểm tra tính khả thi
    const trialIds = currentBundleIds.filter(id => id !== targetBookId).concat(candidate.id);
    const closure = resolvePrerequisites(profile, trialIds, catalog, { taxonomy, autoResolve: false });

    if (closure.valid) {
      const scoredCandidate = closure.items.find(item => item.id === candidate.id) || scoreBook(profile, candidate, { taxonomy });
      alternatives.push({
        book: scoredCandidate,
        score: scoredCandidate.score,
        reasons: scoredCandidate.reasons || [],
        sharedSkills,
        coveragePercent: Math.round(closure.coveragePercent * 10) / 10,
        totalPriceVnd: closure.totalPriceVnd,
        priceDifferenceVnd: candidate.priceVnd - targetBook.priceVnd,
      });
    }
  }

  // Sắp xếp alternatives: ưu tiên số kỹ năng chung giảm dần -> điểm phù hợp cao hơn -> độ phủ cao hơn -> giá tốt hơn
  return alternatives.sort((a, b) =>
    b.sharedSkills.length - a.sharedSkills.length ||
    (b.score ?? 0) - (a.score ?? 0) ||
    b.coveragePercent - a.coveragePercent ||
    a.book.priceVnd - b.book.priceVnd ||
    a.book.id.localeCompare(b.book.id)
  );
}

module.exports = { evaluateBundle, getAlternatives };

