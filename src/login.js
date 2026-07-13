import {
  attemptAutoLogin,
  getRememberedEmail,
  isRecoveryRedirect,
  requestPasswordReset,
  saveRememberedEmail,
  signInStaff,
} from './staff-auth.js';

const loginForm = document.getElementById('staff-login-form');
const errorEl = document.getElementById('staff-login-error');
const forgotBtn = document.getElementById('staff-forgot-password');
const submitBtn = loginForm?.querySelector('button[type="submit"]');

function showLoginMessage(text, type = 'error') {
  if (!errorEl) return;
  errorEl.textContent = text;
  errorEl.hidden = false;
  errorEl.classList.toggle('login-success', type === 'success');
  errorEl.classList.toggle('login-error', type === 'error');
}

function hideLoginMessage() {
  if (errorEl) errorEl.hidden = true;
}

function setupLoginBotEyes() {
  const bot = document.getElementById('login-bot');
  const svg = bot?.querySelector('.login-bot-svg');
  const pupils = bot?.querySelectorAll('.login-bot-pupil');
  if (!svg || !pupils?.length) return;

  const maxOffset = 2.8;

  function updateEyes(clientX, clientY) {
    const rect = svg.getBoundingClientRect();
    const viewW = 88;
    const viewH = 96;

    pupils.forEach((pupil) => {
      const cx = parseFloat(pupil.dataset.cx);
      const cy = parseFloat(pupil.dataset.cy);
      const eyeX = rect.left + (cx / viewW) * rect.width;
      const eyeY = rect.top + (cy / viewH) * rect.height;
      let dx = clientX - eyeX;
      let dy = clientY - eyeY;
      const dist = Math.hypot(dx, dy);

      if (dist > 0) {
        const scale = Math.min(dist * 0.1, maxOffset) / dist;
        dx *= scale;
        dy *= scale;
      }

      pupil.setAttribute('transform', `translate(${cx + dx}, ${cy + dy})`);
    });
  }

  window.addEventListener('mousemove', (e) => updateEyes(e.clientX, e.clientY), { passive: true });
  window.addEventListener('touchmove', (e) => {
    const touch = e.touches[0];
    if (touch) updateEyes(touch.clientX, touch.clientY);
  }, { passive: true });
}

function setupPasswordToggle() {
  const passwordInput = document.getElementById('staff-password');
  const toggleBtn = document.getElementById('staff-password-toggle');
  if (!passwordInput || !toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const showPassword = passwordInput.type === 'password';
    passwordInput.type = showPassword ? 'text' : 'password';
    toggleBtn.setAttribute('aria-pressed', String(showPassword));
    toggleBtn.setAttribute('aria-label', showPassword ? 'Hide password' : 'Show password');
    toggleBtn.classList.toggle('is-visible', showPassword);
  });
}

async function initLogin() {
  if (isRecoveryRedirect()) {
    window.location.replace(`/reset-password.html${window.location.search}${window.location.hash}`);
    return;
  }

  setupLoginBotEyes();
  setupPasswordToggle();

  if (await attemptAutoLogin()) {
    window.location.replace('/staff.html');
    return;
  }

  const rememberedEmail = getRememberedEmail();
  if (rememberedEmail && loginForm) {
    const emailInput = loginForm.querySelector('#staff-email');
    const rememberInput = loginForm.querySelector('#staff-remember');
    if (emailInput) emailInput.value = rememberedEmail;
    if (rememberInput) rememberInput.checked = true;
  }

  if (!loginForm) return;

  if (forgotBtn) {
    forgotBtn.addEventListener('click', async () => {
      hideLoginMessage();
      const emailInput = loginForm.querySelector('#staff-email');
      const email = emailInput?.value.trim() || '';

      if (!email) {
        showLoginMessage('Enter your email first, then click Forgot password.');
        emailInput?.focus();
        return;
      }

      const originalText = forgotBtn.textContent;
      forgotBtn.disabled = true;
      forgotBtn.textContent = 'Sending...';

      try {
        const result = await requestPasswordReset(email);

        if (result.error) {
          showLoginMessage(result.error);
        } else {
          showLoginMessage(
            'Password reset email sent. Check your inbox and spam folder, then open the link to set a new password.',
            'success',
          );
        }
      } catch {
        showLoginMessage('Could not send reset email. Check your connection and try again.');
      } finally {
        forgotBtn.disabled = false;
        forgotBtn.textContent = originalText;
      }
    });
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideLoginMessage();

    const email = loginForm.email.value.trim();
    const password = loginForm.password.value;
    const remember = loginForm.remember.checked;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="btn-spinner"></span> Signing in...';
    }

    const result = await signInStaff(email, password);

    if (result.error) {
      showLoginMessage(result.error);
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Sign In <span class="btn-arrow">→</span>';
      }
      return;
    }

    saveRememberedEmail(email, remember);
    window.location.href = '/staff.html';
  });
}

initLogin();
