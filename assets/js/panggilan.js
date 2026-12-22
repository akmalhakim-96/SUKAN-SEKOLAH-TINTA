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

  /* Popup TAHNIAH pecah rekod sekolah. senarai: [{ kunci, no, acara, sub, rumah, nama: [..], catatan, lama, pemegang: {nama, rumah, tahun}, bonus }].
     Dua babak (permintaan Sir Akmal): rekod lama + pemegangnya dahulu, kemudian barulah rekod baharu.
     Panggilan SILA BERSEDIA didahulukan: jika sedang dibuka, tahniah keluar selepas ia ditutup. */
  var KUNCI_T = 'sukan_tahniah_v1', tungguT = null;
  function serpih() {   // serpihan emas & warna rumah: sekali sahaja
    var out = '', W = ['#F2BC2B', '#FFF0AE', '#fff', 'var(--h-main)'];
    for (var k = 0; k < 18; k++) {
      var sudut = (-160 + k * 8.2) * Math.PI / 180, jauh = 120 + (k * 53) % 90;
      out += '<i style="--w:' + W[k % 4] + ';--x:' + Math.round(Math.cos(sudut) * jauh * 1.4) + 'px;--y:' + Math.round(Math.sin(sudut) * jauh + 40) + 'px;--r:' + (180 + (k * 97) % 360) + 'deg"></i>';
    }
    return out;
  }
  // Angka bergerak dari rekod lama ke rekod baharu (unit sama sahaja; 1:09.00 dipapar terus)
  function kiraAngka(el) {
    var akhir = el.textContent, pola = /^(\d+(?:\.(\d+))?)(\s*[a-z]*)$/i, b = pola.exec(akhir.trim()), l = pola.exec(String(el.getAttribute('data-lama')).trim());
    if (!b || !l || Number(b[1]) / Number(l[1]) > 2 || Number(l[1]) / Number(b[1]) > 2) return;
    var dari = Number(l[1]), ke = Number(b[1]), tp = (b[2] || '').length, mula = null;
    el.style.minWidth = el.offsetWidth + 'px';
    el.setAttribute('aria-label', akhir);
    el.textContent = dari.toFixed(tp) + b[3];
    requestAnimationFrame(function gerak(t) {
      if (mula === null) mula = t;
      var x = Math.min(1, Math.max(0, (t - mula - 750 - (el.closest('.tn-dua') ? 3200 : 0)) / 950)), e = 1 - Math.pow(1 - x, 3);
      el.textContent = x === 1 ? akhir : (dari + (ke - dari) * e).toFixed(tp) + b[3];
      if (x < 1 && el.isConnected) requestAnimationFrame(gerak);
    });
  }
  function tahniah(senarai, paksa) {
    var o; try { o = JSON.parse(localStorage.getItem(KUNCI_T) || '{}') || {}; } catch (e) { o = {}; }
    var baru = senarai.filter(function (p) { return !o[p.kunci] || String(p.no) === String(paksa); });
    var d = document.getElementById('tahniah'), sedia = document.getElementById('panggilan');
    if (!baru.length || (d && d.open)) return;
    if (sedia && sedia.open) {
      if (!tungguT) { tungguT = function () { tungguT = null; tahniah(senarai, paksa); }; sedia.addEventListener('close', tungguT, { once: true }); }
      return;
    }
    if (!d) {
      d = document.createElement('dialog');
      d.id = 'tahniah'; d.className = 'tahniah'; d.setAttribute('aria-labelledby', 'tahniah-tajuk');
      document.body.appendChild(d);
      d.addEventListener('click', function (e) { if (e.target.closest('[data-faham]') || e.target === d) d.close(); });
    }
    var i = 0, urut = function () { return ' style="--i:' + (i++) + '"'; };
    d.innerHTML = baru.map(function (p, n) {
      var h = S.rumah(p.rumah);
      i = 0;
      var g = p.pemegang || {}, asal = [g.rumah, g.tahun].filter(Boolean).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join(' · ');
      var saiz = function (t) { return ' style="--tn-pjg:' + Math.max(2.4, String(t).length * 0.5) + '"'; };
      var dulu = !p.lama ? '' : '<div class="tn-dulu" aria-hidden="true"><span class="tn-label">Rekod lama</span><strong class="tn-angka"' + saiz(p.lama) + '>' + esc(p.lama) + '</strong>' +
        (g.nama ? '<small>Dipegang oleh</small><b class="tn-pemegang">' + esc(g.nama) + '</b>' : '') + (asal ? '<p>' + asal + '</p>' : '') + '</div>';
      return '<section class="' + (p.lama ? 'tn-dua' : '') + '" style="' + S.hv(p.rumah) + '">' + dulu + '<div class="tn-atas"><div class="tn-laju" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
        '<span class="tn-label">Rekod baharu sekolah</span>' +
        '<strong class="tn-angka"' + saiz(p.catatan) + ' data-lama="' + esc(p.lama) + '">' + esc(p.catatan) + '</strong>' +
        (p.lama ? '<p class="tn-lama">Rekod lama: <span>' + esc(p.lama) + '</span>' + (g.nama ? '<br><b>' + esc(g.nama) + '</b>' : '') + (asal ? (g.nama ? ' · ' : '<br>') + asal : '') + '</p>' : '') +
        '<div class="tn-serpih" aria-hidden="true">' + serpih() + '</div><div class="tn-jalur" aria-hidden="true"></div></div>' +
        '<div class="tn-bawah"><h2' + (n ? '' : ' id="tahniah-tajuk"') + urut() + '>Tahniah!</h2>' +
        '<ul class="tn-nama"' + urut() + '>' + p.nama.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<p class="tn-acara"' + urut() + '><b>' + esc(p.acara) + '</b><br><span>' + esc(p.sub) + '</span></p>' +
        '<div class="tn-rumah"' + urut() + '><img src="' + h.logo + '" alt=""><span>' + esc(h.permata) + '</span>' +
        (p.bonus ? '<b>+' + esc(p.bonus) + ' mata bonus</b>' : '') + '</div></div></section>';
    }).join('') + '<button type="button" class="tn-ok" data-faham>Terima kasih</button>';
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    d.scrollTop = 0;
    if (S.GERAK) Array.prototype.forEach.call(d.querySelectorAll('.tn-atas .tn-angka'), kiraAngka);
    baru.forEach(function (p) { o[p.kunci] = Date.now(); });
    try { localStorage.setItem(KUNCI_T, JSON.stringify(o)); } catch (e) { /* abaikan */ }
  }

  // No acara daripada pautan notifikasi (#sedia-12, #rekod-12), kemudian bersihkan alamat
  function noDariAlamat(jenis) {
    var m = new RegExp('#' + (jenis || 'sedia') + '-(\\d+)').exec(location.hash);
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

  window.Panggilan = { semak: semak, tahniah: tahniah, papar: papar, bunyi: bunyi, noDariAlamat: noDariAlamat, tutup: tutup };
})();
