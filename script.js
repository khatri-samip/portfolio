(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.site-nav');

  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
      navigation.classList.toggle('is-open', !isOpen);
    });

    navigation.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Open navigation');
        navigation.classList.remove('is-open');
      });
    });
  }

  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();

  // Live world clocks. Intl handles each location's UTC offset and daylight saving time.
  const worldClockItems = [...document.querySelectorAll('.world-clock-item[data-time-zone]')];
  const worldClockFormatters = worldClockItems.map((item) => ({
    element: item.querySelector('.world-clock-time'),
    formatter: new Intl.DateTimeFormat('en-GB', {
      timeZone: item.dataset.timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23'
    })
  }));

  const updateWorldClocks = () => {
    const now = new Date();
    worldClockFormatters.forEach(({ element, formatter }) => {
      if (!element) return;
      element.textContent = formatter.format(now);
      element.dateTime = now.toISOString();
    });
  };

  if (worldClockFormatters.length) {
    updateWorldClocks();
    window.setInterval(updateWorldClocks, 1000);
  }
})();

(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Let the browser own wheel, trackpad, touch and keyboard scrolling.
  // CSS smooth scrolling is retained only for in-page anchor navigation.

  // Toggle squash
  const squash = document.getElementById('squash-toggle');
  squash?.addEventListener('click', () => {
    const on = squash.getAttribute('aria-pressed') !== 'true';
    squash.setAttribute('aria-pressed', String(on));
    const state = document.getElementById('toggle-state');
    if (state) state.textContent = on ? 'ON' : 'OFF';
  });

  // Hold to confirm: one pointer/keyboard hold, one animation frame loop,
  // and a percentage derived from elapsed time rather than interval ticks.
  const hold = document.getElementById('hold-button');
  if (hold) {
    const holdState = document.getElementById('hold-state');
    const fill = hold.querySelector('.hold-fill');
    const label = hold.querySelector('.hold-label');
    const duration = 1500;
    let startedAt = 0;
    let frame = 0;
    let activeInput = null;
    let complete = false;

    const renderHold = (now) => {
      if (!startedAt || complete) return;
      const percent = Math.min(100, Math.floor(((now - startedAt) / duration) * 100));
      if (fill) fill.style.width = `${percent}%`;
      if (holdState) holdState.textContent = `${percent}%`;
      if (percent >= 100) {
        complete = true;
        activeInput = null;
        startedAt = 0;
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        hold.classList.remove('is-holding');
        hold.classList.add('is-done');
        if (label) label.textContent = 'Confirmed ✓';
        if (holdState) holdState.textContent = 'DONE';
        if (fill) fill.style.width = '100%';
        return;
      }
      frame = requestAnimationFrame(renderHold);
    };

    const startHold = (kind, event) => {
      if (complete || startedAt || (kind === 'pointer' && event.button !== 0)) return;
      if (kind === 'keyboard' && event.repeat) return;
      if (event.cancelable) event.preventDefault();
      activeInput = kind;
      startedAt = performance.now();
      hold.classList.add('is-holding');
      if (label) label.textContent = 'Keep holding…';
      if (holdState) holdState.textContent = '0%';
      if (fill) fill.style.width = '0%';
      frame = requestAnimationFrame(renderHold);
      if (kind === 'pointer' && hold.setPointerCapture) {
        try { hold.setPointerCapture(event.pointerId); } catch (_) {}
      }
    };

    const cancelHold = (kind) => {
      if (!startedAt || activeInput !== kind || complete) return;
      startedAt = 0;
      activeInput = null;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      hold.classList.remove('is-holding');
      if (fill) fill.style.width = '0%';
      if (label) label.textContent = 'Hold to confirm';
      if (holdState) holdState.textContent = 'HOLD';
    };

    hold.addEventListener('pointerdown', (event) => startHold('pointer', event));
    hold.addEventListener('pointerup', () => cancelHold('pointer'));
    hold.addEventListener('pointercancel', () => cancelHold('pointer'));
    hold.addEventListener('lostpointercapture', () => cancelHold('pointer'));
    hold.addEventListener('keydown', (event) => {
      if (event.key === ' ' || event.key === 'Enter') startHold('keyboard', event);
    });
    hold.addEventListener('keyup', (event) => {
      if (event.key === ' ' || event.key === 'Enter') cancelHold('keyboard');
    });
    hold.addEventListener('blur', () => {
      if (activeInput === 'keyboard') cancelHold('keyboard');
    });
  }

  // Magnetic button
  const magneticZone = document.querySelector('.magnetic-zone');
  const magneticButton = document.getElementById('magnetic-button');
  if (magneticZone && magneticButton && !reduceMotion) {
    magneticZone.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const rect = magneticButton.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      magneticButton.style.transform = `translate3d(${dx * 0.18}px, ${dy * 0.22}px, 0)`;
    });
    magneticZone.addEventListener('pointerleave', () => {
      magneticButton.style.transform = 'translate3d(0, 0, 0)';
    });
  }

  // Tap pill glide: measure the selected button instead of assuming fixed widths.
  const pill = document.getElementById('pill-control');
  if (pill) {
    const buttons = [...pill.querySelectorAll('button')];
    const indicator = pill.querySelector('.pill-indicator');
    const feedback = document.getElementById('pill-feedback');

    const moveIndicator = (button) => {
      if (!button || !indicator) return;
      const pillRect = pill.getBoundingClientRect();
      const buttonRect = button.getBoundingClientRect();
      const x = buttonRect.left - pillRect.left;
      const width = buttonRect.width;
      indicator.style.width = `${width}px`;
      indicator.style.transform = `translate3d(${x}px, 0, 0)`;
    };

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        buttons.forEach((item) => {
          const selected = item === button;
          item.classList.toggle('is-active', selected);
          item.setAttribute('aria-pressed', String(selected));
        });
        moveIndicator(button);
        if (feedback) feedback.textContent = `Showing ${button.dataset.pill.toLowerCase()}`;
      });
      button.setAttribute('aria-pressed', String(button.classList.contains('is-active')));
    });

    const activePill = buttons.find((button) => button.classList.contains('is-active')) || buttons[0];
    moveIndicator(activePill);
    window.addEventListener('resize', () => moveIndicator(buttons.find((button) => button.classList.contains('is-active'))));
  }

  // Skeleton handoff
  const skeleton = document.getElementById('skeleton-demo');
  let skeletonTimer;
  const replaySkeleton = () => {
    if (!skeleton) return;
    window.clearTimeout(skeletonTimer);
    skeleton.classList.remove('is-loaded');
    skeletonTimer = window.setTimeout(() => skeleton.classList.add('is-loaded'), 1450);
  };
  document.getElementById('skeleton-replay')?.addEventListener('click', replaySkeleton);
  replaySkeleton();

  // Button-to-progress morph: the fill animation and completion timer share
  // the same duration so the visual state cannot finish early or late.
  const progress = document.getElementById('progress-button');
  if (progress) {
    const progressState = document.getElementById('progress-state');
    const progressLabel = progress.querySelector('.progress-label');
    const duration = 1800;
    let progressTimer;

    progress.addEventListener('click', () => {
      if (progress.classList.contains('is-running')) return;
      window.clearTimeout(progressTimer);
      progress.classList.remove('is-complete');
      progress.classList.add('is-running');
      progress.disabled = true;
      if (progressLabel) progressLabel.textContent = 'Processing…';
      if (progressState) progressState.textContent = 'RUNNING';
      progressTimer = window.setTimeout(() => {
        progress.classList.remove('is-running');
        progress.classList.add('is-complete');
        progress.disabled = false;
        if (progressLabel) progressLabel.textContent = 'Complete ✓';
        if (progressState) progressState.textContent = 'DONE';
      }, duration);
    });
  }

  // Origin-aware menu
  const originTrigger = document.getElementById('origin-trigger');
  const originMenu = document.getElementById('origin-menu');
  const closeOriginMenu = () => {
    if (!originMenu || !originTrigger) return;
    originMenu.classList.remove('is-open');
    originTrigger.setAttribute('aria-expanded', 'false');
  };

  originTrigger?.addEventListener('click', () => {
    if (!originMenu) return;
    const open = !originMenu.classList.contains('is-open');
    if (!open) return closeOriginMenu();
    const rect = originTrigger.getBoundingClientRect();
    const opensRight = rect.left + (originMenu.offsetWidth || 190) > window.innerWidth - 12;
    originMenu.style.left = opensRight ? 'auto' : '0';
    originMenu.style.right = opensRight ? '0' : 'auto';
    originMenu.style.transformOrigin = opensRight ? 'top right' : 'top left';
    originMenu.classList.add('is-open');
    originTrigger.setAttribute('aria-expanded', 'true');
  });

  originMenu?.querySelectorAll('button').forEach((item) => item.addEventListener('click', () => {
    if (originTrigger) originTrigger.firstChild.textContent = `${item.textContent} `;
    closeOriginMenu();
  }));

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (originMenu && !target?.closest('.origin-wrap')) closeOriginMenu();
  });

  // Search expansion fallback for browsers where :focus-within is unavailable.
  const searchInput = document.querySelector('.expand-search input');
  searchInput?.addEventListener('input', () => {
    searchInput.closest('.expand-search')?.classList.toggle('has-value', searchInput.value.length > 0);
  });

  // Velocity tilt
  const tiltZone = document.getElementById('tilt-zone');
  const tiltCard = tiltZone?.querySelector('.tilt-card');
  if (tiltZone && tiltCard && !reduceMotion) {
    let lastX = 0;
    let lastY = 0;
    let lastTime = 0;
    tiltZone.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const rect = tiltZone.getBoundingClientRect();
      const now = performance.now();
      const elapsed = Math.max(8, now - lastTime);
      const velocity = lastTime ? Math.min(1.8, Math.hypot(event.clientX - lastX, event.clientY - lastY) / elapsed) : 0;
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      tiltCard.style.transform = `rotateY(${x * (15 + velocity * 7)}deg) rotateX(${-y * (12 + velocity * 5)}deg) translateZ(${velocity * 5}px)`;
      lastX = event.clientX;
      lastY = event.clientY;
      lastTime = now;
    });
    tiltZone.addEventListener('pointerleave', () => {
      tiltCard.style.transform = 'rotateY(0deg) rotateX(0deg) translateZ(0)';
      lastTime = 0;
    });
  }

  // Liquid heart
  const heart = document.getElementById('heart-button');
  heart?.addEventListener('click', () => {
    const liked = heart.getAttribute('aria-pressed') !== 'true';
    heart.setAttribute('aria-pressed', String(liked));
    heart.classList.toggle('is-liked', liked);
    heart.textContent = liked ? '♥︎' : '♡';
    const state = document.getElementById('heart-state');
    if (state) state.textContent = liked ? 'LIKED' : 'LIKE';
  });
})();

// Back to top: visible once the green intro band has scrolled out of view
(() => {
  const btn = document.getElementById('back-to-top');
  const band = document.querySelector('.intro-band');
  if (!btn || !band) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let ticking = false;
  const update = () => {
    ticking = false;
    const past = band.getBoundingClientRect().bottom <= 0;
    btn.classList.toggle('is-visible', past);
    btn.tabIndex = past ? 0 : -1;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' });
  });
})();

// Polish pass: active nav link, header shadow, menu dismissal, copy email
(() => {
  const header = document.querySelector('.site-header');
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header shadow once the page is scrolled
  const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Highlight the nav link for the section in view
  const links = [...document.querySelectorAll('.site-nav a[href^="#"]')];
  const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const sections = [...byId.keys()].map((id) => document.getElementById(id)).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
        document.querySelector('.site-header .brand')?.classList.remove('is-active');
        const link = byId.get(entry.target.id);
        if (link) { link.classList.add('is-active'); link.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => spy.observe(s));
    // Clear highlight when back in the hero
    const hero = document.getElementById('top');
    if (hero) new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
      document.querySelector('.site-header .brand')?.classList.add('is-active');
    }, { rootMargin: '-45% 0px -50% 0px' }).observe(hero);
  }

  // Close the mobile menu and the demo menu with Escape or an outside click
  const closeNav = () => {
    if (!menuButton || !nav || !nav.classList.contains('is-open')) return false;
    nav.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    return true;
  };
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (closeNav()) { menuButton.focus(); return; }
    const originMenu = document.getElementById('origin-menu');
    const originTrigger = document.getElementById('origin-trigger');
    if (originMenu?.classList.contains('is-open')) {
      originMenu.classList.remove('is-open');
      originTrigger?.setAttribute('aria-expanded', 'false');
      originTrigger?.focus();
    }
  });
  document.addEventListener('click', (e) => {
    const t = e.target instanceof Element ? e.target : null;
    if (t && !t.closest('.site-header')) closeNav();
  });

  // Copy email to clipboard
  const copyBtn = document.querySelector('.copy-email');
  const copyStatus = document.querySelector('.copy-status');
  if (copyBtn) {
    const original = copyBtn.innerHTML;
    let timer;
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email;
      let ok = false;
      try { await navigator.clipboard.writeText(email); ok = true; } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = email; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { ok = document.execCommand('copy'); } catch (_) {}
        ta.remove();
      }
      copyBtn.innerHTML = ok ? 'Copied <span aria-hidden="true">✓</span>' : 'Copy failed';
      copyBtn.classList.toggle('is-copied', ok);
      if (copyStatus) copyStatus.textContent = ok ? 'Email address copied to clipboard' : 'Could not copy email address';
      clearTimeout(timer);
      timer = setTimeout(() => { copyBtn.innerHTML = original; copyBtn.classList.remove('is-copied'); }, 2000);
    });
  }
})();

// Intro band ✳︎ rotates with scroll: clockwise going down, anticlockwise going up
(() => {
  const star = document.querySelector('.intro-symbol');
  if (!star || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let ticking = false;
  const spin = () => {
    ticking = false;
    star.style.transform = `rotate(${window.scrollY * 0.4}deg)`;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(spin); }
  }, { passive: true });
  spin();
})();

// Hero corner: today's date in AD (Gregorian), e.g. "WED · 16 DEC 2026 AD"
(() => {
  const el = document.getElementById('hero-date');
  if (!el) return;
  const fmt = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', calendar: 'gregory' });
  const render = () => {
    const now = new Date();
    const p = Object.fromEntries(fmt.formatToParts(now).map(({ type, value }) => [type, value]));
    el.textContent = `${p.weekday} · ${p.day} ${p.month} ${p.year} AD`.toUpperCase();
    el.dateTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  };
  render();
  setInterval(render, 60000);
})();
