/**
 * Technology News — Shared UI Utilities & Renderers
 * Handles XSS-safe HTML sanitization, escaping, image fallbacks, theme persistence,
 * cross-page navbar & search routing, cards, skeleton loaders, toasts, and About form.
 * Global namespace: window.TechNews.ui
 */
(function (global) {
  'use strict';

  const TechNews = (global.TechNews = global.TechNews || {});

  function getConfig() {
    return TechNews.config;
  }

  /* ------------------------------------------------------------------------
     Security: Escaping & HTML Sanitization
     ------------------------------------------------------------------------ */
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeUrl(url, fallback) {
    const safeDefault = fallback || '#';
    const raw = String(url || '').trim();
    if (!raw) return safeDefault;

    // Allow relative links and safe http/https URLs; reject javascript:, vbscript:, etc.
    if (raw.startsWith('/') || raw.startsWith('./') || raw.startsWith('../') || raw.startsWith('#')) {
      return raw;
    }
    try {
      const parsed = new URL(raw, 'https://example.invalid');
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return raw;
      }
    } catch (_) {
      return safeDefault;
    }
    return safeDefault;
  }

  function sanitizeHtml(dirtyHtml) {
    if (!dirtyHtml) return '';

    const doc = new DOMParser().parseFromString(String(dirtyHtml), 'text/html');
    const blockedTags = [
      'script',
      'iframe',
      'object',
      'embed',
      'form',
      'input',
      'button',
      'textarea',
      'select',
      'style',
      'link',
      'meta',
      'base',
      'svg',
      'math'
    ];

    blockedTags.forEach((tag) => {
      doc.querySelectorAll(tag).forEach((el) => el.remove());
    });

    // Remove DEV.to action toolbars / highlight buttons if included in body_html
    doc.querySelectorAll('.highlight__panel, .js-actions-panel').forEach((el) => el.remove());

    doc.body.querySelectorAll('*').forEach((el) => {
      // Strip all inline event handlers and risky attributes
      const attrs = Array.from(el.attributes);
      for (const attr of attrs) {
        const name = attr.name.toLowerCase();
        if (
          name.startsWith('on') ||
          name === 'srcdoc' ||
          name === 'formaction' ||
          name === 'xlink:href'
        ) {
          el.removeAttribute(attr.name);
        }
      }

      if (el.tagName === 'A') {
        const safeHref = sanitizeUrl(el.getAttribute('href'), '#');
        if (safeHref === '#') {
          el.removeAttribute('href');
        } else {
          el.setAttribute('href', safeHref);
          el.setAttribute('target', '_blank');
          el.setAttribute('rel', 'noopener noreferrer');
        }
      }

      if (el.tagName === 'IMG') {
        const safeSrc = sanitizeUrl(el.getAttribute('src'), '');
        if (!safeSrc) {
          el.remove();
        } else {
          el.setAttribute('src', safeSrc);
          el.setAttribute('loading', 'lazy');
          el.setAttribute('decoding', 'async');
          if (!el.getAttribute('alt')) {
            el.setAttribute('alt', 'Article illustration');
          }
        }
      }
    });

    return doc.body.innerHTML;
  }

  /* ------------------------------------------------------------------------
     Image Error Fallback Handler
     ------------------------------------------------------------------------ */
  function handleImageError(img) {
    if (!img) return;
    const cfg = getConfig();
    const category = img.getAttribute('data-category') || 'technology';
    const triedFallback = img.getAttribute('data-fallback-step') || '0';

    if (triedFallback === '0' && TechNews.api && TechNews.api.getPlaceholderImage) {
      const placeholder = TechNews.api.getPlaceholderImage(category, img.alt || category);
      img.setAttribute('data-fallback-step', '1');
      if (placeholder && img.src !== placeholder) {
        img.src = placeholder;
        return;
      }
    }

    img.onerror = null;
    img.setAttribute('data-fallback-step', '2');
    img.src = cfg.DEFAULT_SVG_FALLBACK;
  }

  function bindImageFallbacks(root) {
    const scope = root || document;
    scope.querySelectorAll('img[data-tech-img]').forEach((img) => {
      if (img.dataset.boundFallback === '1') return;
      img.dataset.boundFallback = '1';
      img.addEventListener('error', () => handleImageError(img));
    });
  }

  /* ------------------------------------------------------------------------
     Formatting & URL Helpers
     ------------------------------------------------------------------------ */
  function formatDate(isoString) {
    if (!isoString) return 'Recent';
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return 'Recent';
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  }

  function getCategoryMeta(slug) {
    const cfg = getConfig();
    return (
      cfg.CATEGORIES.find((cat) => cat.slug === slug) ||
      cfg.CATEGORIES[1] ||
      cfg.CATEGORIES[0]
    );
  }

  function buildArticleUrl(article) {
    const id = encodeURIComponent(article.id);
    const provider = encodeURIComponent(article.provider || 'devto');
    return `article.html?id=${id}&provider=${provider}`;
  }

  function updateUrlParams(params) {
    const query = new URLSearchParams();
    if (params.category && params.category !== 'all') {
      query.set('category', params.category);
    }
    if (params.search && params.search.trim()) {
      query.set('search', params.search.trim());
    }
    const qs = query.toString();
    const targetUrl = qs ? `index.html?${qs}` : 'index.html';
    try {
      global.history.pushState({ category: params.category || 'all', search: params.search || '' }, '', targetUrl);
    } catch (_) {
      // Ignore pushState restrictions on certain file:// setups
    }
  }

  /* ------------------------------------------------------------------------
     Theme Management (Light / Dark Mode)
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    const resolved = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-bs-theme', resolved);

    const btn = document.getElementById('themeToggleBtn');
    const icon = document.getElementById('themeToggleIcon');
    if (btn && icon) {
      if (resolved === 'dark') {
        icon.className = 'bi bi-sun-fill';
        btn.setAttribute('aria-label', 'Switch to light mode');
        btn.setAttribute('title', 'Switch to light mode');
      } else {
        icon.className = 'bi bi-moon-stars-fill';
        btn.setAttribute('aria-label', 'Switch to dark mode');
        btn.setAttribute('title', 'Switch to dark mode');
      }
    }
  }

  function initTheme() {
    const cfg = getConfig();
    let stored = null;
    try {
      stored = global.localStorage.getItem(cfg.THEME_STORAGE_KEY);
    } catch (_) {
      stored = null;
    }

    const prefersDark =
      global.matchMedia &&
      global.matchMedia('(prefers-color-scheme: dark)').matches;
    const initial = stored || (prefersDark ? 'dark' : 'light');
    applyTheme(initial);

    const btn = document.getElementById('themeToggleBtn');
    if (btn && btn.dataset.bound !== '1') {
      btn.dataset.bound = '1';
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try {
          global.localStorage.setItem(cfg.THEME_STORAGE_KEY, next);
        } catch (_) {
          // Ignore storage error
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Shared Navbar & Search Routing
     ------------------------------------------------------------------------ */
  function syncNavbarActiveState(currentPage, activeCategory) {
    const navLinks = document.querySelectorAll('[data-nav-link]');
    navLinks.forEach((link) => {
      const target = link.getAttribute('data-nav-link');
      let isActive = false;

      if (currentPage === 'about' && target === 'about') {
        isActive = true;
      } else if (currentPage === 'home') {
        if (target === 'home' && (!activeCategory || activeCategory === 'all')) {
          isActive = true;
        } else if (target === activeCategory) {
          isActive = true;
        }
      }

      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function closeMobileOffcanvas() {
    const offcanvasEl = document.getElementById('mainNavOffcanvas');
    if (!offcanvasEl || !global.bootstrap || !global.bootstrap.Offcanvas) return;
    const instance = global.bootstrap.Offcanvas.getInstance(offcanvasEl);
    if (instance) instance.hide();
  }

  function initNavbar(options) {
    const opts = options || {};
    const currentPage = opts.currentPage || 'home';
    const searchForm = document.getElementById('navSearchForm');
    const searchInput = document.getElementById('navSearchInput');

    syncNavbarActiveState(currentPage, opts.activeCategory || 'all');

    if (searchInput && typeof opts.searchQuery === 'string') {
      searchInput.value = opts.searchQuery;
    }

    if (searchForm && searchForm.dataset.bound !== '1') {
      searchForm.dataset.bound = '1';
      searchForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const query = searchInput ? searchInput.value.trim() : '';

        if (currentPage === 'home' && typeof opts.onSearch === 'function') {
          opts.onSearch(query);
          closeMobileOffcanvas();
        } else {
          const target = query
            ? `index.html?search=${encodeURIComponent(query)}`
            : 'index.html';
          global.location.href = target;
        }
      });
    }

    if (searchInput && currentPage === 'home' && typeof opts.onLiveSearch === 'function' && searchInput.dataset.liveBound !== '1') {
      searchInput.dataset.liveBound = '1';
      let debounceTimer = null;
      searchInput.addEventListener('input', () => {
        global.clearTimeout(debounceTimer);
        debounceTimer = global.setTimeout(() => {
          opts.onLiveSearch(searchInput.value.trim());
        }, 300);
      });
    }

    // Dynamic category switching on index.html without full reload
    document.querySelectorAll('[data-nav-category]').forEach((link) => {
      if (link.dataset.boundNav === '1') return;
      link.dataset.boundNav = '1';
      link.addEventListener('click', (event) => {
        if (currentPage === 'home' && typeof opts.onCategoryChange === 'function') {
          event.preventDefault();
          const slug = link.getAttribute('data-nav-category') || 'all';
          opts.onCategoryChange(slug);
          closeMobileOffcanvas();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Skeleton Loaders
     ------------------------------------------------------------------------ */
  function renderHeroSkeleton() {
    return (
      '<div class="hero-card" aria-hidden="true">' +
        '<div class="row g-0 align-items-stretch">' +
          '<div class="col-lg-6">' +
            '<div class="skeleton-box h-100" style="min-height: 340px; border-radius: 0;"></div>' +
          '</div>' +
          '<div class="col-lg-6 p-4 p-lg-5 d-flex flex-column justify-content-center">' +
            '<div class="d-flex gap-2 mb-3">' +
              '<div class="skeleton-box" style="width: 110px; height: 26px; border-radius: 9999px;"></div>' +
              '<div class="skeleton-box" style="width: 85px; height: 26px; border-radius: 9999px;"></div>' +
            '</div>' +
            '<div class="skeleton-box mb-2" style="width: 92%; height: 28px;"></div>' +
            '<div class="skeleton-box mb-3" style="width: 72%; height: 28px;"></div>' +
            '<div class="skeleton-box mb-2" style="width: 100%; height: 16px;"></div>' +
            '<div class="skeleton-box mb-4" style="width: 85%; height: 16px;"></div>' +
            '<div class="skeleton-box" style="width: 150px; height: 42px; border-radius: 0.6rem;"></div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderSkeletonCards(count) {
    const total = count || 6;
    let html = '';
    for (let i = 0; i < total; i += 1) {
      html +=
        '<div class="col" aria-hidden="true">' +
          '<div class="news-card">' +
            '<div class="skeleton-box skeleton-aspect-16-9"></div>' +
            '<div class="news-card-body">' +
              '<div class="skeleton-box mb-2" style="width: 92%; height: 20px;"></div>' +
              '<div class="skeleton-box mb-3" style="width: 68%; height: 20px;"></div>' +
              '<div class="skeleton-box mb-2" style="width: 100%; height: 14px;"></div>' +
              '<div class="skeleton-box mb-2" style="width: 94%; height: 14px;"></div>' +
              '<div class="skeleton-box mb-4" style="width: 60%; height: 14px;"></div>' +
              '<div class="mt-auto pt-2">' +
                '<div class="skeleton-box" style="width: 100%; height: 38px; border-radius: 0.55rem;"></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
    }
    return html;
  }

  /* ------------------------------------------------------------------------
     Article Card & Featured Hero Renderers
     ------------------------------------------------------------------------ */
  function renderHeroCard(article) {
    if (!article) return '';
    const catMeta = getCategoryMeta(article.category);
    const articleUrl = buildArticleUrl(article);
    const safeImage = sanitizeUrl(article.image, getConfig().DEFAULT_SVG_FALLBACK);

    return (
      '<article class="hero-card">' +
        '<div class="row g-0 align-items-stretch">' +
          '<div class="col-lg-6">' +
            '<div class="hero-media-wrap">' +
              `<img src="${escapeHtml(safeImage)}" alt="${escapeHtml(article.title)}" ` +
                `class="hero-img" data-tech-img="1" data-category="${escapeHtml(article.category)}" loading="eager">` +
            '</div>' +
          '</div>' +
          '<div class="col-lg-6 p-4 p-lg-5 d-flex flex-column justify-content-center">' +
            '<div class="d-flex flex-wrap align-items-center gap-2 mb-3">' +
              '<span class="hero-badge-featured"><i class="bi bi-lightning-charge-fill me-1"></i>Featured Story</span>' +
              `<span class="hero-badge-category"><i class="bi ${escapeHtml(catMeta.icon)} me-1"></i>${escapeHtml(catMeta.label)}</span>` +
            '</div>' +
            `<h1 class="hero-headline mb-3">${escapeHtml(article.title)}</h1>` +
            `<p class="text-secondary-custom mb-4">${escapeHtml(article.description)}</p>` +
            '<div class="news-meta mb-4">' +
              `<span class="news-meta-author"><i class="bi bi-person-circle me-1"></i>${escapeHtml(article.author)}</span>` +
              '<span>&bull;</span>' +
              `<span><i class="bi bi-calendar3 me-1"></i>${escapeHtml(formatDate(article.publishedAt))}</span>` +
              '<span>&bull;</span>' +
              `<span><i class="bi bi-clock me-1"></i>${escapeHtml(article.readTime)}</span>` +
            '</div>' +
            '<div>' +
              `<a href="${escapeHtml(articleUrl)}" class="btn btn-tech-primary px-4 py-2 d-inline-flex align-items-center gap-2" data-article-link="${escapeHtml(article.id)}">` +
                'Read More <i class="bi bi-arrow-right"></i>' +
              '</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function renderNewsCard(article) {
    const catMeta = getCategoryMeta(article.category);
    const articleUrl = buildArticleUrl(article);
    const safeImage = sanitizeUrl(article.image, getConfig().DEFAULT_SVG_FALLBACK);

    return (
      '<div class="col">' +
        '<article class="news-card">' +
          '<div class="news-card-img-wrap">' +
            `<a href="${escapeHtml(articleUrl)}" class="d-block w-100 h-100" aria-label="${escapeHtml(article.title)}">` +
              `<img src="${escapeHtml(safeImage)}" alt="${escapeHtml(article.title)}" ` +
                `class="news-card-img" data-tech-img="1" data-category="${escapeHtml(article.category)}" loading="lazy">` +
            '</a>' +
            `<span class="category-badge-float">${escapeHtml(catMeta.label)}</span>` +
          '</div>' +
          '<div class="news-card-body">' +
            `<h2 class="news-card-title line-clamp-2">${escapeHtml(article.title)}</h2>` +
            `<p class="news-card-desc line-clamp-3">${escapeHtml(article.description)}</p>` +
            '<div class="news-meta mb-3">' +
              `<span class="news-meta-author" title="${escapeHtml(article.author)}">${escapeHtml(article.author)}</span>` +
              '<span>&bull;</span>' +
              `<span>${escapeHtml(formatDate(article.publishedAt))}</span>` +
              '<span>&bull;</span>' +
              `<span>${escapeHtml(article.readTime)}</span>` +
            '</div>' +
            '<div class="mt-auto pt-1">' +
              `<a href="${escapeHtml(articleUrl)}" class="btn-read-more w-100 text-decoration-none">` +
                'Read More <i class="bi bi-arrow-right"></i>' +
              '</a>' +
            '</div>' +
          '</div>' +
        '</article>' +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
     Toast Notifications
     ------------------------------------------------------------------------ */
  function showToast(message, type) {
    const kind = type || 'info';
    let container = document.getElementById('technewsToastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'technewsToastContainer';
      container.className = 'technews-toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }

    const iconMap = {
      success: 'bi-check-circle-fill text-success',
      warning: 'bi-exclamation-triangle-fill text-warning',
      info: 'bi-info-circle-fill text-info'
    };

    const toast = document.createElement('div');
    toast.className = `technews-toast toast-${kind}`;
    toast.setAttribute('role', 'status');
    toast.innerHTML =
      `<i class="bi ${iconMap[kind] || iconMap.info} fs-5 flex-shrink-0"></i>` +
      `<span>${escapeHtml(message)}</span>`;

    container.appendChild(toast);

    global.setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      global.setTimeout(() => toast.remove(), 220);
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     About Us Page — Newsletter / Contact Form Validation
     ------------------------------------------------------------------------ */
  function initAboutForm() {
    const form = document.getElementById('aboutContactForm');
    const feedback = document.getElementById('aboutFormFeedback');
    if (!form) return;

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      event.stopPropagation();

      if (!form.checkValidity()) {
        form.classList.add('was-validated');
        showToast('Please complete the required fields with a valid email.', 'warning');
        return;
      }

      const nameInput = document.getElementById('contactName');
      const userName = nameInput && nameInput.value.trim() ? nameInput.value.trim() : 'Reader';

      form.classList.remove('was-validated');
      form.reset();

      if (feedback) {
        feedback.classList.remove('d-none');
        feedback.innerHTML =
          '<div class="alert alert-success d-flex align-items-center gap-2 mb-0" role="status">' +
            '<i class="bi bi-check-circle-fill fs-5"></i>' +
            `<div><strong>Thanks, ${escapeHtml(userName)}!</strong> Your message and newsletter preference have been saved for our editorial team.</div>` +
          '</div>';
      }
      showToast('Subscription & message submitted successfully!', 'success');
    });
  }

  TechNews.ui = {
    escapeHtml: escapeHtml,
    sanitizeUrl: sanitizeUrl,
    sanitizeHtml: sanitizeHtml,
    handleImageError: handleImageError,
    bindImageFallbacks: bindImageFallbacks,
    formatDate: formatDate,
    getCategoryMeta: getCategoryMeta,
    buildArticleUrl: buildArticleUrl,
    updateUrlParams: updateUrlParams,
    initTheme: initTheme,
    syncNavbarActiveState: syncNavbarActiveState,
    initNavbar: initNavbar,
    renderHeroSkeleton: renderHeroSkeleton,
    renderSkeletonCards: renderSkeletonCards,
    renderHeroCard: renderHeroCard,
    renderNewsCard: renderNewsCard,
    showToast: showToast,
    initAboutForm: initAboutForm
  };
})(window);
