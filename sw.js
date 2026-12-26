/* v20 · 离线增强：网络优先，缓存只是断网时的兜底。
   原则（学 Jake Archibald：把网络当增强、不是前提）：
   - 在线时每个请求先走网络，拿到最新版并顺手更新缓存副本，
     绝不让访客因为缓存看到旧页面；
   - 断网时才用上次的副本；连副本都没有的页面显示 offline.html；
   - 背景视频（约 1.8MB）永不缓存，省流量；
   - 只处理本站同源 GET，其余请求原样放行。 */
var CACHE = 'shijiu-v20';
var CORE = [
  './',
  'index.html',
  'blog.html',
  'links.html',
  'now.html',
  'about.html',
  'colophon.html',
  'offline.html',
  'style.css',
  'app.js',
  'manifest.webmanifest',
  'assets/avatar.webp',
  'assets/bg-poster.webp',
  'assets/icon-192.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) { return cache.addAll(CORE); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (key) {
          if (key !== CACHE) return caches.delete(key);
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  /* 视频永不进缓存：体积大、还要支持分段请求 */
  if (url.pathname.endsWith('.mp4')) return;

  event.respondWith(
    fetch(req).then(function (res) {
      /* 只缓存成功的完整响应（206 分段、404 等不进缓存） */
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        if (req.mode === 'navigate') return caches.match('offline.html');
        return Response.error();
      });
    })
  );
});
