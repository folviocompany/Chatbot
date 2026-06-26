(function () {
  'use strict';

  var script = document.currentScript;
  if (!script) return;

  var src;
  try {
    src = new URL(script.src);
  } catch (e) {
    return;
  }

  var businessId = src.searchParams.get('id');
  if (!businessId) return;

  var BASE_URL = src.origin;

  // ─── State ────────────────────────────────────────────────────────────────
  var config = null;
  var isOpen = false;
  var history = [];
  var sessionId = null;
  var currentNodeId = 'start';

  try {
    sessionId = crypto.randomUUID();
  } catch (e) {
    sessionId = Math.random().toString(36).slice(2) + Date.now().toString(36);
  }

  // ─── Fetch config ─────────────────────────────────────────────────────────
  fetch(BASE_URL + '/api/widget/' + businessId)
    .then(function (r) { return r.json(); })
    .then(function (cfg) {
      config = cfg;
      init();
    })
    .catch(function (err) {
      console.warn('[ChatWidget] Failed to load config:', err);
    });

  // ─── DOM helpers ──────────────────────────────────────────────────────────
  function el(tag, attrs, children) {
    var e = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (k === 'style') {
          Object.assign(e.style, attrs[k]);
        } else if (k.startsWith('on') && typeof attrs[k] === 'function') {
          e.addEventListener(k.slice(2).toLowerCase(), attrs[k]);
        } else {
          e[k] = attrs[k];
        }
      }
    }
    if (children) {
      if (typeof children === 'string') {
        e.textContent = children;
      } else if (Array.isArray(children)) {
        children.forEach(function (c) { if (c) e.appendChild(c); });
      } else {
        e.appendChild(children);
      }
    }
    return e;
  }

  function css(elem, styles) {
    Object.assign(elem.style, styles);
  }

  function isMobile() {
    return window.innerWidth < 480;
  }

  // ─── Layout ───────────────────────────────────────────────────────────────
  var btn, chatWindow, dragHandle, messagesEl, inputRow, inputEl, sendBtn;

  function init() {
    var color = config.widgetColor || '#1D9E75';
    var name  = config.widgetName  || 'Assistente';

    // Floating button
    btn = el('button', {
      title: name,
      style: {
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        width: '56px',
        height: '56px',
        borderRadius: '50%',
        backgroundColor: color,
        border: 'none',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 16px rgba(0,0,0,0.18)',
        zIndex: '2147483640',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        padding: '0',
      },
      onClick: toggleChat,
    });
    btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
    btn.addEventListener('mouseenter', function () { css(btn, { transform: 'scale(1.08)', boxShadow: '0 6px 22px rgba(0,0,0,0.22)' }); });
    btn.addEventListener('mouseleave', function () { css(btn, { transform: 'scale(1)', boxShadow: '0 4px 16px rgba(0,0,0,0.18)' }); });

    // Chat window — base styles only, geometry set in open functions
    chatWindow = el('div', {
      style: {
        position: 'fixed',
        display: 'none',
        flexDirection: 'column',
        backgroundColor: '#fff',
        boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
        zIndex: '2147483639',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontSize: '14px',
        overflow: 'hidden',
        border: '1px solid rgba(0,0,0,0.08)',
      },
    });

    // Drag handle — visible only in mobile bottom sheet
    dragHandle = el('div', {
      style: {
        display: 'none',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '10px 0 4px',
        flexShrink: '0',
      },
    });
    var handleBar = el('div', {
      style: {
        width: '40px',
        height: '4px',
        borderRadius: '2px',
        backgroundColor: '#ccc',
      },
    });
    dragHandle.appendChild(handleBar);

    // Header
    var header = el('div', {
      style: {
        backgroundColor: color,
        color: '#fff',
        padding: '14px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: '0',
      },
    });

    var headerLeft = el('div', { style: { display: 'flex', alignItems: 'center', gap: '10px' } });
    var avatar = el('div', {
      style: {
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        backgroundColor: 'rgba(255,255,255,0.25)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: '0',
      },
    });
    avatar.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';

    var nameEl = el('div', { style: { fontWeight: '600', fontSize: '15px' } }, name);
    headerLeft.appendChild(avatar);
    headerLeft.appendChild(nameEl);

    var closeBtn = el('button', {
      style: {
        background: 'none',
        border: 'none',
        color: '#fff',
        cursor: 'pointer',
        padding: '4px',
        borderRadius: '4px',
        display: 'flex',
        alignItems: 'center',
        opacity: '0.85',
      },
      onClick: toggleChat,
    });
    closeBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
    closeBtn.addEventListener('mouseenter', function () { css(closeBtn, { opacity: '1' }); });
    closeBtn.addEventListener('mouseleave', function () { css(closeBtn, { opacity: '0.85' }); });

    header.appendChild(headerLeft);
    header.appendChild(closeBtn);

    // Messages area
    messagesEl = el('div', {
      style: {
        flex: '1',
        overflowY: 'auto',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        scrollBehavior: 'smooth',
      },
    });

    chatWindow.appendChild(dragHandle);
    chatWindow.appendChild(header);
    chatWindow.appendChild(messagesEl);

    // AI mode: input row
    if (config.widgetMode === 'ai') {
      inputRow = el('div', {
        style: {
          padding: '12px 12px',
          borderTop: '1px solid #eee',
          display: 'flex',
          gap: '8px',
          flexShrink: '0',
          backgroundColor: '#fafafa',
        },
      });

      inputEl = el('input', {
        type: 'text',
        placeholder: 'Digite sua mensagem...',
        style: {
          flex: '1',
          border: '1px solid #ddd',
          borderRadius: '8px',
          padding: '8px 12px',
          fontSize: '14px',
          outline: 'none',
          backgroundColor: '#fff',
        },
        onKeydown: function (e) {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
          }
        },
      });

      sendBtn = el('button', {
        style: {
          backgroundColor: color,
          border: 'none',
          borderRadius: '8px',
          color: '#fff',
          padding: '8px 14px',
          cursor: 'pointer',
          fontWeight: '600',
          fontSize: '14px',
          flexShrink: '0',
        },
        onClick: sendMessage,
      });
      sendBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>';

      inputRow.appendChild(inputEl);
      inputRow.appendChild(sendBtn);
      chatWindow.appendChild(inputRow);
    }

    document.body.appendChild(btn);
    document.body.appendChild(chatWindow);

    // Show welcome
    if (config.widgetMode === 'flow') {
      renderFlowNode('start');
    } else {
      addBotMessage('Olá! Como posso ajudar você hoje? 😊');
    }
  }

  // ─── Open / close helpers ─────────────────────────────────────────────────

  function openDesktop() {
    css(dragHandle, { display: 'none' });
    css(chatWindow, {
      display: 'flex',
      width: '360px',
      height: '520px',
      bottom: '90px',
      right: '24px',
      left: 'auto',
      top: 'auto',
      borderRadius: '12px',
      transform: '',
      transition: '',
      boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
      border: '1px solid rgba(0,0,0,0.08)',
    });
  }

  function openMobile() {
    css(btn, { display: 'none' });
    css(dragHandle, { display: 'flex' });
    // Set geometry with no transition so the start position is instant
    css(chatWindow, {
      display: 'flex',
      width: '100%',
      height: '70vh',
      bottom: '0',
      right: '0',
      left: '0',
      top: 'auto',
      borderRadius: '16px 16px 0 0',
      boxShadow: '0 -4px 24px rgba(0,0,0,0.18)',
      border: 'none',
      transform: 'translateY(100%)',
      transition: 'none',
    });
    // Slide up: double RAF ensures the browser paints the off-screen position first
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        css(chatWindow, {
          transition: 'transform 0.3s ease',
          transform: 'translateY(0)',
        });
      });
    });
  }

  function closeMobile() {
    css(chatWindow, {
      transition: 'transform 0.3s ease',
      transform: 'translateY(100%)',
    });
    setTimeout(function () {
      css(chatWindow, { display: 'none', transform: '', transition: '' });
      css(btn, { display: 'flex' });
    }, 310);
  }

  // ─── Toggle ───────────────────────────────────────────────────────────────
  function toggleChat() {
    isOpen = !isOpen;
    if (isOpen) {
      if (isMobile()) {
        openMobile();
      } else {
        openDesktop();
      }
      scrollToBottom();
      if (inputEl) setTimeout(function () { inputEl.focus(); }, 350);
    } else {
      if (isMobile()) {
        closeMobile();
      } else {
        css(chatWindow, { display: 'none' });
      }
    }
  }

  // ─── Messages ─────────────────────────────────────────────────────────────
  function addBotMessage(text) {
    var bubble = el('div', {
      style: {
        maxWidth: '85%',
        backgroundColor: '#f0f0f0',
        color: '#1a1a1a',
        borderRadius: '12px 12px 12px 4px',
        padding: '10px 14px',
        lineHeight: '1.5',
        wordBreak: 'break-word',
        alignSelf: 'flex-start',
      },
    }, text);
    messagesEl.appendChild(bubble);
    scrollToBottom();
    return bubble;
  }

  function addUserMessage(text) {
    var color = config.widgetColor || '#1D9E75';
    var bubble = el('div', {
      style: {
        maxWidth: '85%',
        backgroundColor: color,
        color: '#fff',
        borderRadius: '12px 12px 4px 12px',
        padding: '10px 14px',
        lineHeight: '1.5',
        wordBreak: 'break-word',
        alignSelf: 'flex-end',
      },
    }, text);
    messagesEl.appendChild(bubble);
    scrollToBottom();
    return bubble;
  }

  function addTypingIndicator() {
    var typing = el('div', {
      style: {
        alignSelf: 'flex-start',
        backgroundColor: '#f0f0f0',
        borderRadius: '12px 12px 12px 4px',
        padding: '10px 14px',
        display: 'flex',
        gap: '4px',
        alignItems: 'center',
      },
    });
    for (var i = 0; i < 3; i++) {
      var dot = el('span', {
        style: {
          width: '7px',
          height: '7px',
          borderRadius: '50%',
          backgroundColor: '#aaa',
          animation: 'cw-bounce 1s infinite',
          animationDelay: (i * 0.2) + 's',
          display: 'inline-block',
        },
      });
      typing.appendChild(dot);
    }
    messagesEl.appendChild(typing);
    scrollToBottom();

    if (!document.getElementById('cw-style')) {
      var style = document.createElement('style');
      style.id = 'cw-style';
      style.textContent = '@keyframes cw-bounce { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-6px)} }';
      document.head.appendChild(style);
    }

    return typing;
  }

  function scrollToBottom() {
    if (messagesEl) messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  // ─── Flow mode ────────────────────────────────────────────────────────────
  function renderFlowNode(nodeId) {
    currentNodeId = nodeId;
    var node = config.flowTree && config.flowTree[nodeId];
    if (!node) return;

    addBotMessage(node.message);

    if (node.action) {
      setTimeout(function () { renderAction(node.action); }, 300);
    }

    if (node.options && node.options.length > 0) {
      setTimeout(function () { renderOptions(node.options); }, 300);
    }
  }

  function renderOptions(options) {
    var color = config.widgetColor || '#1D9E75';
    var container = el('div', {
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        alignSelf: 'flex-start',
        width: '100%',
        maxWidth: '85%',
      },
    });

    options.forEach(function (opt) {
      var btn = el('button', {
        style: {
          padding: '9px 14px',
          borderRadius: '8px',
          border: '1.5px solid ' + color,
          backgroundColor: 'transparent',
          color: color,
          cursor: 'pointer',
          fontSize: '13px',
          fontWeight: '500',
          textAlign: 'left',
          transition: 'background 0.15s ease',
          fontFamily: 'inherit',
        },
        onClick: function () {
          container.querySelectorAll('button').forEach(function (b) {
            b.disabled = true;
            css(b, { opacity: '0.5', cursor: 'default' });
          });
          addUserMessage(opt.label);
          setTimeout(function () { renderFlowNode(opt.next); }, 400);
        },
      }, opt.label);
      btn.addEventListener('mouseenter', function () {
        css(btn, { backgroundColor: color, color: '#fff' });
      });
      btn.addEventListener('mouseleave', function () {
        css(btn, { backgroundColor: 'transparent', color: color });
      });
      container.appendChild(btn);
    });

    messagesEl.appendChild(container);
    scrollToBottom();
  }

  function renderAction(action) {
    var color = config.widgetColor || '#1D9E75';
    var label, href;

    if (action === 'whatsapp') {
      var wa = config.whatsapp ? config.whatsapp.replace(/\D/g, '') : '';
      var text = encodeURIComponent('Olá! Vim pelo site e gostaria de mais informações.');
      href = 'https://wa.me/' + wa + (wa ? '?text=' + text : '');
      label = '💬 Falar pelo WhatsApp';
    } else if (action === 'phone') {
      href = 'tel:' + (config.phone || '');
      label = '📞 Ligar agora';
    } else if (action === 'restart') {
      var restartBtn = el('button', {
        style: {
          padding: '9px 18px',
          borderRadius: '8px',
          border: 'none',
          backgroundColor: color,
          color: '#fff',
          cursor: 'pointer',
          fontSize: '13px',
          fontWeight: '600',
          alignSelf: 'flex-start',
          fontFamily: 'inherit',
        },
        onClick: function () {
          messagesEl.innerHTML = '';
          history = [];
          renderFlowNode('start');
        },
      }, '🔄 Reiniciar conversa');
      messagesEl.appendChild(restartBtn);
      scrollToBottom();
      return;
    }

    if (href) {
      var link = el('a', {
        href: href,
        target: '_blank',
        rel: 'noopener noreferrer',
        style: {
          display: 'inline-block',
          padding: '9px 18px',
          borderRadius: '8px',
          backgroundColor: color,
          color: '#fff',
          textDecoration: 'none',
          fontSize: '13px',
          fontWeight: '600',
          alignSelf: 'flex-start',
          fontFamily: 'inherit',
        },
      }, label);
      messagesEl.appendChild(link);
      scrollToBottom();
    }
  }

  // ─── AI mode ──────────────────────────────────────────────────────────────
  function sendMessage() {
    if (!inputEl) return;
    var text = inputEl.value.trim();
    if (!text) return;

    inputEl.value = '';
    inputEl.disabled = true;
    sendBtn.disabled = true;

    addUserMessage(text);
    var typing = addTypingIndicator();

    fetch(BASE_URL + '/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        businessId: businessId,
        sessionId: sessionId,
        message: text,
        history: history,
      }),
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        typing.remove();
        if (data.error) {
          addBotMessage('Desculpe, não consegui processar sua mensagem. ' + (data.error || ''));
        } else {
          addBotMessage(data.reply);
          history.push({ role: 'user', content: text });
          history.push({ role: 'assistant', content: data.reply });
          if (history.length > 20) history = history.slice(history.length - 20);
        }
      })
      .catch(function () {
        typing.remove();
        addBotMessage('Ocorreu um erro. Por favor, tente novamente.');
      })
      .finally(function () {
        inputEl.disabled = false;
        sendBtn.disabled = false;
        inputEl.focus();
      });
  }
})();
