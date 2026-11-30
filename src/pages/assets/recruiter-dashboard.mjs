import { FIELDS, LISTS, postingDraft, postingPayload } from './recruiter-form.mjs';

// Closing dates are plain calendar days (YYYY-MM-DD), shown without time zone shifts.
function closingDateLabel(day) {
  const date = new Date(`${day}T12:00:00`);
  return Number.isNaN(date.getTime()) ? day : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

// Today's calendar day in the recruiter's time zone, comparable with closing dates.
function localDay(date) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function createRecruiterDashboard({ document, request, formatDate, setupPostingDraft, onUnauthorized = () => {}, now = () => new Date() }) {
  const byId = (id) => document.getElementById(id);
  const form = byId('posting-form');
  const fieldset = byId('editor-fields');
  const editor = byId('posting-editor');
  const list = byId('posting-list');
  const filter = byId('posting-filter');
  const dialog = byId('delete-dialog');
  const controls = {};
  const listEditors = {};
  let original = null;
  let deletion = null;
  let busy = false;
  let loading = false;
  let generation = 0;
  let postingRows = [];

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = String(text);
    if (className) node.className = className;
    return node;
  }
  function notice(node, text, error = false) {
    node.textContent = text;
    node.hidden = false;
    node.className = `notice notice-${error ? 'error' : 'success'}`;
    node.setAttribute('role', error ? 'alert' : 'status');
  }
  function accessError(error) {
    if (error.status === 401 || error.status === 403) onUnauthorized(error);
  }
  function setBusy(value) {
    busy = value;
    fieldset.disabled = value;
    form.setAttribute('aria-busy', String(value));
    for (const id of ['save-posting', 'cancel-edit', 'new-posting', 'confirm-delete', 'cancel-delete']) byId(id).disabled = value;
    byId('posting-retry').disabled = value || loading;
    for (const button of list.querySelectorAll('[data-management]')) {
      button.disabled = value;
    }
  }
  function action(text, handler, className = 'button button-secondary') {
    const button = element('button', text, className);
    button.type = 'button';
    button.addEventListener('click', handler);
    return button;
  }
  // The shared request helper words every 404 as an unavailable service. Here a
  // 404 means the posting no longer exists (for example, it was deleted in
  // another tab): say so, close its editor, and show the current list.
  async function postingGone(id, message = 'This posting no longer exists. Your list has been refreshed.', isError = true) {
    if (original?.id === id) { original = null; editor.hidden = true; }
    notice(byId('mutation-notice'), message, isError);
    await load();
    byId('mutation-notice').focus();
  }
  // Marks every invalid field at once and focuses the first one.
  function showInvalid(errors) {
    for (const input of Object.values(controls)) input.removeAttribute('aria-invalid');
    for (const { rows } of Object.values(listEditors)) for (const input of rows.querySelectorAll('textarea')) input.removeAttribute('aria-invalid');
    const inputs = errors.map(({ field }) => controls[field] || listEditors[field]?.rows.querySelector('textarea')).filter(Boolean);
    for (const input of inputs) input.setAttribute('aria-invalid', 'true');
    notice(byId('form-notice'), errors.length === 1 ? errors[0].message : `Fix ${errors.length} fields: ${errors.map(({ message }) => message).join(' ')}`, true);
    (inputs[0] || byId('form-notice')).focus();
  }

  const optional = element('details', undefined, 'recruiter-details');
  optional.append(element('summary', 'Optional job sections'));
  const help = element('p', 'Add a structured overview when using these sections. Add or remove list entries below. Leave all sections blank to use the plain description.');
  help.id = 'structured-help';
  optional.append(help);
  const optionalBody = element('div', undefined, 'recruiter-details-body');
  optional.append(optionalBody);
  for (const [key, labelText, spec] of FIELDS) {
    const wrapper = element('div', undefined, `recruiter-field${['description', 'overview', 'companyDescription'].includes(key) ? ' recruiter-field-wide' : ''}`);
    const required = ['title', 'company', 'location', 'category', 'description'].includes(key);
    const label = element('label', `${labelText}${required ? ' *' : ''}`);
    label.htmlFor = `posting-${key}`;
    let input;
    if (Array.isArray(spec)) {
      input = element('select');
      const placeholder = element('option', required ? 'Choose a category' : 'Not specified');
      placeholder.value = '';
      input.append(placeholder);
      for (const value of spec) {
        const [id, text] = Array.isArray(value) ? value : [value, value];
        const option = element('option', text);
        option.value = id;
        input.append(option);
      }
    } else if (spec === 'date') {
      // Optional deadline; job seekers who match the posting get a reminder before it.
      input = element('input');
      input.type = 'date';
    } else {
      input = element(['description', 'overview', 'companyDescription'].includes(key) ? 'textarea' : 'input');
      input.maxLength = spec;
      if (input.tagName === 'TEXTAREA') input.rows = key === 'description' ? 6 : 4;
      else input.type = 'text';
    }
    input.id = `posting-${key}`;
    input.name = key;
    input.required = required;
    input.addEventListener('input', () => input.removeAttribute('aria-invalid'));
    controls[key] = input;
    wrapper.append(label, input);
    if (['overview', 'companyDescription'].includes(key)) {
      input.setAttribute('aria-describedby', 'structured-help');
      optionalBody.append(wrapper);
    } else fieldset.append(wrapper);
  }
  function addEntry(key, value = '', focus = true) {
    const { rows, add, label } = listEditors[key];
    if (rows.children.length >= 20) return;
    const row = element('div', undefined, 'recruiter-list-row');
    const inputLabel = element('label');
    const number = element('span');
    const input = element('textarea');
    input.value = value;
    input.rows = 2;
    input.maxLength = 1000;
    inputLabel.append(number, input);
    const renumber = () => {
      [...rows.children].forEach((item, index) => { item.querySelector('span').textContent = `Entry ${index + 1}`; });
      add.disabled = rows.children.length >= 20;
    };
    const remove = action('Remove', () => { row.remove(); renumber(); add.focus(); });
    remove.setAttribute('aria-label', `Remove ${label.toLowerCase()} entry`);
    row.append(inputLabel, remove);
    rows.append(row);
    renumber();
    if (focus) input.focus();
  }
  for (const [key, label] of Object.entries(LISTS)) {
    const group = element('fieldset', undefined, 'recruiter-list-editor');
    group.append(element('legend', label));
    const rows = element('div', undefined, 'recruiter-list-rows');
    rows.id = `posting-${key}`;
    const add = action('Add entry', () => addEntry(key));
    add.setAttribute('aria-label', `Add ${label.toLowerCase()} entry`);
    listEditors[key] = { rows, add, label };
    group.append(rows, add);
    optionalBody.append(group);
  }
  fieldset.append(optional);
  const resetPostingDraft = setupPostingDraft?.(controls);

  function populate(job) {
    const draft = postingDraft(job);
    for (const [key, input] of Object.entries(controls)) {
      input.value = draft[key];
      input.removeAttribute('aria-invalid');
    }
    for (const key of Object.keys(LISTS)) {
      listEditors[key].rows.replaceChildren();
      listEditors[key].add.disabled = false;
      draft[key].forEach((value) => addEntry(key, value, false));
    }
    optional.open = Boolean(job?.details);
    resetPostingDraft?.();
    editor.hidden = false;
    byId('form-notice').hidden = true;
    byId('editor-heading').textContent = job ? 'Edit posting' : 'Create posting';
    byId('save-posting').textContent = job ? 'Save changes' : 'Create posting';
    byId('editor-help').textContent = `Fields marked * are required. ${!job ? 'Your posting becomes available to job seekers when created.'
      : job.status === 'closed' ? 'This posting is closed, so your changes stay hidden from job seekers until you reopen it.'
        : 'Job seekers can see the posting while its closing date is current.'}`;
    controls.title.focus();
  }
  function newPosting() {
    if (busy) return;
    original = null;
    populate(null);
  }
  function cancelEdit() {
    if (busy) return;
    resetPostingDraft?.();
    editor.hidden = true;
    original = null;
    byId('new-posting').focus();
  }
  async function edit(id) {
    if (busy) return;
    setBusy(true);
    notice(byId('mutation-notice'), 'Loading posting…');
    try {
      const result = await request(`/recruiter/jobs/${id}`, undefined, 'GET');
      if (!result.job || result.job.id !== id) throw new Error('This posting could not be loaded. Please refresh and try again.');
      original = result.job;
      populate(original);
      byId('mutation-notice').hidden = true;
    } catch (error) {
      accessError(error);
      if (error.status === 404) { await postingGone(id); return; }
      notice(byId('mutation-notice'), error.message, true);
    } finally { setBusy(false); }
    if (!editor.hidden) controls.title.focus();
  }

  function filterPostings() {
    const choice = filter.value;
    let visible = 0;
    for (const { job, item } of postingRows) {
      item.hidden = Boolean(choice) && (choice === 'applicants' ? job.applicationCount === 0 : job.status !== choice);
      if (!item.hidden) visible++;
    }
    byId('posting-state').textContent = choice && postingRows.length
      ? `${visible} of ${postingRows.length} postings shown`
      : `${visible} ${visible === 1 ? 'posting' : 'postings'}`;
    byId('posting-filter-empty').hidden = !postingRows.length || visible > 0;
  }

  function renderPostings(items) {
    if (!Array.isArray(items) || items.some((job) => !Number.isSafeInteger(job.id) || job.id < 1 || !['open', 'closed'].includes(job.status))) {
      throw new Error('The postings response was incomplete. Refresh to try again.');
    }
    list.replaceChildren();
    postingRows = [];
    filter.disabled = !items.length;
    if (!items.length) {
      const empty = element('li', undefined, 'recruiter-empty');
      empty.append(element('h3', 'Your next opportunity starts here.'), element('p', 'You have no job postings yet. Create your first posting to get started.'), action('Create first posting', newPosting, 'button'));
      list.append(empty);
    }
    const today = localDay(now());
    for (const job of items) {
      const closed = job.status === 'closed';
      const deadlinePassed = Boolean(job.closingDate) && job.closingDate < today;
      const item = element('li');
      const card = element('article', undefined, `panel recruiter-card${closed ? ' recruiter-card-closed' : ''}`);
      const top = element('div', undefined, 'recruiter-card-top');
      const identity = element('div', undefined, 'recruiter-card-identity');
      const mark = element('span', job.company.trim().slice(0, 2).toUpperCase(), 'recruiter-company-mark');
      mark.setAttribute('aria-hidden', 'true');
      const name = element('div');
      name.append(element('h3', job.title), element('p', `${job.company} · ${job.location}`));
      identity.append(mark, name);
      top.append(identity, element('span', closed ? 'Closed' : deadlinePassed ? 'Expired' : 'Open', `recruiter-status${closed || deadlinePassed ? ' recruiter-status-closed' : ''}`));
      const facts = element('div', undefined, 'recruiter-facts');
      const closing = job.closingDate
        ? [element('span', `${deadlinePassed ? 'Closing date passed:' : 'Closes'} ${closingDateLabel(job.closingDate)}`, deadlinePassed && !closed ? 'recruiter-warning' : undefined)]
        : [];
      facts.append(element('span', job.categoryName || 'Category unavailable'), element('span', `Created ${formatDate(job.createdAt)}`), ...closing, element('span', `${job.applicationCount} ${job.applicationCount === 1 ? 'application' : 'applications'}`, 'recruiter-applicant-count'));
      const actions = element('div', undefined, 'recruiter-actions');
      const editButton = action('Edit', () => edit(job.id));
      editButton.setAttribute('aria-label', `Edit ${job.title}`);
      const lifecycle = action(closed ? 'Reopen posting' : 'Close posting', () => changeStatus(job));
      lifecycle.setAttribute('data-lifecycle', '');
      lifecycle.setAttribute('data-job-id', String(job.id));
      const applicants = element('a', 'Review applicants', 'button button-secondary');
      applicants.href = `?applicants=${job.id}#candidate-review`;
      applicants.setAttribute('data-review-applicants', '');
      applicants.setAttribute('aria-expanded', 'false');
      actions.append(applicants, editButton, lifecycle);
      const buttons = [editButton, lifecycle];
      if (job.applicationCount === 0) {
        const remove = action('Delete', () => askDelete(job, remove), 'button recruiter-danger');
        remove.setAttribute('aria-label', `Delete ${job.title}`);
        buttons.push(remove);
        actions.append(remove);
      }
      for (const button of buttons) {
        button.setAttribute('data-management', '');
        button.disabled = busy;
      }
      if (!closed && !deadlinePassed) {
        const view = element('a', 'View public posting', 'text-link');
        view.href = `/jobs/${job.id}`;
        actions.append(view);
      }
      card.append(top, facts, actions);
      // Explain what the status means and why Delete may be unavailable, so
      // closing (reversible) and deleting (permanent) are not confused.
      const notes = [];
      if (closed) notes.push('Hidden from job search and closed to new applications. Existing applications are kept.');
      else if (deadlinePassed) notes.push('The closing date has passed. This posting is hidden from search and no longer accepts applications. Update or remove the date to make the posting available again. Existing applications are kept.');
      if (job.applicationCount > 0) {
        notes.push(closed || deadlinePassed ? 'This posting has applications, so it can’t be deleted.'
          : 'This posting has applications, so it can’t be deleted. Close it instead to stop new applications; its applications are kept.');
      }
      if (notes.length) card.append(element('p', notes.join(' '), 'recruiter-card-note'));
      item.append(card);
      list.append(item);
      postingRows.push({ job, item });
    }
    filterPostings();
  }

  async function load() {
    const version = ++generation;
    loading = true;
    filter.disabled = true;
    byId('posting-retry').disabled = true;
    byId('recruiter-overview').setAttribute('aria-busy', 'true');
    list.setAttribute('aria-busy', 'true');
    byId('overview-state').textContent = 'Loading your overview…';
    byId('posting-state').textContent = 'Loading postings…';
    const current = () => version === generation;
    // Catch each resource separately: one unavailable endpoint does not hide the
    // other, and refresh errors cannot turn a successful save into a failed save.
    await Promise.all([
      request('/recruiter/overview', undefined, 'GET').then(({ overview }) => {
        if (!current()) return;
        const values = { total: overview?.totalPostings, open: overview?.openPostings, closed: overview?.closedPostings, applications: overview?.totalApplications };
        if (Object.values(values).some((value) => !Number.isSafeInteger(value) || value < 0)) throw new Error('The overview response was incomplete. Refresh to try again.');
        for (const [key, value] of Object.entries(values)) byId(`stat-${key}`).textContent = String(value);
        byId('overview-state').textContent = '';
        byId('overview-state').setAttribute('role', 'status');
      }).catch((error) => {
        if (!current()) return;
        accessError(error);
        for (const key of ['total', 'open', 'closed', 'applications']) byId(`stat-${key}`).textContent = '—';
        byId('overview-state').textContent = `Overview unavailable. ${error.message} Use Refresh postings to retry.`;
        byId('overview-state').setAttribute('role', 'alert');
      }),
      request('/recruiter/jobs', undefined, 'GET').then((result) => {
        if (!current()) return;
        renderPostings(result.items);
        byId('posting-state').setAttribute('role', 'status');
      }).catch((error) => {
        if (!current()) return;
        accessError(error);
        list.replaceChildren();
        postingRows = [];
        byId('posting-filter-empty').hidden = true;
        byId('posting-state').textContent = `Postings unavailable. ${error.message} Use Refresh postings to retry.`;
        byId('posting-state').setAttribute('role', 'alert');
      }),
    ]);
    if (current()) {
      loading = false;
      byId('recruiter-overview').setAttribute('aria-busy', 'false');
      list.setAttribute('aria-busy', 'false');
      byId('posting-retry').disabled = busy;
    }
  }

  async function submit() {
    if (busy) return;
    const draft = Object.fromEntries(Object.entries(controls).map(([key, input]) => [key, input.value]));
    for (const key of Object.keys(LISTS)) draft[key] = [...listEditors[key].rows.querySelectorAll('textarea')].map((input) => input.value);
    const { payload, errors } = postingPayload(draft, original);
    if (errors) { showInvalid(errors); return; }
    if (!Object.keys(payload).length) { notice(byId('form-notice'), 'No changes to save.'); return; }
    setBusy(true);
    byId('form-notice').hidden = true;
    byId('save-posting').textContent = 'Saving…';
    const editing = original;
    try {
      const result = await request(editing ? `/recruiter/jobs/${editing.id}` : '/recruiter/jobs', payload, editing ? 'PATCH' : 'POST');
      const closing = result?.job?.closingDate;
      const visibility = closing && closing < localDay(now()) ? ' Its closing date has already passed.'
        : editing ? '' : ' Job seekers can now find it in job search.';
      notice(byId('mutation-notice'), (editing ? 'Posting updated successfully.' : 'Posting created successfully.') + visibility);
      editor.hidden = true;
      original = null;
      await load();
      // The confirmation sits above the list, so focusing it also scrolls it into view.
      byId('mutation-notice').focus();
    } catch (error) {
      accessError(error);
      if (editing && error.status === 404) { await postingGone(editing.id); return; }
      notice(byId('form-notice'), error.message, true);
      byId('form-notice').focus();
    } finally {
      setBusy(false);
      byId('save-posting').textContent = original ? 'Save changes' : 'Create posting';
    }
  }
  async function changeStatus(job) {
    if (busy) return;
    setBusy(true);
    try {
      const status = job.status === 'open' ? 'closed' : 'open';
      const result = await request(`/recruiter/jobs/${job.id}/status`, { status }, 'PATCH');
      const closing = result?.job ? result.job.closingDate : job.closingDate;
      notice(byId('mutation-notice'), status === 'closed'
        ? `“${job.title}” is closed. It is hidden from job search and its existing applications are kept.`
        : closing && closing < localDay(now())
          ? `“${job.title}” was reopened. Update its closing date to make it available in job search.`
          : `“${job.title}” is open again and visible in job search.`);
      await load();
      setBusy(false);
      // The list was redrawn: keep keyboard focus on the posting that changed.
      const row = postingRows.find(({ job: candidate }) => candidate.id === job.id);
      const control = row && !row.item.hidden ? row.item.querySelector('[data-lifecycle]') : byId('postings-heading');
      control?.focus();
    } catch (error) {
      accessError(error);
      if (error.status === 404) { await postingGone(job.id); return; }
      notice(byId('mutation-notice'), error.message, true);
    } finally { setBusy(false); }
  }
  function askDelete(job, opener) {
    if (busy || dialog.open) return;
    if (job.applicationCount > 0) { notice(byId('mutation-notice'), 'Postings with applications must be closed instead of deleted.', true); return; }
    deletion = { job, opener };
    byId('delete-copy').textContent = `Are you sure you want to remove “${job.title}”?`;
    byId('delete-notice').hidden = true;
    dialog.showModal();
    byId('cancel-delete').focus();
  }
  function cancelDelete() {
    if (busy) return;
    const opener = deletion?.opener;
    deletion = null;
    dialog.close();
    (opener?.isConnected ? opener : byId('postings-heading')).focus();
  }
  async function confirmDelete() {
    if (busy || !deletion) return;
    setBusy(true);
    const { job: target } = deletion;
    byId('delete-notice').hidden = true;
    byId('confirm-delete').textContent = 'Deleting…';
    try {
      await request(`/recruiter/jobs/${target.id}`, undefined, 'DELETE');
      if (original?.id === target.id) { original = null; editor.hidden = true; }
      deletion = null;
      dialog.close();
      notice(byId('mutation-notice'), `“${target.title}” was permanently deleted.`);
      await load();
      byId('mutation-notice').focus();
    } catch (error) {
      accessError(error);
      if (error.status === 409) {
        deletion = null;
        dialog.close();
        notice(byId('mutation-notice'), 'This posting now has applications and cannot be deleted. Close it instead.', true);
        await load();
        byId('mutation-notice').focus();
      } else if (error.status === 404) {
        deletion = null;
        dialog.close();
        await postingGone(target.id, 'This posting had already been deleted. Your list has been refreshed.', false);
      } else { notice(byId('delete-notice'), error.message, true); byId('delete-notice').focus(); }
    } finally {
      setBusy(false);
      byId('confirm-delete').textContent = 'Delete';
    }
  }

  byId('new-posting').addEventListener('click', newPosting);
  byId('cancel-edit').addEventListener('click', cancelEdit);
  byId('posting-retry').addEventListener('click', load);
  filter.addEventListener('change', filterPostings);
  byId('reset-posting-filter').addEventListener('click', () => {
    filter.value = '';
    filterPostings();
    filter.focus();
  });
  byId('cancel-delete').addEventListener('click', cancelDelete);
  byId('confirm-delete').addEventListener('click', confirmDelete);
  dialog.addEventListener('cancel', (event) => { event.preventDefault(); cancelDelete(); });
  form.addEventListener('submit', (event) => { event.preventDefault(); return submit(); });
  return { load, edit, submit, changeStatus, newPosting, cancelEdit, askDelete, cancelDelete, confirmDelete };
}
