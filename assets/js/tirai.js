/* Halaman "coming soon" (permintaan Sir Akmal, 27 Dis 2026): menutup web ibu bapa sehingga dibuka di web admin › Coming soon.
   Kiraan hari besar, atlet kristal 3D melakukan sukan sekolah satu demi satu (tirai3d.js, aksi3d.js), ucapan pelawat dalam gelembung kaca, muzik dan butang Admin.
   Semasa ditutup pelayan TIDAK menghantar jadual; halaman ini bukan sekadar menutup skrin.
   window.Tirai = { tutup, contoh, terap(data) → true jika masih ditutup } digunakan oleh parent.js. */
(function () {
  'use strict';
  var html = document.documentElement, API = window.SukanAPI, S = window.Sukan, B = window.SukanBahasa;
  var el = document.getElementById('tirai'), jalur = document.getElementById('tirai-jalur');
  var T = window.Tirai = { tutup: html.classList.contains('tertutup'), contoh: /[?&]tirai=1/.test(location.search), terap: terap };
  var laman = {}, tarikh = null, siap = false, pentas = null, henti = false, mulaPada = 0;
  var GERAK = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CEPAT = [['Semangat!'], ['Go Sapphire!', 'sapphire'], ['Go Topaz!', 'topaz'], ['Go Ruby!', 'ruby'], ['Go Emerald!', 'emerald'], ['Good luck!']];
  var WARNA = { sapphire: '76,141,255', topaz: '255,201,61', ruby: '255,77,116', emerald: '55,226,155' };
  function $(s) { return el.querySelector(s); }
  function simpan(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* abaikan */ } }
  function t(s) { return B ? B.teks(s) : s; }

  // ---------- Buka / tutup ----------
  function terap(d) {
    if (T.contoh || !d.penuh) {   // pelayan versi lama tiada "penuh": kekal ditutup
      laman = d.laman || {}; tarikh = (d.info || {}).tarikhISO || null;
      simpan('sukan_buka', null); if (!T.contoh) simpan('sukan_pas', null);
      T.tutup = true; html.classList.add('tertutup');
      if (!siap) bina(); else isi();
      terima(d.ucapan || []);
      return true;
    }
    simpan('sukan_buka', d.tutup ? null : '1');
    jalur.hidden = !d.tutup;
    if (d.tutup) jalur.innerHTML = '<span>Web masih ditutup kepada awam. Hanya telefon ini nampak halaman penuh.</span><a href="admin.html">Buka di web admin</a><button type="button" data-tr-kunci>Tutup semula</button>';
    if (T.tutup) buka();
    return false;
  }
  function buka() {
    T.tutup = false; henti = true;
    if (muzik) muzik.buang();
    el.classList.add('t-keluar'); html.classList.remove('tertutup');
    setTimeout(function () { el.hidden = true; el.innerHTML = ''; if (pentas) pentas.henti(); }, GERAK ? 900 : 0);
    window.dispatchEvent(new Event('resize'));
    if (B.popup) setTimeout(B.popup, 900);
    setTimeout(function () { document.dispatchEvent(new CustomEvent('tirai:buka')); }, 0);
  }
  jalur.addEventListener('click', function (e) { if (e.target.closest('[data-tr-kunci]')) { simpan('sukan_pas', null); simpan('sukan_buka', null); location.reload(); } });

  // ---------- Isi halaman ----------
  function huruf(teks, mula) {
    if (/[\u0600-\u06ff]/.test(teks)) return '<span class="t-kata"><i style="--i:' + mula + '">' + S.esc(teks) + '</i></span>';   // huruf Arab bersambung
    return teks.split(' ').map(function (k) {
      return '<span class="t-kata">' + Array.from(k).map(function (h) { return '<i style="--i:' + (mula++) + '">' + S.esc(h) + '</i>'; }).join('') + '</span>';
    }).join(' ');
  }
  function bilHari() {
    if (!tarikh) return null;
    var m = tarikh.split('-'), k = new Date();
    return Math.round((new Date(+m[0], +m[1] - 1, +m[2]) - new Date(k.getFullYear(), k.getMonth(), k.getDate())) / 864e5);
  }
  var isiLalu = '', angkaLalu = null;
  function isi() {
    var n = bilHari(), kunci = JSON.stringify([laman, tarikh, n, B.bahasa()]);
    if (kunci === isiLalu) return;
    isiLalu = kunci;
    var tajuk = laman.tajuk || t('HARI SUKAN 2027'), sub = laman.sub || 'The 4 Jewels';
    $('.t-sub').textContent = sub;
    $('.t-tajuk').setAttribute('aria-label', tajuk); $('.t-tajuk').innerHTML = huruf(tajuk, 0);
    var label = n == null ? '' : n > 1 ? 'HARI LAGI' : n === 1 ? 'ESOK' : n === 0 ? 'HARI INI' : '';
    $('.t-hari').textContent = t(label);
    $('.t-tarikh').textContent = tarikh ? t(S.tarikhPapar(tarikh)) : '';
    if (pentas) namaSukan(true);
    $('.t-ayat').textContent = laman.ayat || t('Empat permata. Satu juara.');
    susun();
    if (n !== angkaLalu) { angkaLalu = n; kiraNaik(n != null && n >= 0 ? n : null); }
    var kg = $('.t-kongsi'); kg.hidden = n == null || n < 0 || !window.Hitung; if (kg.hidden) kg.style.display = 'none'; else kg.style.display = '';
    $('.t-borang').hidden = $('.t-cepat').hidden = laman.ucapan === false;
    if (laman.ucapan === false) $('.t-ucapan').innerHTML = '';
    if (muzikUrl !== (laman.muzik || '')) { if (muzik) muzik.buang(); muzikUrl = laman.muzik || ''; muzik = window.Muzik.buat(muzikUrl, $('.t-yt')); $('.t-yt').hidden = true; if (bunyi && muzik && !senyap) muzik.main().catch(function () { /* pautan rosak */ }); }
  }
  // ---------- Susunan ikut skrin: angka, pelari dan ucapan hanya di ruang antara tajuk dan label ----------
  var ruang = { a: 0, b: 0, l: 0, r: 0, t: 0, d: 0 };   // a–b: ruang; l,r,t,d: kotak angka
  function susun() {
    if (!T.tutup || !siap) return;
    var W = el.clientWidth, H = el.clientHeight, a = $('.t-angka'), n = String(angkaAkhir()).length, lebar = W > H;
    var A = Math.max($('.t-kepala').getBoundingClientRect().bottom, $('.t-atas').getBoundingClientRect().bottom) + 6;
    var lb = $('.t-label'), Z = H - $('.t-bawah').offsetHeight + lb.offsetTop - 4, h = Math.max(40, Z - A);
    // Nisbah fon: lebar satu digit .66em, tinggi digit .7em
    var fs = Math.min(W * .9 / (n * .66 + .06), h * (lebar ? .86 : .5) / .7, W * (lebar ? .42 : 9)), tg = fs * .7, lw = fs * (n * .66);
    var y = A + (lebar ? (h - tg) * .3 : Math.min(h * .14, 74)) + tg / 2;
    a.style.fontSize = fs + 'px'; a.style.top = y + 'px';
    ruang = { a: A, b: Z, l: (W - lw) / 2, r: (W + lw) / 2, t: y - tg / 2, d: y + tg / 2 };
    var u = $('.t-ucapan'); u.style.top = A + 'px'; u.style.height = h + 'px';
    if (pentas) pentas.ruang(A, Z);
  }
  function angkaAkhir() { var n = bilHari(); return n == null || n < 0 ? 0 : n; }
  function kiraNaik(n) {
    var a = $('.t-angka');
    el.classList.toggle('t-tiada', n == null);
    if (n == null) { a.innerHTML = ''; return; }
    function papar(v) { a.innerHTML = ('00' + v).slice(-Math.max(String(n).length, String(v).length)).split('').map(function (d, i) { return '<b style="--i:' + i + '" data-d="' + d + '">' + d + '</b>'; }).join(''); }
    a.setAttribute('aria-label', n + ' ' + t('hari lagi'));
    if (!GERAK || n < 2) { papar(n); return; }
    var m = performance.now(), akhir = -1;
    (function langkah(k) {
      var u = Math.min(1, Math.max(0, (k - m) / 1700)), v = Math.round(n * (1 - Math.pow(1 - u, 4)));
      if (v !== akhir) { akhir = v; papar(v); }
      if (u < 1) requestAnimationFrame(langkah); else { a.classList.remove('t-hentak'); void a.offsetWidth; a.classList.add('t-hentak'); if (pentas) pentas.dorong(); }
    })(m);
  }
  function bina() {
    siap = true; mulaPada = performance.now();
    var jalan = ['SAPPHIRE', 'TOPAZ', 'RUBY', 'EMERALD'].map(function (r) { return '<span class="tj-' + r.toLowerCase() + '">' + r + '</span>'; }).join('<em>◆</em>') + '<em>◆</em>';
    el.innerHTML =
      '<div class="t-latar" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
      '<div class="t-jalan" aria-hidden="true" data-asal dir="ltr"><div>' + jalan + jalan + jalan + jalan + '</div></div>' +
      '<div class="t-angka" role="img" data-asal dir="ltr"></div>' +
      '<canvas class="t-3d" aria-hidden="true"></canvas><div class="t-kilat" aria-hidden="true"></div>' +
      '<header class="t-atas"><span class="logo-chip"><img src="assets/img/logo-sekolah-tinta.png" alt="Sekolah Tinta"></span><div class="t-yt" hidden></div><span data-bahasa></span></header>' +
      '<div class="t-kepala" data-asal><p class="t-sub"></p><h1 class="t-tajuk"></h1></div>' +
      '<div class="t-ucapan" data-asal aria-live="off"></div>' +
      '<div class="t-bawah"><div class="t-label" data-asal><div class="t-sukan" aria-hidden="true"><b>&nbsp;</b></div><strong class="t-hari"></strong><span class="t-tarikh"></span><p class="t-ayat"></p></div>' +
      '<div class="t-cepat" data-asal>' + CEPAT.map(function (c) { return '<button type="button" data-cepat>' + (c[1] ? '<img src="assets/img/' + c[1] + '.svg" alt="">' : '') + c[0] + '</button>'; }).join('') + '</div>' +
      '<form class="t-borang" autocomplete="off"><input type="text" maxlength="40" enterkeyhint="send" placeholder="Taip kata semangat…" aria-label="Taip kata semangat"><button type="submit" aria-label="Hantar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></form>' +
      '<p class="t-nota" role="status"></p>' +
      '<div class="t-kaki"><button type="button" data-bunyi aria-pressed="false">🔈 Bunyi</button><button type="button" class="t-kongsi" data-kiraan><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M7.5 8L12 3.5 16.5 8M5 13v6.5h14V13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Kongsi kiraan</span></button><button type="button" data-masuk>Admin</button></div></div>' +
      '<dialog class="t-pintu" aria-labelledby="t-pintu-tajuk"><form><h2 id="t-pintu-tajuk">Masuk sebagai admin</h2><input type="password" autocomplete="off" required placeholder="Kod admin" aria-label="Kod admin"><p class="err" role="alert"></p><div><button type="button" data-batal>Batal</button><button type="submit">Masuk</button></div></form></dialog>';
    el.hidden = false; el.classList.remove('t-keluar');
    isi();
    muatPentas();
    setInterval(function () { if (T.tutup && !document.hidden) document.dispatchEvent(new CustomEvent('tirai:semak')); }, 12000);
    setInterval(giliran, 1500);
    window.addEventListener('resize', function () { susun(); $('.t-ucapan').innerHTML = ''; });
    if (document.fonts) document.fonts.ready.then(susun);
    if (window.ResizeObserver) new ResizeObserver(susun).observe($('.t-bawah'));
    document.addEventListener('bahasa:tukar', function () { if (T.tutup) isi(); });
  }

  // ---------- Pentas 3D ----------
  var sukanLalu = '';
  function namaSukan(paksa) {   // nama sukan yang sedang ditunjukkan, di atas label hari
    var n = pentas ? pentas.sukan() : ''; if (n === sukanLalu && !paksa) return;
    sukanLalu = n; $('.t-sukan').innerHTML = '<b>' + (n ? huruf(t(n), 0) : '&nbsp;') + '</b>';
  }
  function muatPentas() {
    import('./tirai3d.js?v=20261228a').then(function (m) {
      var k = $('.t-3d'), mula = null, lalu = 0, lambat = 0, bil = 0;
      pentas = m.mula(k);
      susun();
      el.classList.add('t-ada3d');
      window.addEventListener('resize', function () { if (!henti) { pentas.saiz(); if (!GERAK) pentas.lukis(4); } });
      if (!GERAK) { pentas.lukis(4); namaSukan(); return; }
      requestAnimationFrame(function gelung(n) {
        if (henti) return;
        if (mula === null) mula = n;
        // Telefon perlahan: kurangkan ketajaman supaya larian kekal lancar
        if (lalu && ++bil > 20 && bil <= 80) { lambat += n - lalu; if (bil === 80 && lambat / 60 > 30) pentas.jimat(); }
        lalu = n;
        if (!document.querySelector('dialog.hitung[open]')) { pentas.lukis((n - mula) / 1000); namaSukan(); }
        requestAnimationFrame(gelung);
      });
    }).catch(function () { el.classList.add('t-tiada3d'); });   // tiada WebGL: angka, permata dan ucapan masih bergerak
  }

  // ---------- Bunyi: hanya selepas sentuhan pertama (peraturan pelayar) ----------
  var bunyi = null, senyap = false, muzik = null, muzikUrl = '';
  function mulaBunyi() {
    if (bunyi || !T.tutup) return;
    try { bunyi = new (window.AudioContext || window.webkitAudioContext)(); if (bunyi.resume) bunyi.resume(); } catch (e) { bunyi = { rosak: true }; }
    if (muzik && !senyap) muzik.main().catch(function () { /* pautan rosak: halaman kekal tanpa muzik */ });
    labelBunyi();
  }
  function labelBunyi() { var b = $('[data-bunyi]'); if (b) { b.textContent = !bunyi ? '🔈 Bunyi' : senyap ? '🔇 Bunyi' : '🔊 Bunyi'; b.setAttribute('aria-pressed', !!bunyi && !senyap); } }
  function pop(kuat) {
    if (!bunyi || bunyi.rosak || senyap || bunyi.state !== 'running') return;
    var m = bunyi.currentTime, o = bunyi.createOscillator(), g = bunyi.createGain(), asas = 320 + Math.random() * 220;
    o.type = 'sine'; o.frequency.setValueAtTime(asas, m); o.frequency.exponentialRampToValueAtTime(asas * 2.7, m + .07);
    g.gain.setValueAtTime(.0001, m); g.gain.exponentialRampToValueAtTime(kuat, m + .008); g.gain.exponentialRampToValueAtTime(.0001, m + .16);
    o.connect(g); g.connect(bunyi.destination); o.start(m); o.stop(m + .18);
    if (kuat < .2) return;
    var d = bunyi.createOscillator(), h = bunyi.createGain();   // kilauan kaca untuk ucapan baharu
    d.type = 'triangle'; d.frequency.value = asas * 5.4; h.gain.setValueAtTime(.05, m + .05); h.gain.exponentialRampToValueAtTime(.0001, m + .42);
    d.connect(h); h.connect(bunyi.destination); d.start(m + .05); d.stop(m + .45);
  }

  // ---------- Ucapan dalam gelembung kaca ----------
  var kumpulan = [], kenal = {}, baharu = [], pusing = 0, pertama = true;
  function terima(l) {
    var ada = {};
    l.forEach(function (u) { ada[u.id] = 1; if (!kenal[u.id]) { kenal[u.id] = 1; if (!pertama) baharu.push(u); } });
    kumpulan = l; pertama = false;
    Array.prototype.forEach.call(el.querySelectorAll('.t-gel'), function (g) { if (!ada[g.dataset.id] && !g.dataset.sendiri) g.remove(); });   // dipadam oleh admin
  }
  function giliran() {
    if (!T.tutup || document.hidden || laman.ucapan === false || performance.now() - mulaPada < 2600) return;
    var u = baharu.shift();
    if (u) { gelembung(u, true); return; }
    var papar = Array.prototype.map.call(el.querySelectorAll('.t-gel'), function (g) { return g.textContent; });
    if (kumpulan.length && papar.length < Math.min(innerWidth > 800 ? 7 : 3, kumpulan.length)) {
      u = kumpulan[kumpulan.length - 1 - pusing++ % kumpulan.length];
      if (papar.indexOf(u.s) < 0) gelembung(u, false);
    }
  }
  function gelembung(u, segar) {
    var w = $('.t-ucapan'), g = document.createElement('div'), semua = w.children;
    g.className = 't-gel' + (segar ? ' t-segar' : ''); g.dataset.id = u.id; if (u.sendiri) g.dataset.sendiri = 1;
    var rumah = Object.keys(WARNA).filter(function (k) { return new RegExp(k, 'i').test(u.s); })[0];   // ucapan yang menyebut rumah ikut warna rumah itu
    var s = document.createElement('span'); s.dir = 'auto'; s.textContent = u.s; g.appendChild(s);
    w.appendChild(g);
    // Tempat rawak yang tidak menyentuh ucapan lain, angka, atau tepi skrin (jarak 14px untuk hanyutan & pusingan)
    var L = w.clientWidth, H = w.clientHeight, gl = g.offsetWidth, gt = g.offsetHeight, dapat = null, J = 16;
    function kosong(x, y, q) { return x + gl + J <= q.l || x >= q.r + J || y + gt + J <= q.t || y >= q.d + J; }
    function cari() {
      gl = g.offsetWidth; gt = g.offsetHeight;
      var kotak = [{ l: ruang.l - 20, r: ruang.r + 20, t: ruang.t - ruang.a, d: ruang.d - ruang.a }];
      if (el.clientWidth > el.clientHeight) [[.87, .16], [.77, .66]].forEach(function (q) { [-1, 1].forEach(function (sisi) { var cx = L * (1 + sisi * q[0]) / 2, cy = H * q[1]; kotak.push({ l: cx - 32, r: cx + 32, t: cy - 30, d: cy + 30 }); }); });   // tempat permata (tirai3d.js)
      else kotak.push({ l: 0, r: L, t: 0, d: ruang.t - ruang.a });
      for (var k = 0; k < semua.length; k++) if (semua[k] !== g) kotak.push(semua[k]._k);
      for (var i = 0; i < 90; i++) {
        var x = J + Math.random() * (L - gl - 2 * J), y = J + Math.random() * (H - gt - 2 * J);
        if (kotak.every(function (q) { return kosong(x, y, q); })) return [x, y];
      }
      return null;
    }
    dapat = cari();
    // Ucapan baharu mesti nampak: keluarkan yang paling lama, kemudian kecilkan sedikit
    while (!dapat && segar && semua.length > 1) { semua[0].remove(); dapat = cari(); }
    if (!dapat && segar) { g.classList.add('t-kecil'); dapat = cari(); }
    if (!dapat && segar) { J = 6; g.classList.add('t-halus'); dapat = cari(); }
    if (!dapat) { g.remove(); return; }
    var x = dapat[0], y = dapat[1];
    g._k = { l: x, r: x + gl, t: y, d: y + gt };
    g.style.cssText = 'left:' + x + 'px;top:' + y + 'px;--g:' + (Math.random() * 5 - 2.5).toFixed(1) + 'deg;--h:' + (rumah ? WARNA[rumah] : '150,180,255');
    pop(segar ? .3 : .07);
    if (segar && pentas) pentas.dorong();
    setTimeout(function () { g.classList.add('t-pecah'); setTimeout(function () { g.remove(); }, 420); }, segar ? 9000 : 6500 + Math.random() * 2500);
  }
  function hantar(teks) {
    teks = String(teks || '').trim(); if (!teks) return;
    var n = $('.t-nota'), b = $('.t-borang button'); n.textContent = ''; b.disabled = true;
    API.ucap(teks).then(function (r) {
      var u = r.ucapan; kenal[u.id] = 1; u.sendiri = 1; kumpulan = kumpulan.concat([u]);
      gelembung(u, true); $('.t-borang input').value = '';
    }).catch(function (e) { n.textContent = e.message; setTimeout(function () { n.textContent = ''; }, 5000); }).then(function () { b.disabled = false; });
  }

  function alamat() { return (window.SUKAN_CONFIG || {}).URL_AWAM || location.origin + location.pathname; }

  // ---------- Peristiwa ----------
  el.addEventListener('pointerup', mulaBunyi); el.addEventListener('keydown', mulaBunyi);
  el.addEventListener('click', function (e) {
    var b = e.target.closest('button'), d = $('.t-pintu'); if (!b) return;
    if (b.hasAttribute('data-cepat')) hantar(b.textContent);
    else if (b.hasAttribute('data-masuk')) { d.showModal(); d.querySelector('input').focus(); }
    else if (b.hasAttribute('data-kiraan')) window.Hitung.buka({ n: bilHari(), info: { tarikhISO: tarikh, tarikh: S.tarikhPapar(tarikh) }, url: alamat() });
    else if (b.hasAttribute('data-batal')) d.close();
    else if (b.hasAttribute('data-bunyi')) {
      if (b.getAttribute('data-sudah')) { senyap = !senyap; if (muzik) muzik.senyap(senyap); } else b.setAttribute('data-sudah', '1');
      labelBunyi();
    }
  });
  el.addEventListener('submit', function (e) {
    e.preventDefault();
    if (e.target.classList.contains('t-borang')) { hantar(e.target.querySelector('input').value); return; }
    var f = e.target, i = f.querySelector('input'), r = f.querySelector('.err'), b = f.querySelector('[type=submit]');
    r.textContent = ''; b.disabled = true;
    API.masukAwam(i.value).then(function (x) {
      simpan('sukan_pas', x.pas); i.value = ''; $('.t-pintu').close();
      if (T.contoh) { location.href = './'; return; }
      document.dispatchEvent(new CustomEvent('tirai:semak'));
    }).catch(function (x) { r.textContent = x.message; i.select(); }).then(function () { b.disabled = false; });
  });
  document.addEventListener('visibilitychange', function () { if (muzik && bunyi && !senyap && T.tutup) muzik.senyap(document.hidden); });
  if (T.tutup) bina();
})();
