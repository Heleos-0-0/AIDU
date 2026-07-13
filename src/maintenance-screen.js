import { MAINTENANCE_MODE } from './maintenance-mode.js';

if (MAINTENANCE_MODE) {
const MAINTENANCE_BOT = `
  <svg class="maintenance-bot-svg" viewBox="0 0 120 110" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="maintBodyGrad" x1="30" y1="48" x2="90" y2="88" gradientUnits="userSpaceOnUse">
        <stop stop-color="#00e8c6"/>
        <stop offset="1" stop-color="#009e88"/>
      </linearGradient>
      <linearGradient id="maintHeadGrad" x1="38" y1="8" x2="82" y2="50" gradientUnits="userSpaceOnUse">
        <stop stop-color="#00f5d4"/>
        <stop offset="1" stop-color="#00c9ae"/>
      </linearGradient>
      <linearGradient id="maintScreenGrad" x1="42" y1="56" x2="78" y2="74" gradientUnits="userSpaceOnUse">
        <stop stop-color="#003d35" stop-opacity="0.9"/>
        <stop offset="1" stop-color="#001a16"/>
      </linearGradient>
      <radialGradient id="maintGlowGrad" cx="60" cy="104" r="36" gradientUnits="userSpaceOnUse">
        <stop stop-color="#00d1b2" stop-opacity="0.35"/>
        <stop offset="1" stop-color="#00d1b2" stop-opacity="0"/>
      </radialGradient>
      <clipPath id="maintChestClip">
        <rect x="42" y="56" width="36" height="22" rx="5"/>
      </clipPath>
    </defs>
    <ellipse cx="60" cy="104" rx="34" ry="5" fill="url(#maintGlowGrad)"/>
    <rect x="30" y="48" width="60" height="48" rx="14" fill="url(#maintBodyGrad)"/>
    <rect x="30" y="48" width="60" height="48" rx="14" stroke="#00f0d0" stroke-width="1.5" stroke-opacity="0.6"/>
    <rect x="42" y="56" width="36" height="22" rx="5" fill="url(#maintScreenGrad)"/>
    <image href="/logo-a.png" x="46" y="59" width="28" height="16" clip-path="url(#maintChestClip)" preserveAspectRatio="xMidYMid meet"/>
    <rect x="20" y="58" width="11" height="22" rx="5.5" fill="#00d1b2"/>
    <rect x="26" y="90" width="14" height="12" rx="4" fill="#007a6a"/>
    <rect x="60" y="90" width="14" height="12" rx="4" fill="#007a6a"/>
    <rect x="38" y="8" width="44" height="42" rx="17" fill="url(#maintHeadGrad)"/>
    <rect x="38" y="8" width="44" height="42" rx="17" stroke="#00f0d0" stroke-width="1.5" stroke-opacity="0.7"/>
    <line x1="60" y1="8" x2="60" y2="0" stroke="#00f0d0" stroke-width="2" stroke-linecap="round"/>
    <circle cx="60" cy="0" r="3.5" fill="#00f0d0" class="maintenance-antenna-pulse"/>
    <circle cx="50" cy="26" r="6" fill="#0a1a18"/>
    <circle cx="70" cy="26" r="6" fill="#0a1a18"/>
    <circle cx="51.5" cy="24.5" r="2" fill="#fff"/>
    <circle cx="71.5" cy="24.5" r="2" fill="#fff"/>
    <path d="M50 35 Q60 40 70 35" stroke="#0a1a18" stroke-width="2" stroke-linecap="round" fill="none"/>
    <g class="maintenance-broom-arm">
      <rect x="86" y="54" width="10" height="18" rx="5" fill="#00d1b2"/>
      <line x1="91" y1="60" x2="112" y2="44" stroke="#8B6914" stroke-width="3" stroke-linecap="round"/>
      <rect x="104" y="36" width="18" height="10" rx="3" fill="#C4A574" transform="rotate(-35 113 41)"/>
      <line x1="106" y1="39" x2="120" y2="33" stroke="#A08050" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="108" y1="43" x2="122" y2="37" stroke="#A08050" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="110" y1="47" x2="124" y2="41" stroke="#A08050" stroke-width="1.5" stroke-linecap="round"/>
    </g>
  </svg>
`;

const overlay = document.createElement('div');
overlay.className = 'maintenance-screen';
overlay.setAttribute('role', 'alertdialog');
overlay.setAttribute('aria-modal', 'true');
overlay.setAttribute('aria-labelledby', 'maintenance-title');
overlay.innerHTML = `
  <div class="maintenance-bg" aria-hidden="true">
    <div class="maintenance-grid"></div>
    <div class="maintenance-orb maintenance-orb--1"></div>
    <div class="maintenance-orb maintenance-orb--2"></div>
  </div>
  <div class="maintenance-content">
    <div class="maintenance-scene">
      <div class="maintenance-floor">
        <span class="maintenance-sparkle"></span>
        <span class="maintenance-sparkle"></span>
        <span class="maintenance-sparkle"></span>
        <span class="maintenance-sparkle"></span>
        <span class="maintenance-sweep-trail"></span>
      </div>
      <div class="maintenance-bot">
        ${MAINTENANCE_BOT}
      </div>
    </div>
    <div class="maintenance-text">
      <span class="maintenance-badge">Planned Maintenance</span>
      <h1 id="maintenance-title">We're sprucing things up</h1>
      <p class="maintenance-message">
        Planned maintenance going ahead, please wait while we make things right…
        <strong>ETA 30 minutes</strong>
      </p>
      <div class="maintenance-progress" aria-hidden="true">
        <span class="maintenance-progress-bar"></span>
      </div>
    </div>
  </div>
`;

document.body.classList.add('maintenance-active');
document.body.appendChild(overlay);
document.body.style.overflow = 'hidden';
}
