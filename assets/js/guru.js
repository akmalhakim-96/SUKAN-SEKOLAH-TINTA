/* Halaman GURU RUMAH — satu pautan untuk semua guru. Guru taip password rumah;
   password itu sendiri menentukan rumah. Hanya data rumah sendiri dipaparkan. */
(function () {
  'use strict';
  var API = window.SukanAPI;
  var S = window.Sukan, $ = S.$, esc = S.esc;

  var param = new URLSearchParams(location.search);
  var RUMAH_PAUTAN = (param.get('rumah') || '').toUpperCase();
  if (!S.RUMAH[RUMAH_PAUTAN]) RUMAH_PAUTAN = '';
  var KUNCI_SESI = 'sukan_guru';

  var DATA = null;          // data awam (acara, mata)
  var guru = null;          // { rumah, ahli, semak, sheetUrl }
  var gFilter = 'belum', gCari = '', gHad = 30;

  function cariAcara(no) {
    var list = (DATA && DATA.acara) || [];
    for (var i = 0; i < list.length; i++) if (String(list[i].no) === String(no)) return list[i];
    return null;
  }
  var metaWarna = document.querySelector('meta[name="theme-color"]');
  var WARNA_BAR_ASAL = metaWarna ? metaWarna.content : '';
  function warnaBar(w) { if (metaWarna && w) metaWarna.content = w; }
  function temaKelas(k) {
    Array.prototype.slice.call(document.body.classList).forEach(function (c) {
      if (c.indexOf('tema-') === 0) document.body.classList.remove(c);
    });
    if (k) document.body.classList.add(k);
  }

  function temaRumah(id) {
    var h = S.rumah(id);
    document.body.setAttribute('style', S.hv(id));
    temaKelas('tema-' + String(id).toLowerCase());
    $('#g-logo').src = h.logo; $('#g-logo').hidden = false; $('#g-sekolah').hidden = true;
    warnaBar(getComputedStyle(document.body).getPropertyValue('--head-a').trim() || h.gelap);
    $('#g-title').textContent = h.permata;
    $('#g-kicker').textContent = 'Guru Rumah ' + h.warna;
    document.title = 'Guru ' + h.permata + ' · Hari Sukan 2027';
  }

  function temaAsal() {
    document.body.removeAttribute('style');
    temaKelas('');
    $('#g-logo').hidden = true; $('#g-sekolah').hidden = false;
    warnaBar(WARNA_BAR_ASAL);
    $('#g-title').textContent = 'GURU RUMAH';
    $('#g-kicker').textContent = 'Hari Sukan 2027';
    document.title = 'Guru Rumah · Hari Sukan 2027';
  }

  // ---------- Log masuk ----------
  function renderLogin(ralat) {
    var h = RUMAH_PAUTAN ? S.rumah(RUMAH_PAUTAN) : null;
    var demoKod = RUMAH_PAUTAN ? ['DEMO-' + RUMAH_PAUTAN] : ['DEMO-BIRU', 'DEMO-KUNING', 'DEMO-MERAH', 'DEMO-HIJAU'];
    $('#guru-app').innerHTML = '<div class="card"><form id="guru-form" class="login">' +
      '<div class="login-head">' + (h ? '<img class="mini-logo" src="' + h.logo + '" alt="">' : S.permataKecil()) +
      '<div><h2>Log masuk guru</h2><p>' + (h ? 'Rumah ' + h.warna + ' · ' + h.permata : 'Satu password untuk setiap rumah') + '</p></div></div>' +
      '<p>Masukkan password rumah anda. Anda akan terus dibawa ke laman rumah anda.</p>' +
      '<label for="guru-kod">Password</label>' +
      '<input id="guru-kod" type="password" autocomplete="off" autocapitalize="characters" spellcheck="false" required>' +
      (ralat ? '<p class="err" role="alert">' + esc(ralat) + '</p>' : '') +
      '<button type="submit" class="btn btn-dark">Masuk</button>' +
      (API.demo ? '<p class="demo-codes">Mod contoh: cuba ' + demoKod.map(function (k) { return '<code>' + k + '</code>'; }).join(', ') + '.</p>' : '') +
      '</form></div>';
  }
  function masuk(kod) {
    $('#guru-app').innerHTML = '<p class="empty">Memuatkan…</p>';
    return Promise.all([API.guru(kod, RUMAH_PAUTAN), DATA ? Promise.resolve(DATA) : API.awam()]).then(function (r) {
      guru = r[0]; DATA = r[1]; gFilter = 'belum'; gCari = ''; gHad = 30;
      try { localStorage.setItem(KUNCI_SESI, kod); } catch (e) { /* abaikan */ }
      temaRumah(guru.rumah);
      $('#guru-keluar').hidden = false;
      renderGuru();
    }).catch(function (e) {
      try { localStorage.removeItem(KUNCI_SESI); } catch (x) { /* abaikan */ }
      guru = null; renderLogin(e.message);
    });
  }

  // ---------- Acara bersedia: murid rumah ini yang perlu dihantar ke kemah ----------
  function kadSediaGuru(ahli, h) {
    var sedia = (DATA.acara || []).filter(function (a) { return a.status === 'bersedia'; }).sort(S.ikutMasa);
    if (!sedia.length) return '';
    return '<section class="card sedia" aria-live="polite"><div class="sedia-head">' + S.ikonSedia() +
      '<div><span class="sedia-label"><span class="dot dot-sedia" aria-hidden="true"></span>Sila bersedia</span>' +
      '<p class="sedia-note">Kumpulkan peserta rumah ' + esc(h.warna) + ' di kemah sekarang.</p></div></div>' +
      '<ul class="sedia-list">' + sedia.map(function (a) {
        var p = ahli.filter(function (m) { return m.acara.indexOf(a.no) >= 0; });
        return '<li><time>' + esc(S.masaPapar(a.masa)) + '</time><div><strong>' + esc(S.tajukAcara(a)) + '</strong><span>' + esc(S.subAcara(a)) + '</span>' +
          (p.length ? '<ol class="sedia-nama">' + p.map(function (m) { return '<li>' + esc(m.nama) + ' <small>' + esc(m.kelas || '') + '</small></li>'; }).join('') + '</ol>'
            : '<em class="sedia-tiada">Tiada peserta rumah ' + esc(h.warna) + '</em>') + '</div></li>';
      }).join('') + '</ul></section>';
  }

  // ---------- Papan pemuka rumah ----------
  function renderGuru() {
    var id = guru.rumah, h = S.rumah(id), ahli = guru.ahli || [];
    var had = (DATA.tetapanMata && DATA.tetapanMata.hadAcara) || 0;
    var sudah = ahli.filter(function (m) { return m.acara.length > 0; }).length;
    var lebih = had ? ahli.filter(function (m) { return m.acara.length > had; }).length : 0;
    var r = (DATA.rumah || []).filter(function (x) { return x.id === id; })[0];
    var acaraKuota = (DATA.acara || []).filter(function (a) { return a.kuota; }).sort(function (a, b) { return a.no - b.no; });
    var cukup = acaraKuota.filter(function (a) {
      return ahli.filter(function (m) { return m.acara.indexOf(a.no) >= 0; }).length >= a.kuota;
    }).length;

    var html = kadSediaGuru(ahli, h);
    html += '<div class="card g-card" style="' + S.hv(id) + '"><div class="g-head"><img src="' + h.logo + '" alt="">' +
      '<div><h2>' + h.permata + '</h2><p>Rumah ' + h.warna + (r ? ' · Kedudukan ke-' + r.kedudukan + ' · ' + r.mata + ' mata' : '') + '</p></div>' +
      '</div>' +
      '<div class="stats"><div class="stat"><strong>' + ahli.length + '</strong><span>Ahli</span></div>' +
      '<div class="stat' + (ahli.length - sudah ? ' warn' : ' good') + '"><strong>' + (ahli.length - sudah) + '</strong><span>Belum ada acara</span></div>' +
      '<div class="stat' + (cukup < acaraKuota.length ? ' warn' : ' good') + '"><strong>' + cukup + '/' + acaraKuota.length + '</strong><span>Acara cukup kuota</span></div></div>' +
      '<p class="g-wajib' + (ahli.length - sudah ? '' : ' ok') + '">Setiap murid <strong>wajib masuk sekurang-kurangnya 1 acara</strong>.' +
      (ahli.length - sudah ? ' ' + (ahli.length - sudah) + ' murid belum ada acara: lihat senarai "Belum ada acara" di bawah.' : ' Semua ahli sudah ada acara.') + '</p>' +
      (guru.semak ? '<p class="g-semak" role="status"><strong>' + guru.semak + ' nama</strong> dalam Google Sheet perlu disemak. Lihat lajur STATUS (kuning atau merah).</p>' : '') +
      (guru.sheetUrl
        ? '<a class="btn btn-dark g-sheet" href="' + esc(guru.sheetUrl) + '" target="_blank" rel="noopener">Buka Google Sheet rumah ' + h.warna + '</a>'
        : (API.demo ? '<button type="button" class="btn btn-dark g-sheet" disabled>Buka Google Sheet (mod contoh)</button>' : '')) +
      '<p class="note">Daftar atau tukar peserta dalam Google Sheet rumah ' + h.warna + '. Nama disemak secara automatik dan paparan ini dikemas kini.</p></div>';

    html += '<div class="card"><h2 class="mb-s">Ahli rumah</h2>' +
      '<div class="chips" role="group" aria-label="Tapis ahli">' +
      chip('belum', 'Belum ada acara (' + (ahli.length - sudah) + ')') +
      chip('semua', 'Semua (' + ahli.length + ')') +
      (lebih ? chip('lebih', 'Lebih had ' + had + ' acara (' + lebih + ')') : '') + '</div>' +
      '<label for="g-cari" class="sr-only">Cari ahli</label><input id="g-cari" class="g-search" type="search" placeholder="Cari nama atau kelas" value="' + esc(gCari) + '">' +
      '<ul id="g-ahli" class="members"></ul><div id="g-more"></div></div>';

    html += '<div class="card"><h2 class="mb-s">Acara & kuota</h2><p class="note mb-s">Bilangan peserta rumah ' + h.warna + ' bagi setiap acara.</p><ul class="quota">' +
      acaraKuota.map(function (a) {
        var n = ahli.filter(function (m) { return m.acara.indexOf(a.no) >= 0; }).length;
        var pill = n === a.kuota ? '<span class="pill pill-ok">' + n + '/' + a.kuota + ' cukup</span>'
          : (n < a.kuota ? '<span class="pill pill-bad">' + n + '/' + a.kuota + ' kurang ' + (a.kuota - n) + '</span>'
            : '<span class="pill pill-sementara">' + n + '/' + a.kuota + ' lebih ' + (n - a.kuota) + '</span>');
        return '<li><div><strong>Acara ' + esc(a.no) + ' · ' + esc(S.tajukAcara(a)) + '</strong><span class="sub">' + esc(S.katNama(a.kategori)) + '</span></div>' + pill + '</li>';
      }).join('') + '</ul></div>';

    $('#guru-app').innerHTML = html;
    renderAhli();
  }
  function chip(k, label) { return '<button type="button" class="chip" data-gf="' + k + '" aria-pressed="' + (gFilter === k) + '">' + esc(label) + '</button>'; }
  function renderAhli() {
    if (!guru) return;
    var had = (DATA.tetapanMata && DATA.tetapanMata.hadAcara) || 0;
    var q = API.norm(gCari);
    var list = guru.ahli.filter(function (m) {
      if (gFilter === 'belum' && m.acara.length) return false;
      if (gFilter === 'lebih' && !(had && m.acara.length > had)) return false;
      if (q && API.norm(m.nama + ' ' + m.kelas).indexOf(q) < 0) return false;
      return true;
    });
    $('#g-ahli').innerHTML = list.length ? list.slice(0, gHad).map(function (m) {
      var ev = m.acara.length ? m.acara.slice().sort(function (a, b) { return a - b; }).map(function (no) {
        var a = cariAcara(no);
        return '<span class="pill pill-done" title="' + esc(a ? S.tajukAcara(a) : '') + '">#' + esc(no) + '</span>';
      }).join('') : '<span class="pill pill-bad">Tiada acara</span>';
      return '<li class="mem"><div><strong>' + esc(m.nama) + '</strong><span class="sub">' + esc(m.kelas) + ' · ' +
        esc(S.katPendek(m.kategori)) + ' · ' + esc(S.JAN[m.jantina] || m.jantina) + '</span></div><div class="mem-ev">' + ev + '</div></li>';
    }).join('') : '<li class="empty">' + (gFilter === 'belum' && !q ? 'Semua ahli sudah masuk sekurang-kurangnya satu acara.' : 'Tiada nama.') + '</li>';
    $('#g-more').innerHTML = list.length > gHad
      ? '<button type="button" class="btn btn-ghost btn-sm more" id="g-lagi">Tunjuk lagi (' + (list.length - gHad) + ')</button>' : '';
  }

  // ---------- Peristiwa ----------
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t) return;
    if (t.hasAttribute('data-gf')) {
      gFilter = t.getAttribute('data-gf'); gHad = 30;
      S.$$('[data-gf]').forEach(function (b) { b.setAttribute('aria-pressed', b === t); });
      renderAhli();
    } else if (t.id === 'g-lagi') { gHad += 50; renderAhli(); }
    else if (t.id === 'guru-keluar') {
      guru = null; t.hidden = true;
      try { localStorage.removeItem(KUNCI_SESI); } catch (x) { /* abaikan */ }
      if (RUMAH_PAUTAN) temaRumah(RUMAH_PAUTAN); else temaAsal();
      renderLogin();
    }
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'guru-form') return;
    e.preventDefault();
    var k = $('#guru-kod').value.trim().toUpperCase();
    if (k) masuk(k);
  });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'g-cari') { gCari = e.target.value; gHad = 30; renderAhli(); }
  });

  // ---------- Mula ----------
  if (API.demo) $('#demo-bar').hidden = false;
  if (RUMAH_PAUTAN) temaRumah(RUMAH_PAUTAN);
  var simpanan = null;
  try { simpanan = localStorage.getItem(KUNCI_SESI); } catch (e) { /* abaikan */ }
  if (simpanan) masuk(simpanan); else renderLogin();
})();
