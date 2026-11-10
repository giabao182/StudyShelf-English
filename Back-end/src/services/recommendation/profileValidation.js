const { taxonomy: defaults } = require('../../config/recommendationRules');
const allowed = new Set(['goal', 'level', 'skills', 'language', 'budgetVnd', 'availableDays', 'dailyMinutes', 'completedBookIds']);
function validateProfileDTO(input, taxonomy = defaults) {
  const details = [];
  const fail = (field, message) => details.push({ field, message });
  if (!input || typeof input !== 'object' || Array.isArray(input)) input = {};
  for (const key of Object.keys(input)) if (!allowed.has(key)) fail(key, 'Field không thuộc hồ sơ học tập.');
  for (const [field, group] of [['goal', 'goals'], ['level', 'levels'], ['language', 'languages']]) {
    if (typeof input[field] !== 'string' || !taxonomy[group]?.some(item => item.code === input[field]
      && (field !== 'goal' || item.isActive === true))) fail(field, 'Mã không tồn tại hoặc chưa được hỗ trợ.');
  }
  for (const [field, min, max] of [['budgetVnd', 50000, 20000000], ['availableDays', 1, 365], ['dailyMinutes', 5, 600]]) {
    if (!Number.isInteger(input[field]) || input[field] < min || input[field] > max) fail(field, `Cần số nguyên từ ${min} đến ${max}.`);
  }
  if (!Array.isArray(input.skills) || input.skills.length < 1 || input.skills.length > 7
    || input.skills.some(code => typeof code !== 'string' || !taxonomy.skills.some(item => item.code === code))
    || new Set(input.skills).size !== input.skills.length) fail('skills', 'Chọn 1–7 kỹ năng hợp lệ, không trùng.');
  const completed = input.completedBookIds === undefined ? [] : input.completedBookIds;
  if (!Array.isArray(completed) || completed.length > 100
    || completed.some(id => typeof id !== 'string' || !/^BOK[0-9]{3}$/.test(id))
    || new Set(completed).size !== completed.length) fail('completedBookIds', 'Tối đa 100 ID dạng BOK001, không trùng.');
  if (details.length) throw Object.assign(new Error('Hồ sơ học tập không hợp lệ.'), { status: 400, code: 'VALIDATION_ERROR', details });
  return { goal: input.goal, level: input.level, language: input.language, skills: [...input.skills].sort(),
    budgetVnd: input.budgetVnd, availableDays: input.availableDays, dailyMinutes: input.dailyMinutes,
    completedBookIds: [...completed].sort() };
}
module.exports = { validateProfileDTO };
