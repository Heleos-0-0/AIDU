import { MAINTENANCE_MODE } from './maintenance-mode.js';
import './maintenance-screen.js';
import { submitContactConsultation } from './contact-form.js';
import { requestHumanVerification } from './human-verify.js';

if (!MAINTENANCE_MODE) {
  if (document.getElementById('hero-canvas')) {
    import('./hero-background.js');
  }

  if (document.getElementById('process-canvas')) {
    import('./process-background.js');
  }

  if (document.getElementById('services-canvas')) {
    import('./services-background.js');
  }

  import('./process-steps.js');
  import('./help-bot.js');
  import('./staff-auth.js').then(({ setupStaffLoginLinks }) => setupStaffLoginLinks());

  if (document.querySelector('[data-work-grid]')) {
    import('./work-portfolio.js');
  }

const header = document.getElementById('header');
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
const contactForm = document.getElementById('contact-form');
const scrollProgress = document.querySelector('.scroll-progress');

if (header) {
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 20);

    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
      scrollProgress.style.width = `${progress}%`;
    }
  }, { passive: true });
}

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    document.body.classList.toggle('nav-open', isOpen);
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('nav-open');
    });
  });
}

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const targetId = anchor.getAttribute('href');
    if (targetId === '#') return;

    const target = document.querySelector(targetId);
    if (!target) return;

    e.preventDefault();
    const offset = header ? header.offsetHeight + 16 : 0;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalHtml = submitBtn.innerHTML;

    const formData = new FormData(contactForm);
    const name = formData.get('name')?.toString().trim() || '';
    const email = formData.get('email')?.toString().trim() || '';
    const company = formData.get('company')?.toString().trim() || '';
    const message = formData.get('message')?.toString().trim() || '';

    try {
      await requestHumanVerification({
        subtitle: 'Complete this quick check so we know you\'re a real person before sending your message.',
        confirmText: 'Send message',
      });
    } catch {
      return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="btn-spinner"></span> Sending...';

    const result = await submitContactConsultation({ name, email, company, message });

    if (result.error) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalHtml;
      const existingError = contactForm.querySelector('.contact-form-error');
      if (existingError) existingError.remove();
      const errorNote = document.createElement('p');
      errorNote.className = 'login-message login-error contact-form-error';
      errorNote.textContent = 'Could not send your message right now. Please email AiDu@info.org directly.';
      contactForm.appendChild(errorNote);
      return;
    }

    contactForm.innerHTML = `
      <div class="form-success reveal visible">
        <div class="form-success-icon">✓</div>
        <h3>Thanks, ${name}!</h3>
        <p>We've received your message and will get back to you as soon as we can — support is available 12pm–6pm daily.</p>
      </div>
    `;
  });
}

function setupGmailComposeLinks() {
  document.querySelectorAll('.gmail-compose-link').forEach((link) => {
    link.addEventListener('click', async (e) => {
      e.preventDefault();
      const gmailUrl = link.getAttribute('href');
      if (!gmailUrl) return;

      try {
        await requestHumanVerification({
          subtitle: 'Complete this quick check before opening email — it helps us block bots.',
          confirmText: 'Open email',
        });
      } catch {
        return;
      }

      window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    });
  });
}

setupGmailComposeLinks();

function animateCounter(el, target, suffix = '') {
  const duration = 1800;
  const start = performance.now();
  const isPercent = suffix === '%';

  function update(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(eased * target);
    el.textContent = isPercent ? `${value}%` : `${value}${suffix}`;
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

const statObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || entry.target.dataset.counted) return;
      entry.target.dataset.counted = 'true';

      const value = entry.target.dataset.value;
      if (value === '12–6pm' || value.includes('/')) return;

      const el = entry.target;
      const num = parseInt(value, 10);
      const suffix = value.includes('+') ? '+' : value.includes('%') ? '%' : '';
      el.textContent = suffix === '%' ? '0%' : `0${suffix}`;
      animateCounter(el, num, suffix);
    });
  },
  { threshold: 0.5 }
);

document.querySelectorAll('.stat-value').forEach((el) => {
  el.dataset.value = el.textContent.trim();
  statObserver.observe(el);
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

const revealSelectors = [
  '.section-header',
  '.service-card',
  '.pricing-card',
  '.pricing-info',
  '.pricing-custom',
  '.process-step',
  '.work-card',
  '.cta-card',
  '.stat',
  '.services-preview-card',
  '.work-teaser',
  '.work-page-cta-card',
  '.page-hero-content',
  '.footer-top',
  '.trust-strip',
].join(', ');

document.querySelectorAll(revealSelectors).forEach((el, i) => {
  el.classList.add('reveal');
    if (
      el.classList.contains('service-card') ||
      el.classList.contains('pricing-card') ||
      el.classList.contains('process-step') ||
      el.classList.contains('work-card') ||
      el.classList.contains('services-preview-card') ||
      el.classList.contains('stat')
    ) {
      const statIndex = el.classList.contains('stat')
        ? Array.from(el.parentElement?.children || []).indexOf(el)
        : i % 4;
      el.style.transitionDelay = `${statIndex * 0.1}s`;
    }
  revealObserver.observe(el);
});

const sectionIds = ['services', 'process', 'work', 'contact'];
const navSectionLinks = document.querySelectorAll('.nav-links a[href^="#"]');

if (navSectionLinks.length && sectionIds.some((id) => document.getElementById(id))) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navSectionLinks.forEach((link) => {
          const href = link.getAttribute('href');
          link.classList.toggle('nav-active', href === `#${id}`);
        });
      });
    },
    { rootMargin: '-40% 0px -55% 0px', threshold: 0 }
  );

  sectionIds.forEach((id) => {
    const section = document.getElementById(id);
    if (section) sectionObserver.observe(section);
  });
}

document.querySelectorAll('.btn').forEach((btn) => {
  btn.addEventListener('mousedown', (e) => {
    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'btn-ripple';
    ripple.style.left = `${e.clientX - rect.left}px`;
    ripple.style.top = `${e.clientY - rect.top}px`;
    btn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });
});

document.addEventListener('work-portfolio:loaded', (event) => {
  const grid = event.detail?.grid;
  if (!grid || grid.id === 'work-grid-preview') return;

  grid.querySelectorAll('.work-card').forEach((card) => {
    if (card.querySelector('a.work-card-link')) return;
    card.style.cursor = 'default';
  });
});

const homepageWorkGrid = document.getElementById('work-grid-preview');
if (homepageWorkGrid) {
  document.addEventListener('work-portfolio:loaded', (event) => {
    if (event.detail?.grid !== homepageWorkGrid) return;

    homepageWorkGrid.querySelectorAll('.work-card').forEach((card) => {
      if (card.dataset.previewBound) return;
      card.dataset.previewBound = 'true';
      card.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        window.location.href = '/our-work.html';
      });
    });
  });

  homepageWorkGrid.querySelectorAll('.work-card').forEach((card) => {
    card.dataset.previewBound = 'true';
    card.addEventListener('click', () => {
      window.location.href = '/our-work.html';
    });
  });
}

document.querySelectorAll('.work-card').forEach((card) => {
  if (homepageWorkGrid?.contains(card)) return;
  if (document.getElementById('work-grid')?.contains(card)) return;

  card.addEventListener('click', () => {
    const contact = document.getElementById('contact');
    if (!contact) return;
    const offset = header ? header.offsetHeight + 16 : 0;
    const top = contact.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

function setupTrustStrip() {
  const marquee = document.querySelector('.trust-strip-marquee');
  const firstSet = marquee?.querySelector('.trust-strip-set');
  if (!marquee || !firstSet) return;

  while (marquee.children.length > 1) {
    marquee.lastElementChild?.remove();
  }

  const minWidth = window.innerWidth * 2;

  do {
    const clone = firstSet.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    marquee.appendChild(clone);
  } while (marquee.children.length < 2 || marquee.scrollWidth < minWidth);

  const setCount = marquee.children.length;
  marquee.style.setProperty('--marquee-step', `-${100 / setCount}%`);
}

  setupTrustStrip();
  window.addEventListener('resize', setupTrustStrip);
}
