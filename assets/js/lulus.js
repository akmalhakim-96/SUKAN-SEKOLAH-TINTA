/* Halaman kelulusan sijil (/lulus): Penyelaras Kokurikulum (keputusan & sijil, tandatangan dahulu), kemudian Penyelaras Sukan dan Principal.
   Kali pertama: kod sekali guna daripada Sir → tetapkan password sendiri → isi nama & tandatangan sendiri,
   sahkan dalam popup.
   Selepas itu: semak senarai, Lulus atau Tolak (boleh banyak sekali gus). */
(function () {
  'use strict';
  var API = window.SukanAPI, S = window.Sukan, J = window.Sijil, $ = S.$, $$ = S.$$, esc = S.esc;
  var PERANAN = [['KOKURIKULUM', 'Penyelaras Kokurikulum'], ['PENYELARAS', 'Penyelaras Sukan'], ['PRINCIPAL', 'Principal']], KUNCI = 'sukan_lulus';
  var sesi = '', peranan = '', aktif = false, D = null, pilih = {}, tolak = null, ubahTtd = false, sibuk = false, mesej = null, garis = [], namaTaip = '', sah = '';
  try { peranan = localStorage.getItem(KUNCI + '_p') || ''; sesi = sessionStorage.getItem(KUNCI) || ''; } catch (e) { /* abaikan */ }

  function namaP(p) { return (PERANAN.filter(function (x) { return x[0] === p; })[0] || ['', ''])[1]; }
  function flash() { var m = mesej; mesej = null; return m ? '<div class="flash flash-' + m[0] + '" role="status">' + esc(m[1]) + '</div>' : ''; }
  function simpanSesi(s) { sesi = s || ''; try { if (sesi) sessionStorage.setItem(KUNCI, sesi); else sessionStorage.removeItem(KUNCI); } catch (e) { /* abaikan */ } }
  function ralat(e) {
    sibuk = false;
    if (e.message === 'SESI_TAMAT') { simpanSesi(''); D = null; mesej = ['bad', 'Sesi tamat. Masuk semula.']; } else mesej = ['bad', e.message];
    render(); window.scrollTo(0, 0);
  }
  function koku() { return peranan === 'KOKURIKULUM'; }
  function perluTtd() { return !D.ttd || !D.nama || ubahTtd; }
  // Isi borang dengan nama & tandatangan yang sudah disimpan (jika ada)
  function isiBorang() {
    namaTaip = D.nama || '';
    garis = (D.ttd || '').split('M').filter(Boolean).map(function (g) { return g.split('L').map(function (t) { return t.split(' ').map(Number); }); });
  }
  var teksDrive = '';
  var simpanDrive = J.keDrive({
    senarai: function () { return D && D.simpan || []; }, pelulus: function () { return D.pelulus; },
    hantar: function (t, pdf) { return API.sijilFail({ sesi: sesi }, t, pdf); },
    papar: function (teks) { teksDrive = teks; var el = $('#lulus-drive'); if (el) { el.textContent = teks; el.hidden = !teks; } }
  });
  function muat() { return API.lulusData(sesi).then(function (d) { D = d; J.pasangCap(d.simpan || [], d.cap); if (perluTtd()) isiBorang(); pilih = {}; tolak = null; sibuk = false; render(); simpanDrive(); }); }

  // ---------- Log masuk ----------
  function viewMasuk() {
    if (!peranan) {
      return '<div class="card"><h2 class="mb-s">Anda ialah</h2><div class="lulus-peranan">' + PERANAN.map(function (p) {
        return '<button type="button" class="btn btn-ghost" data-peranan="' + p[0] + '">' + p[1] + '</button>';
      }).join('') + '</div></div>';
    }
    return '<div class="card"><form id="' + (aktif ? 'aktif-form' : 'masuk-form') + '" class="login"><div class="login-head">' + S.permataKecil() + '<div><h2>' + namaP(peranan) + '</h2><p>Kelulusan sijil Hari Sukan</p></div></div>' +
      '<input type="text" name="username" value="' + esc(peranan) + '" autocomplete="username" hidden>' +
      (aktif ? '<label for="l-kod">Kod sekali guna daripada Sir Akmal</label><input id="l-kod" type="text" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" required>' +
        '<label for="l-kata">Password baharu (minimum 8 aksara)</label><input id="l-kata" type="password" autocomplete="new-password" minlength="8" required>' +
        '<label for="l-ulang">Ulang password baharu</label><input id="l-ulang" type="password" autocomplete="new-password" minlength="8" required>'
        : '<label for="l-kata">Password</label><input id="l-kata" type="password" autocomplete="current-password" required>') +
      '<button type="submit" class="btn btn-dark"' + (sibuk ? ' disabled' : '') + '>' + (sibuk ? 'Sebentar…' : (aktif ? 'Simpan password & masuk' : 'Masuk')) + '</button>' +
      '<button type="button" class="btn btn-ghost" data-tukar-mod>' + (aktif ? 'Sudah ada password' : 'Kali pertama atau lupa password') + '</button>' +
      '<button type="button" class="btn btn-ghost" data-tukar-peranan>Tukar jawatan</button></form></div>';
  }

  // ---------- Tandatangan ----------
  function viewTtd() {
    return '<div class="card"><h2 class="mb-s">Nama & tandatangan anda</h2><p class="note mb">' + (koku() ? 'Isi nama sekali sahaja. Tandatangan disimpan sebagai bukti setiap kali anda meluluskan.' : 'Isi sekali sahaja. Kedua-duanya dicetak pada setiap sijil yang anda luluskan.') + '</p>' +
      '<label for="l-nama" class="lbl">Nama penuh</label><input id="l-nama" class="fld lulus-nama" maxlength="60" autocomplete="name" autocapitalize="characters" spellcheck="false" value="' + esc(namaTaip) + '">' +
      '<p class="lbl">Tandatangan dalam kotak ini</p>' +
      '<canvas id="ttd" class="ttd-kotak" width="800" height="260" aria-label="Kotak tandatangan"></canvas>' +
      '<div class="actions"><button type="button" class="btn btn-dark" data-ttd-semak>Semak & simpan</button><button type="button" class="btn btn-ghost" data-ttd-padam>Padam</button>' +
      (D.ttd && D.nama ? '<button type="button" class="btn btn-ghost" data-ttd-batal>Batal</button>' : '') + '</div></div>';
  }
  function laluan(jarak) {
    return garis.map(function (g) {
      var l = null, o = '';
      g.forEach(function (p, i) {
        if (l && i < g.length - 1 && Math.abs(p[0] - l[0]) + Math.abs(p[1] - l[1]) < jarak) return;
        o += (l ? 'L' : 'M') + p[0] + ' ' + p[1]; l = p;
      });
      return g.length === 1 ? o + 'L' + g[0][0] + ' ' + g[0][1] : o;
    }).join('');
  }
  function lukisTtd() {
    var c = $('#ttd').getContext('2d');
    c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 400, 130);
    c.strokeStyle = '#12235A'; c.lineWidth = 3.5; c.lineCap = c.lineJoin = 'round';
    if (garis.length) c.stroke(new Path2D(laluan(1)));
  }
  function sediaTtd() {
    var k = $('#ttd'); if (!k) return;
    lukisTtd();
    var lukisKini = false, titik = function (e) {
      var b = k.getBoundingClientRect(), had = function (v, m) { return Math.max(0, Math.min(m, Math.round(v))); };
      return [had((e.clientX - b.left) / b.width * 400, 400), had((e.clientY - b.top) / b.height * 130, 130)];
    };
    k.addEventListener('pointerdown', function (e) { e.preventDefault(); lukisKini = true; try { k.setPointerCapture(e.pointerId); } catch (x) { /* abaikan */ } garis.push([titik(e)]); lukisTtd(); });
    k.addEventListener('pointermove', function (e) { if (lukisKini) { garis[garis.length - 1].push(titik(e)); lukisTtd(); } });
    ['pointerup', 'pointercancel'].forEach(function (n) { k.addEventListener(n, function () { lukisKini = false; }); });
  }

  // ---------- Senarai ----------
  function dipilih() { return Object.keys(pilih).filter(function (t) { return pilih[t]; }); }
  function viewSenarai() {
    var k = D.kira, lain = koku() ? 'Menunggu Penyelaras Sukan: ' + k.penyelaras + ' · Menunggu Principal: ' + k.principal
      : (k.koku ? 'Menunggu Penyelaras Kokurikulum: ' + k.koku + ' · ' : '') + (peranan === 'PRINCIPAL' ? 'Menunggu Penyelaras Sukan: ' + k.penyelaras : 'Menunggu Principal: ' + k.principal);
    var html = viewTokoh() + viewKeputusan() + '<p id="lulus-drive" class="flash flash-ok" role="status"' + (teksDrive ? '' : ' hidden') + '>' + esc(teksDrive) + '</p><div class="card"><h2>' + (D.menunggu.length ? D.menunggu.length + (koku() ? ' sijil menunggu tandatangan anda' : ' sijil menunggu kelulusan anda') : 'Tiada sijil menunggu') + '</h2>' +
      '<p class="note">' + lain + ' · Dirilis: ' + k.dirilis + (k.ditolak ? ' · Ditolak: ' + k.ditolak : '') + '</p>' +
      '<div class="actions">' + (D.menunggu.length ? '<button type="button" class="btn btn-ghost btn-sm" data-semua>' + (dipilih().length === D.menunggu.length ? 'Buang semua pilihan' : 'Pilih semua') + '</button>' : '') +
      '<button type="button" class="btn btn-ghost btn-sm" data-segar>Muat semula</button><button type="button" class="btn btn-ghost btn-sm" data-ttd-ubah>Tukar nama atau tandatangan</button></div></div>';
    var acara = {}, urut = [];
    D.menunggu.forEach(function (s) { if (!acara[s.no]) { acara[s.no] = []; urut.push(s.no); } acara[s.no].push(s); });
    urut.sort(function (a, b) { return a - b; }).forEach(function (no) {
      var l = acara[no].sort(function (a, b) { return a.kedudukan - b.kedudukan || (a.nama < b.nama ? -1 : 1); }), semua = l.every(function (s) { return pilih[s.t]; });
      html += '<section class="card lulus-acara"><div class="card-head"><h3>' + esc(J.namaAcara(l[0])) + '<small>' + esc(J.kategori(l[0].kategori)) + ' · Acara ' + esc(no) + '</small></h3>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-acara="' + esc(no) + '" aria-pressed="' + semua + '">' + (semua ? 'Buang' : 'Pilih acara') + '</button></div><ul>' + l.map(function (s) {
          var h = S.rumah(s.rumah);
          return '<li><label><input type="checkbox" data-t="' + esc(s.t) + '"' + (pilih[s.t] ? ' checked' : '') + '><b class="lulus-no lulus-no-' + esc(s.kedudukan) + '">' + esc(s.kedudukan) + '</b><img src="' + h.logo + '" alt="Rumah ' + esc(h.warna) + '">' +
            '<span><strong>' + esc(J.namaOrang(s.nama)) + '</strong><small>' + esc([s.kelas || 'Kelas tiada', s.kod].join(' · ')) + '</small></span></label>' +
            '<button type="button" class="btn btn-ghost btn-sm" data-lihat="' + esc(s.t) + '">Lihat</button></li>';
        }).join('') + '</ul></section>';
    });
    return html + '<div id="lulus-bar"></div>' + viewSiap();
  }
  // Penyelaras Kokurikulum: Lulus / Gagal keputusan (sama seperti butang di Telegram)
  function viewKeputusan() {
    if (!koku()) return '';
    var l = D.keputusan || [];
    return '<div class="card"><h2>' + (l.length ? l.length + ' keputusan menunggu kelulusan anda' : 'Tiada keputusan menunggu') + '</h2>' +
      '<p class="note">Boleh juga diluluskan di Telegram seperti biasa.</p></div>' + l.map(function (k, i) {
        return '<section class="card lulus-kep"><h3>' + esc(J.namaAcara(k)) + '<small>' + esc(J.kategori(k.kategori)) + ' · Acara ' + esc(k.no) + (k.perlawanan ? ' · ' + esc({ SF1: 'Separuh akhir 1', SF2: 'Separuh akhir 2', T3: 'Tempat ketiga', AKHIR: 'Akhir' }[k.perlawanan] || 'Perlawanan ' + k.perlawanan.slice(1)) : '') + '</small></h3>' +
          (k.perlawanan ? '<div class="kep-skor">' + rumahKep(k.a) + '<b>' + esc(k.skorA) + ' : ' + esc(k.skorB) + '</b>' + rumahKep(k.b) + '</div><p class="note">' + (k.set ? esc(k.set) + ' · ' : '') + 'Pengadil: ' + esc(k.oleh) + '</p>'
            : '<ol class="kep-tempat">' + k.baris.map(function (b) { return '<li><b class="lulus-no lulus-no-' + esc(b.kedudukan) + '">' + esc(b.kedudukan) + '</b>' + rumahKep(b.rumah) + '<small>' + esc([b.nama, b.catatan].filter(Boolean).join(' · ')) + '</small></li>'; }).join('') + '</ol>') +
          (k.auto ? '<p class="note">Lulus sendiri pada ' + esc(k.auto) + ' jika tiada tindakan.</p>' : '') +
          '<div class="actions"><button type="button" class="btn btn-dark" data-kep="' + i + '" data-putus="LULUS"' + (sibuk ? ' disabled' : '') + '>Lulus</button><button type="button" class="btn btn-tolak" data-kep="' + i + '" data-putus="GAGAL"' + (sibuk ? ' disabled' : '') + '>Gagal</button></div></section>';
      }).join('');
  }
  // Penyelaras Sukan: Olahragawan & Olahragawati yang dipilih oleh Penyelaras Kokurikulum
  function viewTokoh() {
    var l = D.tokoh || [];
    if (!l.length) return '';
    return '<section class="card tk-lulus"><h2>Olahragawan & Olahragawati</h2><p class="note">Dipilih oleh Penyelaras Kokurikulum. Sulit: jangan maklumkan kepada sesiapa sebelum majlis.</p>' +
      l.map(function (x) { return window.Tokoh.kad(x, false); }).join('') +
      '<p class="note">Selepas lulus, setiap pemenang menambah ' + esc(l[0].mata) + ' mata kepada rumahnya.</p>' +
      '<div class="actions"><button type="button" class="btn btn-dark" data-tokoh-lulus>Lulus & tandatangan</button><button type="button" class="btn btn-tolak" data-tokoh-tolak>Tolak</button></div></section>';
  }
  function popupTokoh(lulus) {
    var d = $('#lulus-dialog');
    garis = [];
    d.innerHTML = '<h2 class="mb-s">' + (lulus ? 'Luluskan pilihan ini?' : 'Tolak pilihan ini?') + '</h2><ul class="tk-ringkas">' + D.tokoh.map(function (x) {
      return '<li><small>' + esc(x.tajuk) + '</small><strong data-asal>' + esc(J.namaOrang(x.nama)) + '</strong></li>'; }).join('') + '</ul>' +
      (lulus ? '<p class="lbl">Tandatangan dalam kotak ini</p><canvas id="ttd" class="ttd-kotak" width="800" height="260" aria-label="Kotak tandatangan"></canvas><p class="note"><b data-asal>' + esc(D.nama) + '</b></p>'
        : '<label for="tk-sebab" class="lbl">Sebab ditolak</label><input id="tk-sebab" class="fld" maxlength="200">') + '<p id="ttd-ralat" class="sj-sebab" role="alert"></p>' +
      '<div class="actions">' + (lulus ? '<button type="button" class="btn btn-dark" data-tokoh-hantar="LULUS">Sahkan & luluskan</button><button type="button" class="btn btn-ghost" data-ttd-padam>Padam</button>'
        : '<button type="button" class="btn btn-tolak" data-tokoh-hantar="TOLAK">Tolak</button>') + '<button type="button" class="btn btn-ghost" data-tutup>Batal</button></div>';
    d.showModal(); if (lulus) sediaTtd();
  }
  function hantarTokoh(b) {
    var t = b.getAttribute('data-tokoh-hantar'), l = t === 'LULUS' ? ringkasTtd() : '', sebab = t === 'TOLAK' ? $('#tk-sebab').value.trim() : '', pilih = {};
    if (t === 'LULUS' && !l) { $('#ttd-ralat').textContent = 'Kotak tandatangan masih kosong.'; return; }
    if (t === 'TOLAK' && !sebab) { $('#ttd-ralat').textContent = 'Tulis sebab ditolak.'; return; }
    D.tokoh.forEach(function (x) { pilih[x.id] = x.pilihPada; });
    b.disabled = true; b.textContent = 'Menyimpan…';
    API.tokohPutus(sesi, t, pilih, sebab, l).then(function (r) { mesej = ['ok', r.mesej]; return muat(); }).then(function () { window.scrollTo(0, 0); }).catch(ralat).then(function () { $('#lulus-dialog').close(); });
  }
  function rumahKep(r) { var h = S.rumah(r); return '<span class="kep-rumah"><img src="' + h.logo + '" alt="">' + esc(h.permata) + '</span>'; }
  function viewSiap() {
    if (!koku() || !D.siap || !D.siap.length) return '';
    return '<div class="card"><h2>Rekod kokurikulum</h2><p class="note">Sijil yang sudah dirilis dan sama ada pencapaiannya sudah masuk kokurikulum.sekolahtinta.my.</p><p class="note">Tahun 4, 5, 6 dan menengah sahaja.</p>' +
      (D.pajsk && D.pajsk.ralat ? '<p class="flash flash-bad">' + esc(D.pajsk.ralat) + '</p>' : '') + '<ul class="kep-siap">' + D.siap.map(function (x) {
        return '<li><span><strong>' + esc(J.namaAcara(x)) + '</strong><small>' + esc(J.kategori(x.kategori)) + ' · Acara ' + esc(x.no) + '</small></span><span class="pill ' + (x.masuk === x.jumlah ? 'pill-ok' : 'pill-sementara') + '">' + (x.masuk === x.jumlah ? '✓ ' : '⏳ ') + x.masuk + '/' + x.jumlah + ' masuk</span></li>';
      }).join('') + '</ul></div>';
  }
  function putusKeputusan(b) {
    var k = D.keputusan[Number(b.getAttribute('data-kep'))], t = b.getAttribute('data-putus');
    if (t === 'GAGAL' && !window.confirm('Tolak keputusan ini? Ia dipulangkan untuk dibetulkan.')) return;
    sibuk = true; $$('[data-kep]').forEach(function (x) { x.disabled = true; }); b.textContent = 'Menyimpan…';
    API.lulusKeputusan(sesi, k, t).then(function (r) { mesej = ['ok', r.mesej]; return muat(); }).then(function () {
      window.scrollTo(0, 0);
      // Sijil acara ini sudah dijana: terus minta tandatangan
      var l = t === 'LULUS' ? D.menunggu.filter(function (s) { return s.no === k.no; }) : [];
      if (l.length) { l.forEach(function (s) { pilih[s.t] = 1; }); render(); popupTandatangan(); }
    }).catch(function (e) { ralat(e); if (sesi && e.message !== 'SESI_TAMAT') { var m = ['bad', e.message]; muat().then(function () { mesej = m; render(); }).catch(function () { /* ralat asal kekal dipapar */ }); } });
  }
  // Penyelaras Kokurikulum menandatangan setiap kelulusan (disimpan sebagai bukti)
  function popupTandatangan() {
    var d = $('#lulus-dialog'), n = dipilih().length;
    isiBorang();
    d.innerHTML = '<h2 class="mb-s">Tandatangan untuk ' + n + ' sijil</h2><p class="note">Selepas ini sijil dihantar kepada Penyelaras Sukan dan Principal.</p>' +
      '<canvas id="ttd" class="ttd-kotak" width="800" height="260" aria-label="Kotak tandatangan"></canvas><p class="note"><b>' + esc(D.nama) + '</b></p><p id="ttd-ralat" class="sj-sebab" role="alert"></p>' +
      '<div class="actions"><button type="button" class="btn btn-dark" data-ttd-lulus>Tandatangan & luluskan</button><button type="button" class="btn btn-ghost" data-ttd-padam>Tandatangan semula</button><button type="button" class="btn btn-ghost" data-tutup>Kemudian</button></div>';
    d.showModal(); sediaTtd();
  }
  // Laluan tandatangan yang cukup ringkas untuk disimpan; '' jika kosong
  function ringkasTtd() { var j = 3, l; do { l = laluan(j); j += 2; } while (l.length > 6000 && j < 40); return l.length < 60 ? '' : l; }
  function kemasBar() {
    var el = $('#lulus-bar'); if (!el) return;
    var n = dipilih().length;
    el.className = n ? 'lulus-bar' : '';
    el.innerHTML = !n ? '' : (tolak != null
      ? '<label for="l-sebab" class="lbl">Sebab ditolak (' + n + ' sijil)</label><input id="l-sebab" class="fld" maxlength="200" placeholder="cth. ejaan nama salah" value="' + esc(tolak) + '">' +
        '<div class="actions"><button type="button" class="btn btn-tolak" data-tolak-ya' + (sibuk ? ' disabled' : '') + '>Tolak ' + n + ' sijil</button><button type="button" class="btn btn-ghost" data-tolak-batal>Batal</button></div>'
      : '<div class="actions"><button type="button" class="btn btn-dark" data-lulus' + (sibuk ? ' disabled' : '') + '>' + (sibuk ? 'Menyimpan…' : 'Lulus ' + n + ' sijil') + '</button><button type="button" class="btn btn-ghost" data-tolak' + (sibuk ? ' disabled' : '') + '>Tolak</button></div>');
  }
  function render() {
    $('#lulus-keluar').hidden = !D;
    $('#lulus-app').innerHTML = flash() + (!sesi || !D ? viewMasuk() : (perluTtd() ? viewTtd() : viewSenarai()));
    sediaTtd(); kemasBar();
  }
  // Popup pengesahan: nama & tandatangan seperti rupanya pada sijil
  function popupSah() {
    var d = $('#lulus-dialog');
    namaTaip = namaTaip.replace(/\s+/g, ' ').trim().toUpperCase();
    if (namaTaip.length < 3) { mesej = ['bad', 'Isi nama penuh anda dahulu.']; render(); $('#l-nama').focus(); return; }
    sah = ringkasTtd();
    if (!sah) { mesej = ['bad', 'Kotak tandatangan masih kosong.']; render(); return; }
    d.innerHTML = '<h2 class="mb-s">Betulkah nama dan tandatangan ini?</h2><p class="note">' + (koku() ? 'Semak ejaan nama.' : 'Beginilah ia dicetak pada sijil. Semak ejaan nama.') + '</p>' +
      '<div class="sah-kad"><svg viewBox="0 0 400 130" role="img" aria-label="Tandatangan anda"><path d="' + sah + '"/></svg><strong>' + esc(namaTaip) + '</strong><span>' + ({ PRINCIPAL: 'Principal', KOKURIKULUM: 'Co-curricular Coordinator' }[peranan] || 'Sports Coordinator') + '</span></div>' +
      '<div class="actions"><button type="button" class="btn btn-dark" data-ttd-simpan>Ya, betul. Simpan</button><button type="button" class="btn btn-ghost" data-tutup>Ubah semula</button></div>';
    d.showModal();
  }
  function putus(tindakan, sebab, ttd) {
    sibuk = true; kemasBar();
    API.lulusPutus(sesi, tindakan, dipilih(), sebab, ttd).then(function (r) { mesej = ['ok', r.mesej]; return muat(); }).then(function () { window.scrollTo(0, 0); }).catch(ralat);
  }
  function lihat(t) {
    var s = D.menunggu.filter(function (x) { return x.t === t; })[0], d = $('#lulus-dialog');
    d.innerHTML = '<p class="note">Pratonton. Tandatangan dicetak selepas Penyelaras Sukan dan Principal meluluskan.</p><canvas class="sj-kanvas"></canvas><button type="button" class="btn btn-dark sj-penuh" data-tutup>Tutup</button>';
    d.showModal();
    // Pratonton: nama sahaja (penyelaras yang sudah lulus: nama semasa dia meluluskan)
    var nama = function (p) { var c = D.cap && s.cap && D.cap[s.cap[p]]; return { nama: (c || D.pelulus[p]).nama }; }, oleh = { PENYELARAS: nama('PENYELARAS'), PRINCIPAL: nama('PRINCIPAL') };
    J.siap().then(function () { J.lukis($('canvas', d), s, oleh, 2); }).catch(function (e) { $('.note', d).textContent = e.message; });
  }

  document.addEventListener('click', function (e) {
    if (e.target.id === 'lulus-dialog') { e.target.close(); return; }
    var b = e.target.closest('button'); if (!b) return;
    var ada = function (n) { return b.hasAttribute('data-' + n); };
    if (b.id === 'lulus-keluar') { simpanSesi(''); D = null; ubahTtd = false; render(); }
    else if (ada('peranan')) { peranan = b.getAttribute('data-peranan'); try { localStorage.setItem(KUNCI + '_p', peranan); } catch (x) { /* abaikan */ } render(); }
    else if (ada('tukar-peranan')) { peranan = ''; aktif = false; render(); }
    else if (ada('tukar-mod')) { aktif = !aktif; render(); }
    else if (ada('ttd-padam')) { garis = []; lukisTtd(); }
    else if (ada('ttd-ubah')) { ubahTtd = true; isiBorang(); render(); }
    else if (ada('ttd-semak')) popupSah();
    else if (ada('ttd-batal')) { ubahTtd = false; render(); }
    else if (ada('ttd-simpan')) {
      b.disabled = true; b.textContent = 'Menyimpan…';
      API.lulusTtd(sesi, sah, namaTaip).then(function (r) {
        if (!r.nama) throw new Error('Kod.gs versi baharu belum dipasang dalam Apps Script.');
        ubahTtd = false; mesej = ['ok', r.mesej]; return muat();
      }).catch(ralat).then(function () { $('#lulus-dialog').close(); });
    }
    else if (ada('segar')) { b.disabled = true; muat().catch(ralat); }
    else if (ada('semua')) { var isi = dipilih().length !== D.menunggu.length; pilih = {}; if (isi) D.menunggu.forEach(function (s) { pilih[s.t] = 1; }); render(); }
    else if (ada('acara')) { var l = D.menunggu.filter(function (s) { return String(s.no) === b.getAttribute('data-acara'); }), on = !l.every(function (s) { return pilih[s.t]; }); l.forEach(function (s) { pilih[s.t] = on; }); render(); }
    else if (ada('lihat')) lihat(b.getAttribute('data-lihat'));
    else if (ada('tutup')) $('#lulus-dialog').close();
    else if (ada('kep')) putusKeputusan(b);
    else if (ada('tokoh-lulus') || ada('tokoh-tolak')) popupTokoh(ada('tokoh-lulus'));
    else if (ada('tokoh-hantar')) hantarTokoh(b);
    else if (ada('ttd-lulus')) {
      var l = ringkasTtd(); if (!l) { $('#ttd-ralat').textContent = 'Kotak tandatangan masih kosong.'; return; }
      $('#lulus-dialog').close(); putus('LULUS', '', l);
    }
    else if (ada('lulus')) { if (koku()) popupTandatangan(); else putus('LULUS', ''); }
    else if (ada('tolak')) { tolak = ''; kemasBar(); $('#l-sebab').focus(); }
    else if (ada('tolak-batal')) { tolak = null; kemasBar(); }
    else if (ada('tolak-ya')) { if (!tolak.trim()) { $('#l-sebab').focus(); return; } putus('TOLAK', tolak); }
  });
  document.addEventListener('input', function (e) { if (e.target.id === 'l-sebab') tolak = e.target.value; else if (e.target.id === 'l-nama') namaTaip = e.target.value; });
  document.addEventListener('change', function (e) { var t = e.target.getAttribute('data-t'); if (t) { pilih[t] = e.target.checked; kemasBar(); } });
  document.addEventListener('submit', function (e) {
    e.preventDefault();
    var kata = $('#l-kata').value, p;
    if (e.target.id === 'aktif-form') {
      if (kata !== $('#l-ulang').value) { mesej = ['bad', 'Dua password itu tidak sama. Taip semula.']; render(); return; }
      p = API.lulusAktif(peranan, $('#l-kod').value, kata);
    } else p = API.lulusMasuk(peranan, kata);
    sibuk = true; var b = $('button[type=submit]', e.target); b.disabled = true; b.textContent = 'Sebentar…';
    p.then(function (r) { simpanSesi(r.sesi); ubahTtd = aktif; aktif = false; return muat(); }).catch(ralat);
  });

  if (sesi) muat().catch(ralat); else render();
})();
