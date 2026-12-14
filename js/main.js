/**
 * Technology News — Home Page Controller (index.html)
 * Handles URL params (?category=, ?search=), dynamic category switching,
 * live & submitted search, featured hero rendering, skeletons, fallback pill,
 * and incremental Load More pagination.
 */
(function (global) {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const TN = global.TechNews;
    if (!TN || !TN.config || !TN.api || !TN.ui) return;

    const cfg = TN.config;
    const api = TN.api;
    const ui = TN.ui;

    // DOM Elements
    const heroSection = document.getElementById('featuredHeroSection');
    const categoryBar = document.getElementById('categoryFilterBar');
    const newsGrid = document.getElementById('newsGrid');
    const sectionHeading = document.getElementById('sectionHeading');
    const resultCountBadge = document.getElementById('resultCountBadge');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    const emptyState = document.getElementById('emptyState');
    const resetFiltersBtn = document.getElementById('resetFiltersBtn');
    const loadMoreWrap = document.getElementById('loadMoreWrap');
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    const fallbackNotice = document.getElementById('fallbackNotice');
    const retryLiveBtn = document.getElementById('retryLiveBtn');
    const dismissFallbackBtn = document.getElementById('dismissFallbackBtn');
    const navSearchInput = document.getElementById('navSearchInput');

    // Page State
    const state = {
      category: 'all',
      search: '',
      articles: [],
      visibleCount: cfg.PAGE_SIZE,
      requestId: 0,
      fallbackDismissed: false
    };

    function validateCategory(slug) {
      const clean = String(slug || 'all').toLowerCase().trim();
      const exists = cfg.CATEGORIES.some((cat) => cat.slug === clean);
      return exists ? clean : 'all';
    }

    function readUrlState() {
      const params = new URLSearchParams(global.location.search);
      return {
        category: validateCategory(params.get('category')),
        search: (params.get('search') || '').trim()
      };
    }

    /* ------------------------------------------------------------------------
       Category Filter Bar
       ------------------------------------------------------------------------ */
    function renderCategoryBar() {
      if (!categoryBar) return;
      categoryBar.innerHTML = cfg.CATEGORIES.map((cat) => {
        const isActive = cat.slug === state.category;
        return (
          `<button type="button" class="category-pill ${isActive ? 'active' : ''}" ` +
            `data-category-slug="${ui.escapeHtml(cat.slug)}" ` +
            `aria-pressed="${isActive ? 'true' : 'false'}">` +
            `<i class="bi ${ui.escapeHtml(cat.icon)}" aria-hidden="true"></i>` +
            `<span>${ui.escapeHtml(cat.label)}</span>` +
          '</button>'
        );
      }).join('');
    }

    function syncCategoryPills() {
      if (!categoryBar) return;
      categoryBar.querySelectorAll('[data-category-slug]').forEach((btn) => {
        const isActive = btn.getAttribute('data-category-slug') === state.category;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
    }

    /* ------------------------------------------------------------------------
       Rendering Helpers
       ------------------------------------------------------------------------ */
    function setLoadingState() {
      if (emptyState) emptyState.classList.add('d-none');
      if (loadMoreWrap) loadMoreWrap.classList.add('d-none');

      if (heroSection) {
        if (state.search) {
          heroSection.classList.add('d-none');
          heroSection.innerHTML = '';
        } else {
          heroSection.classList.remove('d-none');
          heroSection.innerHTML = ui.renderHeroSkeleton();
        }
      }

      if (newsGrid) {
        newsGrid.innerHTML = ui.renderSkeletonCards(6);
      }

      updateStatusBar(0, true);
    }

    function updateStatusBar(totalCount, isLoading) {
      const catMeta = ui.getCategoryMeta(state.category);
      if (sectionHeading) {
        if (state.search) {
          sectionHeading.textContent = `Search Results for "${state.search}"`;
        } else if (state.category === 'all') {
          sectionHeading.textContent = 'Latest Technology News';
        } else {
          sectionHeading.textContent = `${catMeta.label} News`;
        }
      }

      if (resultCountBadge) {
        if (isLoading) {
          resultCountBadge.textContent = 'Loading...';
        } else {
          resultCountBadge.textContent =
            totalCount === 1 ? '1 story' : `${totalCount} stories`;
        }
      }

      if (clearSearchBtn) {
        clearSearchBtn.classList.toggle('d-none', !state.search);
      }
    }

    function updateFallbackBanner(isFallback) {
      if (!fallbackNotice) return;
      if (isFallback && !state.fallbackDismissed) {
        fallbackNotice.classList.remove('d-none');
      } else {
        fallbackNotice.classList.add('d-none');
      }
    }

    function renderGridAndPagination() {
      const isSearching = Boolean(state.search);
      const gridSource = isSearching ? state.articles : state.articles.slice(1);
      const visibleSlice = gridSource.slice(0, state.visibleCount);

      if (newsGrid) {
        newsGrid.innerHTML = visibleSlice.map((item) => ui.renderNewsCard(item)).join('');
        ui.bindImageFallbacks(newsGrid);
      }

      if (loadMoreWrap && loadMoreBtn) {
        const remaining = gridSource.length - visibleSlice.length;
        if (remaining > 0) {
          loadMoreWrap.classList.remove('d-none');
          loadMoreBtn.innerHTML =
            `<i class="bi bi-plus-circle me-2"></i>Load More Stories (${remaining} remaining)`;
        } else {
          loadMoreWrap.classList.add('d-none');
        }
      }
    }

    function renderResults(payload) {
      const articles = Array.isArray(payload.articles) ? payload.articles : [];
      state.articles = articles;
      state.visibleCount = cfg.PAGE_SIZE;

      updateFallbackBanner(payload.isFallback);
      updateStatusBar(articles.length, false);

      if (articles.length === 0) {
        if (heroSection) {
          heroSection.classList.add('d-none');
          heroSection.innerHTML = '';
        }
        if (newsGrid) newsGrid.innerHTML = '';
        if (loadMoreWrap) loadMoreWrap.classList.add('d-none');
        if (emptyState) emptyState.classList.remove('d-none');
        return;
      }

      if (emptyState) emptyState.classList.add('d-none');

      if (heroSection) {
        if (state.search) {
          heroSection.classList.add('d-none');
          heroSection.innerHTML = '';
        } else {
          heroSection.classList.remove('d-none');
          heroSection.innerHTML = ui.renderHeroCard(articles[0]);
          ui.bindImageFallbacks(heroSection);
        }
      }

      renderGridAndPagination();
    }

    /* ------------------------------------------------------------------------
       Data Fetching & State Transitions
       ------------------------------------------------------------------------ */
    async function loadNews(forceRefresh) {
      const currentReq = ++state.requestId;
      setLoadingState();

      const result = await api.getArticles({
        category: state.category,
        search: state.search,
        forceRefresh: Boolean(forceRefresh)
      });

      if (currentReq !== state.requestId) return;
      renderResults(result);
    }

    function setCategory(slug, options) {
      const opts = options || {};
      const nextSlug = validateCategory(slug);
      state.category = nextSlug;

      if (!opts.skipUrlUpdate) {
        ui.updateUrlParams({ category: state.category, search: state.search });
      }
      syncCategoryPills();
      ui.syncNavbarActiveState('home', state.category);
      loadNews(false);
    }

    function setSearch(query, options) {
      const opts = options || {};
      const cleaned = String(query || '').trim();
      state.search = cleaned;

      if (navSearchInput && navSearchInput.value !== cleaned) {
        navSearchInput.value = cleaned;
      }
      if (!opts.skipUrlUpdate) {
        ui.updateUrlParams({ category: state.category, search: state.search });
      }
      loadNews(false);
    }

    function resetAllFilters() {
      state.category = 'all';
      state.search = '';
      if (navSearchInput) navSearchInput.value = '';
      ui.updateUrlParams({ category: 'all', search: '' });
      syncCategoryPills();
      ui.syncNavbarActiveState('home', 'all');
      loadNews(false);
    }

    /* ------------------------------------------------------------------------
       Event Listeners & Bootstrapping
       ------------------------------------------------------------------------ */
    const initial = readUrlState();
    state.category = initial.category;
    state.search = initial.search;

    ui.initTheme();
    renderCategoryBar();
    ui.initNavbar({
      currentPage: 'home',
      activeCategory: state.category,
      searchQuery: state.search,
      onCategoryChange: (slug) => setCategory(slug),
      onSearch: (query) => setSearch(query),
      onLiveSearch: (query) => {
        if (query !== state.search) {
          setSearch(query);
        }
      }
    });

    if (categoryBar) {
      categoryBar.addEventListener('click', (event) => {
        const pill = event.target.closest('[data-category-slug]');
        if (!pill) return;
        const slug = pill.getAttribute('data-category-slug');
        if (slug && slug !== state.category) {
          setCategory(slug);
        }
      });
    }

    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', () => {
        state.visibleCount += cfg.PAGE_SIZE;
        renderGridAndPagination();
      });
    }

    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', () => setSearch(''));
    }

    if (resetFiltersBtn) {
      resetFiltersBtn.addEventListener('click', resetAllFilters);
    }

    if (dismissFallbackBtn && fallbackNotice) {
      dismissFallbackBtn.addEventListener('click', () => {
        state.fallbackDismissed = true;
        fallbackNotice.classList.add('d-none');
      });
    }

    if (retryLiveBtn) {
      retryLiveBtn.addEventListener('click', () => {
        state.fallbackDismissed = false;
        ui.showToast('Refreshing live technology feed...', 'info');
        loadNews(true);
      });
    }

    global.addEventListener('popstate', () => {
      const next = readUrlState();
      state.category = next.category;
      state.search = next.search;
      if (navSearchInput) navSearchInput.value = state.search;
      syncCategoryPills();
      ui.syncNavbarActiveState('home', state.category);
      loadNews(false);
    });

    loadNews(false);
  });
})(window);
