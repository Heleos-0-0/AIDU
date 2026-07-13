const canvas = document.getElementById('staff-canvas');
const staffBg = document.querySelector('.staff-page-bg');
const staffPage = document.querySelector('.staff-page');

if (canvas && staffPage) {
  const ctx = canvas.getContext('2d');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ACCENT = { r: 0, g: 209, b: 178 };
  const ACCENT_2 = { r: 0, g: 140, b: 160 };
  const BOKEH_COUNT = prefersReducedMotion ? 8 : 16;
  const SPARKLE_COUNT = prefersReducedMotion ? 30 : 70;

  let width = 0;
  let height = 0;
  let bokeh = [];
  let sparkles = [];
  let animId = null;
  let startTime = performance.now();

  const mouse = {
    x: -1000,
    y: -1000,
    active: false,
    normX: 0.5,
    normY: 0.5,
  };

  class BokehOrb {
    constructor() {
      this.depth = 0.3 + Math.random() * 0.7;
      this.reset();
    }

    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.radius = (50 + Math.random() * 110) * this.depth;
      this.vx = (Math.random() - 0.5) * 0.08 * this.depth;
      this.vy = (Math.random() - 0.5) * 0.06 * this.depth;
      this.alpha = 0.035 + Math.random() * 0.055;
      this.phase = Math.random() * Math.PI * 2;
      this.warm = Math.random() > 0.65;
    }

    update(t) {
      if (prefersReducedMotion) return;

      this.x += this.vx + Math.sin(t * 0.15 + this.phase) * 0.12;
      this.y += this.vy + Math.cos(t * 0.12 + this.phase) * 0.1;

      if (mouse.active) {
        const parallax = (1 - this.depth) * 28;
        this.x += (mouse.normX - 0.5) * parallax * 0.002;
        this.y += (mouse.normY - 0.5) * parallax * 0.002;
      }

      if (this.x < -this.radius) this.x = width + this.radius;
      if (this.x > width + this.radius) this.x = -this.radius;
      if (this.y < -this.radius) this.y = height + this.radius;
      if (this.y > height + this.radius) this.y = -this.radius;
    }

    draw(t) {
      const breathe = 0.85 + Math.sin(t * 0.5 + this.phase) * 0.15;
      let alpha = this.alpha * breathe;
      const r = this.radius * breathe;

      if (mouse.active) {
        const dist = Math.hypot(this.x - mouse.x, this.y - mouse.y);
        if (dist < 280) {
          alpha += ((280 - dist) / 280) * 0.06;
        }
      }

      const color = this.warm ? ACCENT : ACCENT_2;
      const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, r);
      gradient.addColorStop(0, `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha * 1.4})`);
      gradient.addColorStop(0.35, `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha * 0.5})`);
      gradient.addColorStop(1, `rgba(${color.r}, ${color.g}, ${color.b}, 0)`);

      ctx.beginPath();
      ctx.arc(this.x, this.y, r, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
    }
  }

  class Sparkle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.size = 0.6 + Math.random() * 1.4;
      this.phase = Math.random() * Math.PI * 2;
      this.speed = 0.4 + Math.random() * 0.8;
      this.alpha = 0.15 + Math.random() * 0.25;
    }

    draw(t) {
      const twinkle = 0.4 + Math.sin(t * this.speed + this.phase) * 0.6;
      const alpha = this.alpha * twinkle;

      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(220, 255, 250, ${alpha})`;
      ctx.fill();

      if (twinkle > 0.85) {
        ctx.beginPath();
        ctx.moveTo(this.x - this.size * 3, this.y);
        ctx.lineTo(this.x + this.size * 3, this.y);
        ctx.moveTo(this.x, this.y - this.size * 3);
        ctx.lineTo(this.x, this.y + this.size * 3);
        ctx.strokeStyle = `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, ${alpha * 0.5})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    if (bokeh.length === 0) {
      bokeh = Array.from({ length: BOKEH_COUNT }, () => new BokehOrb());
      sparkles = Array.from({ length: SPARKLE_COUNT }, () => new Sparkle());
    } else {
      bokeh.forEach((orb) => orb.reset());
      sparkles.forEach((sparkle) => sparkle.reset());
    }
  }

  function setMouseCssVars() {
    if (!staffBg) return;
    staffBg.style.setProperty('--mouse-x', `${mouse.normX * 100}%`);
    staffBg.style.setProperty('--mouse-y', `${mouse.normY * 100}%`);
    staffBg.style.setProperty('--mouse-active', mouse.active ? '1' : '0');
  }

  function updateMouse(clientX, clientY) {
    mouse.x = clientX;
    mouse.y = clientY;
    mouse.normX = clientX / width;
    mouse.normY = clientY / height;
    mouse.active = true;
    setMouseCssVars();
  }

  function clearMouse() {
    mouse.active = false;
    mouse.x = -1000;
    mouse.y = -1000;
    setMouseCssVars();
  }

  function drawAuroraBands(t) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const bands = [
      { y: height * 0.22, amp: 55, speed: 0.22, phase: 0, alpha: 0.045 },
      { y: height * 0.48, amp: 70, speed: 0.18, phase: 1.8, alpha: 0.035 },
      { y: height * 0.72, amp: 45, speed: 0.25, phase: 3.2, alpha: 0.03 },
    ];

    bands.forEach((band) => {
      ctx.beginPath();
      for (let x = -20; x <= width + 20; x += 6) {
        const wave = Math.sin(x * 0.003 + t * band.speed + band.phase) * band.amp
          + Math.sin(x * 0.007 + t * band.speed * 0.6) * (band.amp * 0.35);
        const y = band.y + wave;
        if (x === -20) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.lineTo(width + 20, height + 40);
      ctx.lineTo(-20, height + 40);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, band.y - band.amp * 2, 0, band.y + band.amp * 3);
      grad.addColorStop(0, 'rgba(0, 209, 178, 0)');
      grad.addColorStop(0.35, `rgba(0, 209, 178, ${band.alpha})`);
      grad.addColorStop(0.55, `rgba(0, 160, 180, ${band.alpha * 0.7})`);
      grad.addColorStop(1, 'rgba(0, 209, 178, 0)');
      ctx.fillStyle = grad;
      ctx.fill();
    });

    ctx.restore();
  }

  function drawLightBeams(t) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    for (let i = 0; i < 4; i++) {
      const offset = (t * 18 + i * (width / 4)) % (width + 400) - 200;
      const grad = ctx.createLinearGradient(offset, 0, offset + 180, height);
      grad.addColorStop(0, 'rgba(0, 209, 178, 0)');
      grad.addColorStop(0.45, `rgba(0, 209, 178, ${0.018 + i * 0.004})`);
      grad.addColorStop(1, 'rgba(0, 209, 178, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(offset, 0, 180, height);
    }

    ctx.restore();
  }

  function drawCursorBloom() {
    if (!mouse.active) return;

    const bloom = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 220);
    bloom.addColorStop(0, 'rgba(0, 209, 178, 0.09)');
    bloom.addColorStop(0.35, 'rgba(0, 209, 178, 0.03)');
    bloom.addColorStop(1, 'rgba(0, 209, 178, 0)');

    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, 220, 0, Math.PI * 2);
    ctx.fillStyle = bloom;
    ctx.fill();
  }

  function draw() {
    const t = (performance.now() - startTime) * 0.001;

    ctx.clearRect(0, 0, width, height);

    drawLightBeams(t);
    drawAuroraBands(t);

    bokeh.forEach((orb) => {
      orb.update(t);
      orb.draw(t);
    });

    sparkles.forEach((sparkle) => sparkle.draw(t));

    drawCursorBloom();

    animId = requestAnimationFrame(draw);
  }

  resize();
  draw();

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', (e) => updateMouse(e.clientX, e.clientY), { passive: true });
  window.addEventListener('mouseleave', clearMouse);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(animId);
    } else {
      startTime = performance.now();
      draw();
    }
  });
}
