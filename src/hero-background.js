const canvas = document.getElementById('hero-canvas');
const heroBg = document.querySelector('.hero-bg');
const heroSection = document.querySelector('.hero');

if (canvas) {
  const ctx = canvas.getContext('2d');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let particles = [];
  let pulses = [];
  let ripples = [];
  let trail = [];

  const mouse = {
    x: -1000,
    y: -1000,
    px: -1000,
    py: -1000,
    active: false,
    vx: 0,
    vy: 0,
    speed: 0,
  };

  const ACCENT = { r: 0, g: 209, b: 178 };
  const CONNECTION_DIST = 150;
  const MOUSE_RADIUS = 200;
  const PARTICLE_COUNT = prefersReducedMotion ? 40 : 90;

  class Particle {
    constructor() {
      this.reset();
      this.x = Math.random() * width;
      this.y = Math.random() * height;
    }

    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.5;
      this.vy = (Math.random() - 0.5) * 0.5;
      this.baseRadius = Math.random() * 2 + 1.5;
      this.radius = this.baseRadius;
      this.isHub = Math.random() < 0.12;
      this.pulse = Math.random() * Math.PI * 2;
    }

    update() {
      this.pulse += 0.025;
      this.radius = this.baseRadius;

      if (mouse.active) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.hypot(dx, dy);

        if (dist < MOUSE_RADIUS && dist > 0) {
          const norm = (MOUSE_RADIUS - dist) / MOUSE_RADIUS;
          const force = norm * norm * 0.12;
          const dragBoost = 1 + Math.min(mouse.speed * 0.08, 2);

          this.vx += (dx / dist) * force * dragBoost;
          this.vy += (dy / dist) * force * dragBoost;

          const swirl = norm * 0.04 * dragBoost;
          this.vx += (-dy / dist) * swirl;
          this.vy += (dx / dist) * swirl;

          this.radius = this.baseRadius * (1 + norm * 1.2);
        }
      }

      this.x += this.vx;
      this.y += this.vy;
      this.vx *= 0.94;
      this.vy *= 0.94;

      if (this.x < 0) { this.x = 0; this.vx *= -0.5; }
      if (this.x > width) { this.x = width; this.vx *= -0.5; }
      if (this.y < 0) { this.y = 0; this.vy *= -0.5; }
      if (this.y > height) { this.y = height; this.vy *= -0.5; }
    }

    draw() {
      const nearMouse = mouse.active && Math.hypot(this.x - mouse.x, this.y - mouse.y) < MOUSE_RADIUS;
      const glow = this.isHub
        ? 0.6 + Math.sin(this.pulse) * 0.3
        : nearMouse
          ? 0.55 + Math.sin(this.pulse) * 0.2
          : 0.35 + Math.sin(this.pulse) * 0.15;
      const r = this.isHub ? this.radius * 1.8 : this.radius;

      const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, r * 4);
      gradient.addColorStop(0, `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, ${glow})`);
      gradient.addColorStop(1, `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, 0)`);

      ctx.beginPath();
      ctx.arc(this.x, this.y, r * 4, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(this.x, this.y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, ${glow + 0.2})`;
      ctx.fill();

      if (this.isHub || nearMouse) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, r + 3, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, ${nearMouse ? 0.45 : 0.25})`;
        ctx.lineWidth = nearMouse ? 1.5 : 1;
        ctx.stroke();
      }
    }
  }

  function resize() {
    const hero = canvas.parentElement;
    width = hero.offsetWidth;
    height = hero.offsetHeight;
    canvas.width = width;
    canvas.height = height;

    if (particles.length === 0) {
      particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());
    }
  }

  function updateMouse(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const inside =
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= rect.top &&
      clientY <= rect.bottom;

    if (!inside) {
      mouse.active = false;
      mouse.x = -1000;
      mouse.y = -1000;
      if (heroBg) {
        heroBg.style.setProperty('--mouse-x', '50%');
        heroBg.style.setProperty('--mouse-y', '50%');
        heroBg.style.setProperty('--mouse-active', '0');
      }
      return;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    mouse.vx = x - mouse.x;
    mouse.vy = y - mouse.y;
    mouse.speed = Math.hypot(mouse.vx, mouse.vy);
    mouse.px = mouse.x;
    mouse.py = mouse.y;
    mouse.x = x;
    mouse.y = y;
    mouse.active = true;

    const pctX = (x / width) * 100;
    const pctY = (y / height) * 100;

    if (heroBg) {
      heroBg.style.setProperty('--mouse-x', `${pctX}%`);
      heroBg.style.setProperty('--mouse-y', `${pctY}%`);
      heroBg.style.setProperty('--mouse-active', '1');
    }

    if (!prefersReducedMotion && mouse.speed > 2) {
      trail.push({ x, y, life: 1 });
      if (trail.length > 24) trail.shift();

      if (mouse.speed > 6) {
        ripples.push({ x, y, radius: 0, maxRadius: 40 + mouse.speed * 2, life: 1 });
      }

      if (mouse.speed > 10 && Math.random() < 0.4) {
        const nearby = particles
          .map((p) => ({ p, d: Math.hypot(p.x - x, p.y - y) }))
          .filter(({ d }) => d < MOUSE_RADIUS)
          .sort((a, b) => a.d - b.d)
          .slice(0, 3);

        for (let i = 0; i < nearby.length - 1; i++) {
          pulses.push({
            from: nearby[i].p,
            to: nearby[i + 1].p,
            progress: 0,
            speed: 0.04 + Math.random() * 0.03,
          });
        }
      }
    }
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i];
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);

        if (dist < CONNECTION_DIST) {
          let alpha = (1 - dist / CONNECTION_DIST) * 0.35;
          let lineWidth = a.isHub || b.isHub ? 1.2 : 0.6;

          if (mouse.active) {
            const midX = (a.x + b.x) / 2;
            const midY = (a.y + b.y) / 2;
            const mouseDist = Math.hypot(midX - mouse.x, midY - mouse.y);
            if (mouseDist < MOUSE_RADIUS) {
              const boost = (1 - mouseDist / MOUSE_RADIUS) * 0.5;
              alpha += boost;
              lineWidth += boost * 2;
            }
          }

          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, ${Math.min(alpha, 0.85)})`;
          ctx.lineWidth = lineWidth;
          ctx.stroke();

          if (!prefersReducedMotion && Math.random() < 0.0015 && alpha > 0.15) {
            pulses.push({
              from: a,
              to: b,
              progress: 0,
              speed: 0.015 + Math.random() * 0.02,
            });
          }
        }
      }
    }
  }

  function drawPulses() {
    pulses = pulses.filter((pulse) => {
      pulse.progress += pulse.speed;
      if (pulse.progress >= 1) return false;

      const x = pulse.from.x + (pulse.to.x - pulse.from.x) * pulse.progress;
      const y = pulse.from.y + (pulse.to.y - pulse.from.y) * pulse.progress;

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, 8);
      gradient.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      gradient.addColorStop(0.4, `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, 0.85)`);
      gradient.addColorStop(1, `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, 0)`);

      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      return true;
    });
  }

  function drawTrail() {
    trail = trail.filter((point) => {
      point.life -= 0.06;
      return point.life > 0;
    });

    if (trail.length < 2) return;

    ctx.beginPath();
    ctx.moveTo(trail[0].x, trail[0].y);
    for (let i = 1; i < trail.length; i++) {
      ctx.lineTo(trail[i].x, trail[i].y);
    }
    ctx.strokeStyle = `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, 0.25)`;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.stroke();

    trail.forEach((point) => {
      ctx.beginPath();
      ctx.arc(point.x, point.y, 3 * point.life, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, ${point.life * 0.6})`;
      ctx.fill();
    });
  }

  function drawRipples() {
    ripples = ripples.filter((ripple) => {
      ripple.radius += 2.5;
      ripple.life -= 0.035;
      if (ripple.life <= 0 || ripple.radius > ripple.maxRadius) return false;

      ctx.beginPath();
      ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, ${ripple.life * 0.5})`;
      ctx.lineWidth = 2;
      ctx.stroke();

      return true;
    });
  }

  function drawCursorGlow() {
    if (!mouse.active) return;

    const gradient = ctx.createRadialGradient(
      mouse.x, mouse.y, 0,
      mouse.x, mouse.y, MOUSE_RADIUS
    );
    gradient.addColorStop(0, `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, 0.12)`);
    gradient.addColorStop(0.4, `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, 0.05)`);
    gradient.addColorStop(1, 'rgba(0, 209, 178, 0)');

    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, MOUSE_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    const ringSize = 12 + Math.min(mouse.speed * 0.5, 20);
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, ringSize, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, 0.6)`;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, 0.9)`;
    ctx.fill();
  }

  function drawHexGrid() {
    const hexSize = 50;
    const hexH = hexSize * Math.sqrt(3);
    const offsetX = mouse.active ? (mouse.x / width - 0.5) * 12 : 0;
    const offsetY = mouse.active ? (mouse.y / height - 0.5) * 12 : 0;

    ctx.strokeStyle = `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, 0.03)`;
    ctx.lineWidth = 0.5;

    for (let row = -1; row < height / hexH + 1; row++) {
      for (let col = -1; col < width / (hexSize * 1.5) + 1; col++) {
        const x = col * hexSize * 1.5 + offsetX;
        const y = row * hexH + (col % 2 ? hexH / 2 : 0) + offsetY;
        drawHex(x, y, hexSize * 0.45);
      }
    }
  }

  function drawHex(cx, cy, size) {
    if (mouse.active) {
      const dist = Math.hypot(cx - mouse.x, cy - mouse.y);
      if (dist < 100) {
        ctx.strokeStyle = `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, ${0.03 + (1 - dist / 100) * 0.12})`;
      } else {
        ctx.strokeStyle = `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, 0.03)`;
      }
    }

    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 6;
      const x = cx + size * Math.cos(angle);
      const y = cy + size * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    drawHexGrid();

    if (!prefersReducedMotion) {
      particles.forEach((p) => p.update());
    }

    drawCursorGlow();
    drawConnections();
    drawTrail();
    drawRipples();
    drawPulses();
    particles.forEach((p) => p.draw());

    requestAnimationFrame(animate);
  }

  function onPointerMove(e) {
    updateMouse(e.clientX, e.clientY);
  }

  window.addEventListener('resize', resize);

  if (heroSection) {
    heroSection.addEventListener('pointermove', onPointerMove);
    heroSection.addEventListener('pointerleave', () => updateMouse(-1, -1));
    heroSection.addEventListener('pointerenter', onPointerMove);
  }

  document.addEventListener('pointermove', onPointerMove);

  resize();
  animate();
}
