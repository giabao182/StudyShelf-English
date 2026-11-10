const test = require('node:test');
const assert = require('node:assert/strict');
const { selectBundle } = require('../src/services/recommendation/selectBundle');
const { evaluateBundle, getAlternatives } = require('../src/services/recommendation/evaluateBundle');

const book = (id, goal, min, max, stage, role, skills, priceVnd, estimatedMinutes, prerequisites = []) => ({
  id,
  title: `Book ${id}`,
  status: 'active',
  stock: 10,
  priceVnd,
  learning: {
    goals: [goal],
    levelMin: min,
    levelMax: max,
    stage,
    role,
    skills,
    language: 'EN',
    estimatedMinutes,
    prerequisiteBookIds: prerequisites,
    isRecommendable: true,
  }
});

const catalog = [
  book('F01','GENERAL','A1','A2','FOUNDATION','COURSEBOOK',['GRAMMAR'],150000,900),
  book('F02','GENERAL','A2','B1','FOUNDATION','WORKBOOK',['VOCABULARY','READING'],120000,600),
  book('F03','GENERAL','A2','A2','FOUNDATION','GRADED_READER',['READING'],60000,300),
  book('F04','GENERAL','A2','B1','CORE','COURSEBOOK',['LISTENING'],140000,600),
  book('F05','IELTS','B1','B2','CORE','COURSEBOOK',['READING','LISTENING','WRITING','SPEAKING'],250000,1500),
  book('F06','IELTS','B1','B2','EXAM_PRACTICE','WORKBOOK',['WRITING'],120000,900,['F05']),
  book('F07','IELTS','B1','B2','CORE','WORKBOOK',['READING'],60000,300),
  book('F08','IELTS','B1','B2','CORE','COURSEBOOK',['LISTENING'],140000,600),
];

test('selectBundle: VD1 — GENERAL A2 achieves COMPLETE status with {F01, F03}', () => {
  const profile = {
    goal: 'GENERAL',
    level: 'A2',
    skills: ['GRAMMAR', 'READING'],
    language: 'EN',
    budgetVnd: 500000,
    availableDays: 60,
    dailyMinutes: 30,
    completedBookIds: [],
  };

  const result = selectBundle(profile, catalog);
  assert.equal(result.status, 'COMPLETE');
  assert.equal(result.bundle.coveragePercent, 100);
  assert.deepEqual(result.bundle.orderedBookIds, ['F01', 'F03']);
  assert.equal(result.bundle.totalPriceVnd, 210000);
  assert.equal(result.bundle.estimatedMinutes, 1200);
});

test('selectBundle: VD2 — IELTS B1 with low budget achieves PARTIAL status with {F07, F08}', () => {
  const profile = {
    goal: 'IELTS',
    level: 'B1',
    skills: ['READING', 'LISTENING', 'WRITING'],
    language: 'EN',
    budgetVnd: 200000,
    availableDays: 90,
    dailyMinutes: 40,
    completedBookIds: [],
  };

  const result = selectBundle(profile, catalog);
  assert.equal(result.status, 'PARTIAL');
  assert.equal(result.bundle.coveragePercent, 66.7);
  assert.deepEqual(result.bundle.missingSkills, ['WRITING']);
  assert.deepEqual(result.bundle.orderedBookIds, ['F08', 'F07']);
  assert.equal(result.bundle.totalPriceVnd, 200000);
});

test('selectBundle: VD3 — IELTS B1 where prerequisites exceed budget yields NONE status', () => {
  const profile = {
    goal: 'IELTS',
    level: 'B1',
    skills: ['WRITING'],
    language: 'EN',
    budgetVnd: 150000,
    availableDays: 30,
    dailyMinutes: 30,
    completedBookIds: [],
  };

  const result = selectBundle(profile, catalog);
  assert.equal(result.status, 'NONE');
  assert.equal(result.bundle, null);
  assert.equal(result.summary.coveragePercent, 0);
});

test('evaluateBundle & getAlternatives work as expected', () => {
  const profile = {
    goal: 'GENERAL',
    level: 'A2',
    skills: ['GRAMMAR', 'READING'],
    language: 'EN',
    budgetVnd: 500000,
    availableDays: 60,
    dailyMinutes: 30,
    completedBookIds: [],
  };

  const evaluated = evaluateBundle(profile, ['F01', 'F02'], catalog);
  assert.equal(evaluated.status, 'COMPLETE');
  assert.equal(evaluated.valid, true);

  const alts = getAlternatives(profile, 'F03', ['F01', 'F03'], catalog);
  assert.ok(Array.isArray(alts));
  assert.ok(alts.some(a => a.book.id === 'F02'));
});
