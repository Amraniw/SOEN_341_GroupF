import { request } from './api.js';
import { startSession } from './session.js';
import { workspaceReturnPath } from './job-context.mjs';
import { hideMessage, icon, showMessage } from './ui.js';

const form = document.querySelector('[data-auth-form]');
const signup = form.dataset.authForm === 'signup';
const submit = form.querySelector('[type="submit"]');
const notice = document.querySelector('#form-notice');
const fields = [...form.querySelectorAll('input[data-label]')];
// Second sign-in step for accounts with two-factor authentication (login page only).
const twoFactorField = form.querySelector('[data-two-factor-field]');
const codeInput = twoFactorField?.querySelector('input');
const codeError = document.getElementById('code-error');
let awaitingCode = false;
const originalButton = signup
  ? `Create account ${icon('arrow')}`
  : `Sign in ${icon('arrow')}`;

function validationMessage(input) {
  const value = input.value;
  if (!input.required && !value.trim()) return '';
  if (!value.trim()) return `${input.dataset.label} is required.`;
  if (
    input.name === 'email' &&
    (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ||
      value.trim().length > 254)
  )
    return 'Enter a valid email address.';
  if (input.name === 'name' && value.trim().length > 100)
    return 'Use 100 characters or fewer.';
  if (signup && input.name === 'password') {
    if (value.length < 8) return 'Use at least 8 characters.';
    if (new TextEncoder().encode(value).length > 72)
      return 'This password is too long. Use 72 UTF-8 bytes or fewer; some characters use multiple bytes.';
  }
  if (input.name === 'confirm' && value !== form.elements.password.value)
    return 'Passwords do not match.';
  return '';
}

function validate(input) {
  const error = validationMessage(input);
  document.getElementById(`${input.id}-error`).textContent = error;
  input.setAttribute('aria-invalid', String(Boolean(error)));
  return !error;
}

function updateRequirement() {
  const requirement = document.querySelector('[data-password-requirement]');
  if (!requirement) return;
  const interacted = Boolean(form.elements.password.value);
  const met = form.elements.password.value.length >= 8;
  requirement.classList.toggle('is-met', met);
  requirement.querySelector('.requirement-mark').textContent = met ? '✓' : '○';
  requirement.setAttribute(
    'aria-label',
    `${met ? 'Met' : interacted ? 'Not yet met' : 'Requirement'}: at least 8 characters`
  );
}

fields.forEach((input) => {
  input.addEventListener('blur', () => {
    input.dataset.touched = 'true';
    validate(input);
  });
  input.addEventListener('input', () => {
    if (input.dataset.touched) validate(input);
    if (input.name === 'password') {
      updateRequirement();
      if (form.elements.confirm?.dataset.touched)
        validate(form.elements.confirm);
    }
  });
});

// Employment status only applies to job seekers, so recruiters never see it.
const employmentField = form.querySelector('[data-employment-field]');
if (signup && employmentField) {
  const syncEmploymentField = () => {
    employmentField.hidden = form.elements.role.value !== 'job_seeker';
  };
  form.querySelectorAll('input[name="role"]').forEach((radio) =>
    radio.addEventListener('change', syncEmploymentField)
  );
  syncEmploymentField();
}

document.querySelectorAll('[data-toggle-password]').forEach((button) => {
  button.addEventListener('click', () => {
    const input = document.getElementById(button.dataset.togglePassword);
    const visible = input.type === 'password';
    input.type = visible ? 'text' : 'password';
    button.textContent = visible ? 'Hide' : 'Show';
    button.setAttribute(
      'aria-label',
      `${visible ? 'Hide' : 'Show'} ${input.dataset.label.toLowerCase()}`
    );
    button.setAttribute('aria-pressed', String(visible));
  });
});

function setButtonState(state) {
  submit.classList.toggle('is-busy', state === 'busy');
  submit.classList.toggle('is-success', state === 'success');
  if (state === 'busy') {
    const label = awaitingCode ? 'Verifying…' : signup ? 'Creating account…' : 'Signing in…';
    submit.innerHTML = `<span class="button-spinner" aria-hidden="true"></span>${label}`;
  } else if (state === 'success') {
    submit.innerHTML = `${icon('check')}${signup ? 'Account created' : 'Signed in'}`;
  } else {
    submit.innerHTML = awaitingCode ? `Verify and sign in ${icon('arrow')}` : originalButton;
  }
}

function friendlyError(error) {
  if (/already|exists|registered/i.test(error.message))
    return 'An account with this email already exists. Sign in instead or use another email.';
  if (error.status === 400)
    return 'Review the highlighted details and try again.';
  return error.message;
}

function showCodeStep() {
  awaitingCode = true;
  form.querySelectorAll('.form-field').forEach((field) => {
    field.hidden = field !== twoFactorField;
  });
  form.elements.password.value = '';
  document.querySelector('.auth-content h1').textContent = 'Verify your sign-in';
  const hint = document.querySelector('.auth-content h1 + p');
  hint.textContent = 'Enter the 6-digit code from your authenticator app.';
  twoFactorField.querySelector('a').href = location.pathname + location.search;
  submit.disabled = false;
  setButtonState('idle');
  form.removeAttribute('aria-busy');
  codeInput.focus();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submit.disabled) return;
  hideMessage(notice);
  const code = awaitingCode ? codeInput.value.replace(/\s/g, '') : '';
  if (awaitingCode) {
    const valid = /^\d{6}$/.test(code);
    codeInput.setAttribute('aria-invalid', String(!valid));
    codeError.textContent = valid ? '' : 'Enter the 6-digit code.';
    if (!valid) {
      codeInput.focus();
      return;
    }
  } else {
    const valid = fields.map((input) => {
      input.dataset.touched = 'true';
      return validate(input);
    });
    if (valid.includes(false)) {
      fields[valid.indexOf(false)].focus();
      return;
    }
  }
  const email = form.elements.email.value.trim();
  const password = form.elements.password.value;
  submit.disabled = true;
  fields.forEach((field) => (field.disabled = true));
  if (awaitingCode) codeInput.readOnly = true;
  setButtonState('busy');
  form.setAttribute('aria-busy', 'true');
  let registered = false;
  try {
    if (signup) {
      const role = form.elements.role.value;
      await request('/register', {
        name: form.elements.name.value.trim(),
        email,
        password,
        role,
        ...(role === 'job_seeker'
          ? { employmentStatus: form.elements.employmentStatus.value }
          : {}),
      });
      registered = true;
    }
    let data;
    if (awaitingCode) {
      data = await request('/login/2fa', { code });
    } else {
      data = await request('/login', { email, password });
      if (data.twoFactorRequired) {
        showCodeStep();
        return;
      }
    }
    if (!data.user?.name || !data.user?.email)
      throw new Error('The sign-in response was incomplete. Please try again.');
    startSession(data.user);
    setButtonState('success');
    await new Promise((resolve) => setTimeout(resolve, 320));
    const next = new URLSearchParams(location.search).get('next');
    location.assign(workspaceReturnPath(next, location.origin, data.user.role));
  } catch (error) {
    if (registered) {
      form.hidden = true;
      showMessage(
        notice,
        'Your account was created, but automatic sign-in could not finish. Use the sign-in link below to continue.',
        'success'
      );
    } else {
      showMessage(notice, awaitingCode ? error.message : friendlyError(error));
    }
    submit.disabled = false;
    if (awaitingCode) codeInput.readOnly = false;
    else fields.forEach((field) => (field.disabled = false));
    setButtonState('idle');
    form.removeAttribute('aria-busy');
  }
});

const reason = new URLSearchParams(location.search).get('reason');
if (reason === 'expired')
  showMessage(
    notice,
    'Please sign in again to continue. Your session may have expired.',
    'info'
  );
if (reason === 'required')
  showMessage(notice, 'Sign in to open your workspace.', 'info');
if (reason === 'changed')
  showMessage(
    notice,
    'An account was signed in on another tab. Sign in again to confirm which account you want to use.',
    'info'
  );
