const { test } = require('node:test');
const assert = require('node:assert/strict');
test('coherent timeline retains real forward stages and excludes conflicting outcomes', async () => {
  const { coherentHistory } = await import('../src/pages/assets/application-visuals.mjs');
  const cases = [
    [[], []],
    [['applied'], ['applied']],
    [['applied', 'under_review', 'interview', 'offered'], ['applied', 'under_review', 'interview', 'offered']],
    [['applied', 'interview'], ['applied', 'interview']],
    [['applied', 'under_review', 'interview', 'rejected'], ['applied', 'under_review', 'interview', 'rejected']],
    [['applied', 'offered', 'interview', 'rejected'], ['applied', 'interview', 'rejected']],
    [['applied', 'rejected', 'under_review', 'interview'], ['applied', 'under_review', 'interview']],
    [['applied', 'interview', 'under_review'], ['applied', 'under_review']],
    [['applied', 'under_review', 'under_review', 'interview'], ['applied', 'under_review', 'interview']],
  ];
  for (const [input, expected] of cases) {
    const history = input.map((status, index) => ({ status, changedAt: index }));
    const copy = structuredClone(history);
    const actual = coherentHistory(history);
    assert.deepEqual(actual.map((event) => event.status), expected);
    assert.deepEqual(history, copy);
    for (let index = 1; index < actual.length; index++) assert.ok(actual[index].changedAt > actual[index - 1].changedAt);
  }
});
test('seeker timeline shows submission and current state without superseded decisions', async () => {
  const { renderHistory } = await import('../src/pages/assets/application-visuals.mjs');
  const history = ['applied', 'offered', 'interview', 'offered', 'under_review'].map((status) => ({ status, statusLabel: status, changedAt: '2026-11-16' }));
  const html = renderHistory(history, (value) => value, (value) => value);
  assert.ok(html.includes('applied'));
  assert.ok(html.includes('under_review'));
  assert.ok(!html.includes('offered'));
  assert.ok(!html.includes('interview'));
});
test('daily calendar shows the full calendar year and counts submissions by UTC date', async () => {
  const { activityDays } = await import('../src/pages/assets/application-visuals.mjs');
  const items = [{ appliedAt: '2026-11-15 12:00:00' }, { appliedAt: '2026-11-15 18:00:00' }, { appliedAt: '2026-02-15 18:00:00' }];
  const days = activityDays(items, new Date('2026-11-16T12:00:00Z'));
  assert.equal(days.find((day) => day.date === '2026-11-15').count, 2);
  assert.equal(days.find((day) => day.date === '2026-11-16').count, 0);
  assert.equal(days.reduce((sum, day) => sum + day.count, 0), 3);
  assert.equal(days.at(-1).date, '2026-12-31');
  assert.equal(days.at(-1).future, true);
  assert.equal(days.filter((day) => day.inYear).length, 365);
  assert.equal(days.find((day) => day.inYear).date, '2026-01-01');
  const leap = activityDays([], new Date('2028-06-01T12:00:00Z'));
  assert.equal(leap.filter((day) => day.inYear).length, 366);
  assert.ok(leap.some((day) => day.inYear && day.date === '2028-02-29'));
  const { renderActivity, renderAnalyticsDetails } = await import('../src/pages/assets/application-visuals.mjs');
  const populated = renderActivity(items, String, new Date('2026-11-16T12:00:00Z'));
  assert.equal((populated.match(/type="button"/g) || []).length, 365);
  assert.match(populated, /3 applications in 2026/);
  assert.ok(populated.includes('Feb 15, 2026\n1 application'));
  assert.ok(populated.includes('Nov 15, 2026\n2 applications'));
  assert.ok(populated.includes('Nov 16, 2026\nNo applications'));
  const allTime = renderAnalyticsDetails({ statuses: [{ name: 'Applied', count: 1 }],
    activity: [{ month: '2020-01', count: 1 }], history: [{ statusLabel: 'Interview', title: 'Designer', company: 'Studio', changedAt: 'Today' }],
  }, String, String);
  assert.match(allTime, /Current status breakdown.*Applied.*Applications over time.*Jan 2020.*Recent activity.*Interview.*Designer/);
});

test('an application with missing legacy events still shows its submission and known status', async () => {
  const { historyForApplication, renderHistory } = await import('../src/pages/assets/application-visuals.mjs');
  const appliedAt = '2026-11-21';
  const applied = { status: 'applied', statusLabel: 'Applied', appliedAt };
  const appliedTimeline = renderHistory(historyForApplication(applied), String, String);
  assert.match(appliedTimeline, /Applied.*Current.*<time>2026-11-21<\/time>/);
  assert.equal((appliedTimeline.match(/event-future/g) || []).length, 3);

  const interviewing = { ...applied, status: 'interview', statusLabel: 'Interview', history: [] };
  const interviewingTimeline = renderHistory(historyForApplication(interviewing), String, String);
  assert.match(interviewingTimeline, /Applied.*Interview.*Current/);
  assert.doesNotMatch(interviewingTimeline, /Under Review/);
  assert.equal((interviewingTimeline.match(/<time>/g) || []).length, 1);
  const recorded = [{ status: 'interview', statusLabel: 'Interview', changedAt: '2026-11-25' }];
  assert.equal(historyForApplication({ ...interviewing, history: recorded }), recorded);
});

test('horizontal history distinguishes upcoming stages, skipped stages and terminal outcomes', async () => {
  const { renderHistory } = await import('../src/pages/assets/application-visuals.mjs');
  const render = (statuses) => renderHistory(statuses.map((status) => ({ status, statusLabel: status, changedAt: '2026-11-16' })), String, String);
  const reviewing = render(['applied', 'under_review']);
  assert.equal((reviewing.match(/aria-current="step"/g) || []).length, 1);
  assert.equal((reviewing.match(/event-future/g) || []).length, 2);
  assert.equal((reviewing.match(/<time>/g) || []).length, 2);
  const skipped = render(['applied', 'interview']);
  assert.ok(!skipped.includes('Under Review'));
  for (const outcome of ['offered', 'rejected']) {
    const terminal = render(['applied', 'interview', outcome]);
    assert.ok(!terminal.includes('event-future'));
    assert.ok(terminal.includes(`${outcome}</strong><span class="event-current-label">Current`));
  }
  assert.ok(render([]).includes('No status history'));
});
