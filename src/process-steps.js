const processStepsContainer = document.getElementById('process-steps');
const processPanel = document.getElementById('process-panel');
const processSteps = document.querySelectorAll('.process-step');
const panelContents = document.querySelectorAll('.process-panel-content');
const panelTrack = document.querySelector('.process-panel-track');
const header = document.getElementById('header');

let activeStep = null;

function setPanelHeight() {
  if (!processPanel || !panelTrack) return;

  if (!processPanel.classList.contains('is-open')) {
    processPanel.style.height = '0px';
    return;
  }

  const height = panelTrack.scrollHeight;
  processPanel.style.height = `${height}px`;
}

function closeProcessPanel() {
  if (!processPanel) return;

  processPanel.classList.remove('is-open');
  processPanel.style.height = '0px';
  processStepsContainer?.classList.remove('has-selection');

  processSteps.forEach((step) => {
    step.classList.remove('is-active');
    step.setAttribute('aria-expanded', 'false');
  });

  panelContents.forEach((panel) => panel.classList.remove('is-active'));
  activeStep = null;
}

function openProcessPanel(stepId) {
  if (!processPanel || !processStepsContainer) return;

  const stepBtn = document.querySelector(`.process-step[data-step="${stepId}"]`);
  const panel = document.querySelector(`.process-panel-content[data-panel="${stepId}"]`);
  if (!stepBtn || !panel) return;

  if (activeStep === stepId && processPanel.classList.contains('is-open')) {
    closeProcessPanel();
    return;
  }

  const wasOpen = processPanel.classList.contains('is-open');

  processSteps.forEach((step) => {
    step.classList.remove('is-active');
    step.setAttribute('aria-expanded', 'false');
  });

  panelContents.forEach((content) => content.classList.remove('is-active'));

  stepBtn.classList.add('is-active');
  stepBtn.setAttribute('aria-expanded', 'true');
  panel.classList.add('is-active');

  processStepsContainer.classList.add('has-selection');
  processPanel.classList.add('is-open');
  activeStep = stepId;

  requestAnimationFrame(() => {
    setPanelHeight();

    if (!wasOpen) {
      setTimeout(() => {
        const offset = header ? header.offsetHeight + 20 : 20;
        const panelTop = processPanel.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: panelTop, behavior: 'smooth' });
      }, 250);
    }
  });
}

if (processStepsContainer && processPanel) {
  processSteps.forEach((step) => {
    step.addEventListener('click', () => {
      openProcessPanel(step.dataset.step);
    });
  });

  document.querySelectorAll('.process-panel-close').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeProcessPanel();
    });
  });

  window.addEventListener('resize', setPanelHeight);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && processPanel.classList.contains('is-open')) {
      closeProcessPanel();
    }
  });
}
