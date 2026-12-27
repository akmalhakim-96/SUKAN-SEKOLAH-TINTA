/* Ruang pengadil (/pengadil): skor LIVE ganti kertas skor.
   Pilih perlawanan → Mula (telefon ini memegang skor) → + / − → semua set / separuh masa tamat → tandatangan → terus ke Telegram Sir.
   Pengadil lain boleh buka dan lihat, tetapi tidak boleh ubah. Skor disimpan juga dalam telefon supaya tidak hilang jika internet terputus. */
(function () {
  'use strict';
  var API = window.SukanAPI, S = window.Sukan, $ = S.$, esc = S.esc;
  var KUNCI = 'sukan_pengadil', KUNCI_SKOR = 'sukan_pengadil_skor';
  var siapa = null, L = null, buka = '', hari = '', sukan = '', mesej = null, sibuk = '', simpan = '';
  var skor = {};        // skor telefon ini: { 'no|kod': { p, ct, log, kotor, m } }
  var aktif = {}, pemasa = {}, giliran = Promise.resolve(), garis = [], lampu = null;
  try { siapa = JSON.parse(localStorage.getItem(KUNCI) || 'null'); skor = JSON.parse(localStorage.getItem(KUNCI_SKOR) || '{}') || {}; } catch (e) { /* abaikan */ }

  function ingat() { try { localStorage.setItem(KUNCI_SKOR, JSON.stringify(skor)); } catch (e) { /* abaikan */ } }
  function telefon() {
    var a = ''; try { a = localStorage.getItem(KUNCI + '_id') || ''; } catch (e) { /* abaikan */ }
    if (!a) { a = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); try { localStorage.setItem(KUNCI + '_id', a); } catch (e) { /* abaikan */ } }
    return a;
  }
  function kunci(x) { return x.no + '|' + x.kod; }
  function cari(id) { return (L || []).filter(function (x) { return kunci(x) === id; })[0]; }
  function salin(p) { return p.map(function (s) { return s.slice(); }); }
  function hantar(x, o) { return API.pengadil(siapa, Object.assign({ no: x.no, perlawanan: x.kod }, o)); }

  // ---------- Kiraan (sama seperti kiraPengadil_ dalam Kod.gs) ----------
  function jumlah(p) { return p.slice(0, 2).reduce(function (t, s) { return [t[0] + s[0], t[1] + s[1]]; }, [0, 0]); }
  function tamat(x, i) { return S.pgSetTamat(x.f, x.p, x.ct, i); }
  /* Bahagian seterusnya yang wajib dimainkan (nombor bahagian), atau 0 */
  function seterusnya(x) {
    var f = x.f, n = x.p.length, j;
    if (f.j === 'catur' || n > 2) return 0;
    if (f.j === 'gol') { j = jumlah(x.p); return n < 2 ? 2 : (!f.liga && j[0] === j[1] ? 3 : 0); }
    for (var i = 0; i < n; i++) if (!tamat(x, i)) return 0;
    if (n < 2) return 2;
    var m = S.pgSkor(x); j = jumlah(x.p);
    return m[0] === 1 && m[1] === 1 && !(f.jumlah && j[0] !== j[1]) ? 3 : 0;
  }
  function habis(x) {
    var f = x.f, p = x.p;
    if (f.j === 'catur') return p[0][0] + p[0][1] === 1;
    if (seterusnya(x)) return false;
    if (f.j === 'gol') return p.length === 2 || p[2][0] !== p[2][1];
    return p.every(function (s, i) { return tamat(x, i); });
  }
  /* 'a', 'b' atau '' (seri) */
  function pemenang(x) {
    var m = S.pgSkor(x), j = jumlah(x.p), z = x.p[2];
    var beza = m[0] - m[1] || (x.f.j === 'gol' && !x.f.liga && z ? z[0] - z[1] : 0) || (x.f.jumlah ? j[0] - j[1] || (z ? z[0] - z[1] : 0) : 0);
    return beza > 0 ? 'a' : beza < 0 ? 'b' : '';
  }
  /* Set 1 / 2 dibetulkan sehingga Set 3 tidak perlu lagi → buang */
  function kemas(x) {
    if (x.p.length < 3) return;
    var y = { f: x.f, p: x.p.slice(0, 2), ct: x.ct };
    if (x.f.j === 'gol' ? !seterusnya(y) : (tamat(y, 0) && tamat(y, 1) && !seterusnya(y))) { x.p.length = 2; x.ct.length = Math.min(x.ct.length, 2); }
  }

  // ---------- Data ----------
  function muat() {
    return API.pengadil(siapa, { tindakan: 'senarai' }).then(function (r) {
      L = r.perlawanan;
      L.forEach(function (x) {
        var id = kunci(x), s = skor[id];
        if (!x.saya || (x.st !== 'live' && x.st !== 'gagal') || (s && s.m !== x.m)) { if (s) { clearTimeout(pemasa[id]); delete skor[id]; } }
        if (!x.saya || (x.st !== 'live' && x.st !== 'gagal')) return;
        s = skor[id] || (skor[id] = { log: [], m: x.m, kotor: false });
        if (!s.kotor) { s.p = salin(x.p); s.ct = (x.ct || []).slice(); } else if (!pemasa[id]) nanti(id, 0);
        x.p = s.p; x.ct = s.ct;
      });
      ingat();
    });
  }
  function ralat(e) {
    var m = e.message;
    if (m === 'Kod pengadil salah.') { L = null; mesej = ['bad', m]; siapa.kodP = ''; }
    else mesej = ['bad', m === 'Tindakan tidak dikenali.' ? 'Ruang pengadil sedang dipasang. Cuba lagi dalam 10 minit.' : /fetch|network|load failed/i.test(m) ? 'Tiada internet. Cuba lagi.' : m];
    sibuk = ''; render();
  }
  // Semasa memegang skor, muat semula tidak melukis semula skrin (elak tekanan + / − terlepas) kecuali keadaan berubah
  function segar() {
    var x = cari(buka), sebelum = x && x.saya ? x.st + JSON.stringify(x.p) : '';
    return muat().then(function () {
      var y = cari(buka);
      if (!$('#pg-ttd').open && !sibuk && !(sebelum && y && y.saya && sebelum === y.st + JSON.stringify(y.p) && !mesej)) render();
    });
  }
  setInterval(function () { if (siapa && siapa.kodP && L && !sibuk && !document.hidden) segar().catch(function () { /* cuba lagi 8 saat kemudian */ }); }, 8000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && siapa && siapa.kodP && L && !sibuk) { segar().catch(function () { /* abaikan */ }); terang(); } });

  // Skor dihantar 0.5 saat selepas tekanan terakhir, satu demi satu. Gagal → cuba lagi sehingga berjaya.
  function nanti(id, ms) { clearTimeout(pemasa[id]); pemasa[id] = setTimeout(function () { hantarSkor(id); }, ms); }
  function papar(teks, gagal) { simpan = teks; var el = $('#rf-simpan'); if (el) { el.textContent = teks; el.classList.toggle('gagal', !!gagal); } }
  function hantarSkor(id) {
    clearTimeout(pemasa[id]); delete pemasa[id];
    return giliran = giliran.then(function () {
      var x = cari(id), s = skor[id];
      if (!x || !s || !s.kotor) return;
      var kini = JSON.stringify([s.p, s.ct]);
      papar('Menghantar…');
      return hantar(x, { tindakan: 'skor', p: s.p, ct: s.ct }).then(function () {
        if (skor[id] && JSON.stringify([skor[id].p, skor[id].ct]) === kini) skor[id].kotor = false;
        ingat(); papar('LIVE ✓');
      }).catch(function (e) {
        if (/scoring perlawanan ini|dilepaskan|ditandatangani|tidak sah/.test(e.message)) { delete skor[id]; ingat(); mesej = ['bad', e.message]; return segar(); }
        papar('Tiada internet. Skor selamat, akan dihantar semula.', true); nanti(id, 4000);
      });
    });
  }
  function ubah(x, fn) {
    var id = kunci(x), s = skor[id];
    if (!s) return;
    s.log.push(JSON.stringify([s.p, s.ct])); if (s.log.length > 60) s.log.shift();
    fn(s); kemas(x);
    selepasUbah(id);
  }
  function selepasUbah(id) { var s = skor[id], x = cari(id); x.p = s.p; x.ct = s.ct; s.kotor = true; ingat(); render(); nanti(id, 500); }
  // Skrin telefon tidak padam semasa scoring
  function terang() {
    var x = cari(buka), perlu = !!x && x.saya && x.st === 'live';
    if (perlu && !lampu && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { lampu = l; l.addEventListener('release', function () { lampu = null; }); }).catch(function () { /* abaikan */ });
    else if (!perlu && lampu) lampu.release();
  }

  // ---------- Paparan ----------
  function flash() { var m = mesej; mesej = null; return m ? '<div class="flash flash-' + m[0] + '" role="status">' + esc(m[1]) + '</div>' : ''; }
  function viewMasuk() {
    return '<div class="card"><form id="pg-masuk" class="login"><div class="login-head">' + S.permataKecil() + '<div><h2>Masuk sebagai pengadil</h2><p>Satu link dan satu kod untuk semua pengadil</p></div></div>' +
      '<label for="pg-nama">Nama anda</label><input id="pg-nama" maxlength="40" autocomplete="name" required value="' + esc((siapa && siapa.nama) || '') + '">' +
      '<label for="pg-kod">Kod pengadil</label><input id="pg-kod" autocomplete="off" autocapitalize="off" spellcheck="false" required>' +
      '<button type="submit" class="btn btn-dark"' + (sibuk ? ' disabled' : '') + '>' + (sibuk ? 'Sebentar…' : 'Masuk') + '</button></form></div>';
  }
  function kad(x) {
    var id = kunci(x), main = x.st === 'live' || x.st === 'gagal';
    var kaki = x.o ? '<span>Pengadil:</span> <b' + (x.saya ? '' : ' data-asal') + '>' + (x.saya ? 'anda' : esc(x.o)) + '</b>' : (x.a && x.b ? (x.st === 'akan' ? 'Belum ada pengadil' : main ? 'Scoring dilepaskan' : '') : 'Menunggu separuh akhir');
    return '<button type="button" class="rf-kad rf-k-' + x.st + '" data-buka="' + id + '"><span class="rf-atas"><b>' + (x.masa ? esc(S.masaPapar(x.masa)) + ' · ' : '') + esc(x.tempat || '') + '</b>' + S.pgCip(x) + '</span>' +
      '<span class="rf-sub">' + esc(S.tajukAcara(x)) + ' · ' + esc(S.katNama(x.kategori)) + ' · ' + S.namaPerlawanan(x.kod) + '</span>' + S.pgLawan(x) +
      '<span class="rf-kaki"><span>' + kaki + '</span><b class="rf-pergi">' + (x.saya && main ? 'Sambung scoring' : x.st === 'akan' ? 'Buka' : 'Lihat') + ' ›</b></span></button>';
  }
  function viewSenarai() {
    var hariAda = L.map(function (x) { return x.tarikhISO; }).filter(function (h, i, a) { return h && a.indexOf(h) === i; }).sort(), kini = S.hariIni();
    if (hariAda.indexOf(hari) < 0) hari = hariAda.filter(function (h) { return h >= kini; })[0] || hariAda[hariAda.length - 1] || '';
    var hariIniL = L.filter(function (x) { return x.tarikhISO === hari; });
    var jenis = hariIniL.map(function (x) { return x.nama; }).filter(function (n, i, a) { return a.indexOf(n) === i; });
    if (jenis.indexOf(sukan) < 0) sukan = '';
    var l = hariIniL.filter(function (x) { return !sukan || x.nama === sukan; })
      .sort(function (a, b) { return a.masa.localeCompare(b.masa) || String(a.tempat).localeCompare(String(b.tempat)) || a.no - b.no; });
    var pilih = function (st) { return l.filter(function (x) { return st.indexOf(x.st) >= 0; }); };
    var live = pilih(['live', 'gagal']).sort(function (a, b) { return (b.saya ? 1 : 0) - (a.saya ? 1 : 0); }), akan = pilih(['akan']), siap = pilih(['semak', 'sah', 'tamat']);
    var cip = function (atr, v, teks, on) { return '<button type="button" class="chip" ' + atr + '="' + esc(v) + '" aria-pressed="' + on + '">' + teks + '</button>'; };
    var blok = function (tajuk, list) { return list.length ? '<h2 class="rf-tajuk">' + tajuk + ' <small>' + list.length + '</small></h2><div class="rf-grid">' + list.map(kad).join('') + '</div>' : ''; };
    var undi = !live.length && !akan.length && !siap.length;
    return '<div class="rf-cip-baris">' + hariAda.map(function (h) { return cip('data-hari', h, (h === kini ? 'Hari ini · ' : '') + esc(S.tarikhPapar(h, true)), h === hari); }).join('') + '</div>' +
      (jenis.length > 1 ? '<div class="rf-cip-baris">' + cip('data-sukan', '', 'Semua', !sukan) + jenis.map(function (n) { return cip('data-sukan', n, esc(n), n === sukan); }).join('') + '</div>' : '') +
      (undi ? '<div class="card"><p class="empty">Belum ada perlawanan. Acara kalah mati keluar di sini selepas undian dibuat.</p></div>' : '') +
      blok('Sedang berlangsung', live) + blok('Belum mula', akan) +
      (siap.length ? '<details class="rf-siap"' + (live.length || akan.length ? '' : ' open') + '><summary>Tamat (' + siap.length + ')</summary><div class="rf-grid">' + siap.map(kad).join('') + '</div></details>' : '');
  }
  function nota(f) {
    if (f.j === 'catur') return 'Pilih pemenang atau seri selepas permainan tamat.';
    if (f.pemain) return 'Terbaik 3 pusingan. Skor ialah pemain yang masih tinggal, bermula 6. Tekan − bila pemain keluar.';
    if (f.jumlah) return '2 set, 11 mata setiap set. Jika 1-1, jumlah mata tertinggi menang. Jika masih sama, satu mata penentu.';
    if (f.masa) return 'Terbaik 3 set: 11, 11 dan 7 mata. Set boleh ditamatkan bila masa habis.';
    if (f.j === 'set') return 'Terbaik 3 set, 21 mata setiap set. Jika 1-1, Set 3 wajib dimainkan.';
    return f.liga ? '2 separuh masa. Keputusan seri dibenarkan.' : '2 separuh masa. Jika seri, penalti menentukan pemenang.';
  }
  function jam(x) {
    var s = Math.max(0, Math.floor(((x.h || Date.now()) - x.m) / 1000)), dua = function (n) { return ('0' + n).slice(-2); };
    return (s >= 3600 ? Math.floor(s / 3600) + ':' + dua(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + dua(s % 60);
  }
  function viewSkor(x) {
    var id = kunci(x), f = x.f, main = x.saya && (x.st === 'live' || x.st === 'gagal') && !!skor[id], mula = x.st !== 'akan', p = x.p;
    if (main) { if (aktif[id] == null || aktif[id] >= p.length) aktif[id] = p.length - 1; }
    var c = main ? aktif[id] : p.length - 1, jum = S.pgSkor(x), set = f.j === 'set', gol = f.j === 'gol', hidup = x.st === 'live' || x.st === 'gagal';
    var siap = set && p.length && tamat(x, c), lg = main ? seterusnya(x) : 0, dis = sibuk ? ' disabled' : '';
    var sisi = function (r, q) {
      var h = S.rumah(r), nilai = !mula ? '–' : !p.length ? S.skorLiga(jum[q]) || '0' : (hidup && f.j !== 'catur' ? p[c][q] : S.skorLiga(jum[q]) || '0');
      if (f.j === 'catur' && hidup) nilai = p[0][0] + p[0][1] === 1 ? S.skorLiga(p[0][q]) || '0' : '–';
      var had = f.pemain || (f.had && f.had[c]) || 99, penuh = !main ? 0 : f.pemain ? p[c][q] >= had : siap || p[c][q] >= had;
      var tmb = '<button type="button" class="rf-tmb" data-skor="' + q + '|1"' + (penuh || dis ? ' disabled' : '') + ' aria-label="Tambah ' + esc(h.permata) + '">+</button>';
      var tlk = '<button type="button" class="rf-tlk" data-skor="' + q + '|-1"' + (main && p[c][q] && !dis && !(f.pemain && siap) ? '' : ' disabled') + ' aria-label="Tolak ' + esc(h.permata) + '">−</button>';
      return '<div class="rf-rumah rf-' + r + '"><img src="' + h.logo + '" alt=""><strong>' + esc(h.permata) + '</strong><div class="rf-no">' + nilai + '</div>' +
        (mula && f.j !== 'catur' && p.length ? '<p class="rf-ks"><span>' + (set ? (f.pemain ? 'Pusingan menang:' : 'Set menang:') : 'Jumlah gol:') + '</span> <b>' + jum[q] + '</b></p>' : '') +
        (main && f.j !== 'catur' ? (f.pemain ? tlk.replace('rf-tlk', 'rf-tmb') + tmb.replace('rf-tmb', 'rf-tlk') : tmb + tlk) : '') + '</div>';
    };
    var bhg = mula && f.j !== 'catur' && p.length ? '<div class="rf-bhg">' + p.map(function (s, i) {
      return '<button type="button" data-bhg="' + i + '" aria-pressed="' + (i === c) + '"' + (main ? '' : ' disabled') + '><small>' + S.pgBahagian(f, i) + '</small><b>' + s[0] + ' – ' + s[1] + '</b></button>';
    }).join('') + '</div>' : '';
    var pk = function (atr, teks, kelas, mati) { return '<button type="button" class="btn ' + (kelas || 'btn-dark') + ' rf-pk" ' + atr + (mati || sibuk ? ' disabled' : '') + '>' + teks + '</button>'; };
    var b = '';
    if (!x.a || !x.b) b = '<p class="rf-nota">Menunggu keputusan separuh akhir.</p>';
    else if (x.st === 'akan') b = x.tutup ? '<p class="rf-nota">Keputusan acara ini sudah dihantar.</p>'
      : pk('data-mula', sibuk || '▶ Mula perlawanan') + '<p class="rf-nota">' + nota(f) + '</p><p class="note">Bila tekan Mula, skor terus LIVE di semua web dan hanya telefon ini boleh ubah skor.</p>';
    else if (main) {
      b = (x.st === 'gagal' ? '<p class="rf-nota merah"><b>Sir tekan Gagal.</b> <span>Betulkan skor, kemudian tandatangan semula.</span></p>' : '');
      if (f.j === 'catur') b += '<div class="rf-catur">' + [[1, 0, x.a], [0.5, 0.5, ''], [0, 1, x.b]].map(function (o) {
        return '<button type="button" class="chip" data-catur="' + o[0] + '|' + o[1] + '" aria-pressed="' + (p[0][0] === o[0] && p[0][1] === o[1]) + '">' + (o[2] ? '<span>Menang</span> <span>' + esc(S.rumah(o[2]).permata) + '</span>' : 'Seri') + '</button>';
      }).join('') + '</div>';
      if (siap) { var w = p[c][0] > p[c][1] ? 0 : 1; b += '<p class="rf-nota hijau"><b>' + S.pgBahagian(f, c) + ' tamat.</b> <span>' + esc(S.rumah(w ? x.b : x.a).permata) + '</span> ' + p[c][w] + '–' + p[c][1 - w] + '</p>'; }
      if (gol && lg === 3) b += '<p class="rf-nota">Seri. Penalti menentukan pemenang.</p>';
      if (lg) b += pk('data-seterus', gol && lg === 2 ? 'Tamat separuh masa 1, mula separuh masa 2' : 'Mula ' + S.pgBahagian(f, lg - 1));
      if (set && f.masa && !siap && p[c][0] !== p[c][1]) b += pk('data-masa', 'Masa habis, tamatkan ' + S.pgBahagian(f, c), 'btn-ghost');
      b += pk('data-ttd', habis(x) ? 'Tamat dan tandatangan' : f.j === 'catur' ? 'Pilih keputusan dahulu' : gol ? (p.length > 1 ? 'Tandatangan selepas penalti' : 'Tandatangan selepas separuh masa 2') : 'Tandatangan selepas semua ' + (f.pemain ? 'pusingan' : 'set') + ' tamat', 'rf-merah', !habis(x)) +
        '<div class="rf-dua">' + pk('data-undur', '↶ Batal tekan tadi', 'btn-ghost', !skor[id].log.length) + pk('data-lepas', 'Tukar pengadil', 'btn-ghost') + '</div>' +
        (x.st === 'live' && p.length === 1 && p[0][0] === (f.pemain || 0) && p[0][1] === (f.pemain || 0) ? '<button type="button" class="rf-pautan" data-batal' + dis + '>Salah perlawanan? Batal mula</button>' : '');
    } else if (hidup) b = x.o ? '<p class="rf-nota"><b data-asal>' + esc(x.o) + '</b> <span>sedang buat scoring. Anda boleh lihat sahaja, skor bergerak sendiri.</span></p>'
      : '<p class="rf-nota">Scoring ini tiada pengadil sekarang.</p>' + pk('data-ambil', sibuk || 'Sambung scoring');
    else if (x.st === 'semak') b = '<p class="rf-nota hijau"><b>Sudah ditandatangani.</b> <span>Keputusan sudah dihantar ke Telegram untuk Sir luluskan.</span></p>';
    else if (x.st === 'sah') b = '<p class="rf-nota hijau"><b>Diluluskan.</b> <span>Keputusan perlawanan ini sah.</span></p>';
    else b = '<p class="rf-nota">Perlawanan ini sudah tamat.</p>';
    return '<div class="rf-skrin"><button type="button" class="rf-pautan rf-balik" data-balik>‹ Senarai perlawanan</button><div class="rf-atas"><div><h2>' + esc(S.tajukAcara(x)) + '</h2><p class="rf-sub">' +
      esc(S.katNama(x.kategori)) + ' · ' + S.namaPerlawanan(x.kod) + (x.tempat ? ' · ' + esc(x.tempat) : '') + '</p></div><div class="rf-kanan">' + S.pgCip(x) + (x.m ? '<b id="rf-jam">' + jam(x) + '</b>' : '') + '</div></div>' +
      bhg + (x.a && x.b ? '<div class="rf-papan">' + sisi(x.a, 0) + sisi(x.b, 1) + '</div>' : '') + (main ? '<p id="rf-simpan" class="rf-simpan" role="status">' + esc(simpan) + '</p>' : '') + b + '</div>';
  }
  function render() {
    var ada = !!(siapa && siapa.kodP && L), x = ada && buka ? cari(buka) : null;
    $('#pg-keluar').hidden = !ada;
    if (buka && ada && !x) buka = '';
    $('#pg-app').innerHTML = flash() + (!siapa || !siapa.kodP ? viewMasuk() : !L ? '<div class="card"><p class="empty">Memuatkan…</p>' + (sibuk ? '' : '<button type="button" class="btn btn-dark" data-semula>Cuba lagi</button>') + '</div>'
      : x ? viewSkor(x) : '<p class="rf-hai"><span>Pengadil:</span> <b data-asal>' + esc(siapa.nama) + '</b></p>' + viewSenarai());
    terang();
  }
  setInterval(function () { var x = cari(buka), el = $('#rf-jam'); if (x && el && x.m && !x.h) el.textContent = jam(x); }, 1000);

  // ---------- Tandatangan ----------
  function laluan() {
    return garis.map(function (g) { return g.map(function (q, i) { return (i ? 'L' : 'M') + q[0] + ' ' + q[1]; }).join('') + (g.length === 1 ? 'L' + g[0][0] + ' ' + g[0][1] : ''); }).join('');
  }
  function lukis(k) {
    var c = k.getContext('2d');
    c.setTransform(2, 0, 0, 2, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, 400, 130);
    c.strokeStyle = '#12235A'; c.lineWidth = 3; c.lineCap = c.lineJoin = 'round';
    if (garis.length) c.stroke(new Path2D(laluan()));
  }
  function cukupTtd() { return garis.reduce(function (n, g) { return n + g.length; }, 0) > 8; }
  function bukaTtd(x) {
    var d = $('#pg-ttd'), w = pemenang(x);
    garis = [];
    d.innerHTML = '<h2>Sahkan keputusan</h2><p class="rf-sub">' + esc(S.tajukAcara(x)) + ' · ' + esc(S.katNama(x.kategori)) + ' · ' + S.namaPerlawanan(x.kod) + '</p>' + S.pgLawan(Object.assign({}, x, { st: 'semak' })) +
      '<p class="rf-nota">' + (w ? '<span>Pemenang:</span> <b>' + esc(S.rumah(x[w]).permata) + '</b>' : '<b>Keputusan seri</b>') + ' · <span>Pengadil:</span> <b data-asal>' + esc(siapa.nama) + '</b></p>' +
      '<p class="lbl">Tandatangan dalam kotak ini</p><canvas class="ttd-kotak" width="800" height="260" aria-label="Kotak tandatangan"></canvas>' +
      '<p class="rf-ralat" role="alert" hidden></p><button type="button" class="btn rf-hijau rf-pk" data-hantar disabled>Lulus dan hantar</button>' +
      '<div class="rf-dua"><button type="button" class="btn btn-ghost" data-padam>Padam</button><button type="button" class="btn btn-ghost" data-tutup>Kembali ke skor</button></div>';
    var k = $('canvas', d), kini = null;
    var titik = function (e) { var b = k.getBoundingClientRect(); return [Math.round(Math.max(0, Math.min(400, (e.clientX - b.left) / b.width * 400))), Math.round(Math.max(0, Math.min(130, (e.clientY - b.top) / b.height * 130)))]; };
    k.onpointerdown = function (e) { e.preventDefault(); try { k.setPointerCapture(e.pointerId); } catch (z) { /* abaikan */ } kini = [titik(e)]; garis.push(kini); lukis(k); };
    k.onpointermove = function (e) {
      if (!kini) return;
      var q = titik(e), l = kini[kini.length - 1];
      if (Math.abs(q[0] - l[0]) + Math.abs(q[1] - l[1]) < 2) return;
      kini.push(q); lukis(k); $('[data-hantar]', d).disabled = !cukupTtd();
    };
    k.onpointerup = k.onpointercancel = function () { kini = null; };
    lukis(k); d.showModal();
  }
  function hantarTtd() {
    var d = $('#pg-ttd'), x = cari(buka), id = buka, s = skor[id], el = $('[data-hantar]', d), r = $('.rf-ralat', d);
    if (!x || !s || !habis(x) || !cukupTtd()) return;
    var badan = { tindakan: 'hantar', p: s.p, ct: s.ct, gambar: $('canvas', d).toDataURL('image/png'), ttd: laluan() };
    clearTimeout(pemasa[id]); delete pemasa[id];
    sibuk = 'Menghantar…'; el.disabled = true; el.textContent = sibuk; r.hidden = true;
    S.$$('.rf-dua .btn', d).forEach(function (t) { t.disabled = true; });
    giliran = giliran.then(function () { return hantar(x, badan); }).then(function (h) {
      Object.assign(x, h.rekod); delete skor[id]; delete aktif[id]; ingat();
      sibuk = ''; d.close(); mesej = ['ok', 'Keputusan dihantar kepada Sir di Telegram.']; render(); window.scrollTo(0, 0);
    }).catch(function (e) {
      sibuk = ''; el.disabled = false; el.textContent = 'Lulus dan hantar'; S.$$('.rf-dua .btn', d).forEach(function (t) { t.disabled = false; });
      r.textContent = /fetch|network|load failed/i.test(e.message) ? 'Tiada internet. Skor dan tandatangan masih ada, tekan sekali lagi.' : e.message; r.hidden = false;
    });
  }

  // ---------- Tindakan ----------
  function buat(x, tindakan, teks, siap) {
    sibuk = teks; render();
    return hantar(x, { tindakan: tindakan }).then(function (r) { sibuk = ''; siap(r); render(); }).catch(function (e) { ralat(e); segar().catch(function () { /* abaikan */ }); });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t || t.disabled) return;
    var x = cari(buka), id = buka, ada = function (n) { return t.hasAttribute('data-' + n); }, v;
    if (t.id === 'pg-keluar') {
      if (Object.keys(skor).length && !window.confirm(SukanBahasa.t('Anda masih memegang satu perlawanan. Log keluar juga?'))) return;
      siapa.kodP = ''; L = null; buka = ''; try { localStorage.setItem(KUNCI, JSON.stringify(siapa)); } catch (z) { /* abaikan */ } render(); return;
    }
    if (ada('semula')) { mula(); return; }
    if (ada('hari')) { hari = t.getAttribute('data-hari'); render(); return; }
    if (ada('sukan')) { sukan = t.getAttribute('data-sukan'); render(); return; }
    if (ada('buka')) { buka = t.getAttribute('data-buka'); simpan = ''; render(); window.scrollTo(0, 0); return; }
    if (ada('balik')) { buka = ''; render(); window.scrollTo(0, 0); return; }
    if (ada('tutup')) { $('#pg-ttd').close(); return; }
    if (ada('padam')) { garis = []; lukis($('#pg-ttd canvas')); $('#pg-ttd [data-hantar]').disabled = true; return; }
    if (ada('hantar')) { hantarTtd(); return; }
    if (!x) return;
    var c = aktif[id];
    var pegang = function (r) { Object.assign(x, r.rekod); x.st = r.rekod.st; skor[id] = { p: salin(x.p), ct: x.ct.slice(), log: [], kotor: false, m: x.m }; x.p = skor[id].p; x.ct = skor[id].ct; delete aktif[id]; simpan = 'LIVE ✓'; ingat(); };
    if (ada('mula')) {
      if (x.tarikhISO !== S.hariIni() && !window.confirm(SukanBahasa.t('Perlawanan ini bukan untuk hari ini. Mula juga?'))) return;
      buat(x, 'mula', 'Memulakan…', pegang);
    } else if (ada('ambil')) buat(x, 'ambil', 'Sebentar…', pegang);
    else if (ada('skor')) {
      v = t.getAttribute('data-skor').split('|').map(Number);
      ubah(x, function (s) { s.p[c][v[0]] = Math.max(0, s.p[c][v[0]] + v[1]); if (v[1] < 0 && !x.f.pemain) s.ct[c] = false; if (x.f.pemain && v[1] > 0) s.ct[c] = false; });
      if (navigator.vibrate) navigator.vibrate(15);
    } else if (ada('bhg')) { aktif[id] = Number(t.getAttribute('data-bhg')); render(); }
    else if (ada('catur')) { v = t.getAttribute('data-catur').split('|').map(Number); ubah(x, function (s) { s.p = [v]; }); }
    else if (ada('seterus')) ubah(x, function (s) { v = s.p.length === 2 && (x.f.j === 'gol' || x.f.jumlah) ? 0 : x.f.pemain || 0; s.p.push([v, v]); aktif[id] = s.p.length - 1; });
    else if (ada('masa')) ubah(x, function (s) { while (s.ct.length < c) s.ct.push(false); s.ct[c] = true; });
    else if (ada('undur')) { v = skor[id]; var l = JSON.parse(v.log.pop()); v.p = l[0]; v.ct = l[1]; aktif[id] = v.p.length - 1; selepasUbah(id); }
    else if (ada('ttd')) { aktif[id] = x.p.length - 1; bukaTtd(x); }
    else if (ada('lepas')) {
      if (!window.confirm(SukanBahasa.t('Lepaskan perlawanan ini kepada pengadil lain? Skor kekal.'))) return;
      sibuk = 'Sebentar…'; hantarSkor(id).then(function () { buat(x, 'lepas', 'Sebentar…', function (r) { delete skor[id]; ingat(); Object.assign(x, r.rekod); }); });
    } else if (ada('batal')) {
      clearTimeout(pemasa[id]); delete pemasa[id];
      sibuk = 'Sebentar…'; hantarSkor(id).then(function () { buat(x, 'batal', 'Sebentar…', function () { delete skor[id]; ingat(); Object.assign(x, { st: 'akan', o: '', saya: false, p: [], ct: [], m: 0 }); buka = ''; }); });
    }
  });
  $('#pg-ttd').addEventListener('cancel', function (e) { if (sibuk) e.preventDefault(); });
  document.addEventListener('submit', function (e) {
    e.preventDefault();
    if (e.target.id !== 'pg-masuk') return;
    siapa = { nama: $('#pg-nama').value.trim(), kodP: $('#pg-kod').value.trim(), alat: telefon() };
    mula();
  });
  function mula() {
    if (!siapa || !siapa.kodP) { render(); return; }
    siapa.alat = telefon(); sibuk = 'Memuatkan…'; render();
    muat().then(function () {
      sibuk = ''; try { localStorage.setItem(KUNCI, JSON.stringify(siapa)); } catch (x) { /* abaikan */ }
      var punya = L.filter(function (x) { return skor[kunci(x)]; })[0];   // dibuka semula semasa scoring: terus ke perlawanan itu
      if (punya && !buka) buka = kunci(punya);
      render();
    }).catch(ralat);
  }
  mula();
})();
