/* LocalVible v12.1 service worker
   Network-first for HTML / JS / CSS / JSON so a new deploy is visible on the next open,
   cache-first only for images and fonts. skipWaiting + clients.claim so the phone swaps
   to the new version immediately. */
const V = "lb-v12-1";
const SHELL = ["./", "index.html", "styles.css", "app.js", "store.js", "data.js", "map.js",
  "manifest.json", "favicon.svg", "assets/icon-192.png", "data/citylist.json", "data/search.json",
  "fonts/NotoSansThai-subset.woff2", "data/v9.json", "data/coupons.json", "data/spots.json", "data/safety_zones.json", "data/seasonal_alerts.json", "data/like_local.json", "data/city_rhythm.json", "data/localvibe.json", "data/phrases.json", "data/packing.json", "data/area_prices.json", "data/lodging.json", "vendor/leaflet/leaflet.js", "vendor/leaflet/leaflet.css",
  "about.html", "contact.html", "privacy.html", "terms.html"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL).catch(() => { })).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("message", (e) => { if (e.data === "skipWaiting") self.skipWaiting(); });

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const same = url.origin === location.origin;
  if (url.hostname === "open.er-api.com") {
    e.respondWith(fetch(req).catch(() => new Response("{}", { headers: { "Content-Type": "application/json" } })));
    return;
  }
  if (!same) return;

  const isImage = req.destination === "image" || /\.(?:jpe?g|png|webp|svg|gif|ico)$/i.test(url.pathname);
  const isFont = req.destination === "font" || /\.woff2?$/i.test(url.pathname);

  if (isImage || isFont) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(req, cp)); }
      return res;
    }).catch(() => hit || Response.error())));
    return;
  }

  // network-first: documents, scripts, styles, JSON data
  // reload: bypass the HTTP cache too, so a fresh deploy is never masked by a 10-minute CDN copy
  let fresh;
  try { fresh = new Request(req, { cache: "reload" }); } catch (_) { fresh = req; }
  e.respondWith(fetch(fresh).then(res => {
    if (res && res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(req, cp)); }
    return res;
  }).catch(() => caches.match(req).then(hit => hit || (req.destination === "document" ? caches.match("index.html") : Response.error()))));
});
