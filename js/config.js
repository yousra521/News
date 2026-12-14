/**
 * Technology News — Application Configuration
 * Global namespace: window.TechNews.config
 */
(function (global) {
  'use strict';

  const TechNews = (global.TechNews = global.TechNews || {});

  // Inline SVG data URI used as a last-resort offline image fallback
  // so broken or blocked external images never render a broken-image icon.
  const DEFAULT_SVG_FALLBACK =
    'data:image/svg+xml;charset=UTF-8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675">' +
        '<defs>' +
          '<linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">' +
            '<stop offset="0%" stop-color="#0F172A"/>' +
            '<stop offset="55%" stop-color="#1E293B"/>' +
            '<stop offset="100%" stop-color="#1D4ED8"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<rect width="1200" height="675" fill="url(#bg)"/>' +
        '<circle cx="960" cy="140" r="220" fill="#06B6D4" fill-opacity="0.14"/>' +
        '<circle cx="240" cy="560" r="260" fill="#2563EB" fill-opacity="0.18"/>' +
        '<g fill="none" stroke="#94A3B8" stroke-opacity="0.22" stroke-width="2">' +
          '<rect x="460" y="210" width="280" height="190" rx="22"/>' +
          '<path d="M530 285h140M530 325h95"/>' +
        '</g>' +
        '<text x="600" y="475" text-anchor="middle" fill="#E2E8F0" ' +
          'font-family="system-ui, -apple-system, sans-serif" font-size="34" font-weight="700" letter-spacing="1">' +
          'TECHNOLOGY NEWS' +
        '</text>' +
      '</svg>'
    );

  TechNews.config = {
    APP_NAME: 'Technology News',

    // Switch ACTIVE_PROVIDER to 'guardian' or 'gnews' after adding an API key below.
    ACTIVE_PROVIDER: 'devto',

    CACHE_TTL_MS: 15 * 60 * 1000, // 15 minutes
    CACHE_PREFIX: 'technews_cache_v1_',
    SESSION_ARTICLE_PREFIX: 'technews_article_v1_',
    THEME_STORAGE_KEY: 'technews_theme',
    REQUEST_TIMEOUT_MS: 8000,
    PAGE_SIZE: 9,

    CATEGORIES: [
      {
        slug: 'all',
        label: 'All News',
        icon: 'bi-grid-fill',
        devtoTag: 'technology',
        guardianQuery: 'technology',
        gnewsQuery: 'technology'
      },
      {
        slug: 'technology',
        label: 'Technology',
        icon: 'bi-cpu-fill',
        devtoTag: 'technology',
        guardianQuery: 'technology',
        gnewsQuery: 'technology innovation'
      },
      {
        slug: 'mobile',
        label: 'Mobile',
        icon: 'bi-phone-fill',
        devtoTag: 'mobile',
        guardianQuery: 'smartphones mobile',
        gnewsQuery: 'smartphones mobile'
      },
      {
        slug: 'ai',
        label: 'AI',
        icon: 'bi-stars',
        devtoTag: 'ai',
        guardianQuery: 'artificial intelligence',
        gnewsQuery: 'artificial intelligence'
      },
      {
        slug: 'computers',
        label: 'Computers',
        icon: 'bi-laptop-fill',
        devtoTag: 'hardware',
        guardianQuery: 'computers hardware processors',
        gnewsQuery: 'computer hardware chips'
      },
      {
        slug: 'apps',
        label: 'Apps',
        icon: 'bi-app-indicator',
        devtoTag: 'productivity',
        guardianQuery: 'apps software productivity',
        gnewsQuery: 'mobile apps software'
      },
      {
        slug: 'innovations',
        label: 'Innovations',
        icon: 'bi-rocket-takeoff-fill',
        devtoTag: 'future',
        guardianQuery: 'tech innovation robotics gadgets',
        gnewsQuery: 'robotics quantum tech invention'
      }
    ],

    PROVIDERS: {
      devto: {
        name: 'DEV.to',
        baseUrl: 'https://dev.to/api/articles',
        perPage: 18,
        topDays: 30
      },
      guardian: {
        name: 'The Guardian',
        baseUrl: 'https://content.guardianapis.com/search',
        // Optional: get a free developer key at https://open-platform.theguardian.com/access/
        apiKey: ''
      },
      gnews: {
        name: 'GNews',
        baseUrl: 'https://gnews.io/api/v4/search',
        // Optional: get a free API key at https://gnews.io/
        apiKey: ''
      }
    },

    PLACEHOLDER_IMAGES: {
      all: [
        'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=1200&q=80'
      ],
      technology: [
        'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80'
      ],
      mobile: [
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=1200&q=80'
      ],
      ai: [
        'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1555255707-c07966088b7b?auto=format&fit=crop&w=1200&q=80'
      ],
      computers: [
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=1200&q=80'
      ],
      apps: [
        'https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1555421689-491a97ff2040?auto=format&fit=crop&w=1200&q=80'
      ],
      innovations: [
        'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80'
      ]
    },

    DEFAULT_SVG_FALLBACK: DEFAULT_SVG_FALLBACK
  };
})(window);
