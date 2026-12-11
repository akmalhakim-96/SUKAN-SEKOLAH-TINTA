/* Popup "SILA BERSEDIA" dalam web (ibu bapa & guru).
   Muncul bila notifikasi ditekan (#sedia-12), bila push tiba semasa web dibuka, atau bila
   data terkini menunjukkan acara anak / rumah sendiri baru dipanggil. Bunyi amaran kuat
   dimainkan jika pelayar membenarkan (selepas pengguna pernah menyentuh halaman). */
(function () {
  'use strict';
  var S = window.Sukan, esc = S.esc;
  var KUNCI = 'sukan_panggilan_v1';   // { "<halaman>:<no>": masa } panggilan yang sudah dilihat
  var audio = null, sentuh = false;

  function baca() { try { return JSON.parse(localStorage.getItem(KUNCI) || '{}') || {}; } catch (e) { return {}; } }
  function tulis(o) { try { localStorage.setItem(KUNCI, JSON.stringify(o)); } catch (e) { /* abaikan */ } }

  // Benarkan bunyi selepas sentuhan pertama (syarat pelayar)
  function buka() {
    sentuh = true;
    try {
      if (!audio) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) audio = new AC(); }
      if (audio && audio.state === 'suspended') audio.resume();
    } catch (e) { /* abaikan */ }
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, buka, { passive: true }); });

  // Bunyi amaran: tiga das nada tinggi berulang (lebih jelas daripada bunyi mesej biasa)
  function bunyi() {
    if (!sentuh) return;   // pelayar hanya benarkan bunyi/getaran selepas sentuhan pertama
    try { if (navigator.vibrate) navigator.vibrate([500, 150, 500, 150, 900]); } catch (e) { /* abaikan */ }
    if (!audio) return;
    try {
      if (audio.state === 'suspended') audio.resume();
      var t = audio.currentTime + 0.05;
      for (var ulang = 0; ulang < 3; ulang++) {
        [988, 1319, 988, 1319].forEach(function (f, i) {
          var o = audio.createOscillator(), g = audio.createGain();
          o.type = 'square'; o.frequency.value = f;
          var mula = t + ulang * 1.1 + i * 0.2;
          g.gain.setValueAtTime(0.0001, mula);
          g.gain.exponentialRampToValueAtTime(0.35, mula + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, mula + 0.18);
          o.connect(g); g.connect(audio.destination);
          o.start(mula); o.stop(mula + 0.2);
        });
      }
    } catch (e) { /* abaikan */ }
  }

  function dialog() {
    var d = document.getElementById('panggilan');
    if (d) return d;
    d = document.createElement('dialog');
    d.id = 'panggilan'; d.className = 'panggil'; d.setAttribute('aria-labelledby', 'panggil-tajuk');
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      if (e.target.closest('[data-faham]') || e.target === d) tutup();
    });
    d.addEventListener('cancel', function () { tandaSemua(); });
    return d;
  }
  var semasa = [];
  function tandaSemua() {
    var o = baca(), kini = Date.now();
    semasa.forEach(function (p) { o[p.kunci] = kini; });
    tulis(o); semasa = [];
  }
  function tutup() { tandaSemua(); var d = dialog(); if (d.open) d.close(); }

  /* senarai: [{ kunci, no, acara, sub, rumah, nama: [..], arahan }] */
  function papar(senarai, berbunyi) {
    if (!senarai.length) return;
    semasa = senarai;
    var d = dialog();
    d.innerHTML = '<div class="panggil-kepala"><span class="panggil-ikon">' + S.ikonSedia() + '</span>' +
      '<div><span class="panggil-label">Panggilan</span><h2 id="panggil-tajuk">SILA BERSEDIA</h2></div></div>' +
      senarai.map(function (p) {
        var h = S.rumah(p.rumah);
        return '<section class="panggil-kad" style="' + S.hv(p.rumah) + '">' +
          '<div class="panggil-acara"><span>Acara ' + esc(p.no) + '</span><strong>' + esc(p.acara) + '</strong><small>' + esc(p.sub) + '</small></div>' +
          (p.nama.length ? '<ul class="panggil-nama">' + p.nama.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : '') +
          '<div class="panggil-lapor"><img src="' + h.logo + '" alt=""><p>' + p.arahan + '</p></div></section>';
      }).join('') +
      '<button type="button" class="btn btn-dark panggil-ok" data-faham>Baik, faham</button>';
    if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
    if (berbunyi) bunyi();
  }

  /* calon: semua panggilan yang sedang aktif. Hanya yang belum dilihat dipaparkan.
     paksa: no acara daripada notifikasi yang ditekan (papar walaupun sudah dilihat). */
  function semak(calon, paksa) {
    var o = baca(), aktif = {};
    calon.forEach(function (p) { aktif[p.kunci] = 1; });
    // Lupakan panggilan yang sudah tamat supaya "Sedia" semula akan berbunyi lagi
    Object.keys(o).forEach(function (k) { if (!aktif[k]) delete o[k]; });
    tulis(o);
    var baru = calon.filter(function (p) { return !o[p.kunci] || String(p.no) === String(paksa); });
    if (baru.length) papar(baru, !paksa || baru.some(function (p) { return !o[p.kunci]; }));
  }

  // No acara daripada pautan notifikasi (#sedia-12), kemudian bersihkan alamat
  function noDariAlamat() {
    var m = /#sedia-(\d+)/.exec(location.hash);
    if (!m) return null;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* abaikan */ }
    return m[1];
  }

  // Push tiba semasa web dibuka: service worker memberitahu halaman
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', function (e) {
      if (e.data && e.data.jenis === 'panggilan') document.dispatchEvent(new CustomEvent('panggilan:push', { detail: e.data }));
    });
  }

  window.Panggilan = { semak: semak, papar: papar, bunyi: bunyi, noDariAlamat: noDariAlamat, tutup: tutup };
})();
