importScripts("https://www.gstatic.com/firebasejs/11.1.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/11.1.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyCSwjhzbsbQ8fVWpf4Y91sB7PcMmXEKcMA",
  authDomain: "socitysaas.firebaseapp.com",
  projectId: "socitysaas",
  storageBucket: "socitysaas.firebasestorage.app",
  messagingSenderId: "51157016080",
  appId: "1:51157016080:web:6b3c2789bbf1ef3e48f495",
  measurementId: "G-Y32RQ0D2ZR"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const n = payload.notification || {};
  const d = payload.data || {};
  const type = d.type || "general";
  const isUrgent = type === "sos" || type === "visitor";
  const title = n.title || d.title || "SocietySaaS Alert";
  const body = n.body || d.body || "Tap to open SocietySaaS.";

  self.registration.showNotification(title, {
    body,
    icon: "./icon-192.png",
    badge: "./icon-192.png",
    tag: d.tag || `societysaas-${type}`,
    renotify: true,
    requireInteraction: isUrgent,
    vibrate: type === "sos"
      ? [600, 150, 600, 150, 600, 150, 600]
      : [300, 150, 300, 150, 300],
    data: { url: d.url || "/index.html", tab: d.tab || "" }
  });
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "/index.html";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes(self.location.origin) && "focus" in client) {
          client.postMessage({ type: "NAVIGATE_FROM_PUSH", url: targetUrl, tab: event.notification.data?.tab || "" });
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
