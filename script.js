/* Portfolio JS: theme toggle, loading, smooth reveals, active nav, progress bars, contact form, scroll-to-top */

// Fail-safe: remove the loading overlay even if the rest of JS throws.
// This prevents the overlay from blocking navigation clicks.
(() => {
  try {
    const loadingEl = document.getElementById('loading');
    const hide = () => {
      if (!loadingEl) return;
      if (loadingEl.dataset.hidden === 'true') return;
      loadingEl.dataset.hidden = 'true';
      loadingEl.style.opacity = '0';
      loadingEl.style.transition = 'opacity 400ms ease';
      setTimeout(() => loadingEl.remove(), 420);
    };

    // Remove on DOMContentLoaded + load.
    window.addEventListener('DOMContentLoaded', hide, { once: true });
    window.addEventListener('load', hide, { once: true });

    // Extra fallback: if something goes wrong, never keep the overlay forever.
    setTimeout(hide, 5000);
  } catch {
    // no-op
  }
})();

(function () {
  const root = document.documentElement;

  // Loading animation
  const loading = document.getElementById('loading');

  const hideLoading = () => {
    if (!loading) return;

    // Prevent removing twice
    if (loading.dataset.hidden === 'true') return;
    loading.dataset.hidden = 'true';

    setTimeout(() => {
      loading.style.opacity = '0';
      loading.style.transition = 'opacity 400ms ease';
      setTimeout(() => loading.remove(), 420);
    }, 150);
  };

  // DOMContentLoaded: remove overlay early so it doesn't block clicks.
  window.addEventListener('DOMContentLoaded', hideLoading, { once: true });

  // load: fallback for any edge cases.
  window.addEventListener('load', hideLoading, { once: true });



  // Theme toggle
  const themeToggle = document.getElementById('themeToggle');
  const icon = themeToggle?.querySelector('.icon-btn__icon');
  const storageKey = 'portfolioTheme';

  const getPreferredTheme = () => {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  };

  const applyTheme = (theme) => {
    root.setAttribute('data-theme', theme);
    if (icon) icon.textContent = theme === 'light' ? '☀️' : '🌙';
  };

  applyTheme(getPreferredTheme());

  themeToggle?.addEventListener('click', () => {
    const current = root.getAttribute('data-theme') || 'dark';
    const next = current === 'light' ? 'dark' : 'light';
    applyTheme(next);
    localStorage.setItem(storageKey, next);
  });

  // Mobile nav toggle (improved UX: backdrop + ESC + focus)
  const navToggle = document.querySelector('.nav__toggle');
  const navMenu = document.getElementById('navMenu');
  const navBackdrop = document.getElementById('navBackdrop');

  const isMobile = () => window.innerWidth <= 720;

  const setNavOpen = (open) => {
    if (!navMenu || !navToggle || !navBackdrop) return;

    navMenu.classList.toggle('is-open', open);
    navBackdrop.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));

    // Prevent background scroll while menu open
    document.body.style.overflow = open ? 'hidden' : '';

    if (open) {
      // Move focus into menu for accessibility
      navMenu.focus({ preventScroll: true });
    } else {
      // Return focus to toggle
      navToggle.focus({ preventScroll: true });
    }
  };

  navToggle?.addEventListener('click', () => {
    const open = !navMenu.classList.contains('is-open');
    if (!isMobile()) return; // only affect mobile layout
    setNavOpen(open);
  });

  // Close on backdrop click
  navBackdrop?.addEventListener('click', () => {
    if (!isMobile()) return;
    setNavOpen(false);
  });

  // Close on link click
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.addEventListener('click', () => {
      if (!isMobile()) return;
      setNavOpen(false);
    });
  });

  // Close on ESC
  document.addEventListener('keydown', (e) => {
    if (!isMobile()) return;
    if (e.key === 'Escape') setNavOpen(false);
  });

  // If user resizes from mobile -> desktop, ensure menu is closed
  window.addEventListener('resize', () => {
    if (!isMobile()) {
      setNavOpen(false);
    }
  });


  // Active nav highlighting (scroll-position based)
  // Reason: IntersectionObserver can keep the first section “active” depending on thresholds/layout.
  const navLinks = Array.from(document.querySelectorAll('[data-nav]'));
  const sectionIds = navLinks
    .map((l) => l.getAttribute('href'))
    .filter((h) => h && h.startsWith('#'));

  const sections = sectionIds
    .map((id) => document.querySelector(id))
    .filter(Boolean);

  const setActive = (id) => {
    navLinks.forEach((l) => {
      const match = l.getAttribute('href') === id;
      l.classList.toggle('is-active', match);
    });
  };

  const updateActiveNav = () => {
    const navbar = document.querySelector('.navbar');
    const navbarH = navbar ? navbar.getBoundingClientRect().height : 0;

    // Buffer helps avoid flicker around boundaries.
    const buffer = 18;
    const anchorY = window.scrollY + navbarH + buffer;

    // Don’t force a highlight while the user is still at the very top (hero area).
    // This avoids “Home” being highlighted all the time.
    const hero = document.querySelector('#home');
    const heroTop = hero ? hero.getBoundingClientRect().top + window.scrollY : 0;
    const heroBottom = hero ? (hero.getBoundingClientRect().bottom + window.scrollY) : 0;
    if (hero && anchorY < (heroBottom - 40)) {
      // Clear any previously active state until user scrolls into next sections.
      navLinks.forEach((l) => l.classList.remove('is-active'));
      return;
    }

    // Choose section whose top is closest to anchorY.
    let best = null;
    let bestDist = Number.POSITIVE_INFINITY;

    for (const section of sections) {
      const top = section.getBoundingClientRect().top + window.scrollY;
      const dist = Math.abs(top - anchorY);
      if (dist < bestDist) {
        bestDist = dist;
        best = section;
      }
    }

    if (best && best.id) setActive('#' + best.id);
  };

  // Run once on load and then on scroll.
  updateActiveNav();
  window.addEventListener('scroll', updateActiveNav, { passive: true });
  window.addEventListener('resize', updateActiveNav);


  // Reveal animations
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-revealed');

        // Animate skill percent text
        const card = e.target.classList.contains('skill-card') ? e.target : e.target.closest('.skill-card');
        if (card && !card.dataset.animated) {
          card.dataset.animated = 'true';
          const percentText = card.querySelector('[data-percent]');
          const target = Number(percentText?.dataset.percent || 0);
          const duration = 850;
          const start = performance.now();

          const tick = (now) => {
            const t = Math.min(1, (now - start) / duration);
            const value = Math.round(target * t);
            if (percentText) percentText.textContent = value + '%';
            if (t < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }

        // Trigger progress width via CSS class
        if (e.target.classList.contains('skill-card')) {
          e.target.classList.add('is-revealed');
        }
      }
    },
    { threshold: 0.15 }
  );

  revealEls.forEach((el) => revealObserver.observe(el));

  // Hero counters
  const counters = Array.from(document.querySelectorAll('[data-count]'));
  const counterObserver = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target;
        if (el.dataset.counted) continue;
        el.dataset.counted = 'true';

        const target = Number(el.getAttribute('data-count') || 0);
        const duration = 900;
        const start = performance.now();

        const tick = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const value = Math.round(target * t);
          el.textContent = String(value);
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    },
    { threshold: 0.3 }
  );

  counters.forEach((c) => counterObserver.observe(c));

  // Scroll-to-top
  const toTop = document.getElementById('toTop');
  const onScroll = () => {
    if (!toTop) return;
    toTop.style.display = window.scrollY > 600 ? 'grid' : 'none';
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  toTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // Contact form validation and email compose fallback for static hosting.
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');

  const isEmailValid = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!note) return;

    const name = String(form.name.value || '').trim();
    const email = String(form.email.value || '').trim();
    const message = String(form.message.value || '').trim();

    if (name.length < 2) {
      note.textContent = 'Please enter your name.';
      note.style.color = 'var(--danger)';
      return;
    }
    if (!isEmailValid(email)) {
      note.textContent = 'Please enter a valid email address.';
      note.style.color = 'var(--danger)';
      return;
    }
    if (message.length < 10) {
      note.textContent = 'Message should be at least 10 characters.';
      note.style.color = 'var(--danger)';
      return;
    }

    const subject = encodeURIComponent('New portfolio contact message');
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
    note.textContent = 'Opening your email app...';
    note.style.color = 'var(--accent2)';
    window.location.href = `mailto:buchipallidivyasree@gmail.com?subject=${subject}&body=${body}`;
    form.reset();
  });

  // Footer year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();

