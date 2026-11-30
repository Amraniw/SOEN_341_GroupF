const express = require('express');
const fs = require('node:fs/promises');
const path = require('node:path');
const { createAuthenticateUser } = require('../middleware/authenticateUser');
const { requireSameOrigin } = require('../middleware/requireSameOrigin');
const { availablePosting } = require('../domain/jobs');
const {
  APPLICATION_STATUSES,
  OFFER_RESPONSES,
  applicationStatusName,
} = require('../domain/applications');

function positiveInteger(value) {
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

function publicApplication(row) {
  return {
    id: row.id,
    jobId: row.job_id,
    status: row.status,
    statusLabel: applicationStatusName(row.status),
    appliedAt: row.applied_at,
    updatedAt: row.updated_at,
    offerResponse: row.offer_response ?? null,
    offerRespondedAt: row.offer_responded_at ?? null,
    quitAt: row.quit_at ?? null,
    job: {
      id: row.job_id,
      title: row.title,
      company: row.company,
      location: row.location,
      category: row.category,
      categoryName: row.category_name,
      employmentType: row.employment_type,
      workplaceType: row.workplace_type,
      summary: row.job_summary,
      isDemo: Boolean(row.demo_key),
    },
  };
}

const APPLICATION_SELECT = `
  SELECT a.id, a.user_id, a.job_id, a.status, a.applied_at, a.updated_at,
         a.offer_response, a.offer_responded_at, a.quit_at,
         j.title, j.company, j.location, j.category, j.demo_key,
         substr(j.description, 1, 240) AS job_summary,
         c.name AS category_name, j.employment_type, j.workplace_type
  FROM applications a
  JOIN jobs j ON j.id = a.job_id
  JOIN job_categories c ON c.id = j.category`;
const AVAILABLE_JOB = `SELECT id FROM jobs WHERE id = ? AND ${availablePosting()}`;
const UNAVAILABLE_JOB = { error: 'This job posting is no longer available.' };

function statusEvent({ status, changed_at }) {
  return { status, statusLabel: applicationStatusName(status), changedAt: changed_at };
}

async function withTimelines(database, rows, userId, cutoff = '0000-01-01') {
  if (!rows.length) return [];
  const events = await database.all(
    `SELECT h.application_id, h.status, h.changed_at
     FROM application_status_history h JOIN applications a ON a.id = h.application_id
     WHERE a.user_id = ? AND date(a.applied_at) >= ?
     ORDER BY datetime(h.changed_at), h.id`, userId, cutoff
  );
  const histories = new Map();
  for (const event of events) {
    if (!histories.has(event.application_id)) histories.set(event.application_id, []);
    histories.get(event.application_id).push(statusEvent(event));
  }
  return rows.map((row) => ({ ...publicApplication(row), history: histories.get(row.id) || [] }));
}

function createApplicationRouter(database) {
  const router = express.Router();
  const authenticateUser = createAuthenticateUser(database);

  router.use(authenticateUser);

  router.get('/analytics', async (request, response, next) => {
    response.set('Cache-Control', 'no-store');
    if (request.authenticatedUser.role !== 'job_seeker') return response.status(403).json({ error: 'Only job seekers can view application analytics.' });
    const range = request.query.range || '30';
    if (Object.keys(request.query).some((key) => key !== 'range') || !['30', '90', 'all'].includes(range)) return response.status(400).json({ error: 'Choose a range of 30, 90, or all.' });
    try {
      const cutoff = range === 'all' ? '0000-01-01' : new Date(Date.now() - (Number(range) - 1) * 86400000).toISOString().slice(0, 10);
      const today = new Date().toISOString().slice(0, 10);
      const rows = await database.all(`${APPLICATION_SELECT} WHERE a.user_id = ? AND date(a.applied_at) BETWEEN ? AND ? ORDER BY a.applied_at DESC, a.id DESC`, request.authenticatedUser.id, cutoff, today);
      const cycles = await database.all('SELECT id, snapshot, history FROM application_cycles WHERE user_id = ? AND date(applied_at) BETWEEN ? AND ?', request.authenticatedUser.id, cutoff, today);
      for (const cycle of cycles) rows.push({ ...JSON.parse(cycle.snapshot), cycle_id: cycle.id, archived_history: JSON.parse(cycle.history).map((event) => ({ status: event.status, statusLabel: applicationStatusName(event.status), changedAt: event.changed_at })) });
      rows.sort((a, b) => b.applied_at.localeCompare(a.applied_at));
      const events = await database.all(`SELECT h.application_id, h.status, h.changed_at
        FROM application_status_history h JOIN applications a ON a.id = h.application_id
        WHERE a.user_id = ? AND date(a.applied_at) >= ?
        ORDER BY datetime(h.changed_at), h.id`, request.authenticatedUser.id, cutoff);
      const histories = new Map();
      for (const event of events) {
        if (!histories.has(event.application_id)) histories.set(event.application_id, []);
        histories.get(event.application_id).push({ status: event.status, statusLabel: applicationStatusName(event.status), changedAt: event.changed_at });
      }
      const history = await database.all(`SELECT a.id AS application_id, a.status, a.updated_at AS changed_at, j.title, j.company FROM applications a JOIN jobs j ON j.id = a.job_id WHERE a.user_id = ? AND date(a.updated_at) >= ? ORDER BY datetime(a.updated_at) DESC, a.id DESC LIMIT 100`, request.authenticatedUser.id, cutoff);
      const counts = APPLICATION_STATUSES.map(({ id, name }) => ({ id, name, count: rows.filter((row) => row.status === id).length }));
      const months = new Map();
      for (const row of rows) { const month = row.applied_at.slice(0, 7); months.set(month, (months.get(month) || 0) + 1); }
      return response.json({ range, cutoff, total: rows.length, active: rows.filter((row) => !row.cycle_id && ['applied', 'under_review', 'interview'].includes(row.status)).length, statuses: counts, activity: [...months].sort(([a], [b]) => a.localeCompare(b)).map(([month, count]) => ({ month, count })), items: rows.map((row) => ({ ...publicApplication(row), cycleId: row.cycle_id || null, history: row.archived_history || histories.get(row.id) || [] })), history: history.map((row) => ({ applicationId: row.application_id, status: row.status, statusLabel: applicationStatusName(row.status), changedAt: row.changed_at, title: row.title, company: row.company })) });
    } catch (error) { return next(error); }
  });

  router.get('/', async (request, response, next) => {
    try {
      const rows = await database.all(
        `${APPLICATION_SELECT}
         WHERE a.user_id = ?
         ORDER BY datetime(a.updated_at) DESC, a.id DESC`,
        request.authenticatedUser.id
      );
      return response.json({
        items: request.query.includeHistory === '1' ? await withTimelines(database, rows, request.authenticatedUser.id) : rows.map(publicApplication),
        total: rows.length,
        statuses: APPLICATION_STATUSES,
      });
    } catch (error) {
      return next(error);
    }
  });

  router.get('/job/:jobId', async (request, response, next) => {
    const jobId = positiveInteger(Number(request.params.jobId));
    if (!jobId || String(jobId) !== request.params.jobId) {
      return response.status(400).json({ error: 'Choose a valid job posting.' });
    }

    try {
      const row = await database.get(
        `${APPLICATION_SELECT} WHERE a.user_id = ? AND a.job_id = ?`,
        request.authenticatedUser.id,
        jobId
      );
      return response.json({ application: row ? publicApplication(row) : null });
    } catch (error) {
      return next(error);
    }
  });

  router.get('/:applicationId', async (request, response, next) => {
    const applicationId = positiveInteger(Number(request.params.applicationId));
    if (!applicationId || String(applicationId) !== request.params.applicationId) {
      return response.status(404).json({ error: 'This application could not be found.' });
    }

    try {
      const row = await database.get(
        `${APPLICATION_SELECT} WHERE a.id = ? AND a.user_id = ?`,
        applicationId,
        request.authenticatedUser.id
      );
      if (!row) {
        return response.status(404).json({ error: 'This application could not be found.' });
      }
      const history = await database.all(
        `SELECT status, changed_at
         FROM application_status_history
         WHERE application_id = ?
         ORDER BY datetime(changed_at) ASC, id ASC`,
        applicationId
      );
      return response.json({
        application: {
          ...publicApplication(row),
          previousSubmissions: (await database.all('SELECT id, snapshot, history FROM application_cycles WHERE application_id = ? AND user_id = ? ORDER BY id', applicationId, request.authenticatedUser.id)).map((cycle) => ({ cycleId: cycle.id, ...publicApplication(JSON.parse(cycle.snapshot)), history: JSON.parse(cycle.history).map((event) => ({ status: event.status, statusLabel: applicationStatusName(event.status), changedAt: event.changed_at })) })),
          history: history.map(statusEvent),
        },
      });
    } catch (error) {
      return next(error);
    }
  });

  // A job seeker accepts or declines an offer they received. Accepting also marks
  // them as employed (see the trigger in database/offerResponses.js). One answer
  // only: the conditional UPDATE lets exactly one of any simultaneous requests win.
  router.patch('/:applicationId/offer', requireSameOrigin, async (request, response, next) => {
    if (request.authenticatedUser.role !== 'job_seeker') {
      return response.status(403).json({ error: 'Only job seekers can respond to offers.' });
    }
    const applicationId = positiveInteger(Number(request.params.applicationId));
    if (!applicationId || String(applicationId) !== request.params.applicationId) {
      return response.status(404).json({ error: 'This application could not be found.' });
    }
    const body = request.body || {};
    if (Object.keys(body).some((key) => key !== 'response')) {
      return response.status(400).json({ error: 'The offer response contains unsupported information.' });
    }
    if (!OFFER_RESPONSES.includes(body.response)) {
      return response.status(400).json({ error: 'Choose whether to accept or decline the offer.' });
    }

    try {
      const userId = request.authenticatedUser.id;
      const result = await database.run(
        `UPDATE applications
         SET offer_response = ?, offer_responded_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
         WHERE id = ? AND user_id = ? AND status = 'offered' AND offer_response IS NULL`,
        body.response,
        applicationId,
        userId
      );

      if (result.changes === 0) {
        const existing = await database.get(
          `${APPLICATION_SELECT} WHERE a.id = ? AND a.user_id = ?`,
          applicationId,
          userId
        );
        if (!existing) {
          return response.status(404).json({ error: 'This application could not be found.' });
        }
        if (existing.offer_response) {
          return response.status(409).json({
            error: `You already ${existing.offer_response} this offer.`,
            application: publicApplication(existing),
          });
        }
        return response.status(409).json({ error: 'This application does not have an offer to respond to.' });
      }

      // Letting the recruiter know is a convenience: it must never undo the answer.
      try {
        await database.run(
          `INSERT INTO notifications (user_id, type, title, message, link, application_id, job_id)
           SELECT j.recruiter_id, 'application_update', ?,
                  u.name || ' ' || ? || ' your offer for ' || j.title || '.',
                  '/recruiter/dashboard', a.id, j.id
           FROM applications a
           JOIN jobs j ON j.id = a.job_id
           JOIN users u ON u.id = a.user_id
           WHERE a.id = ? AND j.recruiter_id IS NOT NULL`,
          body.response === 'accepted' ? 'Offer accepted' : 'Offer declined',
          body.response,
          applicationId
        );
      } catch (error) {
        console.error('Could not notify the recruiter about the offer response:', error.message);
      }

      const row = await database.get(
        `${APPLICATION_SELECT} WHERE a.id = ? AND a.user_id = ?`,
        applicationId,
        userId
      );
      return response.json({
        message: body.response === 'accepted' ? 'Offer accepted.' : 'Offer declined.',
        application: publicApplication(row),
      });
    } catch (error) {
      return next(error);
    }
  });

  router.post('/', async (request, response, next) => {
    if (request.authenticatedUser.role !== 'job_seeker') {
      return response.status(403).json({ error: 'Only job seekers can submit applications.' });
    }

    const body = request.body || {};
    if (Object.keys(body).some((key) => key !== 'jobId')) {
      return response.status(400).json({ error: 'The application request contains unsupported information.' });
    }
    const jobId = positiveInteger(body.jobId);
    if (!jobId) {
      return response.status(400).json({ error: 'Choose a valid job posting.' });
    }

    try {
      const existing = await database.get(
        `${APPLICATION_SELECT} WHERE a.user_id = ? AND a.job_id = ?`,
        request.authenticatedUser.id,
        jobId
      );
      if (existing && !existing.quit_at) {
        return response.status(409).json({
          error: 'You have already applied for this job.',
          application: publicApplication(existing),
        });
      }

      const job = await database.get(AVAILABLE_JOB, jobId);
      if (!job) {
        return response.status(404).json(UNAVAILABLE_JOB);
      }

      let result;
      const resume = await database.get(`SELECT r.* FROM resumes r LEFT JOIN default_resumes d ON d.resume_id = r.id AND d.user_id = r.user_id WHERE r.user_id = ? ORDER BY (d.resume_id IS NOT NULL) DESC, r.uploaded_at DESC, r.id DESC LIMIT 1`, request.authenticatedUser.id);
      const resumeContent = resume ? await fs.readFile(path.resolve(__dirname, '../..', resume.file_path)) : null;
      const outcome = await database.transaction(async () => {
      const available = await database.get(AVAILABLE_JOB, jobId);
      if (!available) throw Object.assign(new Error('This job posting is no longer available.'), { submissionUnavailable: true });
      // Someone who left a job they accepted may apply to it again. The same
      // application starts over, so its history stays in one place.
      if (existing) {
        const previousHistory = await database.all('SELECT status, changed_at FROM application_status_history WHERE application_id = ? ORDER BY changed_at, id', existing.id);
        const previousResume = await database.get('SELECT original_name, content FROM application_resumes WHERE application_id = ?', existing.id);
        await database.run('INSERT INTO application_cycles (application_id, user_id, applied_at, snapshot, history, resume_name, resume_content) VALUES (?, ?, ?, ?, ?, ?, ?)', existing.id, request.authenticatedUser.id, existing.applied_at, JSON.stringify(existing), JSON.stringify(previousHistory), previousResume?.original_name || null, previousResume?.content || null);
        const restart = await database.run(
          `UPDATE applications
           SET status = 'applied', applied_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP,
               offer_response = NULL, offer_responded_at = NULL, quit_at = NULL
           WHERE id = ? AND user_id = ? AND quit_at IS NOT NULL AND EXISTS (${AVAILABLE_JOB})`,
          existing.id,
          request.authenticatedUser.id,
          jobId
        );
        if (restart.changes === 0) {
          throw Object.assign(new Error('You have already applied for this job.'), { submissionConflict: true });
        }
        await database.run('DELETE FROM application_resumes WHERE application_id = ?', existing.id);
        if (resumeContent) {
          await database.run(
            'INSERT INTO application_resumes (application_id, original_name, content) VALUES (?, ?, ?)',
            existing.id, resume.original_name, resumeContent
          );
        }
          await database.run(
            `INSERT INTO notifications (user_id, type, title, message, link, application_id, job_id)
             SELECT j.recruiter_id, 'new_application', 'New application',
                    u.name || ' applied again for ' || j.title || '.', '/recruiter/dashboard', a.id, j.id
             FROM applications a JOIN jobs j ON j.id = a.job_id JOIN users u ON u.id = a.user_id
             WHERE a.id = ? AND j.recruiter_id IS NOT NULL`,
            existing.id
          );
        const restarted = await database.get(
          `${APPLICATION_SELECT} WHERE a.id = ? AND a.user_id = ?`,
          existing.id,
          request.authenticatedUser.id
        );
        return {
          message: 'Application submitted successfully.',
          application: publicApplication(restarted),
        };
      }

      try {
        result = await database.run(
          `INSERT INTO applications (user_id, job_id) SELECT ?, id FROM jobs WHERE id = ? AND ${availablePosting()}`,
          request.authenticatedUser.id,
          jobId
        );
      } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT') {
          throw Object.assign(new Error('You have already applied for this job.'), { submissionConflict: true });
        }
        throw error;
      }

      if (!result.changes) return response.status(404).json(UNAVAILABLE_JOB);
      if (resumeContent) await database.run('INSERT INTO application_resumes (application_id, original_name, content) VALUES (?, ?, ?)', result.lastID, resume.original_name, resumeContent);
      const application = await database.get(
        `${APPLICATION_SELECT} WHERE a.id = ? AND a.user_id = ?`,
        result.lastID,
        request.authenticatedUser.id
      );
      return {
        message: 'Application submitted successfully.',
        application: publicApplication(application),
      };
      });
      return response.status(201).json(outcome);
    } catch (error) {
      if (error.submissionUnavailable) return response.status(404).json({ error: error.message });
      if (error.submissionConflict) return response.status(409).json({ error: error.message });
      return next(error);
    }
  });

  return router;
}

module.exports = { createApplicationRouter };
