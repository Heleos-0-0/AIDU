const canvas = document.getElementById('services-canvas');
const servicesBg = document.querySelector('.services-page-bg');
const servicesPage = document.querySelector('.services-page');

if (canvas && servicesPage) {
  const ctx = canvas.getContext('2d');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ACCENT = { r: 0, g: 209, b: 178 };
  const GLYPH_COUNT = prefersReducedMotion ? 6 : 14;
  const GLYPHS = ['{ }', '</>', 'API', '0x', 'npm', 'git', 'CSS', 'JS', '01', '{}', '=>', 'SQL', 'UI', 'UX'];
  const MOUSE_RADIUS = 220;

  let width = 0;
  let height = 0;
  let glyphs = [];
  let trail = [];
  let ripples = [];
  let animId = null;
  let startTime = performance.now();

  const mouse = {
    x: -1000,
    y: -1000,
    active: false,
    vx: 0,
    vy: 0,
    speed: 0,
  };

  class TechGlyph {
    constructor() {
      this.reset();
      this.y = Math.random() * height;
    }

    reset() {
      this.text = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.speed = 0.15 + Math.random() * 0.25;
      this.alpha = 0.04 + Math.random() * 0.06;
      this.size = 10 + Math.random() * 6;
      this.drift = (Math.random() - 0.5) * 0.08;
    }

    update() {
      if (prefersReducedMotion) return;

      if (mouse.active) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < MOUSE_RADIUS && dist > 0) {
          const push = ((MOUSE_RADIUS - dist) / MOUSE_RADIUS) * 0.4;
          this.x += (dx / dist) * push;
          this.y += (dy / dist) * push;
        }
      }

      this.y -= this.speed;
      this.x += this.drift;
      if (this.y < -20) this.reset();
      if (this.x < -40) this.x = width + 20;
      if (this.x > width + 40) this.x = -20;
    }

    draw() {
      let alpha = this.alpha;
      if (mouse.active) {
        const dist = Math.hypot(this.x - mouse.x, this.y - mouse.y);
        if (dist < MOUSE_RADIUS) {
          alpha += ((MOUSE_RADIUS - dist) / MOUSE_RADIUS) * 0.12;
        }
      }

      ctx.font = `500 ${this.size}px Inter, system-ui, sans-serif`;
      ctx.fillStyle = `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, ${alpha})`;
      ctx.fillText(this.text, this.x, this.y);
    }
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    if (glyphs.length === 0) {
      glyphs = Array.from({ length: GLYPH_COUNT }, () => new TechGlyph());
    } else {
      glyphs.forEach((glyph) => glyph.reset());
    }
  }

  function setMouseCssVars() {
    if (!servicesBg) return;
    const pctX = (mouse.x / width) * 100;
    const pctY = (mouse.y / height) * 100;
    servicesBg.style.setProperty('--mouse-x', `${pctX}%`);
    servicesBg.style.setProperty('--mouse-y', `${pctY}%`);
    servicesBg.style.setProperty('--mouse-active', mouse.active ? '1' : '0');
    servicesBg.style.setProperty('--mouse-speed', String(Math.min(mouse.speed, 30)));
  }

  function updateMouse(clientX, clientY) {
    mouse.vx = clientX - mouse.x;
    mouse.vy = clientY - mouse.y;
    mouse.speed = Math.hypot(mouse.vx, mouse.vy);
    mouse.x = clientX;
    mouse.y = clientY;
    mouse.active = true;

    setMouseCssVars();

    if (!prefersReducedMotion && mouse.speed > 2) {
      trail.push({ x: clientX, y: clientY, life: 1 });
      if (trail.length > 28) trail.shift();

      if (mouse.speed > 8) {
        ripples.push({ x: clientX, y: clientY, radius: 0, maxRadius: 50 + mouse.speed * 2, life: 1 });
      }
    }
  }

  function clearMouse() {
    mouse.active = false;
    mouse.x = -1000;
    mouse.y = -1000;
    mouse.speed = 0;
    setMouseCssVars();
  }

  function drawHexGrid(t) {
    const hexSize = 42;
    const hexH = hexSize * Math.sqrt(3);
    const offsetX = mouse.active ? (mouse.x / width - 0.5) * 18 : 0;
    const offsetY = mouse.active ? (mouse.y / height - 0.5) * 18 : 0;

    for (let row = -1; row < height / hexH + 1; row++) {
      for (let col = -1; col < width / hexSize + 1; col++) {
        const cx = col * hexSize * 1.5 + offsetX + (row % 2 === 0 ? 0 : hexSize * 0.75);
        const cy = row * hexH * 0.5 + hexH * 0.25 + offsetY;
        const pulse = 0.02 + Math.sin(t * 0.4 + col * 0.3 + row * 0.2) * 0.01;
        let alpha = pulse;

        if (mouse.active) {
          const dist = Math.hypot(cx - mouse.x, cy - mouse.y);
          if (dist < 140) alpha += (1 - dist / 140) * 0.14;
        }

        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const angle = (Math.PI / 3) * i - Math.PI / 6;
          const x = cx + Math.cos(angle) * (hexSize * 0.45);
          const y = cy + Math.sin(angle) * (hexSize * 0.45);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }

  function drawCursorGlow() {
    if (!mouse.active) return;

    const gradient = ctx.createRadialGradient(
      mouse.x, mouse.y, 0,
      mouse.x, mouse.y, MOUSE_RADIUS
    );
    gradient.addColorStop(0, `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, 0.16)`);
    gradient.addColorStop(0.35, `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, 0.06)`);
    gradient.addColorStop(1, 'rgba(0, 209, 178, 0)');

    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, MOUSE_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    const ringSize = 14 + Math.min(mouse.speed * 0.6, 24);
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, ringSize, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, 0.55)`;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fill();
  }

  function drawTrail() {
    trail = trail.filter((point) => {
      point.life -= 0.055;
      return point.life > 0;
    });

    if (trail.length < 2) return;

    ctx.beginPath();
    ctx.moveTo(trail[0].x, trail[0].y);
    for (let i = 1; i < trail.length; i++) {
      ctx.lineTo(trail[i].x, trail[i].y);
    }
    ctx.strokeStyle = `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, 0.3)`;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.stroke();

    trail.forEach((point) => {
      ctx.beginPath();
      ctx.arc(point.x, point.y, 3 * point.life, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, ${point.life * 0.5})`;
      ctx.fill();
    });
  }

  function drawRipples() {
    ripples = ripples.filter((ripple) => {
      ripple.radius += 2.8;
      ripple.life -= 0.03;
      if (ripple.life <= 0 || ripple.radius > ripple.maxRadius) return false;

      ctx.beginPath();
      ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, ${ripple.life * 0.45})`;
      ctx.lineWidth = 2;
      ctx.stroke();
      return true;
    });
  }

  function draw() {
    const t = (performance.now() - startTime) * 0.001;
    ctx.clearRect(0, 0, width, height);

    drawHexGrid(t);
    drawCursorGlow();

    glyphs.forEach((glyph) => {
      glyph.update();
      glyph.draw();
    });

    drawTrail();
    drawRipples();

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
