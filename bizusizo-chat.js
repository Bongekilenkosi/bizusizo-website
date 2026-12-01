// bizusizo-chat.js
// BIZUSIZO Website Chat Widget
// Upload this file to Netlify alongside your HTML files
// Then add this line before </body> in each HTML page:
// <script src="/bizusizo-chat.js"></script>

(function () {
  'use strict';

  const API_URL = 'https://bizusizo.up.railway.app/api/chat';
  const TEAL = '#0D9488';
  const TEAL_DARK = '#0A7C70';
  const TEAL_LIGHT = '#E6F7F5';

  let history = [];
  let isOpen = false;
  let isTyping = false;

  // ── Inject styles ──────────────────────────────────────────
  const style = document.createElement('style');
  style.textContent = `
    #bz-chat-launcher {
      position: fixed;
      bottom: 24px;
      right: 24px;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 8px;
      z-index: 9999;
    }
    #bz-chat-label {
      background: ${TEAL};
      color: white;
      font-size: 13px;
      font-weight: 600;
      padding: 7px 14px;
      border-radius: 20px;
      white-space: nowrap;
      box-shadow: 0 2px 10px rgba(13,148,136,0.3);
      cursor: pointer;
      border: none;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
      transition: background 0.2s;
    }
    #bz-chat-label:hover { background: ${TEAL_DARK}; }
    #bz-chat-label.bz-hidden { display: none; }
    #bz-chat-bubble {
      width: 56px;
      height: 56px;
      background: ${TEAL};
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 16px rgba(13,148,136,0.35);
      transition: background 0.2s, transform 0.2s;
      border: none;
      outline: none;
      position: relative;
    }
    #bz-chat-bubble:hover { background: ${TEAL_DARK}; transform: scale(1.06); }
    #bz-chat-bubble::before {
      content: '';
      position: absolute;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: ${TEAL};
      opacity: 0.4;
      animation: bz-pulse 2.5s ease-out infinite;
    }
    @keyframes bz-pulse {
      0% { transform: scale(1); opacity: 0.4; }
      70% { transform: scale(1.55); opacity: 0; }
      100% { transform: scale(1.55); opacity: 0; }
    }
    #bz-chat-bubble svg { width: 26px; height: 26px; fill: white; position: relative; z-index: 1; }
    #bz-chat-tooltip {
      position: fixed;
      bottom: 92px;
      right: 24px;
      background: white;
      border-radius: 12px;
      padding: 12px 16px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.12);
      max-width: 240px;
      font-size: 13px;
      color: #1a1a1a;
      line-height: 1.5;
      z-index: 9997;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
      border: 1px solid #e5e7eb;
      transition: opacity 0.3s;
    }
    #bz-chat-tooltip::after {
      content: '';
      position: absolute;
      bottom: -7px;
      right: 22px;
      width: 12px;
      height: 12px;
      background: white;
      border-right: 1px solid #e5e7eb;
      border-bottom: 1px solid #e5e7eb;
      transform: rotate(45deg);
    }
    #bz-chat-tooltip-close {
      float: right;
      background: none;
      border: none;
      cursor: pointer;
      color: #9ca3af;
      font-size: 16px;
      line-height: 1;
      margin: -2px -4px 0 8px;
      padding: 0;
    }
    #bz-chat-tooltip.bz-hidden { opacity: 0; pointer-events: none; }

    #bz-chat-window {
      position: fixed;
      bottom: 92px;
      right: 24px;
      width: 340px;
      max-height: 500px;
      background: #ffffff;
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.14);
      display: flex;
      flex-direction: column;
      z-index: 9998;
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
      font-size: 14px;
      transition: opacity 0.2s, transform 0.2s;
    }
    #bz-chat-window.bz-hidden {
      opacity: 0;
      pointer-events: none;
      transform: translateY(12px);
    }

    #bz-chat-header {
      background: ${TEAL};
      padding: 14px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    #bz-chat-header-left { display: flex; align-items: center; gap: 10px; }
    #bz-chat-avatar {
      width: 36px; height: 36px;
      background: rgba(255,255,255,0.2);
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: 18px;
    }
    #bz-chat-title { color: white; font-weight: 600; font-size: 14px; line-height: 1.2; }
    #bz-chat-subtitle { color: rgba(255,255,255,0.8); font-size: 11px; }
    #bz-chat-close {
      background: none; border: none; cursor: pointer;
      color: rgba(255,255,255,0.8); font-size: 20px; line-height: 1;
      padding: 2px 6px; border-radius: 4px;
    }
    #bz-chat-close:hover { color: white; background: rgba(255,255,255,0.15); }

    #bz-chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 14px 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-height: 200px;
      max-height: 320px;
    }

    .bz-msg {
      max-width: 85%;
      padding: 9px 13px;
      border-radius: 14px;
      line-height: 1.5;
      font-size: 13px;
      word-wrap: break-word;
    }
    .bz-msg-bot {
      background: ${TEAL_LIGHT};
      color: #1a1a1a;
      align-self: flex-start;
      border-bottom-left-radius: 4px;
    }
    .bz-msg-user {
      background: ${TEAL};
      color: white;
      align-self: flex-end;
      border-bottom-right-radius: 4px;
    }
    .bz-msg-error {
      background: #fef2f2;
      color: #991b1b;
      align-self: flex-start;
      border-bottom-left-radius: 4px;
      font-size: 12px;
    }

    .bz-typing {
      display: flex;
      gap: 4px;
      align-items: center;
      padding: 10px 14px;
      background: ${TEAL_LIGHT};
      border-radius: 14px;
      border-bottom-left-radius: 4px;
      align-self: flex-start;
    }
    .bz-typing span {
      width: 7px; height: 7px;
      background: ${TEAL};
      border-radius: 50%;
      animation: bz-bounce 1.2s infinite;
    }
    .bz-typing span:nth-child(2) { animation-delay: 0.2s; }
    .bz-typing span:nth-child(3) { animation-delay: 0.4s; }
    @keyframes bz-bounce {
      0%, 60%, 100% { transform: translateY(0); }
      30% { transform: translateY(-6px); }
    }

    .bz-quick-replies {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      padding: 0 12px 10px;
    }
    .bz-quick-reply {
      background: white;
      border: 1px solid ${TEAL};
      color: ${TEAL};
      border-radius: 20px;
      padding: 5px 12px;
      font-size: 12px;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.15s, color 0.15s;
    }
    .bz-quick-reply:hover { background: ${TEAL}; color: white; }

    #bz-chat-footer {
      border-top: 1px solid #e5e7eb;
      padding: 10px 12px;
      display: flex;
      gap: 8px;
      align-items: flex-end;
    }
    #bz-chat-input {
      flex: 1;
      border: 1px solid #d1d5db;
      border-radius: 10px;
      padding: 8px 12px;
      font-size: 13px;
      outline: none;
      resize: none;
      max-height: 80px;
      line-height: 1.4;
      font-family: inherit;
      color: #1a1a1a;
    }
    #bz-chat-input:focus { border-color: ${TEAL}; }
    #bz-chat-input::placeholder { color: #9ca3af; }
    #bz-chat-send {
      background: ${TEAL};
      border: none;
      border-radius: 10px;
      width: 36px; height: 36px;
      cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      transition: background 0.2s;
    }
    #bz-chat-send:hover { background: ${TEAL_DARK}; }
    #bz-chat-send:disabled { background: #d1d5db; cursor: not-allowed; }
    #bz-chat-send svg { width: 16px; height: 16px; fill: white; }

    #bz-chat-disclaimer {
      text-align: center;
      font-size: 10px;
      color: #9ca3af;
      padding: 0 12px 8px;
    }

    @media (max-width: 400px) {
      #bz-chat-window { width: calc(100vw - 24px); right: 12px; }
      #bz-chat-launcher { right: 12px; bottom: 12px; }
    }
  `;
  document.head.appendChild(style);

  // ── Build widget HTML ──────────────────────────────────────
  const launcher = document.createElement('div');
  launcher.id = 'bz-chat-launcher';

  const label = document.createElement('button');
  label.id = 'bz-chat-label';
  label.textContent = '💬 Ask BIZUSIZO';
  label.setAttribute('aria-label', 'Chat with BIZUSIZO');

  const bubble = document.createElement('button');
  bubble.id = 'bz-chat-bubble';
  bubble.setAttribute('aria-label', 'Chat with BIZUSIZO');
  bubble.innerHTML = `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/></svg>`;

  launcher.appendChild(label);
  launcher.appendChild(bubble);

  const tooltip = document.createElement('div');
  tooltip.id = 'bz-chat-tooltip';
  tooltip.innerHTML = '<button id="bz-chat-tooltip-close" aria-label="Dismiss">✕</button>👋 <strong>Have a question?</strong><br>Ask about our WhatsApp triage system, the pilot, or how to get involved.';

  const win = document.createElement('div');
  win.id = 'bz-chat-window';
  win.className = 'bz-hidden';
  win.innerHTML = `
    <div id="bz-chat-header">
      <div id="bz-chat-header-left">
        <div id="bz-chat-avatar">💬</div>
        <div>
          <div id="bz-chat-title">BIZUSIZO Assistant</div>
          <div id="bz-chat-subtitle">Smart Healthcare Navigation</div>
        </div>
      </div>
      <button id="bz-chat-close" aria-label="Close chat">✕</button>
    </div>
    <div id="bz-chat-messages"></div>
    <div class="bz-quick-replies" id="bz-quick-replies"></div>
    <div id="bz-chat-footer">
      <textarea id="bz-chat-input" placeholder="Ask a question..." rows="1"></textarea>
      <button id="bz-chat-send" aria-label="Send message">
        <svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
      </button>
    </div>
    <div id="bz-chat-disclaimer">Not for medical emergencies — call 10177</div>
  `;

  document.body.appendChild(tooltip);
  document.body.appendChild(launcher);
  document.body.appendChild(win);

  const messagesEl = document.getElementById('bz-chat-messages');
  const inputEl = document.getElementById('bz-chat-input');
  const sendBtn = document.getElementById('bz-chat-send');
  const quickRepliesEl = document.getElementById('bz-quick-replies');

  // ── Quick replies ──────────────────────────────────────────
  const QUICK_REPLIES = [
    'What is BIZUSIZO?',
    'How do I start on WhatsApp?',
    'Is it free?',
    'Is my data safe?',
    'How can my clinic get involved?',
  ];

  function showQuickReplies() {
    quickRepliesEl.innerHTML = '';
    const label = document.createElement('div');
    label.style.cssText = 'font-size:11px;color:#9ca3af;margin-bottom:4px;width:100%;';
    label.textContent = 'Quick questions:';
    quickRepliesEl.appendChild(label);
    QUICK_REPLIES.forEach(text => {
      const btn = document.createElement('button');
      btn.className = 'bz-quick-reply';
      btn.textContent = text;
      btn.onclick = () => {
        quickRepliesEl.innerHTML = '';
        sendMessage(text);
      };
      quickRepliesEl.appendChild(btn);
    });
  }

  // ── Message helpers ────────────────────────────────────────
  function addMessage(text, role) {
    const div = document.createElement('div');
    div.className = 'bz-msg bz-msg-' + role;
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  }

  function showTyping() {
    const div = document.createElement('div');
    div.className = 'bz-typing';
    div.id = 'bz-typing';
    div.innerHTML = '<span></span><span></span><span></span>';
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function removeTyping() {
    const el = document.getElementById('bz-typing');
    if (el) el.remove();
  }

  // ── Send message ───────────────────────────────────────────
  async function sendMessage(text) {
    if (!text || !text.trim() || isTyping) return;
    const msg = text.trim();

    addMessage(msg, 'user');
    history.push({ role: 'user', content: msg });

    inputEl.value = '';
    inputEl.style.height = 'auto';
    isTyping = true;
    sendBtn.disabled = true;
    showTyping();

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, history: history.slice(-6) })
      });

      removeTyping();

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        addMessage(err.error || 'Something went wrong. Please try bongekilenkosi@berkeley.edu.', 'error');
      } else {
        const data = await res.json();
        const reply = data.reply || 'I did not get a response. Please contact bongekilenkosi@berkeley.edu.';
        addMessage(reply, 'bot');
        history.push({ role: 'assistant', content: reply });
        showQuickReplies();
      }
    } catch (e) {
      removeTyping();
      addMessage('Could not connect. Please check your connection or contact bongekilenkosi@berkeley.edu.', 'error');
    } finally {
      isTyping = false;
      sendBtn.disabled = false;
      inputEl.focus();
    }
  }

  // ── Open / close ───────────────────────────────────────────
  function openChat() {
    isOpen = true;
    win.classList.remove('bz-hidden');
    tooltip.classList.add('bz-hidden');
    label.classList.add('bz-hidden');
    bubble.style.setProperty('--pulse', 'none');
    bubble.style.cssText += '; --pulse: none;';
    bubble.innerHTML = `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style="position:relative;z-index:1"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`;

    if (messagesEl.children.length === 0) {
      addMessage('Hello! I\'m the BIZUSIZO assistant. I can answer questions about our WhatsApp triage system, the pilot, research evidence, or how to get involved. How can I help?', 'bot');
      showQuickReplies();
    }
    inputEl.focus();
  }

  function closeChat() {
    isOpen = false;
    win.classList.add('bz-hidden');
    label.classList.remove('bz-hidden');
    bubble.innerHTML = `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style="position:relative;z-index:1"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/></svg>`;
  }

  bubble.addEventListener('click', () => isOpen ? closeChat() : openChat());
  label.addEventListener('click', () => isOpen ? closeChat() : openChat());
  document.getElementById('bz-chat-close').addEventListener('click', closeChat);
  document.getElementById('bz-chat-tooltip-close').addEventListener('click', () => {
    tooltip.classList.add('bz-hidden');
  });

  // Show tooltip after 3 seconds if chat hasn't been opened
  setTimeout(() => {
    if (!isOpen) tooltip.classList.remove('bz-hidden') ;
    // Hide tooltip after 8 seconds automatically
    setTimeout(() => tooltip.classList.add('bz-hidden'), 8000);
  }, 3000);

  // ── Input auto-resize + send on Enter ─────────────────────
  inputEl.addEventListener('input', () => {
    inputEl.style.height = 'auto';
    inputEl.style.height = Math.min(inputEl.scrollHeight, 80) + 'px';
  });

  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(inputEl.value);
    }
  });

  sendBtn.addEventListener('click', () => sendMessage(inputEl.value));

})();
