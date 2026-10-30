const prefix = 'studyshelf.learning.draft:';
export function clearLearningDrafts(keepUserId) {
  try {
  for (let i = sessionStorage.length - 1; i >= 0; i--) {
    const key = sessionStorage.key(i);
    if (key?.startsWith(prefix) && key !== prefix + keepUserId) sessionStorage.removeItem(key);
  }
  } catch { /* Storage restrictions must not break login/logout. */ }
}
export function readLearningDraft(userId) {
  try {
    const value = JSON.parse(sessionStorage.getItem(prefix + userId)), p = value?.profile;
    return value?.ownerId === userId && p && typeof p === 'object' && !Array.isArray(p)
      && ['goal','level','language'].every(field => typeof p[field] === 'string')
      && ['budgetVnd','availableDays','dailyMinutes'].every(field => ['number','string'].includes(typeof p[field]))
      && ['skills','completedBookIds'].every(field => Array.isArray(p[field]) && p[field].every(item => typeof item === 'string')) ? p : null;
  }
  catch { return null; }
}
export function writeLearningDraft(userId, profile) {
  try { sessionStorage.setItem(prefix + userId, JSON.stringify({ ownerId: userId, profile })); } catch { /* Form state remains usable when storage is unavailable. */ }
}
export const removeLearningDraft = userId => { try { sessionStorage.removeItem(prefix + userId); } catch { /* Optional persistence only. */ } };
