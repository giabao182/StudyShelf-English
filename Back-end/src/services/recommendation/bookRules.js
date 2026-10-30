const { taxonomy: defaults } = require('../../config/recommendationRules');
const compareText = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const rank = (taxonomy, group, code) => taxonomy[group].find(item => item.code === code)?.rank;
function stageFor(profile, taxonomy = defaults) {
  const level = rank(taxonomy, 'levels', profile.level);
  return level <= 2 ? 'FOUNDATION' : profile.goal === 'IELTS' && level >= 4 ? 'EXAM_PRACTICE' : 'CORE';
}
function distance(book, profile, taxonomy = defaults) {
  const m = book.learning;
  return Math.max(rank(taxonomy, 'levels', m.levelMin) - rank(taxonomy, 'levels', profile.level),
    rank(taxonomy, 'levels', profile.level) - rank(taxonomy, 'levels', m.levelMax), 0);
}
function target(book, profile, taxonomy = defaults) {
  const m = book.learning;
  return m.goals.includes(profile.goal) ? 1 : profile.goal === 'IELTS' && stageFor(profile, taxonomy) === 'FOUNDATION'
    && m.stage === 'FOUNDATION' && m.goals.includes('GENERAL') ? .5 : 0;
}
function metadataValid(m, taxonomy = defaults) {
  if (!m || m.isRecommendable !== true || !Number.isInteger(m.estimatedMinutes) || m.estimatedMinutes <= 0) return false;
  for (const [field, group] of [['levelMin','levels'], ['levelMax','levels'], ['stage','stages'], ['role','roles'], ['language','languages']]) {
    if (!taxonomy[group].some(item => item.code === m[field])) return false;
  }
  if (rank(taxonomy,'levels',m.levelMin) > rank(taxonomy,'levels',m.levelMax)) return false;
  for (const [field, group] of [['goals','goals'], ['skills','skills']]) {
    if (!Array.isArray(m[field]) || !m[field].length || new Set(m[field]).size !== m[field].length
      || m[field].some(code => !taxonomy[group].some(item => item.code === code))) return false;
  }
  return Array.isArray(m.prerequisiteBookIds) && new Set(m.prerequisiteBookIds).size === m.prerequisiteBookIds.length
    && m.prerequisiteBookIds.every(id => typeof id === 'string' && id.length > 0)
    && (m.stage !== 'EXAM_PRACTICE' || m.goals.includes('IELTS'));
}
function baseViolations(book, profile, taxonomy = defaults) {
  if (!book) return ['MISSING_PREREQUISITE'];
  const violations = [];
  if (!Number.isSafeInteger(book.stock) || book.stock < 1) violations.push('OUT_OF_STOCK');
  if (book.status !== 'active' || !metadataValid(book.learning, taxonomy)
    || !Number.isSafeInteger(book.priceVnd) || book.priceVnd < 0
    || (profile.language === 'EN' && book.learning?.language !== 'EN')) violations.push('BOOK_INELIGIBLE');
  return violations;
}
module.exports = { compareText, rank, stageFor, distance, target, metadataValid, baseViolations };
