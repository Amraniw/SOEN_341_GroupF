import { session } from './workspace.js';
import { request } from './api.js';
import { escapeHtml, hideMessage, showMessage } from './ui.js';

const root = document.querySelector('[data-two-factor]');

function mount() {
  root.innerHTML = `
    <div class="two-factor-row">
      <p>Use an authenticator code when you sign in.</p>
      <div class="two-factor-actions">
        <span class="two-factor-status" role="status">Checking…</span>
        <button class="button button-secondary" type="button" aria-controls="two-factor-panel"
                aria-expanded="false" disabled hidden>Turn on</button>
      </div>
    </div>
    <div class="two-factor-panel" id="two-factor-panel" hidden></div>
    <div id="two-factor-notice" role="alert" tabindex="-1" hidden></div>`;

  const status = root.querySelector('.two-factor-status');
  const action = root.querySelector('button');
  const panel = root.querySelector('#two-factor-panel');
  const notice = root.querySelector('#two-factor-notice');
  let enabled;

  function paint() {
    status.textContent = enabled ? 'On' : 'Off';
    status.classList.toggle('is-enabled', enabled);
    action.textContent = enabled ? 'Turn off' : 'Turn on';
  }

  async function load() {
    action.disabled = true;
    try {
      ({ enabled } = await request('/2fa/status', undefined, 'GET'));
      paint();
    } catch (error) {
      enabled = undefined;
      status.textContent = 'Unavailable';
      status.classList.remove('is-enabled');
      action.textContent = 'Retry';
      showMessage(notice, error.message);
    } finally {
      action.hidden = false;
      action.disabled = false;
    }
  }

  function closePanel() {
    panel.hidden = true;
    panel.replaceChildren();
    action.setAttribute('aria-expanded', 'false');
    action.hidden = false;
    action.disabled = false;
  }

  function showPanel(setup) {
    panel.innerHTML = `
      ${setup ? `
        <p>In your authenticator app, add an account named CareerConnect using this setup key. Then enter the 6-digit code it shows.</p>
        <div class="form-field two-factor-key">
          <label for="two-factor-key">Setup key</label>
          <div class="two-factor-key-row">
            <input id="two-factor-key" type="text" value="${escapeHtml(setup.secret)}" readonly />
            <button class="button button-secondary" type="button" data-copy-key>Copy key</button>
          </div>
          <p class="field-hint" role="status" data-copy-status></p>
        </div>` : '<p>Enter a current code from your authenticator app to turn off two-factor authentication.</p>'}
      <form>
        <div class="form-field">
          <label for="two-factor-code">6-digit code</label>
          <input id="two-factor-code" name="code" type="text" inputmode="numeric" autocomplete="one-time-code"
                 maxlength="7" pattern="[0-9]{3} ?[0-9]{3}" required />
        </div>
        <div class="two-factor-actions">
          <button class="button button-secondary" type="button" data-cancel>Cancel</button>
          <button class="button" type="submit">${setup ? 'Verify and turn on' : 'Verify and turn off'}</button>
        </div>
      </form>`;
    panel.hidden = false;
    action.setAttribute('aria-expanded', 'true');
    action.hidden = true;

    const form = panel.querySelector('form');
    const code = form.elements.code;
    const cancel = form.querySelector('[data-cancel]');
    const submit = form.querySelector('[type="submit"]');
    if (setup) {
      const key = panel.querySelector('#two-factor-key');
      const copyStatus = panel.querySelector('[data-copy-status]');
      key.addEventListener('focus', () => key.select());
      panel.querySelector('[data-copy-key]').addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(key.value);
          copyStatus.textContent = 'Key copied.';
        } catch {
          key.focus();
          key.select();
          copyStatus.textContent = 'Key selected. Copy it to your clipboard.';
        }
      });
    }
    code.focus();
    cancel.addEventListener('click', () => {
      hideMessage(notice);
      closePanel();
      action.focus();
    });
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (submit.disabled) return;
      hideMessage(notice);
      submit.disabled = cancel.disabled = true;
      code.readOnly = true;
      try {
        ({ enabled } = await request(setup ? '/2fa/enable' : '/2fa/disable', {
          code: code.value.replace(/\s/g, ''),
        }));
        paint();
        closePanel();
        showMessage(notice, enabled
          ? 'Two-factor authentication is on. You’ll need a code the next time you sign in.'
          : 'Two-factor authentication is off.', 'success');
      } catch (error) {
        if (error.status === 409) {
          closePanel();
          await load();
        }
        showMessage(notice, error.message);
      } finally {
        submit.disabled = cancel.disabled = false;
        code.readOnly = false;
      }
    });
  }

  action.addEventListener('click', async () => {
    hideMessage(notice);
    if (enabled === undefined) {
      await load();
      action.focus();
      return;
    }
    if (enabled) {
      showPanel();
      return;
    }
    action.disabled = true;
    action.textContent = 'Loading…';
    try {
      showPanel(await request('/2fa/setup', {}));
    } catch (error) {
      if (error.status === 409) await load();
      showMessage(notice, error.message);
    } finally {
      if (enabled !== undefined) paint();
      action.disabled = false;
    }
  });

  load();
}

if (session && root) mount();
