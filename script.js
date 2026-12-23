/**
 * ISOMORPHIC - Interactive Scripts & Motion Choreography
 */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------------------------------------------------------------------------
     1. HEADER SCROLL ELEVATION
     ------------------------------------------------------------------------- */
  const header = document.getElementById('mainHeader');
  if (header) {
    const syncHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  }

  /* -------------------------------------------------------------------------
     2. STAGGERED SCROLL REVEAL OBSERVER
     ------------------------------------------------------------------------- */
  const staggerGroups = document.querySelectorAll('.products-grid, .gallery-grid, .timeline, .ledger-list');
  staggerGroups.forEach((group) => {
    const items = group.querySelectorAll('.reveal');
    items.forEach((item, index) => {
      const delay = Math.min(index * 60, 240);
      item.style.setProperty('--reveal-delay', `${delay}ms`);
    });
  });

  const revealEls = document.querySelectorAll('.reveal');
  if (!prefersReducedMotion && revealEls.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -24px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* -------------------------------------------------------------------------
     3. NAVIGATION DROPDOWNS & MOBILE DRAWER (Clean single-open hover/click)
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
    const dropdown = item.querySelector('.nav-dropdown');
    if (!btn) return;

    if (dropdown && !dropdown.querySelector('.nav-dropdown-inner')) {
      const inner = document.createElement('div');
      inner.className = 'nav-dropdown-inner';
      while (dropdown.firstChild) inner.appendChild(dropdown.firstChild);
      dropdown.appendChild(inner);
    }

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
      const isOpen = item.classList.contains('open');
      closeAllMenus();
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  document.addEventListener('click', () => closeAllMenus());
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllMenus();
  });

  const mobileBtn = document.querySelector('.mobile-menu-btn');
  const mobileDrawer = document.querySelector('.mobile-drawer');
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', () => {
      mobileDrawer.classList.toggle('open');
      const expanded = mobileDrawer.classList.contains('open');
      mobileBtn.setAttribute('aria-expanded', String(expanded));
    });
  }

  /* -------------------------------------------------------------------------
     4. HORIZONTAL AUTO-SCROLLING PRODUCT IMAGE SHOWCASE
     ------------------------------------------------------------------------- */
  const categoryBtns = document.querySelectorAll('[data-vertical-cat]');
  const horizontalShowcase = document.getElementById('horizontalShowcase');
  const horizontalTrack = document.getElementById('horizontalTrack');

  const categoryGalleries = {
    portals: [
      { src: 'assets/portal-screenshot.png', alt: 'Bot Analytics Dashboard' },
      { src: 'assets/portal-performance.png', alt: 'Performance Telemetry' },
      { src: 'assets/portal-ingestion.png', alt: 'Ingestion Manager' },
      { src: 'assets/portal-tenants.png', alt: 'Multi-Tenant Workspaces' },
      { src: 'assets/portal-roles.png', alt: 'Roles and Permissions' },
      { src: 'assets/portal-conversations.png', alt: 'Conversation History' },
      { src: 'assets/portal-playground.png', alt: 'Chat Playground' },
      { src: 'assets/portal-grievances.png', alt: 'Grievance Ticketing' },
      { src: 'assets/portal-genai.png', alt: 'GenAI Configuration' }
    ],
    chatbots: [
      { src: 'assets/chatbot-screenshot-rounded.png', alt: 'IsoChat Embedded Widget' },
      { src: 'assets/chatbot-screenshot.png', alt: 'IsoChat Conversation View' },
      { src: 'assets/app-isochat-citations.png', alt: 'IsoChat Citations and Knowledge Card' },
      { src: 'assets/app-isochat-voice.png', alt: 'IsoChat Voice Assistant and Live Transcript' }
    ],
    kitchen: [
      { src: 'assets/app-cloud-kitchen.png', alt: 'KitchenOS Web KDS' },
      { src: 'assets/app-cloud-kitchen-mobile.png', alt: 'KitchenOS Mobile Dispatch' },
      { src: 'assets/app-kitchen-menu.png', alt: 'KitchenOS Menu and Pricing Sync' }
    ],
    gym: [
      { src: 'assets/app-gym-management.png', alt: 'GymFlow Studio and Mobile' },
      { src: 'assets/app-gym-trainer-web.png', alt: 'GymFlow Trainer Schedule' }
    ],
    websites: [
      { src: 'assets/app-d2c-storefront.png', alt: 'Sola D2C Storefront Desktop' },
      { src: 'assets/app-d2c-mobile.png', alt: 'Sola D2C Storefront Mobile' }
    ],
    docai: [
      { src: 'assets/app-doc-ocr.png', alt: 'Document OCR Web Console' },
      { src: 'assets/app-doc-ocr-mobile.png', alt: 'Document OCR Mobile Approvals' }
    ]
  };

  const renderHorizontalCategory = (cat) => {
    if (!horizontalTrack) return;
    const images = categoryGalleries[cat] || categoryGalleries.portals;
    const base = images.length < 4 ? [...images, ...images] : images;
    const doubled = [...base, ...base];

    horizontalTrack.innerHTML = doubled
      .map(
        (img) =>
          `<div class="horizontal-img-card"><img src="${img.src}" alt="${img.alt}" loading="lazy"></div>`
      )
      .join('');

    if (horizontalShowcase && !prefersReducedMotion) {
      horizontalShowcase.style.animation = 'none';
      void horizontalShowcase.offsetWidth;
      horizontalShowcase.style.animation = 'panelFade var(--dur-transition) var(--ease-out) both';
    }
  };

  if (categoryBtns.length && horizontalTrack) {
    renderHorizontalCategory('portals');
    categoryBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-vertical-cat');
        categoryBtns.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        renderHorizontalCategory(cat);
      });
    });
  }

  /* -------------------------------------------------------------------------
     5. HEADER LOGO EYE TRACKING (Eyes only)
     ------------------------------------------------------------------------- */
  const headerBrand = document.querySelector('.header-logo-wrap');
  const headerPupilLeft = document.getElementById('headerPupilLeft');
  const headerPupilRight = document.getElementById('headerPupilRight');

  if (!prefersReducedMotion && headerBrand && headerPupilLeft && headerPupilRight) {
    let ticking = false;
    const updateHeaderPupils = (clientX, clientY) => {
      const rect = headerBrand.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const centerX = rect.left + rect.width * 0.34;
      const centerY = rect.top + rect.height * 0.5;
      const dx = clientX - centerX;
      const dy = clientY - centerY;
      const dist = Math.hypot(dx, dy) || 1;
      const strength = Math.min(dist / 260, 1);

      const tx = (dx / dist) * 2.2 * strength;
      const ty = (dy / dist) * 2.2 * strength;

      headerPupilLeft.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
      headerPupilRight.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
    };

    window.addEventListener('mousemove', (e) => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateHeaderPupils(e.clientX, e.clientY);
          ticking = false;
        });
        ticking = true;
      }
    });
  }

  /* -------------------------------------------------------------------------
     6. FAQ ACCORDION
     ------------------------------------------------------------------------- */
  const faqQuestions = document.querySelectorAll('.faq-question');
  faqQuestions.forEach((btn) => {
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      if (!item) return;

      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach((other) => {
        other.classList.remove('open');
        const otherBtn = other.querySelector('.faq-question');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* -------------------------------------------------------------------------
     7. CONTACT FORM & COOKIE BAR
     ------------------------------------------------------------------------- */
  const intakeForm = document.getElementById('project-intake-form');
  const formSuccess = document.getElementById('form-success-box');
  if (intakeForm && formSuccess) {
    intakeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      intakeForm.style.display = 'none';
      formSuccess.style.display = 'block';
    });
  }

  const cookieBar = document.getElementById('cookieConsentBar');
  const cookieAccept = document.getElementById('cookieAcceptBtn');
  if (cookieBar && cookieAccept) {
    if (localStorage.getItem('iso_cookie_ok') === '1') {
      cookieBar.classList.add('hidden');
    }
    cookieAccept.addEventListener('click', () => {
      localStorage.setItem('iso_cookie_ok', '1');
      cookieBar.classList.add('hidden');
    });
  }

  /* -------------------------------------------------------------------------
     8. FULL-SCREEN IMAGE LIGHTBOX (Works across all pages & dynamic galleries)
     ------------------------------------------------------------------------- */
  const lightbox = document.createElement('div');
  lightbox.className = 'img-lightbox';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', 'Full screen image preview');
  lightbox.innerHTML = `
    <button type="button" class="img-lightbox-close" aria-label="Close full screen preview">&times;</button>
    <img class="img-lightbox-img" src="" alt="">
    <div class="img-lightbox-caption"></div>
  `;
  document.body.appendChild(lightbox);

  const lbImg = lightbox.querySelector('.img-lightbox-img');
  const lbCaption = lightbox.querySelector('.img-lightbox-caption');
  const lbClose = lightbox.querySelector('.img-lightbox-close');

  const openLightbox = (src, alt) => {
    lbImg.src = src;
    lbImg.alt = alt || '';
    lbCaption.textContent = alt || '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  };

  const closeLightbox = () => {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  };

  document.addEventListener('click', (e) => {
    const img = e.target.closest(
      '.horizontal-img-card img, .gallery-card img, .feature-split-row img, .hero-portal-frame img, .hero-chat-float img, main img[src*="app-"], main img[src*="portal-"], main img[src*="chatbot-"]'
    );
    if (img) {
      openLightbox(img.src, img.alt);
    }
  });

  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('open')) {
      closeLightbox();
    }
  });
});
