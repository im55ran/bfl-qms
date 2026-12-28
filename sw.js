// service worker: lets Chrome offer "Install app" and shows the short notification messages. It stores nothing.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function () {});
self.addEventListener('push', function (e) {
  var j = {}; try { j = e.data ? e.data.json() : {}; } catch (x) {}
  var d = j.data || j.notification || j, n = parseInt(d.count, 10) || 0;
  var phone = /Android|iPhone|iPad/i.test((self.navigator && self.navigator.userAgent) || '');
  // on a computer the message stays on the screen until the person closes it (x); on a phone it behaves as usual
  var jobs = [self.registration.showNotification(d.title || 'BFL QMS', { body: d.body || 'Something is waiting for you', icon: 'icon-v3-192.png', badge: 'badge-96.png', tag: 'bfl-wait', renotify: true, requireInteraction: !phone, vibrate: [200, 100, 200], silent: false, timestamp: Date.now() })];
  try { if (self.navigator && self.navigator.setAppBadge) jobs.push(n > 0 ? self.navigator.setAppBadge(n) : self.navigator.clearAppBadge()); } catch (x) {}
  // tell any open app window the number, so its title shows (3) BFL QMS
  jobs.push(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (l) { l.forEach(function (c) { try { c.postMessage({ bflcount: n }); } catch (x) {} }); }));
  e.waitUntil(Promise.all(jobs.map(function (p) { return Promise.resolve(p).catch(function () {}); })));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (l) {
    for (var i = 0; i < l.length; i++) { if ('focus' in l[i]) return l[i].focus(); }
    return self.clients.openWindow('./');
  }));
});
