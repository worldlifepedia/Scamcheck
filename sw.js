/* ScamCheck v2 service worker — offline city packs */
const V = "sc-v3-16";
const SHELL = ["./", "index.html", "styles.css?v=3.3.3", "app.js?v=3.3.3", "store.js?v=3.3.3", "data.js?v=3.3.3", "map.js?v=3.3.3", "fonts/NotoSansThai-subset.woff2", "manifest.json", "favicon.svg", "img/kr-belt.jpg", "img/kr-wrist.jpg", "img/kr-sling.png", "data/citylist.json", "data/search.json"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL).catch(() => { })).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const same = url.origin === location.origin;
  const isData = same && /\/(packs|data)\//.test(url.pathname);
  const isFx = url.hostname === "open.er-api.com";
  if (isData) {
    // cache-first for city packs; refresh in background
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      const cp = res.clone(); caches.open(V).then(c => c.put(req, cp)); return res;
    }).catch(() => caches.match("index.html"))));
    return;
  }
  if (same) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok && (req.destination === "document" || req.destination === "script" || req.destination === "style" || req.destination === "image" || req.destination === "font")) {
        const cp = res.clone(); caches.open(V).then(c => c.put(req, cp));
      }
      return res;
    }).catch(() => req.destination === "document" ? caches.match("index.html") : Response.error())));
  }
  if (isFx) { e.respondWith(fetch(req).catch(() => new Response("{}", { headers: { "Content-Type": "application/json" } }))); }
});
