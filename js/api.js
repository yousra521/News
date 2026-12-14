/**
 * Technology News — Resilient Data Service Layer (Adapter Pattern)
 * Supports DEV.to (default, zero-config), The Guardian, and GNews.
 * Includes 15-minute localStorage caching, 8s AbortController timeout,
 * sessionStorage article handoff, and automatic fallback to curated stories.
 * Global namespace: window.TechNews.api
 */
(function (global) {
  'use strict';

  const TechNews = (global.TechNews = global.TechNews || {});
  const memoryCache = new Map();
  const memorySession = new Map();

  function getConfig() {
    return TechNews.config;
  }

  function getFallbackData() {
    return Array.isArray(TechNews.fallbackData) ? TechNews.fallbackData : [];
  }

  /* ------------------------------------------------------------------------
     Safe Storage Helpers (gracefully handle file:// & restricted environments)
     ------------------------------------------------------------------------ */
  function readLocalCache(key) {
    const cfg = getConfig();
    try {
      const raw = global.localStorage.getItem(cfg.CACHE_PREFIX + key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.timestamp !== 'number') return null;
      if (Date.now() - parsed.timestamp > cfg.CACHE_TTL_MS) {
        global.localStorage.removeItem(cfg.CACHE_PREFIX + key);
        return null;
      }
      return parsed.data;
    } catch (_) {
      const mem = memoryCache.get(key);
      if (!mem) return null;
      if (Date.now() - mem.timestamp > cfg.CACHE_TTL_MS) {
        memoryCache.delete(key);
        return null;
      }
      return mem.data;
    }
  }

  function writeLocalCache(key, data) {
    const cfg = getConfig();
    const payload = { timestamp: Date.now(), data: data };
    try {
      global.localStorage.setItem(cfg.CACHE_PREFIX + key, JSON.stringify(payload));
    } catch (_) {
      memoryCache.set(key, payload);
    }
  }

  function saveSessionArticle(article) {
    if (!article || !article.id) return;
    const cfg = getConfig();
    const key = cfg.SESSION_ARTICLE_PREFIX + String(article.provider || 'any') + '_' + String(article.id);
    try {
      global.sessionStorage.setItem(key, JSON.stringify(article));
    } catch (_) {
      memorySession.set(key, article);
    }
  }

  function readSessionArticle(id, provider) {
    if (!id) return null;
    const cfg = getConfig();
    const candidates = [
      cfg.SESSION_ARTICLE_PREFIX + String(provider || 'any') + '_' + String(id),
      cfg.SESSION_ARTICLE_PREFIX + 'devto_' + String(id),
      cfg.SESSION_ARTICLE_PREFIX + 'guardian_' + String(id),
      cfg.SESSION_ARTICLE_PREFIX + 'gnews_' + String(id),
      cfg.SESSION_ARTICLE_PREFIX + 'fallback_' + String(id)
    ];

    for (const key of candidates) {
      try {
        const raw = global.sessionStorage.getItem(key);
        if (raw) return JSON.parse(raw);
      } catch (_) {
        if (memorySession.has(key)) return memorySession.get(key);
      }
    }
    return null;
  }

  /* ------------------------------------------------------------------------
     Normalization & Helper Utilities
     ------------------------------------------------------------------------ */
  function getCategoryEntry(slug) {
    const cfg = getConfig();
    return (
      cfg.CATEGORIES.find((cat) => cat.slug === slug) ||
      cfg.CATEGORIES[0]
    );
  }

  function getPlaceholderImage(categorySlug, seedInput) {
    const cfg = getConfig();
    const pool =
      cfg.PLACEHOLDER_IMAGES[categorySlug] ||
      cfg.PLACEHOLDER_IMAGES.all ||
      [];
    if (!pool.length) return cfg.DEFAULT_SVG_FALLBACK;

    const seedStr = String(seedInput || categorySlug || '0');
    let hash = 0;
    for (let i = 0; i < seedStr.length; i += 1) {
      hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
    }
    return pool[hash % pool.length];
  }

  function inferCategoryFromTags(tags, fallbackSlug) {
    if (fallbackSlug && fallbackSlug !== 'all') return fallbackSlug;
    const normalized = Array.isArray(tags)
      ? tags.map((t) => String(t).toLowerCase())
      : [];

    if (normalized.some((t) => ['ai', 'machinelearning', 'llm', 'openai', 'deeplearning', 'genai'].includes(t))) {
      return 'ai';
    }
    if (normalized.some((t) => ['mobile', 'android', 'ios', 'smartphone', 'flutter', 'reactnative'].includes(t))) {
      return 'mobile';
    }
    if (normalized.some((t) => ['hardware', 'pc', 'laptop', 'linux', 'raspberrypi', 'computers'].includes(t))) {
      return 'computers';
    }
    if (normalized.some((t) => ['productivity', 'apps', 'saas', 'tooling', 'software'].includes(t))) {
      return 'apps';
    }
    if (normalized.some((t) => ['future', 'robotics', 'iot', 'vr', 'ar', 'quantum', 'innovation'].includes(t))) {
      return 'innovations';
    }
    return 'technology';
  }

  function stripHtmlToText(html) {
    if (!html) return '';
    try {
      const doc = new DOMParser().parseFromString(String(html), 'text/html');
      return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
    } catch (_) {
      return String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    }
  }

  function estimateReadTimeFromText(text) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean).length;
    const mins = Math.max(2, Math.round(words / 200));
    return `${mins} min read`;
  }

  async function fetchWithTimeout(url, timeoutMs) {
    const cfg = getConfig();
    const limit = timeoutMs || cfg.REQUEST_TIMEOUT_MS || 8000;
    const controller = new AbortController();
    const timer = global.setTimeout(() => controller.abort(), limit);

    try {
      const response = await global.fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} (${response.statusText || 'Request failed'})`);
      }
      return await response.json();
    } finally {
      global.clearTimeout(timer);
    }
  }

  /* ------------------------------------------------------------------------
     Provider Adapters (Adapter Pattern)
     Every adapter returns articles matching the unified schema:
     { id, title, description, contentHtml, image, category, tags,
       author, sourceName, publishedAt, readTime, originalUrl, provider }
     ------------------------------------------------------------------------ */
  const adapters = {
    devto: {
      name: 'DEV.to',

      normalize(item, categorySlug) {
        const rawTags = Array.isArray(item.tag_list)
          ? item.tag_list
          : typeof item.tags === 'string'
            ? item.tags.split(',').map((s) => s.trim()).filter(Boolean)
            : [];
        const category = inferCategoryFromTags(rawTags, categorySlug);
        const rawImage = item.cover_image && String(item.cover_image).trim();
        const image = rawImage || getPlaceholderImage(category, item.id || item.title);
        const mins = Number(item.reading_time_minutes) || 4;

        return {
          id: String(item.id),
          title: String(item.title || 'Untitled Technology Story').trim(),
          description:
            String(item.description || '').trim() ||
            'Explore the latest engineering insights, software updates, and modern technology trends.',
          contentHtml: item.body_html ? String(item.body_html) : '',
          image: image,
          category: category,
          tags: rawTags.slice(0, 5),
          author:
            (item.user && (item.user.name || item.user.username)) ||
            'Tech Contributor',
          sourceName: 'DEV Community',
          publishedAt: item.published_at || item.created_at || new Date().toISOString(),
          readTime: `${mins} min read`,
          originalUrl: item.url || 'https://dev.to',
          provider: 'devto'
        };
      },

      async fetchList(categorySlug) {
        const cfg = getConfig();
        const prov = cfg.PROVIDERS.devto;
        const cat = getCategoryEntry(categorySlug);
        const url =
          `${prov.baseUrl}?tag=${encodeURIComponent(cat.devtoTag)}` +
          `&per_page=${prov.perPage}&top=${prov.topDays}`;

        const data = await fetchWithTimeout(url);
        if (!Array.isArray(data) || data.length === 0) {
          throw new Error('DEV.to returned no articles for this topic.');
        }
        return data.map((item) => this.normalize(item, categorySlug));
      },

      async fetchDetail(id) {
        const cfg = getConfig();
        const prov = cfg.PROVIDERS.devto;
        const url = `${prov.baseUrl}/${encodeURIComponent(id)}`;
        const item = await fetchWithTimeout(url);
        if (!item || !item.id) {
          throw new Error('Article not found on DEV.to.');
        }
        return this.normalize(item, 'technology');
      }
    },

    guardian: {
      name: 'The Guardian',

      normalize(item, categorySlug) {
        const fields = item.fields || {};
        const category = categorySlug && categorySlug !== 'all' ? categorySlug : 'technology';
        const trailText = stripHtmlToText(fields.trailText || '');
        const bodyHtml = fields.body ? String(fields.body) : '';
        const wordCount = Number(fields.wordcount) || 0;
        const readTime = wordCount
          ? `${Math.max(2, Math.round(wordCount / 220))} min read`
          : estimateReadTimeFromText(stripHtmlToText(bodyHtml) || trailText);

        return {
          id: String(item.id),
          title: String(item.webTitle || 'Technology Report').trim(),
          description: trailText || 'Coverage from The Guardian Technology desk.',
          contentHtml: bodyHtml,
          image: fields.thumbnail || getPlaceholderImage(category, item.id),
          category: category,
          tags: [item.sectionName || 'Technology'].filter(Boolean),
          author: fields.byline || 'The Guardian Tech',
          sourceName: 'The Guardian',
          publishedAt: item.webPublicationDate || new Date().toISOString(),
          readTime: readTime,
          originalUrl: item.webUrl || 'https://www.theguardian.com/technology',
          provider: 'guardian'
        };
      },

      async fetchList(categorySlug) {
        const cfg = getConfig();
        const prov = cfg.PROVIDERS.guardian;
        if (!prov.apiKey) {
          throw new Error('The Guardian API key is not configured.');
        }
        const cat = getCategoryEntry(categorySlug);
        const url =
          `${prov.baseUrl}?q=${encodeURIComponent(cat.guardianQuery)}` +
          `&section=technology&show-fields=thumbnail,trailText,body,byline,wordcount` +
          `&page-size=18&api-key=${encodeURIComponent(prov.apiKey)}`;

        const data = await fetchWithTimeout(url);
        const results = data && data.response && data.response.results;
        if (!Array.isArray(results) || results.length === 0) {
          throw new Error('The Guardian returned no articles.');
        }
        return results.map((item) => this.normalize(item, categorySlug));
      },

      async fetchDetail(id) {
        const cfg = getConfig();
        const prov = cfg.PROVIDERS.guardian;
        if (!prov.apiKey) {
          throw new Error('The Guardian API key is not configured.');
        }
        const cleanId = String(id).replace(/^\/+/, '');
        const url =
          `https://content.guardianapis.com/${cleanId}` +
          `?show-fields=thumbnail,trailText,body,byline,wordcount&api-key=${encodeURIComponent(prov.apiKey)}`;
        const data = await fetchWithTimeout(url);
        const content = data && data.response && data.response.content;
        if (!content) {
          throw new Error('Article not found on The Guardian.');
        }
        return this.normalize(content, 'technology');
      }
    },

    gnews: {
      name: 'GNews',

      normalize(item, categorySlug, index) {
        const category = categorySlug && categorySlug !== 'all' ? categorySlug : 'technology';
        const safeId = encodeURIComponent(item.url || `gnews-${index}`);
        const contentText = item.content || item.description || '';

        return {
          id: safeId,
          title: String(item.title || 'Technology Update').trim(),
          description: String(item.description || '').trim() || 'Latest breaking story from GNews.',
          contentHtml: contentText
            ? `<p>${String(contentText).replace(/\[\+\d+\s*chars\]/g, '').trim()}</p>`
            : '',
          image: item.image || getPlaceholderImage(category, safeId),
          category: category,
          tags: [category],
          author: (item.source && item.source.name) || 'GNews Wire',
          sourceName: (item.source && item.source.name) || 'GNews',
          publishedAt: item.publishedAt || new Date().toISOString(),
          readTime: estimateReadTimeFromText(contentText),
          originalUrl: item.url || 'https://gnews.io',
          provider: 'gnews'
        };
      },

      async fetchList(categorySlug) {
        const cfg = getConfig();
        const prov = cfg.PROVIDERS.gnews;
        if (!prov.apiKey) {
          throw new Error('GNews API key is not configured.');
        }
        const cat = getCategoryEntry(categorySlug);
        const url =
          `${prov.baseUrl}?q=${encodeURIComponent(cat.gnewsQuery)}` +
          `&lang=en&max=10&apikey=${encodeURIComponent(prov.apiKey)}`;
        const data = await fetchWithTimeout(url);
        const list = data && data.articles;
        if (!Array.isArray(list) || list.length === 0) {
          throw new Error('GNews returned no articles.');
        }
        return list.map((item, idx) => this.normalize(item, categorySlug, idx));
      },

      async fetchDetail(id) {
        const cached = readSessionArticle(id, 'gnews');
        if (cached) return cached;
        throw new Error('GNews article details must be opened from cached session data.');
      }
    }
  };

  /* ------------------------------------------------------------------------
     Filtering, Merging & Search
     ------------------------------------------------------------------------ */
  function filterFallbackByCategory(categorySlug) {
    const allFallback = getFallbackData();
    if (!categorySlug || categorySlug === 'all') {
      return allFallback.slice();
    }
    const matched = allFallback.filter((a) => a.category === categorySlug);
    return matched.length ? matched : allFallback.slice();
  }

  function deduplicateArticles(list) {
    const seenIds = new Set();
    const seenTitles = new Set();
    const out = [];

    for (const item of list) {
      if (!item || !item.id) continue;
      const idKey = `${item.provider}:${item.id}`;
      const titleKey = String(item.title || '').toLowerCase().replace(/\s+/g, ' ').trim();
      if (seenIds.has(idKey) || (titleKey && seenTitles.has(titleKey))) {
        continue;
      }
      seenIds.add(idKey);
      if (titleKey) seenTitles.add(titleKey);
      out.push(item);
    }
    return out;
  }

  function searchAndRankArticles(articles, query) {
    const needle = String(query || '').trim().toLowerCase();
    if (!needle) return articles;

    const scored = [];
    for (const article of articles) {
      const title = String(article.title || '').toLowerCase();
      const desc = String(article.description || '').toLowerCase();
      const cat = String(article.category || '').toLowerCase();
      const author = String(article.author || '').toLowerCase();
      const tags = Array.isArray(article.tags)
        ? article.tags.map((t) => String(t).toLowerCase()).join(' ')
        : '';

      let score = 0;
      if (title.includes(needle)) score += 10;
      if (tags.includes(needle) || cat.includes(needle)) score += 6;
      if (author.includes(needle)) score += 4;
      if (desc.includes(needle)) score += 3;

      if (score > 0) {
        scored.push({ article, score });
      }
    }

    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return new Date(b.article.publishedAt).getTime() - new Date(a.article.publishedAt).getTime();
    });

    return scored.map((entry) => entry.article);
  }

  /* ------------------------------------------------------------------------
     Public API
     ------------------------------------------------------------------------ */
  async function getArticles(options) {
    const opts = options || {};
    const category = opts.category || 'all';
    const search = String(opts.search || '').trim();
    const forceRefresh = Boolean(opts.forceRefresh);
    const cfg = getConfig();
    const providerKey = cfg.ACTIVE_PROVIDER || 'devto';
    const adapter = adapters[providerKey] || adapters.devto;
    const cacheKey = `list_${providerKey}_${category}`;

    let liveArticles = null;
    let isFallback = false;
    let fallbackReason = '';
    let activeProvider = providerKey;

    if (!forceRefresh) {
      liveArticles = readLocalCache(cacheKey);
    }

    if (!Array.isArray(liveArticles) || liveArticles.length === 0) {
      try {
        liveArticles = await adapter.fetchList(category);
        writeLocalCache(cacheKey, liveArticles);
      } catch (err) {
        isFallback = true;
        fallbackReason = err && err.message ? err.message : 'Unable to reach live news feed.';
        activeProvider = 'fallback';
        liveArticles = filterFallbackByCategory(category);
      }
    }

    // Cache summaries in sessionStorage so Read More has immediate fallback metadata
    liveArticles.forEach(saveSessionArticle);

    if (search) {
      // Combine live/cached pool + full curated dataset so search is always comprehensive
      const pool = deduplicateArticles([].concat(liveArticles, getFallbackData()));
      const filteredPool =
        category && category !== 'all'
          ? pool.filter((item) => item.category === category || (Array.isArray(item.tags) && item.tags.includes(category)))
          : pool;
      const results = searchAndRankArticles(
        filteredPool.length ? filteredPool : pool,
        search
      );
      return {
        articles: results,
        isFallback: isFallback,
        fallbackReason: fallbackReason,
        provider: activeProvider
      };
    }

    return {
      articles: liveArticles,
      isFallback: isFallback,
      fallbackReason: fallbackReason,
      provider: activeProvider
    };
  }

  async function getArticleById(id, provider) {
    const cleanId = String(id || '').trim();
    if (!cleanId) return null;

    // 1. Direct fallback dataset match
    const fallbackMatch = getFallbackData().find((item) => String(item.id) === cleanId);
    if (fallbackMatch) return fallbackMatch;

    const cfg = getConfig();
    const provKey = provider && adapters[provider] ? provider : (cfg.ACTIVE_PROVIDER || 'devto');
    const detailCacheKey = `detail_${provKey}_${cleanId}`;

    // 2. Check 15-min localStorage detail cache
    const cachedDetail = readLocalCache(detailCacheKey);
    if (cachedDetail && cachedDetail.contentHtml) {
      return cachedDetail;
    }

    // 3. Check sessionStorage if full body is already stored
    const sessionItem = readSessionArticle(cleanId, provKey);
    if (sessionItem && sessionItem.contentHtml && sessionItem.contentHtml.length > 180) {
      return sessionItem;
    }

    // 4. Fetch live article detail from adapter
    try {
      const adapter = adapters[provKey] || adapters.devto;
      const fullArticle = await adapter.fetchDetail(cleanId);
      // Preserve nicer cover/category if session summary already had one
      if (sessionItem) {
        if (!fullArticle.image && sessionItem.image) fullArticle.image = sessionItem.image;
        if (sessionItem.category && fullArticle.category === 'technology') {
          fullArticle.category = sessionItem.category;
        }
      }
      writeLocalCache(detailCacheKey, fullArticle);
      saveSessionArticle(fullArticle);
      return fullArticle;
    } catch (_) {
      // 5. Resilient fallback to session summary if live detail fetch fails
      if (sessionItem) {
        return Object.assign({}, sessionItem, {
          contentHtml:
            sessionItem.contentHtml ||
            `<p>${sessionItem.description}</p><p>Full article content could not be loaded offline. Use the "Read Original Source" link below to view the complete post on ${sessionItem.sourceName}.</p>`
        });
      }
      return null;
    }
  }

  function getRelatedArticles(article, limit) {
    const count = limit || 3;
    if (!article) return getFallbackData().slice(0, count);

    const cfg = getConfig();
    const providerKey = cfg.ACTIVE_PROVIDER || 'devto';
    const cachedCategory = readLocalCache(`list_${providerKey}_${article.category}`) || [];
    const cachedAll = readLocalCache(`list_${providerKey}_all`) || [];
    const fallbackAll = getFallbackData();

    const sameCategoryPool = deduplicateArticles(
      [].concat(
        cachedCategory,
        cachedAll.filter((item) => item.category === article.category),
        fallbackAll.filter((item) => item.category === article.category)
      )
    ).filter((item) => String(item.id) !== String(article.id));

    if (sameCategoryPool.length >= count) {
      return sameCategoryPool.slice(0, count);
    }

    // Top up from remaining curated stories so Related News always shows 3 cards
    const extraPool = deduplicateArticles(
      [].concat(sameCategoryPool, cachedAll, fallbackAll)
    ).filter((item) => String(item.id) !== String(article.id));

    return extraPool.slice(0, count);
  }

  TechNews.api = {
    getArticles: getArticles,
    getArticleById: getArticleById,
    getRelatedArticles: getRelatedArticles,
    saveArticleForDetail: saveSessionArticle,
    getPlaceholderImage: getPlaceholderImage,
    adapters: adapters
  };
})(window);
