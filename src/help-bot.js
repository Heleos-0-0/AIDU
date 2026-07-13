const BOT_AVATAR = `
  <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect width="32" height="32" rx="10" fill="url(#helpBotAvatarGrad)"/>
    <circle cx="12" cy="14" r="3" fill="#0a1a18"/>
    <circle cx="20" cy="14" r="3" fill="#0a1a18"/>
    <circle cx="13" cy="13.5" r="1" fill="#fff"/>
    <circle cx="21" cy="13.5" r="1" fill="#fff"/>
    <path d="M12 19 Q16 22 20 19" stroke="#0a1a18" stroke-width="1.5" stroke-linecap="round" fill="none"/>
    <line x1="16" y1="4" x2="16" y2="1" stroke="#00f0d0" stroke-width="1.5" stroke-linecap="round"/>
    <circle cx="16" cy="1" r="1.5" fill="#00f0d0"/>
    <defs>
      <linearGradient id="helpBotAvatarGrad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
        <stop stop-color="#00f0d0"/>
        <stop offset="1" stop-color="#00b89c"/>
      </linearGradient>
    </defs>
  </svg>
`;

const BOT_CHARACTER = `
  <svg viewBox="0 0 88 96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="helpBotBodyGrad" x1="20" y1="40" x2="68" y2="78" gradientUnits="userSpaceOnUse">
        <stop stop-color="#00e8c6"/>
        <stop offset="1" stop-color="#009e88"/>
      </linearGradient>
      <linearGradient id="helpBotHeadGrad" x1="28" y1="6" x2="60" y2="44" gradientUnits="userSpaceOnUse">
        <stop stop-color="#00f5d4"/>
        <stop offset="1" stop-color="#00c9ae"/>
      </linearGradient>
      <linearGradient id="helpBotScreenGrad" x1="30" y1="48" x2="58" y2="66" gradientUnits="userSpaceOnUse">
        <stop stop-color="#003d35" stop-opacity="0.9"/>
        <stop offset="1" stop-color="#001a16"/>
      </linearGradient>
      <radialGradient id="helpBotGlowGrad" cx="44" cy="88" r="30" gradientUnits="userSpaceOnUse">
        <stop stop-color="#00d1b2" stop-opacity="0.35"/>
        <stop offset="1" stop-color="#00d1b2" stop-opacity="0"/>
      </radialGradient>
      <clipPath id="helpBotChestClip">
        <rect x="30" y="50" width="28" height="18" rx="4"/>
      </clipPath>
    </defs>
    <ellipse cx="44" cy="92" rx="30" ry="5" fill="url(#helpBotGlowGrad)"/>
    <rect x="20" y="42" width="48" height="40" rx="12" fill="url(#helpBotBodyGrad)"/>
    <rect x="20" y="42" width="48" height="40" rx="12" stroke="#00f0d0" stroke-width="1.5" stroke-opacity="0.6"/>
    <rect x="30" y="50" width="28" height="18" rx="4" fill="url(#helpBotScreenGrad)"/>
    <image
      href="/logo-a.png"
      x="33"
      y="52"
      width="22"
      height="14"
      clip-path="url(#helpBotChestClip)"
      preserveAspectRatio="xMidYMid meet"
    />
    <rect x="14" y="52" width="9" height="20" rx="4.5" fill="#00d1b2"/>
    <rect x="65" y="52" width="9" height="20" rx="4.5" fill="#00d1b2"/>
    <rect x="26" y="80" width="12" height="10" rx="4" fill="#007a6a"/>
    <rect x="50" y="80" width="12" height="10" rx="4" fill="#007a6a"/>
    <rect x="28" y="6" width="32" height="38" rx="15" fill="url(#helpBotHeadGrad)"/>
    <rect x="28" y="6" width="32" height="38" rx="15" stroke="#00f0d0" stroke-width="1.5" stroke-opacity="0.7"/>
    <line x1="44" y1="6" x2="44" y2="0" stroke="#00f0d0" stroke-width="2" stroke-linecap="round"/>
    <circle class="help-bot-antenna-dot" cx="44" cy="0" r="3.5" fill="#00f0d0"/>
    <circle cx="36" cy="22" r="5.5" fill="#0a1a18"/>
    <circle cx="52" cy="22" r="5.5" fill="#0a1a18"/>
    <circle cx="37.5" cy="20.5" r="2" fill="#fff"/>
    <circle cx="53.5" cy="20.5" r="2" fill="#fff"/>
    <path d="M36 31 Q44 36 52 31" stroke="#0a1a18" stroke-width="2" stroke-linecap="round" fill="none"/>
    <rect x="34" y="44" width="20" height="3" rx="1.5" fill="#00f0d0" opacity="0.4"/>
  </svg>
`;

const bot = document.createElement('div');
bot.className = 'help-bot';
bot.setAttribute('role', 'complementary');
bot.setAttribute('aria-label', 'AIDU help assistant');

bot.innerHTML = `
  <div class="help-bot-chat" id="help-bot-chat" aria-hidden="true">
    <div class="help-bot-chat-accent"></div>
    <div class="help-bot-chat-header">
      <div class="help-bot-chat-title">
        <div class="help-bot-header-avatar">${BOT_AVATAR}</div>
        <div class="help-bot-header-text">
          <span class="help-bot-header-name">AIDU Assistant</span>
          <span class="help-bot-header-status">
            <span class="help-bot-status"></span>
            Support 12pm–6pm daily
          </span>
        </div>
      </div>
      <button type="button" class="help-bot-close" aria-label="Close chat">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M18 6L6 18M6 6l12 12"/>
        </svg>
      </button>
    </div>
    <div class="help-bot-messages" id="help-bot-messages">
      <div class="help-bot-message help-bot-message--bot">
        <span class="help-bot-message-avatar">${BOT_AVATAR}</span>
        <div class="help-bot-message-content">
          <p>Hi there! I'm here to help. Ask me anything about our web design services.</p>
        </div>
      </div>
      <div class="help-bot-suggestions" id="help-bot-suggestions">
        <button type="button" class="help-bot-chip" data-msg="What are your prices?">Pricing</button>
        <button type="button" class="help-bot-chip" data-msg="What services do you offer?">Services</button>
        <button type="button" class="help-bot-chip" data-msg="How can I get in touch?">Contact</button>
        <button type="button" class="help-bot-chip" data-msg="How long does a project take?">Timeline</button>
      </div>
    </div>
    <form class="help-bot-form" id="help-bot-form">
      <div class="help-bot-input-wrap">
        <input
          type="text"
          id="help-bot-input"
          placeholder="Ask about pricing, services..."
          autocomplete="off"
          aria-label="Chat message"
        />
      </div>
      <button type="submit" class="help-bot-send" aria-label="Send message">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
        </svg>
      </button>
    </form>
  </div>
  <button type="button" class="help-bot-toggle" id="help-bot-toggle" aria-expanded="false" aria-controls="help-bot-chat">
    <div class="help-bot-bubble">
      <span class="help-bot-bubble-ping"></span>
      <span>Here to help</span>
    </div>
    <div class="help-bot-character-wrap">
      <span class="help-bot-glow" aria-hidden="true"></span>
      <span class="help-bot-ring" aria-hidden="true"></span>
      <div class="help-bot-character">${BOT_CHARACTER}</div>
    </div>
  </button>
`;

document.body.appendChild(bot);

const toggle = document.getElementById('help-bot-toggle');
const chat = document.getElementById('help-bot-chat');
const closeBtn = document.querySelector('.help-bot-close');
const form = document.getElementById('help-bot-form');
const input = document.getElementById('help-bot-input');
const messages = document.getElementById('help-bot-messages');
const suggestions = document.getElementById('help-bot-suggestions');
const bubble = document.querySelector('.help-bot-bubble');

const replies = [
  {
    match: /price|cost|how much|pricing|quote/i,
    text: 'Our website projects start from £1,000+ depending on size and scope. Maintenance begins at £500/month. Visit our Services page or fill out the contact form for a tailored quote!',
  },
  {
    match: /service|what do you|offer|build/i,
    text: 'We build custom websites, e-commerce stores, landing pages, and provide ongoing maintenance. Check out our Services page for full details!',
  },
  {
    match: /contact|email|reach|talk|speak|touch/i,
    text: 'You can reach us at AiDu@info.org or through the contact form on our homepage. Support is available 12pm–6pm every day — we may still reply outside those hours when we can.',
  },
  {
    match: /support hours|what time|when are you|opening hours|out of hours/i,
    text: 'Our support hours are 12pm–6pm, 7 days a week. Messages outside those times aren\'t guaranteed an immediate reply, but we\'ll get back to you when we can.',
  },
  {
    match: /hello|hi|hey|help/i,
    text: 'Hello! Feel free to ask about our services, pricing, or how to get started on your project.',
  },
  {
    match: /time|how long|timeline|weeks/i,
    text: 'Project timelines vary by scope — a simple site may take 2–4 weeks, while larger projects can take 6–12 weeks. We\'ll give you a clear timeline during discovery.',
  },
];

function getReply(message) {
  for (const { match, text } of replies) {
    if (match.test(message)) return text;
  }
  return 'Thanks for your message! For detailed enquiries, head to our contact form. Support runs 12pm–6pm daily, though we may reply outside those hours.';
}

function openChat() {
  bot.classList.add('is-open');
  toggle.setAttribute('aria-expanded', 'true');
  chat.setAttribute('aria-hidden', 'false');
  if (bubble) bubble.style.opacity = '0';
  setTimeout(() => input?.focus(), 400);
}

function closeChat() {
  bot.classList.remove('is-open');
  toggle.setAttribute('aria-expanded', 'false');
  chat.setAttribute('aria-hidden', 'true');
  if (bubble) bubble.style.opacity = '';
}

function hideSuggestions() {
  suggestions?.classList.add('is-hidden');
}

function showTyping() {
  const typing = document.createElement('div');
  typing.className = 'help-bot-message help-bot-message--bot help-bot-typing-msg';
  typing.id = 'help-bot-typing';
  typing.innerHTML = `
    <span class="help-bot-message-avatar">${BOT_AVATAR}</span>
    <div class="help-bot-typing">
      <span></span><span></span><span></span>
    </div>
  `;
  messages.appendChild(typing);
  messages.scrollTop = messages.scrollHeight;
}

function hideTyping() {
  document.getElementById('help-bot-typing')?.remove();
}

function addMessage(text, type) {
  const msg = document.createElement('div');
  msg.className = `help-bot-message help-bot-message--${type}`;

  if (type === 'bot') {
    msg.innerHTML = `
      <span class="help-bot-message-avatar">${BOT_AVATAR}</span>
      <div class="help-bot-message-content"><p>${text}</p></div>
    `;
  } else {
    msg.innerHTML = `<div class="help-bot-message-content"><p>${text}</p></div>`;
  }

  messages.appendChild(msg);
  messages.scrollTop = messages.scrollHeight;
}

function sendMessage(text) {
  if (!text.trim()) return;

  hideSuggestions();
  addMessage(text, 'user');
  showTyping();

  setTimeout(() => {
    hideTyping();
    addMessage(getReply(text), 'bot');
  }, 900);
}

toggle?.addEventListener('click', () => {
  if (bot.classList.contains('is-open')) {
    closeChat();
  } else {
    openChat();
  }
});

closeBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  closeChat();
});

form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  sendMessage(text);
});

suggestions?.addEventListener('click', (e) => {
  const chip = e.target.closest('.help-bot-chip');
  if (!chip) return;
  sendMessage(chip.dataset.msg);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && bot.classList.contains('is-open')) {
    closeChat();
  }
});
