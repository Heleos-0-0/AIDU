import { establishRecoverySession, updateStaffPassword } from './staff-auth.js';
import { supabase } from './supabase.js';

const loadingEl = document.getElementById('reset-loading');
const formEl = document.getElementById('reset-password-form');
const successEl = document.getElementById('reset-success');
const invalidEl = document.getElementById('reset-invalid');
const invalidMessageEl = document.getElementById('reset-invalid-message');
const errorEl = document.getElementById('reset-error');
const submitBtn = document.getElementById('reset-submit');
const backLink = document.getElementById('reset-back-link');

function setupPasswordToggle(inputId, toggleId) {
  const passwordInput = document.getElementById(inputId);
  const toggleBtn = document.getElementById(toggleId);
  if (!passwordInput || !toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const showPassword = passwordInput.type === 'password';
    passwordInput.type = showPassword ? 'text' : 'password';
    toggleBtn.setAttribute('aria-pressed', String(showPassword));
    toggleBtn.setAttribute('aria-label', showPassword ? 'Hide password' : 'Show password');
    toggleBtn.classList.toggle('is-visible', showPassword);
  });
}

function showMessage(el, text, type = 'error') {
  if (!el) return;
  el.textContent = text;
  el.hidden = false;
  el.classList.toggle('login-success', type === 'success');
  el.classList.toggle('login-error', type === 'error');
}

function hideMessage(el) {
  if (el) el.hidden = true;
}

function showResetForm() {
  if (loadingEl) loadingEl.hidden = true;
  if (invalidEl) invalidEl.hidden = true;
  if (formEl) formEl.hidden = false;
}

function showInvalidLink(message) {
  if (loadingEl) loadingEl.hidden = true;
  if (formEl) formEl.hidden = true;
  if (invalidEl) invalidEl.hidden = false;
  if (invalidMessageEl) invalidMessageEl.textContent = message;
  if (backLink) backLink.hidden = true;
}

function showSuccess() {
  if (loadingEl) loadingEl.hidden = true;
  if (formEl) formEl.hidden = true;
  if (successEl) successEl.hidden = false;
  if (backLink) backLink.hidden = true;
}

async function waitForRecoverySession(timeoutMs = 2000) {
  const started = Date.now();

  return new Promise((resolve) => {
    let settled = false;

    const finish = (session) => {
      if (settled) return;
      settled = true;
      subscription.unsubscribe();
      resolve(session);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' && session) {
        finish(session);
      }
    });

    const poll = async () => {
      const result = await establishRecoverySession();
      if (result.session) {
        finish(result.session);
        return;
      }

      if (Date.now() - started >= timeoutMs) {
        finish(null);
        return;
      }

      window.setTimeout(poll, 200);
    };

    poll();
  });
}

async function initResetPage() {
  setupPasswordToggle('reset-password', 'reset-password-toggle');
  setupPasswordToggle('reset-password-confirm', 'reset-password-confirm-toggle');

  const session = await waitForRecoverySession();

  if (session) {
    showResetForm();
  } else {
    showInvalidLink('This reset link is invalid or has expired. Request a new one from the login page.');
  }

  if (!formEl) return;

  formEl.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideMessage(errorEl);

    const password = formEl.password.value;
    const passwordConfirm = formEl.passwordConfirm.value;

    if (password.length < 8) {
      showMessage(errorEl, 'Password must be at least 8 characters.');
      return;
    }

    if (password !== passwordConfirm) {
      showMessage(errorEl, 'Passwords do not match.');
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="btn-spinner"></span> Updating...';
    }

    const updateResult = await updateStaffPassword(password);

    if (updateResult.error) {
      showMessage(errorEl, updateResult.error);
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Update password <span class="btn-arrow">→</span>';
      }
      return;
    }

    showSuccess();
  });
}

initResetPage();
