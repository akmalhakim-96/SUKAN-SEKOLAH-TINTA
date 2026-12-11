/* Service worker Hari Sukan 2027: amaran "Sila bersedia" untuk ibu bapa yang memilih.
   Tiada simpanan luar talian (data sentiasa terkini daripada Apps Script). */
'use strict';
var API = new URL(self.location.href).searchParams.get('api') || '';
var UMUM = { tajuk: 'Sila bersedia', isi: 'Acara anak anda dipanggil. Buka app untuk butiran.', tag: 'sedia' };

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

function tunggu(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

// Push tanpa kandungan: tanya Apps Script mesej untuk telefon ini.
function mesej(e) {
  if (e.data) {
    try { var d = e.data.json(); return Promise.resolve(d.notis || [d]); } catch (x) { /* abaikan */ }
  }
  if (!API) return Promise.resolve([]);
  // Sebarkan permintaan supaya pelayan tidak menerima semua serentak
  return tunggu(Math.random() * 3000).then(function () {
    return self.registration.pushManager.getSubscription();
  }).then(function (sub) {
    if (!sub) return [];
    var url = API + (API.indexOf('?') >= 0 ? '&' : '?') + 'action=notis&e=' + encodeURIComponent(sub.endpoint);
    return fetch(url, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) { return j.notis || []; });
  }).catch(function () { return []; });
}

function tunjuk(n) {
  return self.registration.showNotification(n.tajuk || UMUM.tajuk, {
    body: n.isi || UMUM.isi,
    tag: n.tag || UMUM.tag,
    renotify: true,
    requireInteraction: true,
    icon: 'assets/img/ikon-192.png',
    vibrate: [400, 150, 400, 150, 800],
    data: { url: n.url || (n.no != null ? './index.html#sedia-' + n.no : './index.html#utama') }
  });
}

self.addEventListener('push', function (e) {
  e.waitUntil(mesej(e).then(function (list) {
    if (!list.length) list = [UMUM];
    return Promise.all(list.map(tunjuk)).then(function () {
      // Web sedang dibuka: terus papar popup tanpa menunggu
      return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
        cs.forEach(function (c) { c.postMessage({ jenis: 'panggilan', notis: list }); });
      });
    });
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.url) || './index.html', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) {
      if (cs[i].url.indexOf(self.registration.scope) === 0 && 'focus' in cs[i]) {
        return cs[i].focus().then(function (c) { if (c && c.navigate) return c.navigate(url).catch(function () { /* abaikan */ }); });
      }
    }
    return self.clients.openWindow(url);
  }));
});
