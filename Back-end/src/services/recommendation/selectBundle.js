const { exhaustiveCandidateLimit, maxBundleSize, taxonomy: defaults } = require('../../config/recommendationRules');
const { validateProfileDTO } = require('./profileValidation');
const { filterCandidates } = require('./filterCandidates');
const { resolvePrerequisites, compareCombos } = require('./prerequisites');
const { scoreBook } = require('./scoreBooks');

/**
 * Sinh tất cả tổ hợp k phần tử từ mảng array (k từ 1 đến maxK)
 */
function* combinations(array, minK = 1, maxK = array.length) {
  function* combine(start, current, k) {
    if (current.length === k) {
      yield current;
      return;
    }
    for (let i = start; i <= array.length - (k - current.length); i++) {
      yield* combine(i + 1, [...current, array[i]], k);
    }
  }
  for (let k = minK; k <= maxK; k++) {
    yield* combine(0, [], k);
  }
}

/**
 * PHONG-11: Chọn combo theo ngân sách, độ bổ trợ và đóng tiên quyết
 * @param {Object} profile ProfileDTO hợp lệ
 * @param {Array} catalog Toàn bộ sách trong catalog theo chuẩn BookDTO
 * @param {Object} options Tùy chọn cấu hình
 */
function selectBundle(profile, catalog, { taxonomy = defaults } = {}) {
  profile = validateProfileDTO(profile, taxonomy);

  // 1. Lọc ứng viên theo §4 (candidateCount tính trên điều kiện 1-5, trước khi đóng tiên quyết)
  const { candidates } = filterCandidates(profile, catalog, { taxonomy });
  const candidateIds = candidates.map(c => c.id);

  let bestResult = null;

  if (candidateIds.length <= exhaustiveCandidateLimit) {
    // Nhánh 1: <= 15 ứng viên -> Duyệt hết mọi tổ hợp từ 1 đến min(6, candidateIds.length) sách
    const seenClosures = new Set();
    const maxK = Math.min(maxBundleSize, candidateIds.length);

    for (const subset of combinations(candidateIds, 1, maxK)) {
      const closure = resolvePrerequisites(profile, subset, catalog, { taxonomy });
      if (!closure.valid || closure.items.length === 0 || closure.coveragePercent <= 0) {
        continue;
      }

      // Loại trùng các tập đóng
      const key = closure.orderedBookIds.join(',');
      if (seenClosures.has(key)) {
        continue;
      }
      seenClosures.add(key);

      if (!bestResult || compareCombos(closure, bestResult) < 0) {
        bestResult = closure;
      }
    }
  } else {
    // Nhánh 2: > 15 ứng viên -> Heuristic tham lam theo lợi ích biên + Cải thiện cục bộ 1-đổi-1
    // (theo đúng mục 7 trong recommendation-rules.md)
    let currentSelected = [];
    const booksMap = new Map(catalog.map(b => [b.id, b]));

    while (true) {
      const currentClosure = currentSelected.length
        ? resolvePrerequisites(profile, currentSelected, catalog, { taxonomy })
        : null;

      if (currentClosure && currentClosure.coveragePercent >= 100) {
        break; // Đã đạt 100% coverage
      }

      let bestCandidate = null;
      let bestMarginalGain = -Infinity;
      let bestCandidateClosure = null;

      const currentIdsSet = new Set(currentClosure ? currentClosure.items.map(b => b.id) : []);

      for (const candidateId of candidateIds) {
        if (currentIdsSet.has(candidateId)) continue;

        const trialSelected = [...currentSelected, candidateId];
        const trialClosure = resolvePrerequisites(profile, trialSelected, catalog, { taxonomy });

        if (!trialClosure.valid || trialClosure.items.length === 0) continue;

        // D = trialClosure trừ currentClosure
        const D = trialClosure.items.filter(item => !currentIdsSet.has(item.id));
        if (D.length === 0) continue;

        const currentCoveredSkills = currentClosure ? new Set(currentClosure.coveredSkills) : new Set();
        const newCoveredCount = profile.skills.filter(s =>
          !currentCoveredSkills.has(s) && D.some(b => b.learning.skills.includes(s))
        ).length;

        const meanScoreD = D.reduce((sum, b) => sum + b.score, 0) / D.length;
        const currentRoles = currentClosure ? new Set(currentClosure.items.map(b => b.learning.role)) : new Set();
        const hasOverlapRole = D.some(b => currentRoles.has(b.learning.role));
        const rolePenalty = hasOverlapRole ? 0.3 : 0;

        const totalDPrice = D.reduce((sum, b) => sum + b.priceVnd, 0);
        const marginalGain = (newCoveredCount + meanScoreD / 100 - rolePenalty) / (Math.max(1, totalDPrice) / 100000);

        if (marginalGain > bestMarginalGain) {
          bestMarginalGain = marginalGain;
          bestCandidate = candidateId;
          bestCandidateClosure = trialClosure;
        } else if (Math.abs(marginalGain - bestMarginalGain) < 1e-9 && bestCandidateClosure) {
          // Hòa lợi ích biên -> so sánh theo mục tiêu thứ tự
          if (compareCombos(trialClosure, bestCandidateClosure) < 0) {
            bestMarginalGain = marginalGain;
            bestCandidate = candidateId;
            bestCandidateClosure = trialClosure;
          }
        }
      }

      if (!bestCandidate) {
        break; // Không còn sách nào thêm được
      }

      currentSelected.push(bestCandidate);
      bestResult = bestCandidateClosure;
    }

    // Thử cải thiện 1-đổi-1 cục bộ
    if (bestResult) {
      let improved = true;
      while (improved) {
        improved = false;
        const currentIds = [...currentSelected];

        for (let i = 0; i < currentIds.length; i++) {
          const removedId = currentIds[i];
          const remaining = currentIds.filter((_, idx) => idx !== i);

          for (const candId of candidateIds) {
            if (candId === removedId || remaining.includes(candId)) continue;

            const trial = [...remaining, candId];
            const trialClosure = resolvePrerequisites(profile, trial, catalog, { taxonomy });

            if (trialClosure.valid && trialClosure.items.length > 0 && trialClosure.coveragePercent > 0) {
              if (compareCombos(trialClosure, bestResult) < 0) {
                bestResult = trialClosure;
                currentSelected = trial;
                improved = true;
                break;
              }
            }
          }
          if (improved) break;
        }
      }
    }
  }

  // 2. Xác định trạng thái kết quả (COMPLETE, PARTIAL, NONE) theo §8
  if (!bestResult || bestResult.items.length === 0 || bestResult.coveragePercent <= 0) {
    return {
      status: 'NONE',
      bundle: null,
      summary: {
        coveragePercent: 0,
        totalPriceVnd: 0,
        estimatedMinutes: 0,
        itemCount: 0,
        missingSkills: [...profile.skills].sort(),
        coveredSkills: [],
      },
      reasons: ['Không tìm thấy combo sách nào thỏa mãn đồng thời ngân sách, thời gian và mục tiêu.'],
      recommendations: [
        'Cân nhắc tăng ngân sách học tập.',
        'Tăng thời lượng học khả dụng mỗi ngày hoặc số ngày học.',
        'Chọn bớt các kỹ năng để tập trung vào kỹ năng trọng tâm trước.'
      ]
    };
  }

  const status = bestResult.coveragePercent >= 100 ? 'COMPLETE' : 'PARTIAL';

  // Sắp xếp các sách theo thứ tự học orderedBookIds
  const itemsMap = new Map(bestResult.items.map(item => [item.id, item]));
  const orderedItems = bestResult.orderedBookIds.map((id, index) => {
    const item = itemsMap.get(id);
    return {
      ...item,
      stepNo: index + 1,
    };
  });

  return {
    status,
    bundle: {
      items: orderedItems,
      orderedBookIds: bestResult.orderedBookIds,
      totalPriceVnd: bestResult.totalPriceVnd,
      estimatedMinutes: bestResult.estimatedMinutes,
      coveragePercent: Math.round(bestResult.coveragePercent * 10) / 10,
      coveredSkills: bestResult.coveredSkills,
      missingSkills: bestResult.missingSkills,
      meanScore: Math.round(bestResult.score * 10) / 10,
    },
    summary: {
      coveragePercent: Math.round(bestResult.coveragePercent * 10) / 10,
      totalPriceVnd: bestResult.totalPriceVnd,
      estimatedMinutes: bestResult.estimatedMinutes,
      itemCount: orderedItems.length,
      missingSkills: bestResult.missingSkills,
      coveredSkills: bestResult.coveredSkills,
      meanScore: Math.round(bestResult.score * 10) / 10,
    },
    reasons: status === 'COMPLETE'
      ? ['Đủ kỹ năng yêu cầu theo metadata.']
      : [`Combo đáp ứng ${Math.round(bestResult.coveragePercent * 10) / 10}% mục tiêu, còn thiếu kỹ năng: ${bestResult.missingSkills.join(', ')}.`],
  };
}

module.exports = { selectBundle };

