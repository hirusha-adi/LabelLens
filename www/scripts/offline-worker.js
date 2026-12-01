// REVISION and ASSETS are generated from this worker and the completed build.
const cachePrefix = "labellens-offline-";
const cacheName = cachePrefix + REVISION;
const assetPaths = new Set(ASSETS.map(({ url }) => url));

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    // addAll is atomic. A missing file or a release deployed mid-download leaves
    // the previous worker active until the new release can be installed in full.
    await cache.addAll(ASSETS.map(({ url, integrity }) => new Request(url, { integrity, cache: "reload" })));
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    // Updated workers wait for old tabs to close before retiring their lazy chunks.
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith(cachePrefix) && name !== cacheName)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== "GET" || origin !== self.location.origin) return;
  const appPage = request.mode === "navigate" && (pathname === "/" || pathname === "/app" || pathname.startsWith("/app/"));
  const path = appPage ? "/index.html" : pathname;
  if (!assetPaths.has(path)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(path)) ?? fetch(request);
  })());
});
