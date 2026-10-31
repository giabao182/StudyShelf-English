const { weights, taxonomy: defaults } = require('../../config/recommendationRules');
const { target, distance, stageFor, rank, compareText, metadataValid } = require('./bookRules');
const { validateProfileDTO } = require('./profileValidation');
function scoreBook(profile, book, { taxonomy = defaults } = {}) {
  profile = validateProfileDTO(profile, taxonomy);
  if (!metadataValid(book.learning, taxonomy) || !Number.isSafeInteger(book.priceVnd) || book.priceVnd < 0) {
    throw Object.assign(new Error('Không thể chấm điểm metadata/giá không hợp lệ.'), { code: 'BOOK_INELIGIBLE' });
  }
  const m = book.learning, d = distance(book, profile, taxonomy);
  const delta = rank(taxonomy,'stages',m.stage) - rank(taxonomy,'stages',stageFor(profile,taxonomy));
  const components = { T: target(book,profile,taxonomy), L: d === 0 ? 1 : d === 1 ? .5 : 0,
    K: profile.skills.filter(skill => m.skills.includes(skill)).length / profile.skills.length,
    R: delta === 0 ? 1 : delta === 1 ? .5 : 0, B: Math.max(0,1-book.priceVnd/profile.budgetVnd) };
  const raw = Object.keys(weights).reduce((sum,key) => sum + Math.round(100 * weights[key]) * components[key], 0);
  const score = Math.round(Number(raw.toFixed(8)) * 10) / 10;
  const reasons = [];
  if (components.T === 1) reasons.push(`Đúng mục tiêu ${profile.goal}`);
  else if (components.T === .5) reasons.push('Bổ trợ nền tảng cho IELTS');
  if (components.L === 1) reasons.push(`Phù hợp trình độ ${profile.level}`);
  for (const skill of profile.skills.filter(skill => m.skills.includes(skill)).sort()) reasons.push(`Bổ sung kỹ năng ${skill}`);
  if (components.R === 1) reasons.push(`Thuộc giai đoạn ${m.stage}`);
  return { ...book, score, components, reasons };
}
function scoreBooks(profile, books, options) {
  profile = validateProfileDTO(profile, options?.taxonomy || defaults);
  return books.map(book => scoreBook(profile,book,options)).sort((a,b) => b.score-a.score || a.priceVnd-b.priceVnd || compareText(a.id,b.id));
}
module.exports = { scoreBook, scoreBooks };
