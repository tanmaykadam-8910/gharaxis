/* School Axis Firebase Cloud Messaging background notifications. */
importScripts('https://www.gstatic.com/firebasejs/13.5.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/13.5.1/firebase-messaging-compat.js');
firebase.initializeApp({
  apiKey: 'AIzaSyDVpitfSSsttyUMI-3ssiFS94YoDdtEK9w',
  authDomain: 'schoolaxis8910.firebaseapp.com',
  databaseURL: 'https://schoolaxis8910-default-rtdb.firebaseio.com',
  projectId: 'schoolaxis8910',
  storageBucket: 'schoolaxis8910.firebasestorage.app',
  messagingSenderId: '267639961455',
  appId: '1:267639961455:web:a1b6ec9308ce9dca7b1a9a'
});
const messaging = firebase.messaging();
messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || 'School Axis';
  const options = { body: payload.notification?.body || 'You have a new school update.', icon: '/icon-192.webp', badge: '/icon-192.webp', data: { url: payload.fcmOptions?.link || '/index.html' } };
  self.registration.showNotification(title, options);
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || '/index.html', self.location.origin).href;
  event.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
    for (const client of windows) if (client.url === target && 'focus' in client) return client.focus();
    return clients.openWindow(target);
  }));
});
