import { fetchPublishedWork, renderPublicWorkCard } from './portfolio-work.js';

function showWorkStatus(message, type = 'empty') {
  const statusEl = document.getElementById('work-status');
  if (!statusEl) return;
  statusEl.textContent = message;
  statusEl.hidden = false;
  statusEl.classList.toggle('work-status--error', type === 'error');
  statusEl.classList.toggle('work-status--empty', type === 'empty');
}

async function loadWorkGrid(grid) {
  const limit = parseInt(grid.dataset.workLimit || '0', 10);
  const isPreview = limit > 0;
  const statusEl = document.getElementById('work-status');

  if (!isPreview && statusEl) {
    grid.innerHTML = '<p class="work-loading">Loading projects...</p>';
  }

  const { items, error } = await fetchPublishedWork();

  if (error) {
    const missingTable =
      error.toLowerCase().includes('does not exist')
      || error.toLowerCase().includes('could not find the table')
      || error.toLowerCase().includes('schema cache');

    if (!isPreview) {
      grid.innerHTML = '';
      showWorkStatus(
        missingTable
          ? 'Portfolio is being set up. Check back soon for our latest projects.'
          : 'Could not load projects right now. Please try again later.',
        missingTable ? 'empty' : 'error',
      );
    }
    return;
  }

  if (!items.length) {
    if (!isPreview) {
      grid.innerHTML = '';
      showWorkStatus('No projects published yet. Check back soon.', 'empty');
    }
    return;
  }

  const visibleItems = isPreview ? items.slice(0, limit) : items;

  if (statusEl) statusEl.hidden = true;
  grid.innerHTML = visibleItems.map(renderPublicWorkCard).join('');

  grid.querySelectorAll('.reveal').forEach((el, index) => {
    el.style.transitionDelay = `${(index % 4) * 0.1}s`;
    requestAnimationFrame(() => el.classList.add('visible'));
  });

  document.dispatchEvent(new CustomEvent('work-portfolio:loaded', { detail: { grid } }));
}

async function initWorkPortfolio() {
  const grids = document.querySelectorAll('[data-work-grid]');
  if (!grids.length) return;

  await Promise.all([...grids].map(loadWorkGrid));
}

initWorkPortfolio();
