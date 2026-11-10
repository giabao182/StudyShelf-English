const { taxonomy: defaults, maxBundleSize } = require('../../config/recommendationRules');
const { baseViolations, rank, compareText } = require('./bookRules');
const { scoreBook } = require('./scoreBooks');
const { validateProfileDTO } = require('./profileValidation');
function resolvePrerequisites(profile, selectedIds, catalog, { taxonomy = defaults, autoResolve = true } = {}) {
  profile = validateProfileDTO(profile, taxonomy);
  const books = new Map(catalog.map(book => [book.id,book]));
  const completed = new Set(profile.completedBookIds.filter(id => books.has(id)));
  const included = new Set(), colors = new Map(), violations = [];
  const addViolation = (code, bookId) => { if (!violations.some(v => v.code === code && v.bookId === bookId)) violations.push({ code, ...(bookId ? {bookId} : {}) }); };
  if (new Set(selectedIds).size !== selectedIds.length) addViolation('DUPLICATE_BOOK');
  // Iterative DFS avoids overflowing the JS call stack on long prerequisite chains.
  for (const root of [...new Set(selectedIds)].sort(compareText)) {
    const stack = [[root,false]];
    while (stack.length) {
      const [id, exiting] = stack.pop();
      if (completed.has(id)) continue;
      if (exiting) { colors.set(id,2); included.add(id); continue; }
      if (colors.get(id) === 1) { addViolation('PREREQUISITE_CYCLE',id); continue; }
      if (colors.get(id) === 2) continue;
      const book = books.get(id);
      if (!book) { addViolation('MISSING_PREREQUISITE',id); continue; }
      const invalid = baseViolations(book,profile,taxonomy);
      invalid.forEach(code => addViolation(code,id));
      if (invalid.length) continue;
      colors.set(id,1); stack.push([id,true]);
      if (autoResolve) {
        for (const parent of [...book.learning.prerequisiteBookIds].sort(compareText).reverse()) stack.push([parent,false]);
      }
    }
  }
  const items = [...included].sort(compareText).map(id => books.get(id));
  const totalPriceVnd = items.reduce((sum,b) => sum+b.priceVnd,0);
  const estimatedMinutes = items.reduce((sum,b) => sum+b.learning.estimatedMinutes,0);
  if (totalPriceVnd > profile.budgetVnd) addViolation('OVER_BUDGET');
  if (estimatedMinutes > profile.availableDays*profile.dailyMinutes) addViolation('OVER_TIME');
  if (items.length > maxBundleSize) addViolation('TOO_MANY_BOOKS');
  const indegree = new Map(items.map(b => [b.id,0])), dependents = new Map(items.map(b => [b.id,[]]));
  for (const book of items) for (const parent of book.learning.prerequisiteBookIds) {
    if (completed.has(parent)) continue;
    if (!included.has(parent)) { addViolation('MISSING_PREREQUISITE',parent); continue; }
    indegree.set(book.id,indegree.get(book.id)+1); dependents.get(parent).push(book.id);
  }
  const priority = (a,b) => rank(taxonomy,'stages',books.get(a).learning.stage)-rank(taxonomy,'stages',books.get(b).learning.stage)
    || rank(taxonomy,'roles',books.get(a).learning.role)-rank(taxonomy,'roles',books.get(b).learning.role) || compareText(a,b);
  // Sorted-array priority queue: insert newly ready nodes before choosing the next minimum.
  const ready = items.filter(b => indegree.get(b.id) === 0).map(b => b.id), ordered = [];
  while (ready.length) {
    ready.sort(priority); const id = ready.shift(); ordered.push(id);
    for (const child of dependents.get(id)) { indegree.set(child,indegree.get(child)-1); if (!indegree.get(child)) ready.push(child); }
  }
  if (ordered.length !== items.length) addViolation('PREREQUISITE_CYCLE');
  const coveredSkills = profile.skills.filter(skill => items.some(b => b.learning.skills.includes(skill))).sort();
  const scored = items.map(b => scoreBook(profile,b,{taxonomy}));
  return { valid: !violations.length, items: scored, orderedBookIds: violations.some(v => ['PREREQUISITE_CYCLE','MISSING_PREREQUISITE'].includes(v.code)) ? [] : ordered,
    totalPriceVnd, estimatedMinutes, coveragePercent: 100*coveredSkills.length/profile.skills.length,
    coveredSkills, missingSkills: profile.skills.filter(skill => !coveredSkills.includes(skill)).sort(),
    score: scored.length ? scored.reduce((sum,b) => sum+b.score,0)/scored.length : 0, violations };
}
const compareCombos = (a, b) => {
  const covA = a.coveragePercent ?? (a.covered !== undefined ? a.covered : 0);
  const covB = b.coveragePercent ?? (b.covered !== undefined ? b.covered : 0);
  const lenA = a.items ? a.items.length : (a.ids ? a.ids.length : 0);
  const lenB = b.items ? b.items.length : (b.ids ? b.ids.length : 0);
  const scoreA = a.score ?? a.mean ?? 0;
  const scoreB = b.score ?? b.mean ?? 0;
  const priceA = a.totalPriceVnd ?? a.price ?? 0;
  const priceB = b.totalPriceVnd ?? b.price ?? 0;
  const idsA = (a.items ? a.items.map(item => item?.id || item) : a.ids || []).slice().sort(compareText).join(',');
  const idsB = (b.items ? b.items.map(item => item?.id || item) : b.ids || []).slice().sort(compareText).join(',');
  return covB - covA
    || lenA - lenB
    || scoreB - scoreA
    || priceA - priceB
    || compareText(idsA, idsB);
};
module.exports = { resolvePrerequisites, compareCombos };
