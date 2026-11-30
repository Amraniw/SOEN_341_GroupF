const { redactContactDetails } = require('./resumeText');

async function readMatchingProfile(database, userId) {
  const row = await database.get(
    'SELECT headline, summary, skills, education, experience FROM profiles WHERE user_id = ?', userId
  );
  if (!row) return '';

  const { readEntries } = await import('../pages/assets/profile-fields.mjs');
  const experience = readEntries(row.experience, 'experience').flatMap((entry) =>
    [entry.role, entry.company, entry.description, entry.legacy]);
  const education = readEntries(row.education, 'education').flatMap((entry) =>
    [entry.program, entry.institution, entry.description, entry.legacy]);

  return [row.headline, row.skills, ...experience, ...education, row.summary]
    .filter(Boolean)
    .map((value) => redactContactDetails(value).replace(/https?:\/\/[^\s]+/gi, ' ').replace(/\s+/gu, ' ').trim())
    .filter((value) => /\p{L}/u.test(value))
    .join('\n').slice(0, 4000);
}

module.exports = { readMatchingProfile };
