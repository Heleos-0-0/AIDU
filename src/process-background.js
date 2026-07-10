const canvas = document.getElementById('process-canvas');
const processBg = document.querySelector('.process-bg');
const processSection = document.querySelector('.process');

if (canvas && processSection) {
  const ctx = canvas.getContext('2d');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ACCENT = { r: 0, g: 209, b: 178 };
  const ORB_COUNT = prefersReducedMotion ? 4 : 7;

  let width = 0;
  let height = 0;
  let orbs = [];
  let isVisible = false;
  let animId = null;
  let startTime = performance.now();

  class FlowOrb {
    constructor(seed = 0) {
      this.seed = seed;
      this.reset();
    }

    reset() {
      const spread = this.seed / ORB_COUNT;
      this.baseX = width * (0.15 + spread * 0.7);
      this.baseY = height * (0.25 + (this.seed % 3) * 0.2);
      this.radius = 70 + (this.seed % 4) * 35 + Math.random() * 40;
      this.driftX = 60 + (this.seed % 3) * 40;
      this.driftY = 50 + (this.seed % 2) * 35;
      this.speedX = 0.18 + (this.seed % 5) * 0.06;
      this.speedY = 0.14 + (this.seed % 4) * 0.05;
      this.phaseX = this.seed * 1.7;
      this.phaseY = this.seed * 2.3;
      this.alpha = 0.05 + (this.seed % 3) * 0.025;
      this.pulseSpeed = 0.35 + (this.seed % 3) * 0.1;
      this.pulsePhase = this.seed * 0.9;
      this.x = this.baseX;
      this.y = this.baseY;
    }

    update(t) {
      this.x = this.baseX + Math.sin(t * this.speedX + this.phaseX) * this.driftX;
      this.y = this.baseY + Math.cos(t * this.speedY + this.phaseY) * this.driftY;
      this.breath = 0.65 + Math.sin(t * this.pulseSpeed + this.pulsePhase) * 0.35;
      this.currentRadius = this.radius * (0.9 + this.breath * 0.15);
      this.currentAlpha = this.alpha * this.breath;
    }

    draw() {
      const gradient = ctx.createRadialGradient(
        this.x, this.y, 0,
        this.x, this.y, this.currentRadius
      );
      gradient.addColorStop(0, `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, ${this.currentAlpha * 1.4})`);
      gradient.addColorStop(0.35, `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, ${this.currentAlpha * 0.7})`);
      gradient.addColorStop(0.7, `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, ${this.currentAlpha * 0.2})`);
      gradient.addColorStop(1, 'rgba(0, 209, 178, 0)');

      ctx.beginPath();
      ctx.arc(this.x, this.y, this.currentRadius, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
    }
  }

  function resize() {
    width = processSection.offsetWidth;
    height = processSection.offsetHeight;
    canvas.width = width;
    canvas.height = height;

    if (orbs.length === 0) {
      orbs = Array.from({ length: ORB_COUNT }, (_, i) => new FlowOrb(i));
    } else {
      orbs.forEach((orb) => orb.reset());
    }
  }

  function drawAmbientGlow() {
    const gradient = ctx.createRadialGradient(
      width * 0.5, height * 0.55, 0,
      width * 0.5, height * 0.55, Math.max(width, height) * 0.45
    );
    gradient.addColorStop(0, 'rgba(0, 209, 178, 0.04)');
    gradient.addColorStop(0.5, 'rgba(0, 209, 178, 0.015)');
    gradient.addColorStop(1, 'rgba(0, 209, 178, 0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  function drawConnections(t) {
    for (let i = 0; i < orbs.length; i++) {
      for (let j = i + 1; j < orbs.length; j++) {
        const a = orbs[i];
        const b = orbs[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        const maxDist = (a.currentRadius + b.currentRadius) * 1.1;

        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.08;
          const midX = (a.x + b.x) / 2;
          const midY = (a.y + b.y) / 2;
          const bulge = Math.sin(t * 0.4 + i + j) * 30;

          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.quadraticCurveTo(midX, midY + bulge, b.x, b.y);
          ctx.strokeStyle = `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, ${alpha})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
    }
  }

  function animate(now) {
    if (!isVisible) {
      animId = null;
      return;
    }

    const t = (now - startTime) / 1000;
    const flow = 0.5 + Math.sin(t * 0.3) * 0.15;

    if (processBg) {
      processBg.style.setProperty('--flow', flow.toFixed(3));
    }

    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'source-over';

    drawAmbientGlow();

    if (!prefersReducedMotion) {
      orbs.forEach((orb) => {
        orb.update(t);
      });

      ctx.globalCompositeOperation = 'lighter';
      orbs.forEach((orb) => orb.draw());
      ctx.globalCompositeOperation = 'source-over';
      drawConnections(t);
    } else {
      orbs.forEach((orb) => {
        orb.update(0);
        orb.draw();
      });
    }

    animId = requestAnimationFrame(animate);
  }

  function startAnimation() {
    if (!animId) {
      startTime = performance.now();
      animId = requestAnimationFrame(animate);
    }
  }

  function stopAnimation() {
    if (animId) {
      cancelAnimationFrame(animId);
      animId = null;
    }
  }

  const visibilityObserver = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0].isIntersecting;
      if (isVisible) {
        resize();
        startAnimation();
      } else {
        stopAnimation();
      }
    },
    { threshold: 0.05 }
  );

  visibilityObserver.observe(processSection);
  window.addEventListener('resize', resize);

  resize();
  isVisible = true;
  startAnimation();
}
