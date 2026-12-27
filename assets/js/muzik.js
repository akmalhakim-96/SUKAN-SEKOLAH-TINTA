/* Muzik halaman coming soon daripada pautan yang admin letak: fail terus (.mp3), Google Drive, Dropbox atau YouTube.
   Muzik.buat(url, bekas) → { main(), senyap(bool) }. bekas diperlukan untuk pemain YouTube sahaja. */
(function () {
  'use strict';
  function jenis(url) {
    var m = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/.exec(url) || /music\.youtube\.com\/watch\?(?:.*&)?v=([\w-]{11})/.exec(url);
    if (m) return { yt: m[1] };
    m = /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:.*&)?id=)([\w-]{20,})/.exec(url);
    if (m) return { fail: 'https://drive.usercontent.google.com/download?id=' + m[1] + '&export=download' };
    if (/dropbox\.com\//.test(url)) return { fail: url.replace(/([?&])dl=[01]/, '$1raw=1') };
    return /^https:\/\//.test(url) ? { fail: url } : null;
  }
  function buat(url, bekas) {
    var j = jenis(url || ''), a = null, y = null;
    if (!j) return null;
    function arah(f, x) { if (y && y.contentWindow) y.contentWindow.postMessage(JSON.stringify({ event: 'command', func: f, args: x || [] }), '*'); }
    return {
      yt: !!j.yt,
      main: function () {   // mesti dipanggil dalam sentuhan pengguna (peraturan pelayar)
        if (j.yt) {
          if (!y) {
            y = document.createElement('iframe');
            y.allow = 'autoplay; encrypted-media'; y.title = 'YouTube';
            y.src = 'https://www.youtube-nocookie.com/embed/' + j.yt + '?autoplay=1&loop=1&playlist=' + j.yt + '&playsinline=1&controls=1&rel=0&enablejsapi=1&origin=' + encodeURIComponent(location.origin);
            bekas.hidden = false; bekas.appendChild(y);
          } else arah('playVideo');
          return Promise.resolve();
        }
        if (!a) { a = new Audio(); a.loop = true; a.volume = .55; a.src = j.fail; }
        return a.play();
      },
      senyap: function (s) { if (a) { if (s) a.pause(); else a.play().catch(function () { /* abaikan */ }); } arah(s ? 'pauseVideo' : 'playVideo'); },
      buang: function () { if (a) { a.pause(); a.removeAttribute('src'); a = null; } if (y) { y.remove(); y = null; } }
    };
  }
  var ujian = null;
  /** Web admin: dengar dahulu sama ada pautan itu berfungsi. */
  function uji(el, url) {
    if (ujian) { ujian.buang(); ujian = null; }
    el.innerHTML = '';
    ujian = buat(url, el);
    if (!ujian) { el.innerHTML = '<p class="err">Pautan muzik tidak sah. Ia mesti bermula dengan https://</p>'; return; }
    var u = ujian, p = document.createElement('p'); p.className = 'note';
    p.textContent = u.yt ? 'Jika video di bawah berbunyi, pautan ini berfungsi.' : 'Memuatkan muzik…'; el.appendChild(p);
    u.main().then(function () {
      if (u !== ujian || u.yt) return;
      p.textContent = '✅ Muzik berfungsi.';
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-ghost btn-sm'; b.textContent = 'Berhenti';
      b.onclick = function () { u.buang(); el.innerHTML = ''; }; el.appendChild(b);
    }).catch(function () { if (u === ujian) el.innerHTML = '<p class="err">Muzik tidak dapat dimainkan daripada pautan ini. Cuba pautan .mp3 atau YouTube.</p>'; });
  }
  window.Muzik = { buat: buat, uji: uji };
})();
