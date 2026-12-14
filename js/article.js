/**
 * Technology News — Article Details Page Controller (article.html)
 * Reads ?id= and ?provider=, loads full article content via API or fallback,
 * sanitizes external HTML, handles Copy Link with toast feedback, and renders
 * 3 related stories from the same category.
 */
(function (global) {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const TN = global.TechNews;
    if (!TN || !TN.config || !TN.api || !TN.ui) return;

    const cfg = TN.config;
    const api = TN.api;
    const ui = TN.ui;

    const loadingEl = document.getElementById('articleLoading');
    const errorEl = document.getElementById('articleError');
    const contentEl = document.getElementById('articleContent');
    const breadcrumbCatLink = document.getElementById('breadcrumbCategoryLink');
    const breadcrumbTitle = document.getElementById('breadcrumbArticleTitle');
    const categoryBadge = document.getElementById('articleCategoryBadge');
    const titleEl = document.getElementById('articleTitle');
    const authorEl = document.getElementById('articleAuthor');
    const dateEl = document.getElementById('articleDate');
    const readTimeEl = document.getElementById('articleReadTime');
    const sourceNameEl = document.getElementById('articleSourceName');
    const heroImgEl = document.getElementById('articleHeroImg');
    const bodyEl = document.getElementById('articleBody');
    const tagsWrapEl = document.getElementById('articleTags');
    const originalLinkEl = document.getElementById('originalSourceBtn');
    const copyLinkBtn = document.getElementById('copyLinkBtn');
    const relatedGridEl = document.getElementById('relatedNewsGrid');

    ui.initTheme();
    ui.initNavbar({ currentPage: 'article' });

    const params = new URLSearchParams(global.location.search);
    let articleId = (params.get('id') || '').trim();
    let provider = (params.get('provider') || cfg.ACTIVE_PROVIDER).trim();

    // If article.html is opened directly without query params, display the lead curated story
    if (!articleId && Array.isArray(TN.fallbackData) && TN.fallbackData.length > 0) {
      articleId = TN.fallbackData[0].id;
      provider = 'fallback';
    }

    async function copyCurrentUrl() {
      const urlToCopy = global.location.href;
      try {
        if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
          await global.navigator.clipboard.writeText(urlToCopy);
          ui.showToast('Article link copied to clipboard!', 'success');
          return;
        }
      } catch (_) {
        // Fallback below for non-HTTPS or file:// contexts
      }

      try {
        const tempInput = document.createElement('textarea');
        tempInput.value = urlToCopy;
        tempInput.setAttribute('readonly', '');
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
        ui.showToast('Article link copied to clipboard!', 'success');
      } catch (_) {
        ui.showToast('Copy the URL from your browser address bar.', 'info');
      }
    }

    if (copyLinkBtn) {
      copyLinkBtn.addEventListener('click', copyCurrentUrl);
    }

    const article = await api.getArticleById(articleId, provider);

    if (loadingEl) loadingEl.classList.add('d-none');

    if (!article) {
      if (errorEl) errorEl.classList.remove('d-none');
      if (relatedGridEl) {
        const fallbackRelated = api.getRelatedArticles(null, 3);
        relatedGridEl.innerHTML = fallbackRelated.map((item) => ui.renderNewsCard(item)).join('');
        ui.bindImageFallbacks(relatedGridEl);
      }
      return;
    }

    // Update page title & metadata
    document.title = `${article.title} — ${cfg.APP_NAME}`;
    const catMeta = ui.getCategoryMeta(article.category);

    if (breadcrumbCatLink) {
      breadcrumbCatLink.textContent = catMeta.label;
      breadcrumbCatLink.href =
        catMeta.slug === 'all' ? 'index.html' : `index.html?category=${encodeURIComponent(catMeta.slug)}`;
    }
    if (breadcrumbTitle) {
      breadcrumbTitle.textContent = article.title;
    }
    if (categoryBadge) {
      categoryBadge.innerHTML = `<i class="bi ${ui.escapeHtml(catMeta.icon)} me-1"></i>${ui.escapeHtml(catMeta.label)}`;
    }
    if (titleEl) titleEl.textContent = article.title;
    if (authorEl) authorEl.textContent = article.author;
    if (dateEl) dateEl.textContent = ui.formatDate(article.publishedAt);
    if (readTimeEl) readTimeEl.textContent = article.readTime;
    if (sourceNameEl) sourceNameEl.textContent = article.sourceName || 'Editorial';

    if (heroImgEl) {
      heroImgEl.src = ui.sanitizeUrl(article.image, cfg.DEFAULT_SVG_FALLBACK);
      heroImgEl.alt = article.title;
      heroImgEl.setAttribute('data-category', article.category);
      heroImgEl.setAttribute('data-tech-img', '1');
      ui.bindImageFallbacks(heroImgEl.parentElement);
    }

    if (bodyEl) {
      const rawHtml = article.contentHtml || `<p>${ui.escapeHtml(article.description)}</p>`;
      bodyEl.innerHTML = ui.sanitizeHtml(rawHtml);

      // Attach resilient image fallbacks to every inline image inside article body
      bodyEl.querySelectorAll('img').forEach((inlineImg) => {
        inlineImg.setAttribute('data-tech-img', '1');
        inlineImg.setAttribute('data-category', article.category);
      });
      ui.bindImageFallbacks(bodyEl);
    }

    if (tagsWrapEl) {
      const tags = Array.isArray(article.tags) ? article.tags.filter(Boolean) : [];
      if (tags.length > 0) {
        tagsWrapEl.innerHTML = tags
          .map(
            (tag) =>
              `<span class="badge rounded-pill text-bg-secondary bg-opacity-25 text-secondary-custom border px-3 py-2">#${ui.escapeHtml(tag)}</span>`
          )
          .join('');
      } else {
        tagsWrapEl.classList.add('d-none');
      }
    }

    if (originalLinkEl) {
      originalLinkEl.href = ui.sanitizeUrl(article.originalUrl, 'https://dev.to');
    }

    if (contentEl) contentEl.classList.remove('d-none');

    // Render 3 Related News cards
    if (relatedGridEl) {
      const related = api.getRelatedArticles(article, 3);
      relatedGridEl.innerHTML = related.map((item) => ui.renderNewsCard(item)).join('');
      ui.bindImageFallbacks(relatedGridEl);
    }
  });
})(window);
