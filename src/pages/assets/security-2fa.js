// Two-factor authentication setting, shared by the job-seeker account page and the
// recruiter account page. Renders into any element marked data-two-factor.
import { session } from './workspace.js';
import { request } from './api.js';
import { escapeHtml, hideMessage, showMessage } from './ui.js';

const root = document.querySelector('[data-two-factor]');

const STYLE = `
  .tf-row { display:flex; align-items:center; justify-content:space-between; gap:16px; }
  .tf-row p { margin:0; }
  .tf-state { display:flex; align-items:center; gap:10px; font-weight:600; }
  .tf-switch { position:relative; width:46px; height:26px; flex:none; padding:0; cursor:pointer;
    border:1px solid var(--border); border-radius:999px; background:var(--border); transition:background .15s; }
  .tf-switch[aria-checked="true"] { background:var(--brand); border-color:var(--brand); }
  .tf-switch:disabled { opacity:.6; cursor:wait; }
  .tf-switch:focus-visible { outline:3px solid var(--brand-soft, #9cc); outline-offset:2px; }
  .tf-knob { position:absolute; top:2px; left:2px; width:20px; height:20px; border-radius:50%;
    background:#fff; transition:transform .15s; }
  .tf-switch[aria-checked="true"] .tf-knob { transform:translateX(20px); }
  .tf-panel { margin-top:16px; padding-top:16px; border-top:1px solid var(--border); display:grid; gap:12px; }
  .tf-panel ol { margin:0; padding-left:20px; display:grid; gap:6px; }
  .tf-panel code { word-break:break-all; font-size:1.05em; }
  @media (prefers-reduced-motion: reduce) { .tf-switch, .tf-knob { transition:none; } }
`;

function groupKey(secret) {
  return secret.match(/.{1,4}/g).join(' ');
}

async function mount() {
  const style = document.createElement('style');
  style.textContent = STYLE;
  document.head.append(style);

  root.innerHTML = `
    <div id="two-factor-notice" role="alert" tabindex="-1" hidden></div>
    <div class="tf-row">
      <p id="tf-description">Ask for a code from your authenticator app when you sign in.</p>
      <div class="tf-state">
        <span id="tf-label" aria-hidden="true">…</span>
        <button class="tf-switch" type="button" role="switch" aria-checked="false"
                aria-labelledby="tf-description" id="tf-switch" disabled><span class="tf-knob"></span></button>
      </div>
    </div>
    <div class="tf-panel" id="tf-panel" aria-live="polite" hidden></div>`;
  const notice = root.querySelector('#two-factor-notice');
  const toggle = root.querySelector('#tf-switch');
  const label = root.querySelector('#tf-label');
  const panel = root.querySelector('#tf-panel');

  let enabled = false;
  const fail = (error) => showMessage(notice, error.message);
  const closePanel = () => { panel.hidden = true; panel.innerHTML = ''; };

  function paint() {
    toggle.setAttribute('aria-checked', String(enabled));
    label.textContent = enabled ? 'On' : 'Off';
    toggle.disabled = false;
  }

  async function load() {
    try {
      enabled = (await request('/2fa/status', undefined, 'GET')).enabled;
      paint();
    } catch (error) {
      label.textContent = 'Unavailable';
      fail(error);
    }
  }

  toggle.addEventListener('click', async () => {
    hideMessage(notice);
    if (!panel.hidden) return closePanel(); // second click on the switch cancels
    toggle.disabled = true;
    if (enabled) {
      showDisablePanel();
    } else {
      try {
        showSetupPanel(await request('/2fa/setup', {}));
      } catch (error) {
        fail(error);
      }
    }
    toggle.disabled = false;
  });

  function showSetupPanel({ secret, otpauthUri }) {
    panel.hidden = false;
    panel.innerHTML = `
      <ol>
        <li>Open your authenticator app and add a new account using <strong>Enter a setup key</strong>.</li>
        <li>Enter this key: <code>${escapeHtml(groupKey(secret))}</code>
            (<a class="text-link" href="${escapeHtml(otpauthUri)}">open in my authenticator app</a>)</li>
        <li>Type the 6-digit code your app shows to turn two-factor authentication on.</li>
      </ol>
      <form id="two-factor-enable" novalidate>
        <div class="form-field">
          <label for="two-factor-code">6-digit code</label>
          <input id="two-factor-code" name="code" type="text" inputmode="numeric"
                 autocomplete="one-time-code" maxlength="7" required />
        </div>
        <div class="profile-actions">
          <button class="button button-secondary" type="button" data-cancel>Cancel</button>
          <button class="button" type="submit">Turn on</button>
        </div>
      </form>`;
    const form = panel.querySelector('form');
    form.elements.code.focus();
    panel.querySelector('[data-cancel]').addEventListener('click', closePanel);
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const submit = form.querySelector('[type="submit"]');
      submit.disabled = true;
      hideMessage(notice);
      try {
        await request('/2fa/enable', { code: form.elements.code.value.replace(/\s/g, '') });
        enabled = true;
        paint();
        closePanel();
        showMessage(notice, 'Two-factor authentication is on. You’ll need a code the next time you sign in.', 'success');
      } catch (error) {
        submit.disabled = false;
        fail(error);
      }
    });
  }

  function showDisablePanel() {
    panel.hidden = false;
    panel.innerHTML = `
      <p>To turn two-factor authentication off, confirm with your password and a current code.</p>
      <form id="two-factor-disable" novalidate>
        <div class="form-field">
          <label for="two-factor-password">Password</label>
          <input id="two-factor-password" name="password" type="password" autocomplete="current-password" required />
        </div>
        <div class="form-field">
          <label for="two-factor-disable-code">6-digit code</label>
          <input id="two-factor-disable-code" name="code" type="text" inputmode="numeric"
                 autocomplete="one-time-code" maxlength="7" required />
        </div>
        <div class="profile-actions">
          <button class="button button-secondary" type="button" data-cancel>Keep it on</button>
          <button class="button" type="submit">Turn off</button>
        </div>
      </form>`;
    const form = panel.querySelector('form');
    form.elements.password.focus();
    panel.querySelector('[data-cancel]').addEventListener('click', closePanel);
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const submit = form.querySelector('[type="submit"]');
      submit.disabled = true;
      hideMessage(notice);
      try {
        await request('/2fa/disable', {
          password: form.elements.password.value,
          code: form.elements.code.value.replace(/\s/g, ''),
        });
        enabled = false;
        paint();
        closePanel();
        showMessage(notice, 'Two-factor authentication is off.', 'success');
      } catch (error) {
        submit.disabled = false;
        fail(error);
      }
    });
  }

  await load();
}

if (session && root) mount();
