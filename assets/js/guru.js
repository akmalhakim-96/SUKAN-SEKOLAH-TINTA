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
  /** Semasa web ibu bapa ditutup, data acara hanya diberi dengan pas yang datang bersama data guru. */
  function denganPas(r) {
    if (r[0].pas) API.pas = r[0].pas;
    if (!r[1].tutup || r[1].penuh || !r[0].pas) return r;
    return API.awam().then(function (d) { return [r[0], d]; });
  }
  function masuk(kod) {
    $('#guru-app').innerHTML = '<p class="empty">Memuatkan…</p>';
    return Promise.all([API.guru(kod, RUMAH_PAUTAN), DATA ? Promise.resolve(DATA) : API.awam()]).then(denganPas).then(function (r) {
      guru = r[0]; DATA = r[1]; S.setTarikhUtama((DATA.info || {}).tarikhISO); gFilter = 'belum'; gCari = ''; gHad = 30; kodSesi = kod;
      try { localStorage.setItem(KUNCI_SESI, kod); } catch (e) { /* abaikan */ }
      if (window.Amaran) window.Amaran.set(DATA.amaran);
      var g = bacaAmGuru();
      if (g.hidup && g.rumah !== guru.rumah) tulisAmGuru({ hidup: false });   // telefon ini kini rumah lain
      temaRumah(guru.rumah);
      $('#guru-keluar').hidden = false;
      renderGuru();
      semakPanggilanGuru();
    }).catch(function (e) {
      try { localStorage.removeItem(KUNCI_SESI); } catch (x) { /* abaikan */ }
      guru = null; renderLogin(e.message);
    });
  }

  // ---------- Acara bersedia: murid rumah ini yang perlu dihantar ke khemah ----------
  function kadSediaGuru(ahli, h) {
    var sedia = (DATA.acara || []).filter(function (a) { return a.status === 'bersedia'; }).sort(S.ikutMasa);
    if (!sedia.length) return '';
    return '<section class="card sedia" aria-live="polite"><div class="sedia-head">' + S.ikonSedia() +
      '<div><span class="sedia-label"><span class="dot dot-sedia" aria-hidden="true"></span>Sila bersedia</span>' +
      '<p class="sedia-note">Kumpulkan peserta rumah ' + esc(h.warna) + ' di khemah sekarang.</p></div></div>' +
      '<ul class="sedia-list">' + sedia.map(function (a) {
        var p = ahli.filter(function (m) { return m.acara.indexOf(a.no) >= 0; });
        return '<li><time>' + esc(S.masaPapar(a.masa)) + '</time><div><strong>' + esc(S.tajukAcara(a)) + '</strong><span>' + esc(S.subAcara(a)) + '</span>' +
          (p.length ? '<ol class="sedia-nama">' + p.map(function (m) { return '<li>' + esc(m.nama) + ' <small>' + esc(m.kelas || '') + '</small></li>'; }).join('') + '</ol>'
            : '<em class="sedia-tiada">Tiada peserta rumah ' + esc(h.warna) + '</em>') + '</div></li>';
      }).join('') + '</ul></section>';
  }

  // ---------- LIVE: acara yang sedang berlangsung + skor bracket ----------
  function liveGuru() {
    var kini = (DATA.acara || []).filter(function (a) { return a.status === 'berlangsung'; }).sort(S.ikutMasa);
    return (kini.length ? '<section class="card live g-live"><span class="live-label"><span class="dot" aria-hidden="true"></span>Sedang berlangsung</span>' +
      kini.map(function (a) { return '<p class="live-now">' + esc(S.tajukAcara(a)) + '</p><p class="live-sub">' + esc(S.subAcara(a)) + '</p>'; }).join('') + '</section>' : '') +
      S.bracketKadHTML(S.bracketAktif(DATA.acara)) + S.ligaKadHTML(S.ligaAktif(DATA.acara));
  }
  function adaLive() { return S.adaPerlawananLive(DATA); }

  // ---------- Amaran telefon guru (pilihan) ----------
  var KUNCI_AM = 'sukan_amaran_guru_v1', kodSesi = '', amMesej = '', amSibuk = false;
  function bacaAmGuru() { try { return JSON.parse(localStorage.getItem(KUNCI_AM) || 'null') || {}; } catch (e) { return {}; } }
  function tulisAmGuru(o) { try { localStorage.setItem(KUNCI_AM, JSON.stringify(o)); } catch (e) { /* abaikan */ } }
  function amGuruHidup() { var g = bacaAmGuru(); return !!(g.hidup && guru && g.rumah === guru.rumah && 'Notification' in window && Notification.permission === 'granted'); }
  function renderAmaranGuru() {
    var el = $('#g-amaran');
    if (!el || !window.Amaran) return;
    var h = S.rumah(guru.rumah), st = window.Amaran.keadaan(), on = amGuruHidup();
    var badan;
    if (!window.Amaran.tersedia() && !on) badan = '<p class="note">Amaran telefon belum disediakan oleh sekolah.</p>';
    else if (st === 'pasang-ios') badan = '<p class="note">iPhone: tekan <b>Kongsi</b> › <b>Add to Home Screen</b>, buka app dari skrin utama, kemudian hidupkan amaran di sini.</p>';
    else if (st === 'disekat') badan = '<p class="note">Notifikasi disekat. Buka tetapan pelayar › Notifikasi › benarkan laman ini.</p>';
    else if (st === 'tidak') badan = '<p class="note">Telefon atau pelayar ini tidak menyokong amaran. Cuba Chrome (Android) atau Safari (iPhone).</p>';
    else badan = (on ? '<p class="am-status">✓ Amaran hidup untuk Rumah ' + esc(h.warna) + '</p>'
        : '<p class="note">Telefon anda berbunyi bila peserta Rumah ' + esc(h.warna) + ' dipanggil bersedia, walaupun web tidak dibuka.</p>') +
      (amMesej ? '<p class="am-mesej" role="status">' + esc(amMesej) + '</p>' : '') +
      '<button type="button" class="btn ' + (on ? 'btn-ghost' : 'btn-dark') + ' am-penuh" id="' + (on ? 'g-am-mati' : 'g-am-hidup') + '"' + (amSibuk ? ' disabled' : '') + '>' +
      S.ikonLoceng() + ' ' + (amSibuk ? 'Sila tunggu…' : (on ? 'Matikan amaran' : 'Hidupkan amaran telefon')) + '</button>';
    el.innerHTML = '<div class="card g-amaran"><h2 class="mb-s">Amaran telefon guru</h2>' + badan + '</div>';
  }
  function hidupAmGuru() {
    amSibuk = true; amMesej = ''; renderAmaranGuru();
    window.Amaran.pushSub().then(function (json) {
      return API.langganGuru(json, kodSesi).then(function (r) {
        tulisAmGuru({ hidup: true, rumah: r.rumah || guru.rumah, endpoint: json.endpoint });
        amMesej = 'Siap! Telefon ini akan berbunyi bila peserta Rumah ' + S.rumah(guru.rumah).warna + ' dipanggil.';
      });
    }).catch(function (e) { amMesej = e.message; }).then(function () { amSibuk = false; renderAmaranGuru(); });
  }
  function matiAmGuru() {
    var g = bacaAmGuru();
    amSibuk = true; renderAmaranGuru();
    return window.Amaran.hentiPush('guru', g.endpoint, window.Amaran.hidup()).then(function () {
      tulisAmGuru({ hidup: false }); amMesej = 'Amaran guru dimatikan.'; amSibuk = false; if (guru) renderAmaranGuru();
    });
  }

  // ---------- Panggilan: popup bila peserta rumah ini dipanggil ----------
  function semakPanggilanGuru() {
    if (!window.Panggilan || !guru || !DATA) return;
    var h = S.rumah(guru.rumah), ahli = guru.ahli || [], calon = [];
    (DATA.acara || []).filter(function (a) { return a.status === 'bersedia'; }).sort(S.ikutMasa).forEach(function (a) {
      var p = ahli.filter(function (m) { return m.acara.indexOf(a.no) >= 0; });
      if (!p.length) return;
      calon.push({ kunci: 'guru:' + guru.rumah + ':' + a.no, no: a.no, acara: S.tajukAcara(a), sub: S.katNama(a.kategori), rumah: guru.rumah,
        nama: p.map(function (m) { return m.nama + (m.kelas ? ' · ' + m.kelas : ''); }),
        arahan: 'Kumpulkan peserta dan hantar ke <b>KHEMAH ' + esc(h.permata) + '</b> sekarang.' });
    });
    window.Panggilan.semak(calon, paksaNo);
    paksaNo = null;
  }
  var paksaNo = window.Panggilan ? window.Panggilan.noDariAlamat() : null;
  function segar() {
    if (!guru || document.hidden || !kodSesi) return;
    Promise.all([API.guru(kodSesi, RUMAH_PAUTAN), API.awam()]).then(denganPas).then(function (x) {
      var r = [x[1], x[0]];
      DATA = r[0]; S.setTarikhUtama((DATA.info || {}).tarikhISO); guru.ahli = r[1].ahli; guru.semak = r[1].semak;
      var lv = $('#g-live'); if (lv) S.lembut(lv, liveGuru());
      var el = $('#g-sedia'); if (el) el.innerHTML = kadSediaGuru(guru.ahli, S.rumah(guru.rumah));
      renderAhli();
      semakPanggilanGuru();
    }).catch(function () { /* cuba lagi kemudian */ });
  }

  // ---------- Info penting untuk guru (tetapan admin › Tetapan › Info untuk guru) ----------
  var WA_URUS_SETIA = 'https://wa.link/u0ponx';
  function kadInfoGuru(id, ahli, acaraKuota) {
    var info = DATA.info || {}, h = S.rumah(id), bar = [];
    function baris(ikon, tajuk, isi) {
      return '<li><span class="gi-ikon" aria-hidden="true">' + ikon + '</span><div><strong>' + tajuk + '</strong>' + isi + '</div></li>';
    }
    // 1. Pendaftaran ditutup
    if (info.tutupDaftar) {
      var m = info.tutupDaftar.split('-'), t = new Date(+m[0], +m[1] - 1, +m[2]), k = new Date();
      var hari = Math.round((t - new Date(k.getFullYear(), k.getMonth(), k.getDate())) / 864e5);
      var tajuk = hari > 0 ? 'Pendaftaran ditutup dalam <b class="gi-besar">' + hari + ' hari</b>'
        : (hari === 0 ? 'Pendaftaran ditutup <b class="gi-besar">hari ini</b>' : 'Pendaftaran sudah ditutup');
      var lain = (info.tutupSenarai || []).filter(function (x) { return x.label && x.tarikh > info.tutupDaftar; });
      bar.push(baris('⏳', tajuk, '<span class="sub">' + (info.tutupLabel ? esc(info.tutupLabel) + ' · ' : '') + esc(S.tarikhPapar(info.tutupDaftar)) +
        (info.tutupAcara ? ' · ' + esc(info.tutupAcara) : '') + '</span>' +
        (lain.length ? '<ul class="gi-kurang">' + lain.map(function (x) {
          return '<li><span>' + esc(x.label) + (x.acara ? ' · ' + esc(x.acara) : '') + '</span><span class="pill">' + esc(S.tarikhPapar(x.tarikh)) + '</span></li>';
        }).join('') + '</ul>' : '')));
    }
    // 2. Acara belum cukup kuota
    var kurang = acaraKuota.map(function (a) {
      return { a: a, n: ahli.filter(function (x) { return x.acara.indexOf(a.no) >= 0; }).length };
    }).filter(function (o) { return o.n < o.a.kuota; });
    bar.push(baris('📋', kurang.length ? kurang.length + ' acara belum cukup kuota' : 'Semua acara cukup kuota',
      kurang.length ? '<ul class="gi-kurang">' + kurang.slice(0, 3).map(function (o) {
        return '<li><span>' + esc(S.tajukAcara(o.a)) + ' · ' + esc(S.katPendek(o.a.kategori)) + '</span><span class="pill pill-bad">' + o.n + '/' + o.a.kuota + '</span></li>';
      }).join('') + '</ul>' + (kurang.length > 3 ? '<span class="sub">+' + (kurang.length - 3) + ' lagi dalam senarai "Acara & kuota" di bawah</span>' : '')
        : '<span class="sub">Tiada acara yang kurang atlet.</span>'));
    // 5. Markah rumah
    var r = (DATA.rumah || []).filter(function (x) { return x.id === id; })[0];
    var pg = S.kiraPingat(DATA.acara).filter(function (x) { return x.id === id; })[0] || { emas: 0, perak: 0, gangsa: 0 };
    bar.push(baris('🏆', r ? 'Kedudukan ke-' + r.kedudukan + ' · ' + r.mata + ' mata' : 'Markah rumah',
      '<span class="gi-pingat">🥇 ' + pg.emas + ' &nbsp; 🥈 ' + pg.perak + ' &nbsp; 🥉 ' + pg.gangsa + '</span>'));
    // 6. Peringatan hari sukan
    var kh = info.undian && info.undian.khemah, no = kh ? kh.indexOf(id) : -1;
    var pakaian = (info.pakaian || {})[id];
    bar.push(baris('📣', 'Peringatan hari sukan', '<dl class="gi-ingat">' +
      '<dt>Masa berkumpul</dt><dd>' + (info.masaKumpul ? esc(info.masaKumpul) : '<em>Belum ditetapkan</em>') + '</dd>' +
      '<dt>Tapak khemah</dt><dd>' + (no >= 0 ? 'Khemah ' + (no + 1) : '<em>Selepas cabutan</em>') + '</dd>' +
      '<dt>Pakaian</dt><dd>' + (pakaian ? esc(pakaian) : '<em>Belum ditetapkan</em>') + '</dd></dl>'));
    return '<div class="card g-info"><h2 class="mb-s">Info penting · Rumah ' + esc(h.warna) + '</h2><ul class="gi-senarai">' + bar.join('') + '</ul>' +
      '<a class="btn btn-wa" href="' + WA_URUS_SETIA + '" target="_blank" rel="noopener">💬 Hubungi urus setia (WhatsApp)</a></div>';
  }

  // ---------- Guru rumah ini (ketua dahulu) & muat turun PDF ----------
  function kadGuruRumah(id) {
    var l = ((DATA.info || {}).guru || {})[id] || [], h = S.rumah(id);
    return '<div class="card"><div class="card-head"><h2>Guru rumah ' + esc(h.warna) + '</h2>' + (l.length ? '<span class="updated">' + l.length + ' orang</span>' : '') + '</div>' +
      (l.length ? S.guruSenarai(l, true) : '<p class="placeholder">Akan dikemas kini.</p>') + '</div>';
  }
  function kadPdf() {
    return '<div class="card"><h2 class="mb-s">Muat turun senarai (PDF)</h2><div class="g-pdf">' +
      '<button type="button" class="btn btn-ghost" data-pdf="murid">📄 Senarai murid rumah</button>' +
      '<button type="button" class="btn btn-ghost" data-pdf="peserta">🏃 Senarai peserta sukan</button></div>' +
      '<p id="g-pdf-mesej" class="note" role="status">Senarai murid disusun ikut kelas. Senarai peserta disusun ikut acara.</p></div>';
  }
  function muatPdf(b) {
    var jenis = b.getAttribute('data-pdf'), m = $('#g-pdf-mesej');
    if (jenis === 'peserta' && !guru.ahli.some(function (x) { return x.acara.length; })) {
      m.textContent = 'Belum ada peserta didaftarkan. Daftar dalam Google Sheet rumah dahulu.'; return;
    }
    b.disabled = true; m.textContent = 'Menyediakan PDF…';
    window.SenaraiPDF[jenis](guru.rumah, guru.ahli, DATA).then(function (f) { return window.Sijil.simpan(f.blob, f.nama); })
      .then(function () { m.textContent = 'PDF siap.'; }, function (e) { m.textContent = 'PDF gagal: ' + e.message; })
      .then(function () { b.disabled = false; });
  }

  // ---------- Papan pemuka rumah ----------
  function renderGuru() {
    var id = guru.rumah, h = S.rumah(id), ahli = guru.ahli || [];
    var had = (DATA.tetapanMata && DATA.tetapanMata.hadAcara) || 0;
    var sudah = ahli.filter(function (m) { return m.acara.length > 0; }).length;
    var penuh = had ? ahli.filter(function (m) { return m.acara.length >= had; }).length : 0;
    var r = (DATA.rumah || []).filter(function (x) { return x.id === id; })[0];
    var acaraKuota = (DATA.acara || []).filter(function (a) { return a.kuota; }).sort(function (a, b) { return a.no - b.no; });
    var cukup = acaraKuota.filter(function (a) {
      return ahli.filter(function (m) { return m.acara.indexOf(a.no) >= 0; }).length >= a.kuota;
    }).length;

    var html = '<div id="g-live">' + liveGuru() + '</div><div id="g-sedia">' + kadSediaGuru(ahli, h) + '</div>';
    html += '<div class="card g-card" style="' + S.hv(id) + '"><div class="g-head"><img src="' + h.logo + '" alt="">' +
      '<div><h2>' + h.permata + '</h2><p>Rumah ' + h.warna + (r ? ' · Kedudukan ke-' + r.kedudukan + ' · ' + r.mata + ' mata' : '') + '</p></div>' +
      '</div>' +
      '<div class="stats"><div class="stat"><strong>' + ahli.length + '</strong><span>Ahli</span></div>' +
      '<div class="stat' + (ahli.length - sudah ? ' warn' : ' good') + '"><strong>' + (ahli.length - sudah) + '</strong><span>Belum ada acara</span></div>' +
      '<div class="stat' + (cukup < acaraKuota.length ? ' warn' : ' good') + '"><strong>' + cukup + '/' + acaraKuota.length + '</strong><span>Acara cukup kuota</span></div></div>' +
      '<p class="g-wajib' + (ahli.length - sudah ? '' : ' ok') + '">Setiap murid <strong>wajib masuk sekurang-kurangnya 1 acara</strong>.' +
      (ahli.length - sudah ? ' ' + (ahli.length - sudah) + ' murid belum ada acara: lihat senarai "Belum ada acara" di bawah.' : ' Semua ahli sudah ada acara.') +
      (had ? ' <span>Paling banyak ' + had + ' acara setiap murid; lebih daripada itu ditolak.</span>' : '') + '</p>' +
      (guru.semak ? '<p class="g-semak" role="status"><strong>' + guru.semak + ' nama</strong> dalam Google Sheet perlu disemak. Lihat lajur STATUS (kuning atau merah).</p>' : '') +
      (guru.sheetUrl
        ? '<a class="btn btn-dark g-sheet" href="' + esc(guru.sheetUrl) + '" target="_blank" rel="noopener">Buka Google Sheet rumah ' + h.warna + '</a>'
        : (API.demo ? '<button type="button" class="btn btn-dark g-sheet" disabled>Buka Google Sheet (mod contoh)</button>' : '')) +
      '<p class="note">Daftar atau tukar peserta dalam Google Sheet rumah ' + h.warna + '. Nama disemak secara automatik dan paparan ini dikemas kini.</p></div>';
    html += kadGuruRumah(id) + kadPdf();
    html += kadInfoGuru(id, ahli, acaraKuota);
    html += '<div id="g-amaran"></div>';

    html += '<div class="card"><h2 class="mb-s">Ahli rumah</h2>' +
      '<div class="chips" role="group" aria-label="Tapis ahli">' +
      chip('belum', 'Belum ada acara (' + (ahli.length - sudah) + ')') +
      chip('semua', 'Semua (' + ahli.length + ')') +
      (penuh ? chip('penuh', 'Sudah cukup ' + had + ' acara (' + penuh + ')') : '') + '</div>' +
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
    html += S.undianKhasHTML((DATA.info || {}).undian);
    html += S.ajkHTML((DATA.info || {}).ajk);

    $('#guru-app').innerHTML = html;
    renderAhli();
    renderAmaranGuru();
  }
  function chip(k, label) { return '<button type="button" class="chip" data-gf="' + k + '" aria-pressed="' + (gFilter === k) + '">' + esc(label) + '</button>'; }
  function renderAhli() {
    if (!guru) return;
    var had = (DATA.tetapanMata && DATA.tetapanMata.hadAcara) || 0;
    var q = API.norm(gCari);
    var list = guru.ahli.filter(function (m) {
      if (gFilter === 'belum' && m.acara.length) return false;
      if (gFilter === 'penuh' && !(had && m.acara.length >= had)) return false;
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
    else if (t.hasAttribute('data-pdf')) muatPdf(t);
    else if (t.id === 'g-am-hidup') hidupAmGuru();
    else if (t.id === 'g-am-mati') matiAmGuru();
    else if (t.id === 'guru-keluar') {
      if (amGuruHidup()) matiAmGuru();   // log keluar: telefon ini tidak lagi menerima amaran rumah
      guru = null; t.hidden = true; kodSesi = '';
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
  setInterval(segar, Math.max(20, (window.SUKAN_CONFIG && window.SUKAN_CONFIG.REFRESH_SAAT) || 60) * 1000);
  // Perlawanan bracket / liga LIVE: skor dikemas kini setiap 15 saat
  setInterval(function () { if (adaLive()) segar(); }, 15000);
  document.addEventListener('visibilitychange', segar);
  document.addEventListener('panggilan:push', segar);
  window.addEventListener('hashchange', function () {
    var no = window.Panggilan && window.Panggilan.noDariAlamat();
    if (no) { paksaNo = no; segar(); }
  });
})();
