const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim() || '';

function createModal({ subtitle, confirmText } = {}) {
  const overlay = document.createElement('div');
  overlay.className = 'verify-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'verify-title');

  overlay.innerHTML = `
    <div class="verify-card">
      <span class="section-tag">Security check</span>
      <h3 id="verify-title">Verify you're human</h3>
      <p class="verify-subtitle">${subtitle || 'Complete this quick check so we know you\'re a real person before sending your message.'}</p>
      <div class="verify-widget" id="verify-widget"></div>
      <p class="verify-error" id="verify-error" hidden></p>
      <div class="verify-actions">
        <button type="button" class="btn btn-secondary verify-cancel">Cancel</button>
        <button type="button" class="btn btn-primary verify-confirm" disabled>${confirmText || 'Continue'}</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  document.body.classList.add('verify-open');

  return {
    overlay,
    widgetEl: overlay.querySelector('#verify-widget'),
    errorEl: overlay.querySelector('#verify-error'),
    confirmBtn: overlay.querySelector('.verify-confirm'),
    cancelBtn: overlay.querySelector('.verify-cancel'),
  };
}

function closeModal(overlay) {
  overlay.remove();
  document.body.classList.remove('verify-open');
}

function showError(errorEl, message) {
  if (!errorEl) return;
  errorEl.textContent = message;
  errorEl.hidden = false;
}

function loadTurnstileScript() {
  if (window.turnstile) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-turnstile]');
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Turnstile failed to load')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.dataset.turnstile = 'true';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Turnstile failed to load'));
    document.head.appendChild(script);
  });
}

function setupTurnstile(modal) {
  const { widgetEl, confirmBtn, errorEl } = modal;
  let widgetId = null;
  let verified = false;

  return loadTurnstileScript()
    .then(() => {
      widgetId = window.turnstile.render(widgetEl, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: 'dark',
        callback: () => {
          verified = true;
          confirmBtn.disabled = false;
          if (errorEl) errorEl.hidden = true;
        },
        'expired-callback': () => {
          verified = false;
          confirmBtn.disabled = true;
        },
        'error-callback': () => {
          verified = false;
          confirmBtn.disabled = true;
          showError(errorEl, 'Verification failed. Please try again.');
        },
      });

      return () => verified;
    })
    .catch(() => {
      widgetEl.innerHTML = '';
      return setupMathChallenge(modal);
    });
}

function setupMathChallenge(modal) {
  const { widgetEl, confirmBtn, errorEl } = modal;
  const a = Math.floor(Math.random() * 8) + 2;
  const b = Math.floor(Math.random() * 8) + 2;
  const answer = a + b;

  widgetEl.innerHTML = `
    <div class="verify-math">
      <label for="verify-math-input">What is ${a} + ${b}?</label>
      <input
        type="text"
        id="verify-math-input"
        inputmode="numeric"
        autocomplete="off"
        placeholder="Enter the answer"
      />
      <label class="verify-checkbox">
        <input type="checkbox" id="verify-human-check" />
        <span>I'm a real person, not a bot</span>
      </label>
    </div>
  `;

  const input = widgetEl.querySelector('#verify-math-input');
  const checkbox = widgetEl.querySelector('#verify-human-check');

  function validate() {
    const value = Number.parseInt(input.value.trim(), 10);
    const ok = value === answer && checkbox.checked;
    confirmBtn.disabled = !ok;
    if (errorEl) errorEl.hidden = true;
    return ok;
  }

  input.addEventListener('input', validate);
  checkbox.addEventListener('change', validate);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && validate()) {
      confirmBtn.click();
    }
  });

  return Promise.resolve(() => validate());
}

export function requestHumanVerification(options = {}) {
  return new Promise((resolve, reject) => {
    const modal = createModal(options);
    const { overlay, confirmBtn, cancelBtn, errorEl } = modal;

    let isVerified = () => false;

    const setup = TURNSTILE_SITE_KEY
      ? setupTurnstile(modal)
      : setupMathChallenge(modal);

    setup.then((checkFn) => {
      isVerified = checkFn;
      if (!TURNSTILE_SITE_KEY) {
        confirmBtn.disabled = true;
      }
    });

    cancelBtn.addEventListener('click', () => {
      closeModal(overlay);
      reject(new Error('cancelled'));
    });

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeModal(overlay);
        reject(new Error('cancelled'));
      }
    });

    confirmBtn.addEventListener('click', () => {
      if (!isVerified()) {
        showError(errorEl, 'Please complete the verification check first.');
        return;
      }
      closeModal(overlay);
      resolve();
    });
  });
}
