/**
 * PHONG-20: Test Suite kiểm thử thuật toán và luồng combo với 20 hồ sơ xác định trước
 * Đảm bảo các ràng buộc cứng (Hard Constraints) được thỏa mãn trên toàn bộ kết quả.
 * Đo lường runtime, coverage và tính bất biến thứ tự.
 */

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { performance } = require('node:perf_hooks');

const { selectBundle } = require('../../src/services/recommendation/selectBundle');
const { evaluateBundle, getAlternatives } = require('../../src/services/recommendation/evaluateBundle');

// Bộ catalog 32 sách mẫu định dạng BOKxxx chuẩn BookDTO
function createCatalog() {
  const b = (id, goal, min, max, stage, role, skills, priceVnd, estimatedMinutes, prerequisites = [], overrides = {}) => ({
    id,
    title: `Sách ${id} (${goal} ${min}-${max})`,
    status: overrides.status || 'active',
    stock: overrides.stock !== undefined ? overrides.stock : 10,
    priceVnd,
    learning: {
      goals: [goal],
      levelMin: min,
      levelMax: max,
      stage,
      role,
      skills,
      language: overrides.language || 'EN',
      estimatedMinutes,
      prerequisiteBookIds: prerequisites,
      isRecommendable: overrides.recommendable !== undefined ? overrides.recommendable : true,
    }
  });

  return [
    // General English Foundation & Core (BOK001 - BOK012)
    b('BOK001', 'GENERAL', 'A1', 'A1', 'FOUNDATION', 'COURSEBOOK', ['GRAMMAR'], 120000, 600),
    b('BOK002', 'GENERAL', 'A1', 'A2', 'FOUNDATION', 'WORKBOOK', ['VOCABULARY'], 100000, 450),
    b('BOK003', 'GENERAL', 'A1', 'A2', 'FOUNDATION', 'GRADED_READER', ['READING'], 60000, 300),
    b('BOK004', 'GENERAL', 'A2', 'A2', 'FOUNDATION', 'COURSEBOOK', ['GRAMMAR', 'LISTENING'], 150000, 900, ['BOK001']),
    b('BOK005', 'GENERAL', 'A2', 'B1', 'CORE', 'COURSEBOOK', ['LISTENING', 'SPEAKING'], 180000, 1200),
    b('BOK006', 'GENERAL', 'A2', 'B1', 'CORE', 'WORKBOOK', ['VOCABULARY', 'READING'], 130000, 800),
    b('BOK007', 'GENERAL', 'B1', 'B1', 'CORE', 'COURSEBOOK', ['SPEAKING'], 160000, 900, ['BOK005']),
    b('BOK008', 'GENERAL', 'B1', 'B2', 'CORE', 'WORKBOOK', ['WRITING'], 140000, 750),
    b('BOK009', 'GENERAL', 'B1', 'B2', 'CORE', 'REFERENCE', ['GRAMMAR'], 190000, 1000),
    b('BOK010', 'GENERAL', 'B2', 'C1', 'CORE', 'COURSEBOOK', ['READING', 'WRITING'], 220000, 1500),
    b('BOK011', 'GENERAL', 'A2', 'B1', 'FOUNDATION', 'COURSEBOOK', ['SPEAKING'], 150000, 600, [], { language: 'EN_VI' }),
    b('BOK012', 'GENERAL', 'A1', 'A2', 'FOUNDATION', 'WORKBOOK', ['LISTENING'], 110000, 400, [], { stock: 0 }), // Hết hàng

    // IELTS Core & Exam Practice (BOK013 - BOK024)
    b('BOK013', 'IELTS', 'B1', 'B2', 'CORE', 'COURSEBOOK', ['LISTENING', 'READING'], 210000, 1200),
    b('BOK014', 'IELTS', 'B1', 'B2', 'CORE', 'COURSEBOOK', ['WRITING', 'SPEAKING'], 220000, 1200),
    b('BOK015', 'IELTS', 'B1', 'B2', 'CORE', 'WORKBOOK', ['READING'], 95000, 600),
    b('BOK016', 'IELTS', 'B1', 'B2', 'CORE', 'WORKBOOK', ['LISTENING'], 95000, 600),
    b('BOK017', 'IELTS', 'B2', 'B2', 'EXAM_PRACTICE', 'PRACTICE_TEST', ['LISTENING', 'READING', 'WRITING', 'SPEAKING'], 250000, 1800, ['BOK013', 'BOK014']),
    b('BOK018', 'IELTS', 'B2', 'C1', 'EXAM_PRACTICE', 'COURSEBOOK', ['WRITING'], 240000, 1400, ['BOK014']),
    b('BOK019', 'IELTS', 'B2', 'C1', 'EXAM_PRACTICE', 'PRACTICE_TEST', ['SPEAKING'], 180000, 900),
    b('BOK020', 'IELTS', 'B2', 'C1', 'EXAM_PRACTICE', 'WORKBOOK', ['VOCABULARY'], 130000, 600),
    b('BOK021', 'IELTS', 'A2', 'B1', 'FOUNDATION', 'COURSEBOOK', ['GRAMMAR', 'VOCABULARY'], 160000, 800),
    b('BOK022', 'IELTS', 'B1', 'B2', 'CORE', 'REFERENCE', ['GRAMMAR'], 170000, 700, [], { language: 'EN_VI' }),
    b('BOK023', 'IELTS', 'B2', 'B2', 'EXAM_PRACTICE', 'PRACTICE_TEST', ['READING'], 150000, 800, [], { status: 'hidden' }), // Bị ẩn
    b('BOK024', 'IELTS', 'B1', 'B2', 'CORE', 'COURSEBOOK', ['SPEAKING'], 200000, 900),

    // Extras & Supplementary (BOK025 - BOK032)
    b('BOK025', 'GENERAL', 'B1', 'B2', 'CORE', 'COURSEBOOK', ['SPEAKING'], 230000, 1100),
    b('BOK026', 'GENERAL', 'B2', 'C1', 'CORE', 'WORKBOOK', ['WRITING'], 200000, 900),
    b('BOK027', 'GENERAL', 'B1', 'B2', 'CORE', 'PRACTICE_TEST', ['LISTENING'], 120000, 500),
    b('BOK028', 'GENERAL', 'A2', 'B1', 'CORE', 'GRADED_READER', ['READING'], 70000, 300),
    b('BOK029', 'IELTS', 'B1', 'B1', 'CORE', 'PRACTICE_TEST', ['LISTENING', 'READING'], 140000, 600),
    b('BOK030', 'IELTS', 'B2', 'B2', 'EXAM_PRACTICE', 'PRACTICE_TEST', ['WRITING'], 160000, 700),
    b('BOK031', 'GENERAL', 'B2', 'B2', 'CORE', 'COURSEBOOK', ['GRAMMAR', 'SPEAKING'], 210000, 1000),
    b('BOK032', 'IELTS', 'B2', 'C1', 'EXAM_PRACTICE', 'PRACTICE_TEST', ['LISTENING', 'READING', 'WRITING', 'SPEAKING'], 280000, 1800, ['BOK017'])
  ];
}

// Bảng 20 hồ sơ học tập kiểm thử xác định trước
const PROFILES = [
  // P01: Beginner A1 General English, Low budget (250k)
  {
    id: 'P01',
    name: 'Beginner A1 Low Budget',
    dto: { goal: 'GENERAL', level: 'A1', skills: ['GRAMMAR'], budgetVnd: 250000, availableDays: 30, dailyMinutes: 30, language: 'EN' },
    expectedStatus: 'COMPLETE',
  },
  // P02: Tight budget boundary IELTS B1
  {
    id: 'P02',
    name: 'IELTS B1 Boundary Budget',
    dto: { goal: 'IELTS', level: 'B1', skills: ['READING'], budgetVnd: 100000, availableDays: 30, dailyMinutes: 30, language: 'EN' },
    expectedStatus: 'COMPLETE',
  },
  // P03: Zero budget edge case -> Rejection by validation
  {
    id: 'P03',
    name: 'Zero Budget Rejection',
    dto: { goal: 'GENERAL', level: 'A2', skills: ['GRAMMAR'], budgetVnd: 0, availableDays: 30, dailyMinutes: 30, language: 'EN' },
    shouldThrow: true,
  },
  // P04: Large budget IELTS B2 Exam Practice
  {
    id: 'P04',
    name: 'IELTS B2 Exam Prep Ample Budget',
    dto: { goal: 'IELTS', level: 'B2', skills: ['LISTENING', 'READING', 'WRITING', 'SPEAKING'], budgetVnd: 1000000, availableDays: 90, dailyMinutes: 60, language: 'EN' },
    expectedStatus: 'COMPLETE',
  },
  // P05: Single skill focus (SPEAKING only)
  {
    id: 'P05',
    name: 'General Speaking Focus',
    dto: { goal: 'GENERAL', level: 'A2', skills: ['SPEAKING'], budgetVnd: 400000, availableDays: 60, dailyMinutes: 30, language: 'EN' },
    expectedStatus: 'COMPLETE',
  },
  // P06: All 4 skills focus at A2
  {
    id: 'P06',
    name: 'General 4 Skills Coverage',
    dto: { goal: 'GENERAL', level: 'A2', skills: ['LISTENING', 'READING', 'SPEAKING', 'GRAMMAR'], budgetVnd: 600000, availableDays: 60, dailyMinutes: 60, language: 'EN' },
    expectedStatus: 'COMPLETE',
  },
  // P07: Prerequisite auto-closure (BOK017 cần BOK013 và BOK014)
  {
    id: 'P07',
    name: 'IELTS Prerequisite Closure Traversal',
    dto: { goal: 'IELTS', level: 'B2', skills: ['WRITING', 'SPEAKING'], budgetVnd: 800000, availableDays: 60, dailyMinutes: 60, language: 'EN' },
    expectedStatus: 'COMPLETE',
  },
  // P08: Prerequisite already completed by user (BOK013 đã học)
  {
    id: 'P08',
    name: 'Prerequisite Already Completed in Profile',
    dto: { goal: 'IELTS', level: 'B2', skills: ['LISTENING', 'READING'], budgetVnd: 500000, availableDays: 60, dailyMinutes: 45, language: 'EN', completedBookIds: ['BOK013'] },
    expectedStatus: 'COMPLETE',
  },
  // P09: Prerequisite cycle detection on synthetic catalog
  {
    id: 'P09',
    name: 'Cycle Detection on Prerequisite Graph',
    dto: { goal: 'GENERAL', level: 'A1', skills: ['GRAMMAR'], budgetVnd: 300000, availableDays: 30, dailyMinutes: 30, language: 'EN' },
    testCycle: true,
  },
  // P10: Strict time limit (15m/d, 14d = 210m -> sách ít nhất 300m -> OVER_TIME -> NONE)
  {
    id: 'P10',
    name: 'Strict Study Time Limitation',
    dto: { goal: 'GENERAL', level: 'A1', skills: ['READING'], budgetVnd: 300000, availableDays: 14, dailyMinutes: 15, language: 'EN' },
    expectedStatus: 'NONE',
  },
  // P11: Ample time (120m/d, 90d = 10800m)
  {
    id: 'P11',
    name: 'Abundant Time Capacity',
    dto: { goal: 'GENERAL', level: 'B1', skills: ['SPEAKING', 'WRITING'], budgetVnd: 500000, availableDays: 90, dailyMinutes: 120, language: 'EN' },
    expectedStatus: 'COMPLETE',
  },
  // P12: Bilingual language preference (EN_VI accepts EN and EN_VI)
  {
    id: 'P12',
    name: 'Bilingual Language Preference Acceptance',
    dto: { goal: 'GENERAL', level: 'A2', skills: ['SPEAKING'], budgetVnd: 400000, availableDays: 45, dailyMinutes: 30, language: 'EN_VI' },
    expectedStatus: 'COMPLETE',
  },
  // P13: Monolingual English preference (EN only excludes EN_VI books)
  {
    id: 'P13',
    name: 'Monolingual English Strict Filter',
    dto: { goal: 'GENERAL', level: 'A2', skills: ['SPEAKING'], budgetVnd: 400000, availableDays: 45, dailyMinutes: 30, language: 'EN' },
    expectedStatus: 'COMPLETE',
  },
  // P14: Out of stock book candidate (BOK012 stock=0)
  {
    id: 'P14',
    name: 'Out of Stock Book Excluded',
    dto: { goal: 'GENERAL', level: 'A1', skills: ['LISTENING'], budgetVnd: 300000, availableDays: 30, dailyMinutes: 30, language: 'EN' },
    expectedExclude: ['BOK012'],
  },
  // P15: Hidden book candidate (BOK023 status=hidden)
  {
    id: 'P15',
    name: 'Hidden Book Excluded',
    dto: { goal: 'IELTS', level: 'B2', skills: ['READING'], budgetVnd: 400000, availableDays: 30, dailyMinutes: 30, language: 'EN' },
    expectedExclude: ['BOK023'],
  },
  // P16: Exhaustive search branch (<= 15 candidate books)
  {
    id: 'P16',
    name: 'Exhaustive Combination Branch Test',
    dto: { goal: 'GENERAL', level: 'A1', skills: ['GRAMMAR', 'VOCABULARY'], budgetVnd: 350000, availableDays: 30, dailyMinutes: 45, language: 'EN' },
  },
  // P17: Heuristic branch (> 15 candidate books)
  {
    id: 'P17',
    name: 'Heuristic 1-Opt Branch Test',
    dto: { goal: 'GENERAL', level: 'B1', skills: ['LISTENING', 'READING', 'WRITING', 'SPEAKING', 'GRAMMAR', 'VOCABULARY'], budgetVnd: 800000, availableDays: 90, dailyMinutes: 60, language: 'EN_VI' },
  },
  // P18: Max bundle size constraint (maximum 6 books)
  {
    id: 'P18',
    name: 'Max Bundle Size 6 Books Invariant',
    dto: { goal: 'IELTS', level: 'B1', skills: ['LISTENING', 'READING', 'WRITING', 'SPEAKING'], budgetVnd: 2000000, availableDays: 120, dailyMinutes: 120, language: 'EN' },
  },
  // P19: Deterministic order invariance
  {
    id: 'P19',
    name: 'Catalog Shuffling Order Invariance',
    dto: { goal: 'GENERAL', level: 'A2', skills: ['GRAMMAR', 'READING'], budgetVnd: 400000, availableDays: 45, dailyMinutes: 45, language: 'EN' },
    checkInvariance: true,
  },
  // P20: Alternative substitution & re-evaluation
  {
    id: 'P20',
    name: 'Alternative Substitution and Evaluation',
    dto: { goal: 'IELTS', level: 'B1', skills: ['READING', 'LISTENING'], budgetVnd: 600000, availableDays: 60, dailyMinutes: 45, language: 'EN' },
    testSubstitution: true,
  },
];

test('PHONG-20: Test Suite 20 hồ sơ & Hard Constraints Verification', async (t) => {
  const catalog = createCatalog();
  const benchmarkResults = [];

  for (const p of PROFILES) {
    await t.test(`Profile ${p.id} — ${p.name}`, async () => {
      // Test validation rejection (P03)
      if (p.shouldThrow) {
        assert.throws(() => {
          selectBundle(p.dto, catalog);
        }, /Hồ sơ học tập không hợp lệ/);
        return;
      }

      // Test cycle detection (P09)
      if (p.testCycle) {
        const cyclicCatalog = [...catalog];
        cyclicCatalog.push({
          id: 'CYC1', title: 'CYC1', status: 'active', stock: 10, priceVnd: 100000,
          learning: {
            goals: ['GENERAL'], levelMin: 'A1', levelMax: 'A2', stage: 'FOUNDATION', role: 'COURSEBOOK',
            skills: ['GRAMMAR'], language: 'EN', estimatedMinutes: 300, prerequisiteBookIds: ['CYC2'], isRecommendable: true
          }
        });
        cyclicCatalog.push({
          id: 'CYC2', title: 'CYC2', status: 'active', stock: 10, priceVnd: 100000,
          learning: {
            goals: ['GENERAL'], levelMin: 'A1', levelMax: 'A2', stage: 'FOUNDATION', role: 'WORKBOOK',
            skills: ['GRAMMAR'], language: 'EN', estimatedMinutes: 300, prerequisiteBookIds: ['CYC1'], isRecommendable: true
          }
        });

        const res = evaluateBundle(p.dto, ['CYC1', 'CYC2'], cyclicCatalog, { autoResolve: true });
        assert.equal(res.valid, false);
        assert.ok(res.violations.some(v => v.code === 'PREREQUISITE_CYCLE' || v.type === 'PREREQUISITE_CYCLE' || v.code === 'BOOK_INELIGIBLE'));
        return;
      }

      // Execute selectBundle with runtime timing
      const t0 = performance.now();
      const result = selectBundle(p.dto, catalog);
      const runtimeMs = Number((performance.now() - t0).toFixed(2));

      const bundle = result.bundle || {};
      const summary = result.summary || {};
      const items = bundle.items || [];

      // Record benchmark
      benchmarkResults.push({
        id: p.id,
        name: p.name,
        runtimeMs,
        status: result.status,
        itemCount: items.length,
        coverage: summary.coveragePercent || 0,
        totalPrice: bundle.totalPriceVnd || 0,
      });

      // 1. HARD CONSTRAINT: Runtime performance < 3000ms
      assert.ok(runtimeMs < 3000, `Runtime ${runtimeMs}ms should be fast (< 3000ms)`);

      // 2. HARD CONSTRAINT: Status in valid set
      assert.ok(['COMPLETE', 'PARTIAL', 'NONE'].includes(result.status));

      if (p.expectedStatus) {
        assert.equal(result.status, p.expectedStatus, `Expected status ${p.expectedStatus}`);
      }

      if (result.status !== 'NONE') {
        const bookMap = new Map(catalog.map(b => [b.id, b]));

        // 3. HARD CONSTRAINT: Total price does not exceed budget
        const totalPrice = items.reduce((sum, it) => sum + (it.priceVnd || it.price || 0), 0);
        assert.ok(
          totalPrice <= p.dto.budgetVnd,
          `Total price ${totalPrice} must not exceed budget ${p.dto.budgetVnd}`
        );

        // 4. HARD CONSTRAINT: Total time does not exceed available capacity
        const totalMinutes = items.reduce((sum, it) => sum + (it.studyMinutes || it.estimatedMinutes || it.minutes || it.learning?.estimatedMinutes || 0), 0);
        const maxCapacity = p.dto.dailyMinutes * p.dto.availableDays;
        assert.ok(
          totalMinutes <= maxCapacity,
          `Total minutes ${totalMinutes} must not exceed capacity ${maxCapacity}`
        );

        // 5. HARD CONSTRAINT: Max bundle size <= 6
        assert.ok(items.length <= 6, `Bundle size ${items.length} must be <= 6`);

        // 6. HARD CONSTRAINT: No duplicate books
        const bookIds = items.map(it => it.bookId || it.id);
        assert.equal(new Set(bookIds).size, bookIds.length, 'No duplicate books in bundle');

        // 7. HARD CONSTRAINT: Topological sorting order
        const indexMap = new Map(bookIds.map((id, idx) => [id, idx]));
        for (const it of items) {
          const bookData = bookMap.get(it.bookId || it.id);
          for (const prereqId of bookData?.learning?.prerequisiteBookIds || []) {
            if (indexMap.has(prereqId)) {
              assert.ok(
                indexMap.get(prereqId) < indexMap.get(it.bookId || it.id),
                `Prerequisite ${prereqId} must precede dependent book ${it.bookId || it.id}`
              );
            }
          }
        }

        // Test exclusion (P14, P15)
        if (p.expectedExclude) {
          for (const exclId of p.expectedExclude) {
            assert.ok(!bookIds.includes(exclId), `Excluded book ${exclId} should not be in bundle`);
          }
        }

        // Test completed prerequisite handling (P08)
        if (p.dto.completedBookIds) {
          for (const cId of p.dto.completedBookIds) {
            assert.ok(!bookIds.includes(cId), `Completed book ${cId} must not be re-recommended`);
          }
        }
      }

      // Test catalog order invariance (P19)
      if (p.checkInvariance && items.length > 0) {
        const shuffledCatalog = [...catalog].reverse();
        const res1 = selectBundle(p.dto, catalog);
        const res2 = selectBundle(p.dto, shuffledCatalog);
        assert.equal(res1.status, res2.status);
        assert.deepEqual(
          res1.bundle.items.map(it => it.bookId || it.id),
          res2.bundle.items.map(it => it.bookId || it.id),
          'Order of catalog candidates must not alter deterministic selection'
        );
      }

      // Test substitution & re-evaluation (P20)
      if (p.testSubstitution && items.length > 0) {
        const targetId = items[0].bookId || items[0].id;
        const currentIds = items.map(it => it.bookId || it.id);
        const alternatives = getAlternatives(p.dto, targetId, currentIds, catalog);
        assert.ok(Array.isArray(alternatives), 'Alternatives should return an array');
        if (alternatives.length > 0) {
          const firstAlt = alternatives[0];
          const altId = firstAlt.book ? firstAlt.book.id : (firstAlt.bookId || firstAlt.id);
          assert.ok(altId, 'Alternative must have a valid book id');
          const nextIds = currentIds.map(id => (id === targetId ? altId : id));
          const evalResult = evaluateBundle(p.dto, nextIds, catalog);
          assert.equal(evalResult.valid, true, 'Substituted bundle must remain valid');
        }
      }
    });
  }

  console.log('\n--- BẢNG KẾT QUẢ BENCHMARK 20 HỒ SƠ KIỂM THỬ ---');
  console.table(benchmarkResults);
});
