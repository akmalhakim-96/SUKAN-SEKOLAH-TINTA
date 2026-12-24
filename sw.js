/* Service worker Hari Sukan 2027: amaran "Sila bersedia" untuk ibu bapa yang memilih.
   Tiada simpanan luar talian (data sentiasa terkini daripada Apps Script). */
'use strict';
// Terjemahan English & Arab (kamus yang sama dengan web). Jika gagal dimuat, mesej kekal dalam BM.
try { importScripts('assets/js/lang-ar.js', 'assets/js/lang.js'); } catch (e) { /* abaikan */ }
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

// Bahasa pilihan pengguna (disimpan oleh lang.js); tiada pilihan = English
function bahasa() {
  return caches.match('/sukan_bahasa').then(function (r) { return r ? r.text() : 'en'; }).catch(function () { return 'en'; });
}
function ikutBahasa(list) {
  return bahasa().then(function (b) {
    if (b === 'bm' || !self.SukanBahasa) return list;
    var t = b === 'ar' ? self.SukanBahasa.ar : self.SukanBahasa.en;
    return list.map(function (n) {
      return Object.assign({}, n, { tajuk: t(n.tajuk || UMUM.tajuk), isi: t(n.isi || UMUM.isi) });
    });
  });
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
    return ikutBahasa(list).then(function (l) { return Promise.all(l.map(tunjuk)); }).then(function () {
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
