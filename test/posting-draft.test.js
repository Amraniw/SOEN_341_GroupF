const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const request = require('supertest');
const { createApp } = require('../src/app');
const { initializeDatabase } = require('../src/database/database');
const { createPostingDrafter, normalizeDraft } = require('../src/services/postingDraft');
const { ResumeAnalysisError } = require('../src/services/resumeAnalysis');

const input = { description: 'Aerodynamic analysis. Work in teams.', title: 'Aerodynamics Engineer', company: 'Example Racing' };
const output = {
  draft: 'Join Example Racing as an Aerodynamics Engineer. You’ll conduct aerodynamic analysis and collaborate with teammates on the work.',
  detailsToConfirm: ['Which projects will the engineer work on, and what will they deliver?'],
};
let database;
let app;
let recruiter;
let seeker;
const reviewed = [];
let providerFailure;

before(async () => {
  database = await initializeDatabase(':memory:');
  app = createApp(database, {
    generatePostingDraft: async (sources) => {
      reviewed.push(sources);
      if (providerFailure) throw providerFailure;
      return output;
    },
  });
  async function account(role) {
    const agent = request.agent(app);
    const profile = { name: 'Review Tester', email: `${role}@example.test`, password: 'LocalTestOnly123!', role };
    await agent.post('/api/register').send(profile).expect(201);
    await agent.post('/api/login').send(profile).expect(200);
    return agent;
  }
  [recruiter, seeker] = await Promise.all([account('recruiter'), account('job_seeker')]);
});

after(() => database.close());

const endpoint = '/api/recruiter/posting-draft';
function review(agent, body, origin = 'http://localhost:3000') {
  return agent.post(endpoint).set('Host', 'localhost:3000').set('Origin', origin).send(body);
}

test('posting draft rejects other roles, cross-origin calls, and invalid input', async () => {
  await review(request(app), input).expect(401);
  await review(seeker, input).expect(403);
  await review(recruiter, input, 'http://other.example').expect(403);
  await review(recruiter, { description: ' ', company: 'Company only' }).expect(400);
  await review(recruiter, { title: 'A'.repeat(201) }).expect(400);
  await review(recruiter, { description: 'A'.repeat(5001) }).expect(400);
  await review(recruiter, { ...input, userId: 2 }).expect(400);
  assert.deepEqual(reviewed, []);
});

test('a title or notes can generate text without publishing, with provider errors and cooldown handled', async () => {
  providerFailure = new ResumeAnalysisError(504, 'The draft took too long.', 'ai_timeout');
  await review(recruiter, { title: input.title }).expect(504, { error: 'The draft took too long.', code: 'ai_timeout' });
  providerFailure = null;
  await review(recruiter, input)
    .expect('Cache-Control', 'no-store')
    .expect(200, output);
  await review(recruiter, { description: 'Another draft.' }).expect(429);
  assert.deepEqual(reviewed, [{ description: '', title: input.title, company: '' }, input]);
  assert.deepEqual(await database.get('SELECT COUNT(*) AS count FROM jobs'), { count: 0 });
});

test('structured provider requests ask for a paste-ready paragraph even with only a title', async () => {
  const sparseInput = { description: '', title: input.title, company: '' };
  const sparseOutput = {
    draft: 'Help assess aerodynamic performance and turn technical findings into practical recommendations. You’ll review analysis results and explain what they mean for future design decisions.',
    detailsToConfirm: ['Assumed: The role involves interpreting aerodynamic results and recommending improvements.', 'What projects will the engineer support?'],
  };
  const analyze = createPostingDrafter({
    apiKey: 'test-only',
    fetchResponse: async (_url, options) => {
      const body = JSON.parse(options.body);
      assert.equal(body.store, false);
      assert.deepEqual(JSON.parse(body.input[0].content), sparseInput);
      assert.match(body.instructions, /one short, paste-ready paragraph/);
      assert.match(body.instructions, /List any substantive inference used in the draft/);
      assert.equal(body.text.format.name, 'posting_draft');
      return new Response(JSON.stringify({
        status: 'completed',
        output: [{ type: 'message', role: 'assistant', content: [{ type: 'output_text', text: JSON.stringify(sparseOutput) }] }],
      }));
    },
  });
  assert.deepEqual(await analyze(sparseInput), sparseOutput);
});

test('the draft becomes one paragraph and the checklist may be empty', () => {
  assert.deepEqual(normalizeDraft({ draft: ' Example draft.\r\n\r\n Second sentence. ', detailsToConfirm: [] }), {
    draft: 'Example draft. Second sentence.',
    detailsToConfirm: [],
  });
  assert.throws(() => normalizeDraft({ ...output, draft: ' ' }));
  assert.throws(() => normalizeDraft({ ...output, draft: 'A'.repeat(5001) }));
  assert.throws(() => normalizeDraft({ ...output, detailsToConfirm: [null] }));
});
