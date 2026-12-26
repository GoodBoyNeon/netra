self.addEventListener('push', (e) => {
  const d = e.data ? e.data.json() : {};
  e.waitUntil(self.registration.showNotification(d.title || 'Flood alert', {
    body: d.body || 'Move to higher ground.',
    requireInteraction: true,
    vibrate: [500, 200, 500, 200, 500],
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(clients.openWindow('/'));
});
