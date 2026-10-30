const levels = ['A1', 'A2', 'B1', 'B2', 'C1'];
const stages = ['FOUNDATION', 'CORE', 'EXAM_PRACTICE'];
const roles = ['COURSEBOOK', 'WORKBOOK', 'GRADED_READER', 'REFERENCE', 'PRACTICE_TEST'];
const skills = ['GRAMMAR', 'VOCABULARY', 'READING', 'LISTENING', 'WRITING', 'SPEAKING', 'PRONUNCIATION'];
const ranked = codes => codes.map((code, i) => ({ code, rank: i + 1 }));
const taxonomy = {
  levels: ranked(levels), stages: ranked(stages), roles: ranked(roles), skills: ranked(skills),
  goals: [{ code: 'GENERAL', isActive: true }, { code: 'IELTS', isActive: true }, { code: 'TOEIC', isActive: false }],
  languages: [{ code: 'EN' }, { code: 'EN_VI' }],
};
module.exports = { rulesVersion: '1', maxBundleSize: 6, exhaustiveCandidateLimit: 15,
  weights: { T: .35, L: .25, K: .20, R: .10, B: .10 }, taxonomy };
