/* Service Worker for 蛊界典籍 · 万蛊图录 (PWA) */
const BUILD_VERSION = '__BUILD_VERSION__';
const SHELL_CACHE = `myriad-gu-shell-${BUILD_VERSION}`;
const ART_CACHE = 'myriad-gu-art-v1';

const PRECACHE_URLS = [
  '/',
  '/manifest.webmanifest',
  '/web/preview.css',
  '/web/preview-app.js',
  '/web/icons/icon-192.png',
  '/web/icons/icon-512.png',
  '/web/icons/icon-maskable-192.png',
  '/web/icons/icon-maskable-512.png',
  '/web/icons/apple-touch-icon.png',
  '/web/icons/favicon-32.png',
  '/web/icons/icon.svg',
  '/core/schema.js',
  '/core/sigil-renderer.js',
  '/core/codex-store.js',
  '/core/graph-engine.js',
  '/data/gu.js',
  '/data/characters.js',
  '/data/events.js',
  '/data/relations.js',
  '/data/renzu-meta.js',
  '/data/poems.js',
  '/data/recipes.js',
  '/subpackages/renzu/data/renzu-full.js',
];

function isArtworkPath(pathname) {
  return (
    pathname.startsWith('/assets/') ||
    pathname.startsWith('/subpackages/art-') ||
    pathname.startsWith('/web/icons/')
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (key.startsWith('myriad-gu-shell-') && key !== SHELL_CACHE) {
              return caches.delete(key);
            }
            return Promise.resolve();
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // 页面导航请求：网络优先，离线回退缓存首页（兼容 /?tab=... 快捷方式）
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok && url.pathname === '/') {
            const copy = response.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put('/', copy)).catch(() => {});
          }
          return response;
        })
        .catch(async () => {
          const cached =
            (await caches.match(request, { ignoreSearch: true })) ||
            (await caches.match('/'));
          return cached || Response.error();
        })
    );
    return;
  }

  // 原画与图标：缓存优先 + 首次访问后自动写入独立原画缓存
  if (isArtworkPath(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(ART_CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        });
      })
    );
    return;
  }

  // 核心脚本、样式与清单：网络优先（保证版本更新即时生效），离线回退缓存
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        return response;
      })
      .catch(() => caches.match(request))
  );
});
