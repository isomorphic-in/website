/**
 * ISOMORPHIC: Brand Interactions, Active Nav, Eye Tracking, Lightbox & Cookies
 */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------------------------------------------------------------------------
     1. LIGHT / DARK THEME TOGGLE (With Expanding Circle View Transition)
     ------------------------------------------------------------------------- */
  const root = document.documentElement;
  const THEME_KEY = 'isomorphic_theme';

  const syncLogoForTheme = (theme) => {
    const src = theme === 'dark' ? 'assets/isomorphic-logo-light.png' : 'assets/isomorphic-logo.png';
    document.querySelectorAll('.header-logo-img, .footer-grid img[alt="Isomorphic"]').forEach((img) => {
      if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    });
  };

  const applyTheme = (theme) => {
    root.setAttribute('data-theme', theme);
    syncLogoForTheme(theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
    document.querySelectorAll('.theme-toggle').forEach((btn) => {
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      btn.setAttribute('aria-pressed', String(theme === 'dark'));
    });
  };

  let initialTheme = 'light';
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') {
      initialTheme = saved;
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      initialTheme = 'dark';
    }
  } catch (_) {}
  applyTheme(initialTheme);

  document.querySelectorAll('.theme-toggle').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      const rect = btn.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      if (!prefersReducedMotion && typeof document.startViewTransition === 'function') {
        const transition = document.startViewTransition(() => applyTheme(next));
        transition.ready.then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${maxRadius}px at ${x}px ${y}px)`
              ]
            },
            {
              duration: 520,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)'
            }
          );
        }).catch(() => {});
      } else {
        root.classList.add('theme-transitioning');
        applyTheme(next);
        setTimeout(() => root.classList.remove('theme-transitioning'), 400);
      }
    });
  });

  /* -------------------------------------------------------------------------
     2. AUTO-HIGHLIGHT CURRENT TOP HEADER MENU & DROPDOWN
     ------------------------------------------------------------------------- */
  const currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const productPages = ['cloud-kitchen.html', 'platform.html', 'portals.html'];

  document.querySelectorAll('.header-nav a, .header-nav .nav-link-btn, .mobile-drawer a').forEach((el) => {
    el.classList.remove('active');
  });

  // Highlight direct links in header and mobile drawer
  document.querySelectorAll('.nav-link-direct, .mobile-nav-link').forEach((link) => {
    const href = (link.getAttribute('href') || '').split('#')[0].toLowerCase();
    if (href && href === currentFile) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });

  // Highlight Products dropdown button & active dropdown item when on a product page
  if (productPages.includes(currentFile)) {
    const productsBtn = document.querySelector('.header-nav .nav-item .nav-link-btn');
    if (productsBtn) productsBtn.classList.add('active');

    document.querySelectorAll('.dropdown-link').forEach((link) => {
      const href = (link.getAttribute('href') || '').split('#')[0].toLowerCase();
      if (href === currentFile) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  /* -------------------------------------------------------------------------
     2. HEADER SCROLL ELEVATION & GOLD PROGRESS BAR
     ------------------------------------------------------------------------- */
  const header = document.getElementById('mainHeader');
  const progressBar = document.getElementById('scrollProgress');

  const syncScrollUI = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 10);
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0;
      progressBar.style.width = `${pct}%`;
    }
  };
  syncScrollUI();
  window.addEventListener('scroll', syncScrollUI, { passive: true });

  /* -------------------------------------------------------------------------
     3. LOGO EYES (Animated automatically via CSS keyframes, no mouse tracking)
     ------------------------------------------------------------------------- */

  /* -------------------------------------------------------------------------
     4. NAVIGATION DROPDOWNS & MOBILE DRAWER
     ------------------------------------------------------------------------- */
  const navItems = document.querySelectorAll('.nav-item');
  const closeAllMenus = (except = null) => {
    navItems.forEach((item) => {
      if (item !== except) {
        item.classList.remove('open');
        const b = item.querySelector('.nav-link-btn');
        if (b) b.setAttribute('aria-expanded', 'false');
      }
    });
  };

  navItems.forEach((item) => {
    const btn = item.querySelector('.nav-link-btn');
    if (!btn) return;

    item.addEventListener('mouseenter', () => {
      closeAllMenus(item);
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    });
    item.addEventListener('mouseleave', () => {
      item.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    });
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !item.classList.contains('open');
      closeAllMenus();
      if (willOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  document.addEventListener('click', () => closeAllMenus());

  const mobileBtn = document.querySelector('.mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobileDrawer') || document.querySelector('.mobile-drawer');
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('open');
      mobileBtn.setAttribute('aria-expanded', String(open));
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* -------------------------------------------------------------------------
     5. LIGHTBOX MODAL WITH PREV / NEXT
     ------------------------------------------------------------------------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  let galleryItems = [];
  let galleryIndex = 0;

  function renderLightboxItem() {
    if (!lightboxImg || !galleryItems[galleryIndex]) return;
    const item = galleryItems[galleryIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.caption || 'Screenshot preview';
    if (lightboxCaption) {
      const countText = galleryItems.length > 1 ? ` (${galleryIndex + 1} / ${galleryItems.length})` : '';
      lightboxCaption.textContent = `${item.caption || ''}${countText}`;
    }
  }

  function openLightbox(src, caption = '', list = null, startIndex = 0) {
    if (!lightbox || !lightboxImg) return;
    if (Array.isArray(list) && list.length > 1) {
      galleryItems = list;
      galleryIndex = Math.max(0, Math.min(startIndex, list.length - 1));
      lightbox.classList.add('has-gallery');
    } else {
      galleryItems = [{ src, caption }];
      galleryIndex = 0;
      lightbox.classList.remove('has-gallery');
    }
    renderLightboxItem();
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open', 'has-gallery');
    document.body.style.overflow = '';
  }

  function stepLightbox(dir) {
    if (galleryItems.length <= 1) return;
    galleryIndex = (galleryIndex + dir + galleryItems.length) % galleryItems.length;
    renderLightboxItem();
  }

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', (e) => { e.stopPropagation(); stepLightbox(-1); });
  if (lightboxNext) lightboxNext.addEventListener('click', (e) => { e.stopPropagation(); stepLightbox(1); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllMenus();
      closeLightbox();
    } else if (lightbox && lightbox.classList.contains('open')) {
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    }
  });

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-lightbox-src]');
    if (!trigger) return;
    e.preventDefault();
    const gallerySelector = trigger.classList.contains('ck-card-media')
      ? '.ck-card-media[data-lightbox-src]'
      : trigger.classList.contains('pharmacy-shot')
        ? '.pharmacy-shot[data-lightbox-src]'
        : trigger.classList.contains('owner-web-shot')
          ? '.owner-web-shot[data-lightbox-src]'
          : null;
    if (gallerySelector) {
      const allTriggers = Array.from(document.querySelectorAll(gallerySelector));
      if (allTriggers.length > 1) {
        const list = allTriggers.map((el) => ({
          src: el.dataset.lightboxSrc,
          caption: el.dataset.lightboxCaption || ''
        }));
        openLightbox(trigger.dataset.lightboxSrc, trigger.dataset.lightboxCaption || '', list, allTriggers.indexOf(trigger));
        return;
      }
    }
    openLightbox(trigger.dataset.lightboxSrc, trigger.dataset.lightboxCaption || '');
  });

  /* -------------------------------------------------------------------------
     6. STAGGERED SCROLL REVEAL
     ------------------------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');
  if (!prefersReducedMotion && revealEls.length && 'IntersectionObserver' in window) {
    revealEls.forEach((el, i) => {
      el.classList.add('will-animate');
      if (el.closest('.products-grid-clean, .ck-grid, .founders-grid')) {
        el.style.transitionDelay = `${(i % 3) * 70}ms`;
      }
    });
    const obs = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -16px 0px' }
    );
    revealEls.forEach((el) => obs.observe(el));
  }

  /* -------------------------------------------------------------------------
     7. COOKIE CONSENT BANNER
     ------------------------------------------------------------------------- */
  const cookieBanner = document.getElementById('cookieBanner');
  const acceptAllBtn = document.getElementById('cookieAcceptAll');
  const essentialBtn = document.getElementById('cookieEssentialOnly');
  const openPrefsBtns = document.querySelectorAll('#openCookiePrefs, [data-open-cookies]');
  const COOKIE_KEY = 'isomorphic_cookie_consent';

  const showCookieBanner = () => {
    if (cookieBanner) cookieBanner.classList.add('show');
  };

  const hideCookieBanner = (choice) => {
    try { localStorage.setItem(COOKIE_KEY, choice); } catch (_) {}
    if (cookieBanner) cookieBanner.classList.remove('show');
  };

  if (cookieBanner) {
    let saved = null;
    try { saved = localStorage.getItem(COOKIE_KEY); } catch (_) {}
    if (!saved) setTimeout(showCookieBanner, 700);
    if (acceptAllBtn) acceptAllBtn.addEventListener('click', () => hideCookieBanner('all'));
    if (essentialBtn) essentialBtn.addEventListener('click', () => hideCookieBanner('essential'));
    openPrefsBtns.forEach((btn) => btn.addEventListener('click', showCookieBanner));
  }

  /* -------------------------------------------------------------------------
     8. HERO PRODUCT STAGE TABS
     ------------------------------------------------------------------------- */
  const stageTabs = document.querySelectorAll('[data-stage-tab]');
  const stagePanels = document.querySelectorAll('[data-stage-panel]');
  const stageLink = document.getElementById('heroStageLink');
  const stageLinkLabel = document.getElementById('heroStageLinkLabel');
  if (stageTabs.length && stagePanels.length) {
    stageTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-stage-tab');
        const url = tab.getAttribute('data-stage-url');
        const label = tab.getAttribute('data-stage-label');
        stageTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        stagePanels.forEach((p) => {
          p.classList.toggle('is-active', p.getAttribute('data-stage-panel') === target);
        });
        if (stageLink && url && label) {
          stageLink.setAttribute('href', url);
          if (url.startsWith('http')) {
            stageLink.setAttribute('target', '_blank');
            stageLink.setAttribute('rel', 'noopener');
          } else {
            stageLink.removeAttribute('target');
            stageLink.removeAttribute('rel');
          }
          if (stageLinkLabel) stageLinkLabel.textContent = label;
        }
      });
    });
  }

  /* -------------------------------------------------------------------------
     9. CONTACT FORM HANDLER
     ------------------------------------------------------------------------- */
  const form = document.getElementById('project-intake-form');
  const successBox = document.getElementById('form-success-box');
  if (form && successBox) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      form.style.display = 'none';
      successBox.style.display = 'block';
    });
  }
});
