import { getStaffProfile, requireStaffSession, signOutStaff } from './staff-auth.js';
import {
  deleteConsultation,
  fetchConsultations,
  markConsultationRead,
  renderConsultationCard,
} from './consultations.js';
import {
  createWorkItem,
  deleteWorkItem,
  fetchAllWork,
  renderStaffWorkCard,
  uploadPortfolioImage,
} from './portfolio-work.js';
import './staff-background.js';

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatDateTime(value) {
  if (!value) return 'Just now';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Just now';
  return date.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function showConsultationsStatus(message, type = 'info') {
  const statusEl = document.getElementById('consultations-status');
  if (!statusEl) return;
  statusEl.textContent = message;
  statusEl.hidden = false;
  statusEl.classList.toggle('consultations-status--error', type === 'error');
  statusEl.classList.toggle('consultations-status--empty', type === 'empty');
}

function hideConsultationsStatus() {
  const statusEl = document.getElementById('consultations-status');
  if (statusEl) statusEl.hidden = true;
}

async function loadConsultations() {
  const listEl = document.getElementById('consultations-list');
  if (!listEl) return;

  listEl.innerHTML = '<p class="consultations-loading">Loading enquiries...</p>';

  const { consultations, error } = await fetchConsultations();

  if (error) {
    listEl.innerHTML = '';
    const missingTable =
      error.toLowerCase().includes('does not exist')
      || error.toLowerCase().includes('could not find the table')
      || error.toLowerCase().includes('schema cache');
    showConsultationsStatus(
      missingTable
        ? 'Contact consultations table not set up yet. Run supabase/setup-contact-consultations.sql in your Supabase SQL Editor.'
        : `Could not load enquiries: ${error}`,
      'error',
    );
    return;
  }

  hideConsultationsStatus();

  if (!consultations.length) {
    listEl.innerHTML = '';
    showConsultationsStatus('No enquiries yet. Submissions from the contact form will appear here.', 'empty');
    return;
  }

  listEl.innerHTML = consultations.map(renderConsultationCard).join('');

  bindConsultationActions(listEl);
}

function bindConsultationActions(listEl) {
  listEl.querySelectorAll('.consultation-mark-read').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const card = btn.closest('.consultation-card');
      const id = card?.dataset.id;
      const feedbackEl = card?.querySelector('.consultation-feedback');
      if (!id) return;

      btn.disabled = true;
      btn.textContent = 'Sending email...';

      const result = await markConsultationRead(id);

      if (result.error) {
        btn.disabled = false;
        btn.textContent = 'Mark as read & notify customer';
        if (feedbackEl) {
          feedbackEl.textContent = result.error;
          feedbackEl.className = 'consultation-feedback consultation-feedback--error';
          feedbackEl.hidden = false;
        }
        return;
      }

      if (card) {
        card.classList.remove('consultation-card--new');
        const badge = card.querySelector('.consultation-badge:not(.consultation-badge--sent)');
        if (badge) badge.remove();

        if (result.emailSent) {
          const badges = card.querySelector('.consultation-badges');
          if (badges && !card.querySelector('.consultation-badge--sent')) {
            badges.insertAdjacentHTML(
              'beforeend',
              '<span class="consultation-badge consultation-badge--sent">Customer emailed</span>',
            );
          }
        }

        btn.remove();

        if (feedbackEl) {
          if (result.emailSent) {
            feedbackEl.textContent = 'Customer notified — email sent with 3–5 business day timeline.';
            feedbackEl.className = 'consultation-feedback consultation-feedback--success';
          } else {
            feedbackEl.textContent = result.emailError
              || 'Marked as read, but the notification email could not be sent.';
            feedbackEl.className = 'consultation-feedback consultation-feedback--error';
          }
          feedbackEl.hidden = false;
        }
      }
    });
  });

  listEl.querySelectorAll('.consultation-delete').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const card = btn.closest('.consultation-card');
      const id = card?.dataset.id;
      const name = card?.dataset.name || 'this enquiry';
      if (!id) return;

      const confirmed = window.confirm(`Delete the enquiry from ${name}? This cannot be undone.`);
      if (!confirmed) return;

      btn.disabled = true;

      const result = await deleteConsultation(id);

      if (result.error) {
        btn.disabled = false;
        window.alert(`Could not delete enquiry: ${result.error}`);
        return;
      }

      card?.remove();

      const listEl = document.getElementById('consultations-list');
      if (listEl && !listEl.querySelector('.consultation-card')) {
        listEl.innerHTML = '';
        showConsultationsStatus('No enquiries yet. Submissions from the contact form will appear here.', 'empty');
      }
    });
  });
}

function showPortfolioStatus(message, type = 'info') {
  const statusEl = document.getElementById('portfolio-status');
  if (!statusEl) return;
  statusEl.textContent = message;
  statusEl.hidden = false;
  statusEl.classList.toggle('consultations-status--error', type === 'error');
  statusEl.classList.toggle('consultations-status--empty', type === 'empty');
}

function hidePortfolioStatus() {
  const statusEl = document.getElementById('portfolio-status');
  if (statusEl) statusEl.hidden = true;
}

function showPortfolioFormFeedback(message, type = 'error') {
  const feedbackEl = document.getElementById('portfolio-form-feedback');
  if (!feedbackEl) return;
  feedbackEl.textContent = message;
  feedbackEl.hidden = false;
  feedbackEl.classList.toggle('portfolio-form-feedback--success', type === 'success');
  feedbackEl.classList.toggle('portfolio-form-feedback--error', type === 'error');
}

function hidePortfolioFormFeedback() {
  const feedbackEl = document.getElementById('portfolio-form-feedback');
  if (feedbackEl) {
    feedbackEl.hidden = true;
    feedbackEl.classList.remove('portfolio-form-feedback--success', 'portfolio-form-feedback--error');
  }
}

async function loadPortfolioWork() {
  const listEl = document.getElementById('portfolio-list');
  if (!listEl) return;

  listEl.innerHTML = '<p class="consultations-loading">Loading projects...</p>';

  const { items, error } = await fetchAllWork();

  if (error) {
    listEl.innerHTML = '';
    const missingTable =
      error.toLowerCase().includes('does not exist')
      || error.toLowerCase().includes('could not find the table')
      || error.toLowerCase().includes('schema cache');
    showPortfolioStatus(
      missingTable
        ? 'Portfolio table not set up yet. Run supabase/setup-portfolio-work.sql in your Supabase SQL Editor.'
        : `Could not load projects: ${error}`,
      'error',
    );
    return;
  }

  hidePortfolioStatus();

  if (!items.length) {
    listEl.innerHTML = '';
    showPortfolioStatus('No projects yet. Add your first project using the form above.', 'empty');
    return;
  }

  listEl.innerHTML = items.map(renderStaffWorkCard).join('');
  bindPortfolioActions(listEl);
}

function bindPortfolioActions(listEl) {
  listEl.querySelectorAll('.portfolio-manage-delete').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const card = btn.closest('.portfolio-manage-card');
      const id = card?.dataset.id;
      const imagePath = card?.dataset.imagePath;
      const title = card?.querySelector('h3')?.textContent || 'this project';
      if (!id) return;

      const confirmed = window.confirm(`Delete "${title}"? It will be removed from the public website.`);
      if (!confirmed) return;

      btn.disabled = true;

      const deleteResult = await deleteWorkItem({ id, image_path: imagePath });

      if (deleteResult.error) {
        btn.disabled = false;
        window.alert(`Could not delete project: ${deleteResult.error}`);
        return;
      }

      card?.remove();

      const portfolioList = document.getElementById('portfolio-list');
      if (portfolioList && !portfolioList.querySelector('.portfolio-manage-card')) {
        portfolioList.innerHTML = '';
        showPortfolioStatus('No projects yet. Add your first project using the form above.', 'empty');
      }
    });
  });
}

function setupPortfolioForm() {
  const form = document.getElementById('portfolio-form');
  if (!form) return;

  const imageInput = document.getElementById('portfolio-image');
  const fileNameEl = document.getElementById('portfolio-file-name');

  if (imageInput && fileNameEl) {
    imageInput.addEventListener('change', () => {
      const file = imageInput.files?.[0];
      if (file) {
        fileNameEl.textContent = file.name;
        fileNameEl.classList.add('portfolio-file-drop-name--selected');
      } else {
        fileNameEl.textContent = 'No file chosen';
        fileNameEl.classList.remove('portfolio-file-drop-name--selected');
      }
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    hidePortfolioFormFeedback();

    const submitBtn = document.getElementById('portfolio-submit');
    const title = form.title?.value?.trim();
    const description = form.description?.value?.trim();
    const projectUrl = form.projectUrl?.value?.trim();
    const tag = form.tag?.value?.trim();
    const highlight = form.highlight?.value?.trim();
    const imageInput = form.image;
    const imageFile = imageInput?.files?.[0];

    if (!title || !description) {
      showPortfolioFormFeedback('Title and description are required.');
      return;
    }

    if (!imageFile) {
      showPortfolioFormFeedback('Please choose a project image.');
      return;
    }

    if (imageFile.size > 5 * 1024 * 1024) {
      showPortfolioFormFeedback('Image must be 5 MB or smaller.');
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Uploading... <span class="btn-arrow">→</span>';
    }

    const uploadResult = await uploadPortfolioImage(imageFile);

    if (uploadResult.error) {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Publish to website <span class="btn-arrow">→</span>';
      }
      showPortfolioFormFeedback(`Image upload failed: ${uploadResult.error}`);
      return;
    }

    const createResult = await createWorkItem({
      title,
      description,
      projectUrl,
      imagePath: uploadResult.path,
      tag,
      highlight,
    });

    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Publish to website <span class="btn-arrow">→</span>';
    }

    if (createResult.error) {
      showPortfolioFormFeedback(`Could not save project: ${createResult.error}`);
      return;
    }

    form.reset();
    if (fileNameEl) {
      fileNameEl.textContent = 'No file chosen';
      fileNameEl.classList.remove('portfolio-file-drop-name--selected');
    }
    showPortfolioFormFeedback('Project published — it is now live on the Our Work page.', 'success');
    await loadPortfolioWork();
  });
}

function setupPortfolioModal() {
  const modal = document.getElementById('portfolio-modal');
  const openBtn = document.getElementById('open-portfolio-modal');
  if (!modal || !openBtn) return;

  const dialog = modal.querySelector('.portfolio-modal-dialog');
  let lastFocused = null;

  function openModal() {
    lastFocused = document.activeElement;
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('portfolio-modal-open');
    loadPortfolioWork();
    const closeBtn = modal.querySelector('.portfolio-modal-close');
    closeBtn?.focus();
  }

  function closeModal() {
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('portfolio-modal-open');
    hidePortfolioFormFeedback();
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  openBtn.addEventListener('click', openModal);

  modal.querySelectorAll('[data-portfolio-close]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  modal.addEventListener('click', (event) => {
    if (event.target === modal.querySelector('.portfolio-modal-overlay')) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (modal.hidden) return;

    if (event.key === 'Escape') {
      closeModal();
      return;
    }

    if (event.key === 'Tab' && dialog) {
      const focusable = dialog.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const items = [...focusable].filter((el) => el.offsetParent !== null);
      if (!items.length) return;

      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

function setupStaffReveals() {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -30px 0px' },
  );

  document.querySelectorAll('.staff-hero, .staff-panel, .staff-account-panel, .staff-notice').forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${Math.min(i * 0.08, 0.32)}s`;
    revealObserver.observe(el);
  });
}

async function initStaffPage() {
  const session = await requireStaffSession();
  if (!session) return;

  const profile = await getStaffProfile();

  setText('staff-greeting', getTimeGreeting());
  setText('staff-welcome', profile?.displayName ? `Welcome back, ${profile.displayName}` : 'Welcome back');
  setText('staff-user-email', profile?.email || '');
  setText('staff-display-name', profile?.displayName || '—');
  setText('staff-account-email', profile?.email || '—');
  setText('staff-member-since', formatDate(profile?.createdAt));
  setText('staff-login-time', `Signed in ${formatDateTime(profile?.lastSignIn)}`);

  await loadConsultations();
  setupPortfolioForm();
  setupPortfolioModal();
  setupStaffReveals();

  const logoutBtn = document.getElementById('staff-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      logoutBtn.disabled = true;
      await signOutStaff();
      window.location.href = '/login.html';
    });
  }
}

initStaffPage();
