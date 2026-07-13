import sharp from 'sharp';
import { mkdir, rm, writeFile } from 'fs/promises';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';
import { existsSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const outDir = join(root, 'public', 'tiktok');
const framesDir = join(outDir, 'frames');
const outputVideo = join(outDir, 'aidu-tiktok-promo.mp4');

const W = 1080;
const H = 1920;
const FPS = 30;
const DURATION = 28;
const TOTAL = FPS * DURATION;
const ACCENT = '#00D1B2';

const SCENES = [
  {
    start: 0,
    end: 4,
    tag: 'Stop scrolling',
    title: 'Your business deserves a website that actually works',
    accent: 'actually works',
    subtitle: 'Not a template. Not DIY. A custom site built to grow your business.',
  },
  {
    start: 4,
    end: 8,
    tag: 'Web Design & Development',
    title: "We're AIDU",
    accent: 'AIDU',
    subtitle: 'We build modern, high-performance websites for businesses that want to stand out online.',
    logo: true,
  },
  {
    start: 8,
    end: 12,
    tag: 'What we do',
    title: 'End-to-end web solutions',
    accent: 'web solutions',
    bullets: [
      ['Web Design', 'Brand-aligned UI & mockups'],
      ['Development', 'Fast, secure, mobile-first'],
      ['E-Commerce', 'Payments & checkout flows'],
      ['Maintenance', 'Updates & daily support'],
    ],
  },
  {
    start: 12,
    end: 16,
    tag: 'Why choose us',
    title: 'Built for your brand',
    accent: 'your brand',
    checks: [
      'Custom design — no templates',
      'Mobile-first & lightning fast',
      'Free consultation upfront',
      'Support 12pm–6pm daily',
    ],
  },
  {
    start: 16,
    end: 20,
    tag: 'Fair pricing',
    title: 'Projects from £1,000+',
    accent: '£1,000+',
    subtitle: 'Tailored quotes — no hidden fees, no surprises.',
    stats: [['98%', 'Client satisfaction'], ['Free', 'Project consultation']],
  },
  {
    start: 20,
    end: 28,
    tag: 'Get started',
    title: 'Ready to go online?',
    accent: 'online?',
    subtitle: 'DM us or visit our site for a free quote.',
    cta: 'aiduwebsite.org',
    note: 'Link in bio · Free consultation',
  },
];

function easeOut(t) {
  return 1 - Math.pow(1 - t, 3);
}

function sceneOpacity(time, start, end) {
  const fade = 0.55;
  const local = time - start;
  const dur = end - start;
  if (local < 0 || local > dur) return 0;
  if (local < fade) return easeOut(local / fade);
  if (local > dur - fade) return easeOut((dur - local) / fade);
  return 1;
}

function escapeXml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderTitle(title, accent, y, opacity) {
  const parts = title.split(accent);
  if (parts.length === 1) {
    return `<text x="540" y="${y}" text-anchor="middle" fill="#fff" font-family="Inter,Arial,sans-serif" font-size="58" font-weight="800" opacity="${opacity}">${escapeXml(title)}</text>`;
  }
  const before = escapeXml(parts[0]);
  const after = escapeXml(parts[1]);
  return `<text x="540" y="${y}" text-anchor="middle" fill="#fff" font-family="Inter,Arial,sans-serif" font-size="58" font-weight="800" opacity="${opacity}"><tspan>${before}</tspan><tspan fill="${ACCENT}">${escapeXml(accent)}</tspan><tspan>${after}</tspan></text>`;
}

function buildSvg(time) {
  const progress = Math.min(time / DURATION, 1);
  let active = SCENES[0];
  let opacity = 0;

  for (const scene of SCENES) {
    const o = sceneOpacity(time, scene.start, scene.end);
    if (o > opacity) {
      opacity = o;
      active = scene;
    }
  }

  const titleY = active.logo ? 760 : active.bullets || active.checks ? 500 : 680;
  let content = '';

  if (active.logo) {
    content += `
      <g opacity="${opacity}" transform="translate(540,560)">
        <path fill="#fff" d="M0,-90 L110,90 H70 L0,-20 L-70,90 H-110 Z" transform="scale(1.8)"/>
        <path fill="${ACCENT}" d="M0,10 L-28,70 H-8 V90 H8 V70 H28 Z" transform="scale(1.8)"/>
      </g>`;
  }

  content += `<text x="540" y="400" text-anchor="middle" fill="${ACCENT}" font-family="Inter,Arial,sans-serif" font-size="24" font-weight="700" letter-spacing="3" opacity="${opacity}">${escapeXml(active.tag.toUpperCase())}</text>`;
  content += renderTitle(active.title, active.accent, titleY, opacity);

  if (active.subtitle) {
    content += `<text x="540" y="${titleY + 90}" text-anchor="middle" fill="rgba(255,255,255,0.72)" font-family="Inter,Arial,sans-serif" font-size="28" font-weight="500" opacity="${opacity}">${escapeXml(active.subtitle)}</text>`;
  }

  if (active.bullets) {
    active.bullets.forEach(([title, sub], i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 140 + col * 420;
      const y = 880 + row * 170;
      content += `
        <rect x="${x}" y="${y}" width="380" height="140" rx="20" fill="rgba(255,255,255,0.04)" stroke="rgba(0,209,178,0.25)" opacity="${opacity}"/>
        <text x="${x + 24}" y="${y + 52}" fill="#fff" font-family="Inter,Arial,sans-serif" font-size="28" font-weight="700" opacity="${opacity}">${escapeXml(title)}</text>
        <text x="${x + 24}" y="${y + 92}" fill="rgba(255,255,255,0.55)" font-family="Inter,Arial,sans-serif" font-size="20" font-weight="500" opacity="${opacity}">${escapeXml(sub)}</text>`;
    });
  }

  if (active.checks) {
    active.checks.forEach((item, i) => {
      const y = 800 + i * 78;
      content += `
        <circle cx="170" cy="${y}" r="22" fill="rgba(0,209,178,0.15)" stroke="rgba(0,209,178,0.35)" opacity="${opacity}"/>
        <text x="170" y="${y + 8}" text-anchor="middle" fill="${ACCENT}" font-family="Inter,Arial,sans-serif" font-size="22" font-weight="800" opacity="${opacity}">✓</text>
        <text x="220" y="${y + 8}" fill="rgba(255,255,255,0.9)" font-family="Inter,Arial,sans-serif" font-size="28" font-weight="600" opacity="${opacity}">${escapeXml(item)}</text>`;
    });
  }

  if (active.stats) {
    active.stats.forEach(([val, label], i) => {
      const x = 220 + i * 360;
      content += `
        <rect x="${x}" y="960" width="280" height="130" rx="18" fill="rgba(0,209,178,0.08)" stroke="rgba(0,209,178,0.25)" opacity="${opacity}"/>
        <text x="${x + 140}" y="1030" text-anchor="middle" fill="${ACCENT}" font-family="Inter,Arial,sans-serif" font-size="44" font-weight="800" opacity="${opacity}">${escapeXml(val)}</text>
        <text x="${x + 140}" y="1070" text-anchor="middle" fill="rgba(255,255,255,0.65)" font-family="Inter,Arial,sans-serif" font-size="20" opacity="${opacity}">${escapeXml(label)}</text>`;
    });
  }

  if (active.cta) {
    content += `
      <rect x="290" y="1160" width="500" height="76" rx="38" fill="${ACCENT}" opacity="${opacity}"/>
      <text x="540" y="1210" text-anchor="middle" fill="#000" font-family="Inter,Arial,sans-serif" font-size="36" font-weight="800" opacity="${opacity}">${escapeXml(active.cta)}</text>
      <text x="540" y="1275" text-anchor="middle" fill="rgba(255,255,255,0.55)" font-family="Inter,Arial,sans-serif" font-size="24" opacity="${opacity}">${escapeXml(active.note)}</text>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="bg1" cx="50%" cy="0%" r="70%">
      <stop offset="0%" stop-color="rgba(0,209,178,0.15)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0)"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="#040608"/>
  <rect width="${W}" height="${H}" fill="url(#bg1)"/>
  <g stroke="rgba(0,209,178,0.05)" stroke-width="1">
    ${Array.from({ length: 24 }, (_, i) => `<line x1="0" y1="${i * 80}" x2="${W}" y2="${i * 80}"/>`).join('')}
    ${Array.from({ length: 14 }, (_, i) => `<line x1="${i * 80}" y1="0" x2="${i * 80}" y2="${H}"/>`).join('')}
  </g>
  <rect x="0" y="${H - 4}" width="${W * progress}" height="4" fill="${ACCENT}" opacity="0.9"/>
  ${content}
</svg>`;
}

async function findFfmpeg() {
  try {
    const mod = await import('ffmpeg-static');
    if (mod.default && existsSync(mod.default)) return mod.default;
  } catch {
    /* ignore */
  }
  return 'ffmpeg';
}

function runFfmpeg(ffmpeg, framesPattern, output) {
  return new Promise((resolve, reject) => {
    const args = [
      '-y', '-framerate', String(FPS), '-i', framesPattern,
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18',
      '-preset', 'medium', '-movflags', '+faststart', output,
    ];
    const proc = spawn(ffmpeg, args, { stdio: 'inherit' });
    proc.on('error', reject);
    proc.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exit ${code}`))));
  });
}

async function main() {
  await mkdir(outDir, { recursive: true });
  await rm(framesDir, { recursive: true, force: true });
  await mkdir(framesDir, { recursive: true });

  console.log(`Generating ${TOTAL} frames...`);

  for (let i = 0; i < TOTAL; i++) {
    const svg = buildSvg(i / FPS);
    await sharp(Buffer.from(svg)).png().toFile(join(framesDir, `frame-${String(i).padStart(5, '0')}.png`));
    if (i % 60 === 0) console.log(`  ${i + 1}/${TOTAL}`);
  }

  const ffmpeg = await findFfmpeg();
  console.log(`Encoding with ${ffmpeg}...`);

  try {
    await runFfmpeg(ffmpeg, join(framesDir, 'frame-%05d.png'), outputVideo);
    console.log(`\nVideo ready: ${outputVideo}`);
  } catch (err) {
    console.warn('ffmpeg encoding failed:', err.message);
    await writeFile(join(outDir, 'CAPTION.txt'), [
      'AIDU TikTok caption:',
      '',
      'Your business deserves a website that actually converts 🚀',
      '',
      'We build custom websites — design, development, e-commerce & support.',
      'Projects from £1,000+ · Free consultation',
      '',
      '🔗 aiduwebsite.org',
      '#webdesign #webdeveloper #smallbusiness #entrepreneur #website #ukbusiness #freelance #startup',
    ].join('\n'));
  }

  await rm(framesDir, { recursive: true, force: true });
}

main().catch(console.error);
