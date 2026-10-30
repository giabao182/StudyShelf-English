const { taxonomy: defaults } = require('../../config/recommendationRules');
const { validateProfileDTO } = require('./profileValidation');
const { baseViolations, target, distance, stageFor, compareText } = require('./bookRules');
function filterCandidates(input, catalog, { taxonomy = defaults } = {}) {
  const profile = validateProfileDTO(input, taxonomy);
  const known = new Set(catalog.map(book => book.id));
  const completed = new Set(profile.completedBookIds.filter(id => known.has(id)));
  const candidates = [], excluded = [];
  for (const book of [...catalog].sort((a,b) => compareText(a.id,b.id))) {
    const reasons = baseViolations(book, profile, taxonomy);
    if (completed.has(book.id)) reasons.push('ALREADY_COMPLETED');
    if (!reasons.includes('BOOK_INELIGIBLE')) {
      if (!target(book, profile, taxonomy)) reasons.push('GOAL_MISMATCH');
      if (distance(book, profile, taxonomy) > 1) reasons.push('LEVEL_MISMATCH');
    }
    if (reasons.length) excluded.push({ bookId: book.id, reasons }); else candidates.push(book);
  }
  // Budget/time and prerequisite closure are deliberately NOT early filters (§4).
  return { candidates, excluded, candidateCount: candidates.length, requiredStage: stageFor(profile, taxonomy) };
}
module.exports = { filterCandidates };
