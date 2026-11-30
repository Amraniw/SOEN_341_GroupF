const DAY_MS = 86400000;
const calendarDate = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const calendarMonth = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' });
const monthAndYear = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' });

export function activityDays(items, now = new Date()) {
  const year = now.getUTCFullYear();
  const start = new Date(Date.UTC(year, 0, 1));
  const end = Date.UTC(year, 11, 31);
  const today = now.toISOString().slice(0, 10);
  const first = new Date(start.getTime() - start.getUTCDay() * DAY_MS);
  const counts = new Map();
  for (const item of items) {
    const date = item.appliedAt.slice(0, 10);
    counts.set(date, (counts.get(date) || 0) + 1);
  }
  const days = [];
  for (let time = first.getTime(); time <= end; time += DAY_MS) {
    const day = new Date(time);
    const date = day.toISOString().slice(0, 10);
    const inYear = day >= start;
    days.push({ date, inYear, future: date > today, count: inYear ? counts.get(date) || 0 : 0,
      month: inYear && day.getUTCDate() === 1 ? calendarMonth.format(day) : '' });
  }
  return days;
}

export function renderActivity(items, escape, now = new Date()) {
  const year = now.getUTCFullYear();
  const days = activityDays(items, now);
  const max = Math.max(1, ...days.map(({ count }) => count));
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) {
    const week = days.slice(i, i + 7);
    const tiles = week.map((day) => {
      if (!day.inYear) return '<span class="calendar-padding" aria-hidden="true"></span>';
      const date = calendarDate.format(new Date(day.date));
      const count = day.count ? `${day.count} ${day.count === 1 ? 'application' : 'applications'}` : 'No applications';
      const label = escape(`${date}\n${count}${day.future ? ' · Upcoming day' : ''}`);
      const level = Math.ceil(day.count / max * 4);
      return `<button type="button" class="calendar-day level-${level}${day.future ? ' calendar-future' : ''}" aria-label="${label}" data-day-label="${label}"></button>`;
    });
    weeks.push('<div class="calendar-week"><span class="calendar-month">' +
      escape(week.find(({ month }) => month)?.month || '') + '</span>' + tiles.join('') + '</div>');
  }
  const total = days.reduce((sum, { count }) => sum + count, 0);
  return `<section class="activity-calendar"><div class="calendar-heading"><div><h3>Application activity</h3><p>${total} ${total === 1 ? 'application' : 'applications'} in ${year}</p></div><span class="calendar-year">${year}</span></div>` +
    '<div class="calendar-scroll"><div class="calendar-grid"><div class="calendar-weekdays"><span></span><span>Mon</span><span>Wed</span><span>Fri</span></div>' + weeks.join('') +
    '</div></div><div class="calendar-footer"><span class="calendar-selection" role="status">Each square is one day (UTC).</span><span class="calendar-legend">Less ' +
    [0, 1, 2, 3, 4].map((n) => '<i class="calendar-day level-' + n + '"></i>').join('') + ' More</span></div></section>';
}

export function historyForApplication(application) {
  if (Array.isArray(application.history) && application.history.length) return application.history;
  const submission = { status: 'applied', statusLabel: 'Applied', changedAt: application.appliedAt };
  if (application.status === 'applied') return [submission];
  // Older records may expose the current status without an event or its date.
  return [submission, { status: application.status, statusLabel: application.statusLabel }];
}
export function renderAnalyticsDetails({ statuses, activity, history }, escape, formatDateTime) {
  const max = Math.max(1, ...statuses.map(({ count }) => count), ...activity.map(({ count }) => count));
  const bars = (items) => items.map(({ label, count }) =>
    '<li><span>' + escape(label) + '</span><meter aria-label="' + escape(label) + '" min="0" max="' + max +
    '" value="' + count + '"></meter><strong>' + count + '</strong></li>').join('');
  const monthly = activity.map(({ month, count }) => ({ label: monthAndYear.format(new Date(month + '-01')), count }));
  const recent = history.slice(0, 8).map((event) =>
    '<li><div><strong>' + escape(event.statusLabel) + '</strong><span>' + escape(event.title) + ' · ' +
    escape(event.company) + '</span></div><time>' + escape(formatDateTime(event.changedAt)) + '</time></li>').join('');
  return '<div class="analytics-details"><section><h3>Current status breakdown</h3><ul class="analytics-bars">' +
    bars(statuses.map(({ name, count }) => ({ label: name, count }))) +
    '</ul></section><section><h3>Applications over time</h3>' +
    (monthly.length ? '<ul class="analytics-bars">' + bars(monthly) + '</ul>' : '<p>No submissions in this period.</p>') +
    '</section></div><section class="analytics-recent"><h3>Recent activity</h3>' +
    (recent ? '<ul>' + recent + '</ul>' : '<p>No status changes in this period.</p>') + '</section>';
}


export function coherentHistory(history) {
  if (!history.length) return [];
  const latest = history.at(-1);
  const stages = ['applied', 'under_review', 'interview', 'offered'];
  const visible = [latest];
  let ceiling = latest.status === 'rejected' ? 3 : stages.indexOf(latest.status);
  // Walk backward from the authoritative current state. Strictly decreasing
  // ranks retain real chronological stages without repeats or conflicting ends.
  for (let index = history.length - 2; index >= 0; index -= 1) {
    const event = history[index];
    const rank = stages.indexOf(event.status);
    if (rank >= 0 && rank < ceiling) {
      visible.unshift(event);
      ceiling = rank;
    }
  }
  return visible;
}

export function renderHistory(history, escape, format) {
  const visible = coherentHistory(history);
  if (!visible.length) return '<p class="timeline-note">No status history is available yet.</p>';
  const current = visible.at(-1).status;
  const stages = [{ status: 'applied', statusLabel: 'Applied' }, { status: 'under_review', statusLabel: 'Under Review' }, { status: 'interview', statusLabel: 'Interview' }, { status: 'offered', statusLabel: 'Offered' }];
  // Only recorded events are completed; skipped stages never imply a decision.
  const future = current === 'rejected' ? [] : stages.slice(stages.findIndex((stage) => stage.status === current) + 1);
  const nodes = [...visible, ...future.map((stage) => ({ ...stage, future: true }))];
  return `<ol class="event-timeline" aria-label="Application status history">${nodes.map((event, index) => `<li class="event-node ${event.future ? "event-future" : index === visible.length - 1 ? "event-current" : "event-complete"} ${event.status === "rejected" ? "event-rejected" : ""}" ${index === visible.length - 1 ? 'aria-current="step"' : ""}><span class="event-pin" aria-hidden="true"></span><strong>${escape(event.statusLabel)}</strong>${index === visible.length - 1 ? '<span class="event-current-label">Current</span>' : ""}${event.future ? '<span class="event-pending">Upcoming</span>' : event.changedAt ? `<time>${escape(format(event.changedAt))}</time>` : ''}</li>`).join("")}</ol>`;
}
