const CACHE_NAME = "schoolaxis-pwa-v18";
const APP_SHELL = [
  "./index.html",
  "./advanced-services.js",
  "./firebase-messaging-sw.js",
  "./admission.html",
  "./integrations-admin.html",
  "./super-admin.html",
  "./manifest.json",
  "./firebase-init.js",
  "./portal-auth.js",
  "./super-admin-client.js",
  "./erp-modules.js",
  "./website.html",
  "./website.js",
  "./language.js",
  "./school-axis-logo.webp",
  "./icon-192.webp",
  "./icon-512.webp"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(APP_SHELL.map((url) => cache.add(url)));
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const requestUrl = new URL(event.request.url);
  if (requestUrl.hostname.endsWith('googleapis.com') || requestUrl.hostname.endsWith('firebaseio.com') || requestUrl.hostname.endsWith('firebaseapp.com') || requestUrl.hostname.endsWith('cloudfunctions.net')) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && (response.ok || response.type === "opaque")) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(event.request);
        if (cached) return cached;
        if (event.request.mode === "navigate") return caches.match("./index.html");
        return Response.error();
      })
  );
});
