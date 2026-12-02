export function mountPostingDraft({ description, title, company, request, icon }) {
  const document = description.ownerDocument;
  const layout = description.parentElement;
  const field = document.createElement('div');
  field.className = 'posting-draft-field';
  field.append(layout.querySelector('label'), description);

  const panel = document.createElement('section');
  panel.className = 'posting-draft';
  panel.setAttribute('aria-labelledby', 'posting-draft-title');
  panel.innerHTML = `
    <div class="posting-draft-heading">
      <span class="posting-draft-icon" aria-hidden="true">${icon('sparkles')}</span>
      <h3 id="posting-draft-title">AI description writer</h3>
    </div>
    <p>Turn a job title or rough notes into a draft you can edit.</p>
    <button class="button" type="button" data-generate>Generate description</button>
    <p class="posting-draft-privacy">Sends your job title, company, and notes to OpenAI.</p>
    <p class="posting-draft-status" role="status"></p>
    <div class="posting-draft-results" hidden>
      <label for="posting-generated-description">Generated description</label>
      <textarea id="posting-generated-description" rows="5" maxlength="${description.maxLength}"></textarea>
      <button class="button button-secondary" type="button" data-use-draft>Use this description</button>
      <div class="posting-draft-checklist" hidden>
        <h4>Assumptions and details to confirm</h4>
        <ul></ul>
      </div>
    </div>`;
  layout.classList.add('posting-draft-layout');
  layout.append(field, panel);

  const generate = panel.querySelector('[data-generate]');
  const status = panel.querySelector('[role="status"]');
  const results = panel.querySelector('.posting-draft-results');
  const generated = panel.querySelector('#posting-generated-description');
  const apply = panel.querySelector('[data-use-draft]');
  const checklist = panel.querySelector('.posting-draft-checklist');
  const list = checklist.querySelector('ul');
  let revision = 0;
  let busy = false;

  function syncButton() {
    generate.disabled = busy || !(description.value.trim() || title.value.trim());
    generate.textContent = busy ? 'Generating…' : 'Generate description';
  }

  function reset(message = '') {
    revision += 1;
    generated.value = '';
    list.replaceChildren();
    results.hidden = true;
    status.textContent = message;
    syncButton();
  }

  for (const input of [description, title, company]) {
    input.addEventListener('input', () => reset());
  }
  generated.addEventListener('input', () => { apply.disabled = !generated.value.trim(); });
  apply.addEventListener('click', () => {
    const draft = generated.value.trim();
    if (!draft || results.hidden) return;
    description.value = draft;
    description.removeAttribute('aria-invalid');
    description.focus();
    apply.disabled = true;
    status.textContent = 'Description copied to your posting.';
    syncButton();
  });
  generate.addEventListener('click', async () => {
    if (generate.disabled) return;
    const input = { description: description.value, title: title.value, company: company.value };
    busy = true;
    reset('Writing your description…');
    const started = revision;
    try {
      const { draft, detailsToConfirm } = await request('/recruiter/posting-draft', input);
      if (started !== revision) return;
      generated.value = draft;
      for (const detail of detailsToConfirm) {
        const item = document.createElement('li');
        item.textContent = detail;
        list.append(item);
      }
      checklist.hidden = !detailsToConfirm.length;
      apply.disabled = false;
      results.hidden = false;
      status.textContent = 'Draft ready to edit.';
    } catch (error) {
      if (started === revision) status.textContent = error.code === 'ai_not_configured'
        ? 'The AI writer needs server setup. You can continue editing your posting.'
        : error.message;
    } finally {
      busy = false;
      syncButton();
    }
  });
  reset();
  return reset;
}
