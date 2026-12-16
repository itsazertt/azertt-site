(() => {
  const cfg = window.AZERTT_CONFIG || {};

  /* =========================================================
     1. Background Media Setup (supports .gif, .webp, .mp4)
     ========================================================= */
  function initBackground() {
    const slot = document.getElementById('bg-media-slot');
    const bg = cfg.background || {};
    if (!slot || !bg.src) return;

    const wantsVideo = bg.type === 'video' || /\.(mp4|webm)(\?.*)?$/i.test(bg.src);
    const existingVideo = slot.querySelector('video');
    if (wantsVideo && existingVideo && existingVideo.getAttribute('src') === bg.src) {
      existingVideo.muted = true;
      existingVideo.play().catch(() => {});
      return;
    }

    slot.innerHTML = '';

    if (wantsVideo) {
      const video = document.createElement('video');
      video.className = 'bg-media';
      video.src = bg.src;
      if (bg.poster) video.poster = bg.poster;
      video.autoplay = true;
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      slot.appendChild(video);
      video.play().catch(() => {});
    } else {
      const img = document.createElement('img');
      const isAnimatedGif = /\.gif(\?.*)?$/i.test(bg.src);
      img.className = isAnimatedGif ? 'bg-media' : 'bg-media bg-media--still';
      img.src = bg.src;
      img.alt = '';
      slot.appendChild(img);
    }
  }

  /* =========================================================
     2. Tab Navigation (Home / Socials / Contact / Projects)
     ========================================================= */
  const VALID_TABS = new Set(['home', 'socials', 'contact', 'projects']);
  const views = {
    home: document.getElementById('panel-home'),
    socials: document.getElementById('panel-socials'),
    contact: document.getElementById('panel-contact'),
    projects: document.getElementById('panel-projects'),
  };
  const navButtons = Array.from(document.querySelectorAll('.nav-tab[data-tab]'));

  let currentView = 'home';

  function setView(target, updateHash = true) {
    const next = VALID_TABS.has(target) ? target : 'home';
    currentView = next;
    document.body.dataset.view = next;

    Object.entries(views).forEach(([key, el]) => {
      if (!el) return;
      const active = key === next;
      el.hidden = !active;
      el.classList.toggle('is-active', active);
    });

    navButtons.forEach((btn) => {
      const active = btn.dataset.tab === next;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-expanded', String(active));
    });

    if (updateHash) {
      const nextHash = next === 'home' ? '' : `#${next}`;
      if (window.location.hash !== nextHash) {
        history.replaceState(null, '', nextHash || window.location.pathname + window.location.search);
      }
    }

    if (next !== 'home') {
      window.scrollTo(0, 0);
      document.body.dataset.scrolled = 'false';
      const bgLayer = document.getElementById('bg-scroll-layer');
      if (bgLayer) {
        bgLayer.style.opacity = '1';
        bgLayer.style.transform = '';
      }
    } else {
      window.dispatchEvent(new Event('scroll'));
    }
  }

  function initNavigation() {
    navButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        setView(currentView === tab ? 'home' : tab);
      });
    });

    document.querySelectorAll('[data-action="home"]').forEach((el) => {
      el.addEventListener('click', () => {
        if (currentView === 'home') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          setView('home');
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      const wmpBackdrop = document.getElementById('wmp-backdrop');
      if (wmpBackdrop && !wmpBackdrop.hidden) return;
      if (e.key === 'Escape' && currentView !== 'home') {
        setView('home');
      }
    });

    window.addEventListener('hashchange', () => {
      const hashTab = window.location.hash.replace('#', '').toLowerCase();
      setView(VALID_TABS.has(hashTab) ? hashTab : 'home', false);
    });

    const initialHash = window.location.hash.replace('#', '').toLowerCase();
    setView(VALID_TABS.has(initialHash) ? initialHash : 'home', false);
  }

  /* =========================================================
     3. Social Links Renderer
     ========================================================= */
  const SOCIAL_ICONS = {
    tiktok:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>',
    twitch:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0 1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z"/></svg>',
    youtube:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>',
    x:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
    discord:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>',
  };

  function initSocials() {
    const list = document.getElementById('social-list');
    if (!list || !Array.isArray(cfg.socials)) return;

    list.innerHTML = '';
    cfg.socials.forEach((item) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.className = 'social-link';
      a.href = item.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';

      const iconWrap = document.createElement('span');
      iconWrap.className = 'social-link__icon';
      iconWrap.innerHTML = SOCIAL_ICONS[item.id] || SOCIAL_ICONS.x;

      const meta = document.createElement('span');
      meta.className = 'social-link__meta';

      const nameEl = document.createElement('span');
      nameEl.className = 'social-link__name';
      nameEl.textContent = item.name;

      const handleEl = document.createElement('span');
      handleEl.className = 'social-link__handle';
      handleEl.textContent = item.handle;

      meta.append(nameEl, handleEl);

      const arrow = document.createElement('span');
      arrow.className = 'social-link__arrow';
      arrow.textContent = '↗';
      arrow.setAttribute('aria-hidden', 'true');

      a.append(iconWrap, meta, arrow);
      li.appendChild(a);
      list.appendChild(li);
    });
  }

  /* =========================================================
     4. Live Discord Presence Card (Lanyard REST + WebSocket)
     ========================================================= */
  const STATUS_LABELS = {
    online: 'online',
    idle: 'idle',
    dnd: 'dnd',
    offline: 'offline',
  };

  function resolveActivityAsset(activity) {
    if (!activity || !activity.assets || !activity.assets.large_image) return '';
    const img = activity.assets.large_image;
    if (img.startsWith('mp:external/')) {
      return `https://media.discordapp.net/external/${img.slice('mp:external/'.length)}`;
    }
    if (img.startsWith('spotify:')) {
      return `https://i.scdn.co/image/${img.slice('spotify:'.length)}`;
    }
    if (activity.application_id) {
      return `https://cdn.discordapp.com/app-assets/${activity.application_id}/${img}.png`;
    }
    return '';
  }

  function extractDiscordViewModel(data) {
    const dc = cfg.discord || {};
    const user = data.discord_user || {};
    const status = STATUS_LABELS[data.discord_status] ? data.discord_status : 'offline';

    let avatarUrl = dc.fallbackAvatar || './assets/az-logo.png';
    if (user.id && user.avatar) {
      const ext = user.avatar.startsWith('a_') ? 'gif' : 'png';
      avatarUrl = `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=128`;
    } else if (user.id) {
      const defaultIdx = Number((BigInt(user.id) >> 22n) % 6n);
      avatarUrl = `https://cdn.discordapp.com/embed/avatars/${defaultIdx}.png`;
    }

    let decorationUrl = '';
    if (user.avatar_decoration_data && user.avatar_decoration_data.asset) {
      decorationUrl = `https://cdn.discordapp.com/avatar-decoration-presets/${user.avatar_decoration_data.asset}.png?size=160`;
    }

    const displayName = user.global_name || user.username || dc.fallbackDisplayName || 'azertt';
    const handle = user.username ? `@${user.username}` : `@${dc.fallbackUsername || 'itsazertt'}`;

    const activities = Array.isArray(data.activities) ? data.activities : [];
    const customStatus = activities.find((a) => a.type === 4);
    const activeApp = activities.find((a) => a.type !== 4 && a.name !== 'Spotify');

    let activityText = '';
    let artUrl = '';

    if (data.listening_to_spotify && data.spotify) {
      activityText = `listening to ${data.spotify.song} — ${data.spotify.artist}`;
      artUrl = data.spotify.album_art_url || '';
    } else if (activeApp) {
      const verb = activeApp.type === 2 ? 'listening to' : activeApp.type === 3 ? 'watching' : 'on';
      const detail = activeApp.details || activeApp.state || '';
      activityText = detail ? `${verb} ${activeApp.name} — ${detail}` : `${verb} ${activeApp.name}`;
      artUrl = resolveActivityAsset(activeApp);
    } else if (customStatus && (customStatus.state || customStatus.emoji)) {
      const emoji = customStatus.emoji && !customStatus.emoji.id ? `${customStatus.emoji.name} ` : '';
      activityText = `${emoji}${customStatus.state || ''}`.trim();
    }

    return {
      status,
      statusLabel: STATUS_LABELS[status],
      avatarUrl,
      decorationUrl,
      displayName,
      handle,
      activityText,
      artUrl,
    };
  }

  function renderDiscordCards(vm) {
    const cards = [
      document.getElementById('discord-card-home'),
      document.getElementById('discord-card-socials'),
    ].filter(Boolean);

    cards.forEach((card) => {
      card.dataset.status = vm.status;

      const avatar = card.querySelector('.discord-card__avatar');
      const deco = card.querySelector('.discord-card__decoration');
      const name = card.querySelector('.discord-card__name');
      const handle = card.querySelector('.discord-card__handle');
      const pill = card.querySelector('.discord-card__status-pill');
      const activity = card.querySelector('.discord-card__activity');
      const art = card.querySelector('.discord-card__art');
      const join = card.querySelector('.discord-card__join');

      if (avatar) avatar.src = vm.avatarUrl;
      if (deco) {
        if (vm.decorationUrl) {
          deco.src = vm.decorationUrl;
          deco.hidden = false;
        } else {
          deco.hidden = true;
        }
      }
      if (name) name.textContent = vm.displayName;
      if (handle) handle.textContent = vm.handle;
      if (pill) pill.textContent = vm.statusLabel;
      if (activity) {
        if (vm.activityText) {
          activity.textContent = vm.activityText;
          activity.title = vm.activityText;
          activity.hidden = false;
        } else {
          activity.textContent = '';
          activity.hidden = true;
        }
      }
      if (art) {
        if (vm.artUrl) {
          art.src = vm.artUrl;
          art.hidden = false;
        } else {
          art.hidden = true;
        }
      }
      if (join && cfg.discord && cfg.discord.serverInvite) {
        join.href = cfg.discord.serverInvite;
      }
    });
  }

  function initDiscordPresence() {
    const dc = cfg.discord || {};
    const userId = (dc.userId || '').trim();

    renderDiscordCards({
      status: 'offline',
      statusLabel: 'offline',
      avatarUrl: dc.fallbackAvatar || './assets/az-logo.png',
      decorationUrl: '',
      displayName: dc.fallbackDisplayName || 'azertt',
      handle: `@${dc.fallbackUsername || 'itsazertt'}`,
      activityText: '',
      artUrl: '',
    });

    if (!userId) {
      console.info(
        '[azertt] Set discord.userId in config.js (and join discord.gg/lanyard) to enable live Discord PFP & status.'
      );
      return;
    }

    // Immediate REST hydration
    fetch(`https://api.lanyard.rest/v1/users/${encodeURIComponent(userId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (payload && payload.success && payload.data) {
          renderDiscordCards(extractDiscordViewModel(payload.data));
        }
      })
      .catch(() => {});

    // Live WebSocket updates
    let ws;
    let heartbeatTimer;

    function connectSocket() {
      try {
        ws = new WebSocket('wss://api.lanyard.rest/socket');
      } catch {
        return;
      }

      ws.addEventListener('message', (event) => {
        let msg;
        try {
          msg = JSON.parse(event.data);
        } catch {
          return;
        }

        if (msg.op === 1 && msg.d && msg.d.heartbeat_interval) {
          ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: userId } }));
          clearInterval(heartbeatTimer);
          heartbeatTimer = setInterval(() => {
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ op: 3 }));
            }
          }, msg.d.heartbeat_interval);
        }

        if (msg.op === 0 && (msg.t === 'INIT_STATE' || msg.t === 'PRESENCE_UPDATE') && msg.d) {
          renderDiscordCards(extractDiscordViewModel(msg.d));
        }
      });

      ws.addEventListener('close', () => {
        clearInterval(heartbeatTimer);
        setTimeout(connectSocket, 6000);
      });
    }

    connectSocket();
  }

  /* =========================================================
     5. Contact Form (Web3Forms / Cloudflare Pages Function)
     ========================================================= */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    const statusEl = document.getElementById('form-status');
    const submitBtn = document.getElementById('contact-submit');
    if (!form || !statusEl || !submitBtn) return;

    function setStatus(message, type = '') {
      statusEl.textContent = message;
      statusEl.className = 'form-status';
      if (type) statusEl.classList.add(`is-${type}`);
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const data = new FormData(form);
      if (data.get('botcheck')) return; // silent honeypot drop

      const name = String(data.get('name') || '').trim();
      const email = String(data.get('email') || '').trim();
      const topic = String(data.get('topic') || 'General Inquiry').trim();
      const message = String(data.get('message') || '').trim();

      if (!name || !email || !message) {
        setStatus('please fill out your name, email, and message.', 'error');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setStatus('please enter a valid email address.', 'error');
        return;
      }

      const contactCfg = cfg.contact || {};
      const mode = contactCfg.mode || 'web3forms';
      const w3Key = (contactCfg.web3formsAccessKey || '').trim();

      submitBtn.disabled = true;
      setStatus('sending...');

      try {
        if (mode === 'web3forms' && w3Key) {
          const res = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              access_key: w3Key,
              subject: `[azertt] ${topic} from ${name}`,
              from_name: name,
              email,
              replyto: email,
              topic,
              message,
            }),
          });
          const result = await res.json();
          if (!res.ok || !result.success) {
            throw new Error(result.message || 'failed to send message.');
          }
          form.reset();
          setStatus('message sent — i’ll get back to you soon.', 'success');
        } else if (mode === 'cloudflare') {
          const res = await fetch(contactCfg.cloudflareEndpoint || '/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, topic, message }),
          });
          const result = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(result.error || 'failed to send message.');
          }
          form.reset();
          setStatus('message sent — i’ll get back to you soon.', 'success');
        } else if (contactCfg.fallbackEmail) {
          const subject = encodeURIComponent(`[azertt] ${topic} from ${name}`);
          const body = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
          window.location.href = `mailto:${contactCfg.fallbackEmail}?subject=${subject}&body=${body}`;
          setStatus('opening your email app...', 'success');
        } else {
          setStatus('add your web3forms key in config.js to activate email delivery.', 'error');
        }
      } catch (err) {
        setStatus(err.message || 'something went wrong. try again shortly.', 'error');
      } finally {
        submitBtn.disabled = false;
      }
    });
  }

  /* =========================================================
     6. Subtle Hero Parallax & Star Cursor + Sparkle Particles
     ========================================================= */
  function initPointerFX() {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer) return;

    const emblem = document.getElementById('hero-emblem');
    const star = document.getElementById('cursor-star');
    const canvas = document.getElementById('cursor-particles');
    const ctx = canvas && !reduced ? canvas.getContext('2d') : null;

    if (star) {
      document.body.classList.add('has-star-cursor');
    }

    const particles = [];
    let rafId = 0;
    let lastSpawnX = -999;
    let lastSpawnY = -999;

    function resizeCanvas() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (canvas && ctx) {
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas, { passive: true });
    }

    function drawMiniStar(x, y, r, rot, alpha, tint) {
      // Soft halo without expensive canvas shadowBlur
      ctx.globalAlpha = alpha * 0.28;
      ctx.fillStyle = '#9be8ff';
      ctx.beginPath();
      ctx.arc(x, y, r * 1.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = tint;
      ctx.beginPath();
      const inner = r * 0.24;
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : inner;
        const ang = (i * Math.PI) / 4;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function spawnParticles(x, y, count, burst = false) {
      if (!ctx || window.__azDraggingWindow) return;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = burst ? 0.9 + Math.random() * 2.1 : 0.2 + Math.random() * 0.75;
        particles.push({
          x: x + (Math.random() - 0.5) * (burst ? 4 : 8),
          y: y + (Math.random() - 0.5) * (burst ? 4 : 8),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed + (burst ? 0.1 : 0.35),
          size: burst ? 3 + Math.random() * 3.8 : 2 + Math.random() * 3.2,
          rot: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 0.1,
          life: 1,
          decay: burst ? 0.028 + Math.random() * 0.018 : 0.026 + Math.random() * 0.02,
          isStar: Math.random() < (burst ? 0.8 : 0.55),
          tint: Math.random() < 0.38 ? '#b8f0ff' : '#ffffff',
        });
      }
      if (particles.length > 48) {
        particles.splice(0, particles.length - 48);
      }
      if (!rafId) {
        rafId = requestAnimationFrame(tickParticles);
      }
    }

    function tickParticles() {
      if (!ctx) {
        rafId = 0;
        return;
      }
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.97;
        p.vy *= 0.97;
        p.rot += p.vRot;
        p.life -= p.decay;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        const alpha = p.life * p.life * 0.9;
        if (p.isStar) {
          drawMiniStar(p.x, p.y, p.size * (0.55 + p.life * 0.45), p.rot, alpha, p.tint);
        } else {
          ctx.globalAlpha = alpha * 0.25;
          ctx.fillStyle = '#9be8ff';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.85 * p.life, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.tint;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.42 * p.life, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;

      if (particles.length > 0) {
        rafId = requestAnimationFrame(tickParticles);
      } else {
        rafId = 0;
      }
    }

    let cursorRaf = 0;
    let cursorX = -100;
    let cursorY = -100;

    function flushCursor() {
      cursorRaf = 0;
      if (star) {
        star.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
        star.classList.add('is-visible');
      }
    }

    window.addEventListener('pointermove', (e) => {
      cursorX = e.clientX;
      cursorY = e.clientY;
      if (!cursorRaf) {
        cursorRaf = requestAnimationFrame(flushCursor);
      }

      if (ctx && !window.__azDraggingWindow) {
        const dist = Math.hypot(e.clientX - lastSpawnX, e.clientY - lastSpawnY);
        if (dist >= 12) {
          lastSpawnX = e.clientX;
          lastSpawnY = e.clientY;
          spawnParticles(e.clientX, e.clientY, dist > 36 ? 2 : 1, false);
        }
      }

      if (!reduced && emblem && currentView === 'home' && !window.__azDraggingWindow && window.scrollY < 160) {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        emblem.style.transform = `perspective(900px) rotateY(${nx * 4.5}deg) rotateX(${-ny * 4.5}deg)`;
      }
    }, { passive: true });

    window.addEventListener('pointerdown', (e) => {
      if (star) star.classList.add('is-down');
      spawnParticles(e.clientX, e.clientY, 8, true);
    });

    window.addEventListener('pointerup', () => {
      if (star) star.classList.remove('is-down');
    });

    document.addEventListener('pointerleave', () => {
      if (star) star.classList.remove('is-visible', 'is-down');
      if (emblem) emblem.style.transform = '';
    });

    const interactiveSelector = 'a, button, input, select, textarea, [role="slider"]';
    document.addEventListener('pointerover', (e) => {
      if (star && e.target.closest(interactiveSelector)) {
        star.classList.add('is-hover');
      }
    });
    document.addEventListener('pointerout', (e) => {
      if (star && e.target.closest(interactiveSelector)) {
        star.classList.remove('is-hover');
      }
    });
  }

  /* =========================================================
     7. Bottom-Left Playlist / Now Playing Player
     ========================================================= */
  function initMusicPlayer() {
    const musicCfg = cfg.music || {};
    const dock = document.getElementById('music-dock');
    const rawTracks = Array.isArray(musicCfg.tracks) ? musicCfg.tracks.slice() : [];
    if (!dock || rawTracks.length === 0) {
      if (dock) dock.hidden = true;
      return;
    }

    const titleEl = document.getElementById('music-title');
    const artistEl = document.getElementById('music-artist');
    const eyebrowEl = document.getElementById('music-eyebrow');
    const timeEl = document.getElementById('music-time');
    const prevBtn = document.getElementById('music-prev');
    const toggleBtn = document.getElementById('music-toggle');
    const nextBtn = document.getElementById('music-next');
    const muteBtn = document.getElementById('music-mute');
    const volumeSlider = document.getElementById('music-volume');
    const progressWrap = document.getElementById('music-progress');
    const progressFill = document.getElementById('music-progress-fill');

    // Fisher-Yates shuffle so every visit starts fresh
    if (musicCfg.shuffleOnLoad !== false && rawTracks.length > 1) {
      for (let i = rawTracks.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [rawTracks[i], rawTracks[j]] = [rawTracks[j], rawTracks[i]];
      }
    }

    const audio = new Audio();
    audio.preload = 'auto';

    const initialVol = typeof musicCfg.defaultVolume === 'number'
      ? Math.min(1, Math.max(0, musicCfg.defaultVolume))
      : 0.2;
    audio.volume = initialVol;
    if (volumeSlider) volumeSlider.value = String(initialVol);

    let trackIndex = 0;
    let lastNonZeroVol = initialVol || 0.2;
    let userPaused = false;
    let waitingForGesture = false;

    function formatTime(sec) {
      if (!Number.isFinite(sec) || sec < 0) return '0:00';
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m}:${String(s).padStart(2, '0')}`;
    }

    function syncPlayState() {
      const playing = !audio.paused && !audio.ended;
      dock.dataset.playing = String(playing);
      if (eyebrowEl) {
        if (playing) {
          eyebrowEl.textContent = 'now playing';
        } else if (waitingForGesture) {
          eyebrowEl.textContent = 'click to play';
        } else {
          eyebrowEl.textContent = 'paused';
        }
      }
    }

    function syncMuteState() {
      const isMuted = audio.muted || audio.volume === 0;
      dock.dataset.muted = String(isMuted);
    }

    function loadTrack(idx, autoPlay = false) {
      trackIndex = (idx + rawTracks.length) % rawTracks.length;
      const track = rawTracks[trackIndex];
      audio.src = track.src;

      if (titleEl) {
        titleEl.textContent = track.title;
        titleEl.title = track.title;
      }
      if (artistEl) {
        artistEl.textContent = track.artist;
        artistEl.title = track.artist;
      }
      if (timeEl) timeEl.textContent = '0:00';
      if (progressFill) progressFill.style.width = '0%';
      if (progressWrap) progressWrap.setAttribute('aria-valuenow', '0');

      if (autoPlay) {
        attemptPlay();
      } else {
        syncPlayState();
      }
    }

    function attemptPlay() {
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          waitingForGesture = false;
          userPaused = false;
          syncPlayState();
        }).catch(() => {
          waitingForGesture = true;
          syncPlayState();
        });
      }
    }

    function unlockOnFirstGesture(e) {
      if (!waitingForGesture || userPaused) return;
      const wmpBackdrop = document.getElementById('wmp-backdrop');
      if (wmpBackdrop && !wmpBackdrop.hidden) return;
      if (
        e.target &&
        e.target.closest &&
        (e.target.closest('#music-dock') ||
          e.target.closest('[data-action="open-video"]') ||
          e.target.closest('.project-card') ||
          e.target.closest('#wmp-backdrop'))
      ) {
        return;
      }
      attemptPlay();
    }

    document.addEventListener('pointerdown', unlockOnFirstGesture, { passive: true });
    document.addEventListener('click', unlockOnFirstGesture, { passive: true });
    document.addEventListener('touchstart', unlockOnFirstGesture, { passive: true });
    document.addEventListener('keydown', unlockOnFirstGesture);

    audio.addEventListener('play', () => {
      waitingForGesture = false;
      syncPlayState();
    });

    audio.addEventListener('pause', () => {
      syncPlayState();
    });

    audio.addEventListener('timeupdate', () => {
      const dur = audio.duration;
      const cur = audio.currentTime;
      if (timeEl) {
        timeEl.textContent = Number.isFinite(dur) ? `${formatTime(cur)} / ${formatTime(dur)}` : formatTime(cur);
      }
      if (Number.isFinite(dur) && dur > 0) {
        const pct = Math.min(100, Math.max(0, (cur / dur) * 100));
        if (progressFill) progressFill.style.width = `${pct}%`;
        if (progressWrap) progressWrap.setAttribute('aria-valuenow', String(Math.round(pct)));
      }
    });

    audio.addEventListener('loadedmetadata', () => {
      if (timeEl && Number.isFinite(audio.duration)) {
        timeEl.textContent = `0:00 / ${formatTime(audio.duration)}`;
      }
    });

    audio.addEventListener('ended', () => {
      loadTrack(trackIndex + 1, true);
    });

    audio.addEventListener('error', () => {
      // Skip broken track cleanly without looping forever
      if (rawTracks.length > 1 && !audio.paused) {
        loadTrack(trackIndex + 1, true);
      }
    });

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        if (audio.paused) {
          userPaused = false;
          attemptPlay();
        } else {
          userPaused = true;
          waitingForGesture = false;
          audio.pause();
        }
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (audio.currentTime > 3) {
          audio.currentTime = 0;
        } else {
          userPaused = false;
          loadTrack(trackIndex - 1, true);
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        userPaused = false;
        loadTrack(trackIndex + 1, true);
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        if (audio.muted || audio.volume === 0) {
          audio.muted = false;
          audio.volume = lastNonZeroVol || 0.2;
          if (volumeSlider) volumeSlider.value = String(audio.volume);
        } else {
          lastNonZeroVol = audio.volume;
          audio.muted = true;
        }
        syncMuteState();
      });
    }

    if (volumeSlider) {
      volumeSlider.addEventListener('input', () => {
        const val = parseFloat(volumeSlider.value);
        if (!Number.isFinite(val)) return;
        audio.volume = val;
        audio.muted = val === 0;
        if (val > 0) lastNonZeroVol = val;
        syncMuteState();
      });
    }

    if (progressWrap) {
      progressWrap.addEventListener('click', (e) => {
        if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
        const rect = progressWrap.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        audio.currentTime = ratio * audio.duration;
      });

      progressWrap.addEventListener('keydown', (e) => {
        if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
        if (e.key === 'ArrowRight') {
          audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
        } else if (e.key === 'ArrowLeft') {
          audio.currentTime = Math.max(0, audio.currentTime - 5);
        }
      });
    }

    syncMuteState();
    loadTrack(0, true);

    let pausedByVideo = false;
    return {
      pauseForVideo() {
        if (!audio.paused && !audio.ended) {
          pausedByVideo = true;
          audio.pause();
        } else {
          pausedByVideo = false;
        }
      },
      resumeAfterVideo() {
        if (pausedByVideo && !userPaused) {
          pausedByVideo = false;
          attemptPlay();
        } else {
          pausedByVideo = false;
        }
      },
    };
  }

  /* =========================================================
     8. Retro Microsoft Video Player Popup (Logo Trigger)
     ========================================================= */
  function initVideoModal(musicApi) {
    const editCfg = cfg.featuredEdit || {};
    const backdrop = document.getElementById('wmp-backdrop');
    const win = document.getElementById('wmp-window');
    const titlebar = document.getElementById('wmp-titlebar');
    const titleText = document.getElementById('wmp-title-text');
    const video = document.getElementById('wmp-video');
    const scrub = document.getElementById('wmp-scrub');
    const scrubFill = document.getElementById('wmp-scrub-fill');
    const scrubThumb = document.getElementById('wmp-scrub-thumb');
    const playBtn = document.getElementById('wmp-play');
    const stopBtn = document.getElementById('wmp-stop');
    const rewBtn = document.getElementById('wmp-rew');
    const fwdBtn = document.getElementById('wmp-fwd');
    const loopBtn = document.getElementById('wmp-loop');
    const muteBtn = document.getElementById('wmp-mute');
    const volSlider = document.getElementById('wmp-vol-slider');
    const statusEl = document.getElementById('wmp-status');
    const timeEl = document.getElementById('wmp-time');
    const minBtn = document.getElementById('wmp-min');
    const maxBtn = document.getElementById('wmp-max');
    const closeBtn = document.getElementById('wmp-close');
    const menuClose = document.getElementById('wmp-menu-close');
    const menuSize = document.getElementById('wmp-menu-size');
    const menuPlay = document.getElementById('wmp-menu-play');
    const menuLoop = document.getElementById('wmp-menu-loop');

    if (!backdrop || !win || !video || !editCfg.src) return;

    if (titleText && editCfg.title) {
      titleText.textContent = editCfg.title;
    }

    const defaultVol = typeof editCfg.defaultVolume === 'number'
      ? Math.min(1, Math.max(0, editCfg.defaultVolume))
      : 0.75;
    video.volume = defaultVol;
    video.loop = true;
    if (volSlider) volSlider.value = String(defaultVol);

    let lastVol = defaultVol || 0.75;
    let activeEdit = editCfg;
    let loadedSrc = '';
    let isScrubbing = false;
    let hasDragged = false;
    let winLeft = 0;
    let winTop = 0;

    function applyWindowPosition(x, y, knownWidth) {
      const w = knownWidth || win.offsetWidth || 640;
      const maxX = Math.max(12, window.innerWidth - Math.min(w, 140));
      const minX = -Math.max(0, w - 140);
      const maxY = Math.max(12, window.innerHeight - 40);
      winLeft = Math.min(maxX, Math.max(minX, x));
      winTop = Math.min(maxY, Math.max(8, y));
      win.style.transform = `translate3d(${Math.round(winLeft)}px, ${Math.round(winTop)}px, 0)`;
    }

    function centerWindow() {
      const w = win.offsetWidth || 640;
      const h = win.offsetHeight || 480;
      const x = (window.innerWidth - w) / 2;
      const y = (window.innerHeight - h) / 2;
      applyWindowPosition(x, y, w);
    }

    function fmtWmpTime(sec) {
      if (!Number.isFinite(sec) || sec < 0) return '00:00';
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    function updateProgressUI() {
      const dur = video.duration;
      const cur = video.currentTime;
      if (timeEl) {
        timeEl.textContent = `${fmtWmpTime(cur)} / ${fmtWmpTime(dur)}`;
      }
      if (Number.isFinite(dur) && dur > 0) {
        const pct = Math.min(100, Math.max(0, (cur / dur) * 100));
        if (scrubFill) scrubFill.style.width = `${pct}%`;
        if (scrubThumb) scrubThumb.style.left = `${pct}%`;
        if (scrub) scrub.setAttribute('aria-valuenow', String(Math.round(pct)));
      }
    }

    function syncState(customLabel) {
      const playing = !video.paused && !video.ended;
      win.dataset.playing = String(playing);
      win.dataset.muted = String(video.muted || video.volume === 0);
      if (statusEl) {
        const fileHint = activeEdit && activeEdit.filename ? ` — ${activeEdit.filename}` : '';
        statusEl.textContent = customLabel || (playing ? `Playing${fileHint}` : `Paused${fileHint}`);
      }
    }

    function togglePlay() {
      if (video.paused || video.ended) {
        // Pause any hovered project preview clips so only the player decodes video
      document.querySelectorAll('.project-card__preview').forEach((pv) => {
        pv.pause();
        if (pv.parentElement) pv.parentElement.classList.remove('is-previewing');
      });

      if (musicApi) musicApi.pauseForVideo();
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    }

    function toggleLoop() {
      video.loop = !video.loop;
      if (loopBtn) {
        loopBtn.classList.toggle('is-pressed', video.loop);
        loopBtn.setAttribute('aria-pressed', String(video.loop));
      }
      syncState(video.loop ? 'Loop: On' : 'Loop: Off');
    }

    function toggleExpand() {
      win.classList.toggle('is-expanded');
      requestAnimationFrame(centerWindow);
    }

    function openModal(item) {
      const nextEdit = item && item.src ? item : editCfg;
      if (!nextEdit || !nextEdit.src) return;
      activeEdit = nextEdit;

      if (titleText) {
        titleText.textContent = nextEdit.title || 'azertt — video';
      }

      if (loadedSrc !== nextEdit.src) {
        video.src = nextEdit.src;
        loadedSrc = nextEdit.src;
        video.currentTime = 0;
        if (scrubFill) scrubFill.style.width = '0%';
        if (scrubThumb) scrubThumb.style.left = '0%';
        if (timeEl) timeEl.textContent = '00:00 / 00:00';
      }

      if (backdrop.hidden) {
        hasDragged = false;
        backdrop.hidden = false;
        centerWindow();
      } else if (!hasDragged) {
        requestAnimationFrame(centerWindow);
      }

      // Pause any hovered project preview clips so only the player decodes video
      document.querySelectorAll('.project-card__preview').forEach((pv) => {
        pv.pause();
        if (pv.parentElement) pv.parentElement.classList.remove('is-previewing');
      });

      if (musicApi) musicApi.pauseForVideo();
      video.play().catch(() => {
        syncState('Ready — click Play');
      });
      syncState();
    }

    function closeModal() {
      if (backdrop.hidden) return;
      video.pause();
      backdrop.hidden = true;
      if (musicApi) musicApi.resumeAfterVideo();
    }

    document.querySelectorAll('[data-action="open-video"]').forEach((el) => {
      el.addEventListener('click', () => openModal(editCfg));
    });

    [closeBtn, minBtn, menuClose].filter(Boolean).forEach((btn) => {
      btn.addEventListener('click', closeModal);
    });

    [maxBtn, menuSize].filter(Boolean).forEach((btn) => {
      btn.addEventListener('click', toggleExpand);
    });

    [playBtn, menuPlay, video].filter(Boolean).forEach((el) => {
      el.addEventListener('click', togglePlay);
    });

    [loopBtn, menuLoop].filter(Boolean).forEach((el) => {
      el.addEventListener('click', toggleLoop);
    });

    if (stopBtn) {
      stopBtn.addEventListener('click', () => {
        video.pause();
        video.currentTime = 0;
        updateProgressUI();
        syncState('Stopped');
      });
    }

    if (rewBtn) {
      rewBtn.addEventListener('click', () => {
        video.currentTime = Math.max(0, video.currentTime - 2);
        updateProgressUI();
      });
    }

    if (fwdBtn) {
      fwdBtn.addEventListener('click', () => {
        if (!Number.isFinite(video.duration)) return;
        video.currentTime = Math.min(video.duration, video.currentTime + 2);
        updateProgressUI();
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        if (video.muted || video.volume === 0) {
          video.muted = false;
          video.volume = lastVol || 0.75;
          if (volSlider) volSlider.value = String(video.volume);
        } else {
          lastVol = video.volume;
          video.muted = true;
        }
        syncState();
      });
    }

    if (volSlider) {
      volSlider.addEventListener('input', () => {
        const val = parseFloat(volSlider.value);
        if (!Number.isFinite(val)) return;
        video.volume = val;
        video.muted = val === 0;
        if (val > 0) lastVol = val;
        syncState();
      });
    }

    // Smooth click & drag scrubbing
    if (scrub) {
      const seekFromEvent = (e) => {
        if (!Number.isFinite(video.duration) || video.duration <= 0) return;
        const rect = scrub.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        video.currentTime = ratio * video.duration;
        updateProgressUI();
      };

      scrub.addEventListener('pointerdown', (e) => {
        isScrubbing = true;
        scrub.setPointerCapture(e.pointerId);
        seekFromEvent(e);
      });

      scrub.addEventListener('pointermove', (e) => {
        if (!isScrubbing) return;
        seekFromEvent(e);
      });

      const endScrub = (e) => {
        if (!isScrubbing) return;
        isScrubbing = false;
        if (scrub.hasPointerCapture(e.pointerId)) {
          scrub.releasePointerCapture(e.pointerId);
        }
      };

      scrub.addEventListener('pointerup', endScrub);
      scrub.addEventListener('pointercancel', endScrub);

      scrub.addEventListener('keydown', (e) => {
        if (!Number.isFinite(video.duration) || video.duration <= 0) return;
        if (e.key === 'ArrowRight') {
          video.currentTime = Math.min(video.duration, video.currentTime + 1);
          updateProgressUI();
        } else if (e.key === 'ArrowLeft') {
          video.currentTime = Math.max(0, video.currentTime - 1);
          updateProgressUI();
        }
      });
    }

    // Draggable classic titlebar (GPU transform + rAF batched, zero layout reflows)
    if (titlebar) {
      let dragging = false;
      let dragRaf = 0;
      let startMouseX = 0;
      let startMouseY = 0;
      let startLeft = 0;
      let startTop = 0;
      let cachedWidth = 640;
      let pendingX = 0;
      let pendingY = 0;

      function flushDrag() {
        dragRaf = 0;
        applyWindowPosition(pendingX, pendingY, cachedWidth);
      }

      titlebar.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        e.preventDefault();
        dragging = true;
        window.__azDraggingWindow = true;
        cachedWidth = win.offsetWidth || 640;
        startLeft = winLeft;
        startTop = winTop;
        startMouseX = e.clientX;
        startMouseY = e.clientY;
        titlebar.setPointerCapture(e.pointerId);
      });

      titlebar.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        hasDragged = true;
        pendingX = startLeft + (e.clientX - startMouseX);
        pendingY = startTop + (e.clientY - startMouseY);
        if (!dragRaf) {
          dragRaf = requestAnimationFrame(flushDrag);
        }
      });

      const stopDrag = (e) => {
        if (!dragging) return;
        dragging = false;
        window.__azDraggingWindow = false;
        if (dragRaf) {
          cancelAnimationFrame(dragRaf);
          dragRaf = 0;
          applyWindowPosition(pendingX, pendingY, cachedWidth);
        }
        if (titlebar.hasPointerCapture(e.pointerId)) {
          titlebar.releasePointerCapture(e.pointerId);
        }
      };

      titlebar.addEventListener('pointerup', stopDrag);
      titlebar.addEventListener('pointercancel', stopDrag);

      window.addEventListener('resize', () => {
        if (!backdrop.hidden) applyWindowPosition(winLeft, winTop);
      });
    }

    video.addEventListener('loadedmetadata', () => {
      updateProgressUI();
      if (!backdrop.hidden && !hasDragged) {
        centerWindow();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (backdrop.hidden) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
      } else if (e.key === ' ' && !e.target.closest('button, input')) {
        e.preventDefault();
        togglePlay();
      }
    });

    video.addEventListener('play', () => syncState());
    video.addEventListener('pause', () => syncState());
    video.addEventListener('timeupdate', () => {
      if (!isScrubbing) updateProgressUI();
    });
    video.addEventListener('ended', () => syncState('Stopped'));

    return {
      open: openModal,
      close: closeModal,
    };
  }

  /* =========================================================
     9. Scroll-Down Projects Showcase & Background Upward Fade
     ========================================================= */
  function initProjectsShowcase(videoApi) {
    const grid = document.getElementById('projects-grid');
    const showcase = document.getElementById('projects-showcase');
    const headingWrap = document.getElementById('projects-heading-wrap');
    const bgLayer = document.getElementById('bg-scroll-layer');
    const scrollCue = document.getElementById('scroll-cue');
    const projects = Array.isArray(cfg.projects) ? cfg.projects : [];

    if (!grid || !showcase) return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    grid.innerHTML = '';
    projects.forEach((proj, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'project-card';
      btn.style.setProperty('--pop-delay', `${idx * 80}ms`);
      btn.setAttribute('aria-label', `Play ${proj.title}`);

      const img = document.createElement('img');
      img.className = 'project-card__thumb';
      img.src = proj.thumb;
      img.alt = proj.title;
      img.loading = 'lazy';
      img.draggable = false;

      const overlay = document.createElement('div');
      overlay.className = 'project-card__overlay';

      const title = document.createElement('span');
      title.className = 'project-card__title';
      title.textContent = proj.title;

      const playBadge = document.createElement('span');
      playBadge.className = 'project-card__play';
      playBadge.innerHTML =
        '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><polygon points="4,2 13,8 4,14" /></svg>';

      overlay.append(title, playBadge);
      btn.append(img, overlay);

      // Subtle muted hover preview on desktop (lazy-mounted on first hover)
      if (finePointer && proj.src) {
        let previewVideo = null;

        btn.addEventListener('pointerenter', () => {
          if (!previewVideo) {
            previewVideo = document.createElement('video');
            previewVideo.className = 'project-card__preview';
            previewVideo.src = proj.src;
            previewVideo.muted = true;
            previewVideo.loop = true;
            previewVideo.playsInline = true;
            previewVideo.preload = 'metadata';
            btn.insertBefore(previewVideo, overlay);
          }
          previewVideo.currentTime = 0;
          const p = previewVideo.play();
          if (p && typeof p.then === 'function') {
            p.then(() => btn.classList.add('is-previewing')).catch(() => {});
          }
        });

        btn.addEventListener('pointerleave', () => {
          btn.classList.remove('is-previewing');
          if (previewVideo) {
            previewVideo.pause();
          }
        });
      }

      btn.addEventListener('click', () => {
        if (videoApi && typeof videoApi.open === 'function') {
          videoApi.open(proj);
        }
      });

      grid.appendChild(btn);
    });

    if (scrollCue) {
      scrollCue.addEventListener('click', () => {
        showcase.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    // Pop-up reveal when scrolling down into projects section
    function setShowcaseVisible(visible) {
      if (headingWrap) headingWrap.classList.toggle('is-visible', visible);
      grid.classList.toggle('is-visible', visible);
    }

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setShowcaseVisible(true);
            }
          });
        },
        { threshold: 0.16 }
      );
      observer.observe(showcase);
    } else {
      setShowcaseVisible(true);
    }

    // Smooth background upward fade-out on scroll down + fade-in on scroll up
    let ticking = false;
    function updateScrollEffects() {
      ticking = false;
      if (currentView !== 'home') return;

      const y = window.scrollY || window.pageYOffset || 0;
      const vh = window.innerHeight || 800;
      const raw = Math.min(1, Math.max(0, y / (vh * 0.72)));
      const eased = raw * raw * (3 - 2 * raw);

      if (bgLayer) {
        bgLayer.style.opacity = String(Number((1 - eased).toFixed(4)));
        bgLayer.style.transform = `translate3d(0, ${(-eased * 16).toFixed(2)}vh, 0)`;
      }

      if (scrollCue) {
        scrollCue.classList.toggle('is-hidden', y > 40);
      }

      document.body.dataset.scrolled = y > vh * 0.36 ? 'true' : 'false';

      // Trigger pop-in smoothly when scrolling down; reset cleanly at top
      if (y > vh * 0.28) {
        setShowcaseVisible(true);
      } else if (y < 24) {
        setShowcaseVisible(false);
      }
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScrollEffects);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateScrollEffects();
  }

  /* =========================================================
     Boot
     ========================================================= */
  initBackground();
  initNavigation();
  initSocials();
  initDiscordPresence();
  initContactForm();
  initPointerFX();
  const musicApi = initMusicPlayer();
  const videoApi = initVideoModal(musicApi);
  initProjectsShowcase(videoApi);
})();
