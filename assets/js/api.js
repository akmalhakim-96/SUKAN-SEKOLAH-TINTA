/* Lapisan data. Jika API_URL kosong → guna data contoh (demo-data.js).
   Bentuk data dan tindakan: lihat docs/api.md */
(function () {
  'use strict';
  var C = window.SUKAN_CONFIG || {};
  var DEMO = window.SUKAN_DEMO;
  var URL_API = (C.API_URL || '').trim();
  var RUMAH = ['BIRU', 'KUNING', 'MERAH', 'HIJAU'];

  function norm(s) {
    return String(s || '').toUpperCase()
      .replace(/\bBTE?\b\.?/g, 'BINTI').replace(/\bB\.\s/g, 'BIN ')
      .replace(/[^A-Z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function padan(nama, q) {
    var n = norm(nama);
    return norm(q).split(' ').every(function (t) { return t && n.indexOf(t) >= 0; });
  }
  function salin(o) { return JSON.parse(JSON.stringify(o)); }
  function gagal(m) { return Promise.reject(new Error(m)); }

  // =========================================================
  // MOD CONTOH — perubahan admin disimpan dalam pelayar ini sahaja
  // =========================================================
  var KUNCI = 'sukan_demo_v3';
  var DEMO_KONGSI = [], DEMO_BUANG = {};
  var DEMO_ADMIN = 'DEMO-ADMIN', DEMO_GOD = 'DEMO-GOD';

  function simpan() {
    try {
      var s = { tetapanMata: DEMO.tetapanMata, acara: {}, bracket: DEMO.bracket, liga: DEMO.liga,
        infoGuru: { tutupDaftar: DEMO.info.tutupDaftar || null, masaKumpul: DEMO.info.masaKumpul || null, pakaian: DEMO.info.pakaian } };
      DEMO.acara.forEach(function (a) {
        s.acara[a.no] = { status: a.status, keputusan: a.keputusan, status_keputusan: a.status_keputusan, dikunci: !!a.dikunci, dihantar: a.dihantar || null, mulaPada: a.mulaPada || null };
      });
      localStorage.setItem(KUNCI, JSON.stringify(s));
    } catch (e) { /* storan tidak tersedia */ }
  }
  function pulih() {
    if (!DEMO) return;
    try {
      var s = JSON.parse(localStorage.getItem(KUNCI) || 'null');
      if (!s) return;
      if (s.tetapanMata) DEMO.tetapanMata = s.tetapanMata;
      if (s.bracket) DEMO.bracket = s.bracket;
      if (s.liga) DEMO.liga = s.liga;
      if (s.infoGuru) { DEMO.info.tutupDaftar = s.infoGuru.tutupDaftar; DEMO.info.masaKumpul = s.infoGuru.masaKumpul; if (s.infoGuru.pakaian) DEMO.info.pakaian = s.infoGuru.pakaian; }
      DEMO.acara.forEach(function (a) {
        var o = s.acara && s.acara[a.no];
        if (!o) return;
        a.status = o.status; a.keputusan = o.keputusan; a.status_keputusan = o.status_keputusan;
        a.dikunci = o.dikunci; a.dihantar = o.dihantar; a.mulaPada = o.mulaPada || null;
      });
    } catch (e) { /* abaikan */ }
  }
  pulih();

  // Mod contoh: amaran ditunjuk pada telefon yang sama (tiada pelayan push)
  function amaranContoh(a) {
    if (!('Notification' in window) || Notification.permission !== 'granted' || !navigator.serviceWorker) return 0;
    var s, g;
    try { s = JSON.parse(localStorage.getItem('sukan_amaran_v1') || 'null'); } catch (e) { s = null; }
    try { g = JSON.parse(localStorage.getItem('sukan_amaran_guru_v1') || 'null'); } catch (e) { g = null; }
    var PERMATA = { BIRU: 'SAPPHIRE', KUNING: 'TOPAZ', MERAH: 'RUBY', HIJAU: 'EMERALD' };
    var jan = { L: 'Lelaki', P: 'Perempuan', C: 'Campuran' }[a.jantina] || '';
    var pendek = function (m) { return m.nama.split(/ BIN | BINTI /)[0]; };
    var notis = [];
    if (s && s.hidup) {
      var anak = DEMO.murid.filter(function (m) {
        return m.acara.indexOf(a.no) >= 0 && s.anak.some(function (k) { return k.nama === m.nama && k.kelas === m.kelas; });
      });
      if (anak.length) {
        var rumah = anak[0].rumah, satu = anak.every(function (m) { return m.rumah === rumah; });
        notis.push({ tajuk: ('Sila bersedia: ' + a.nama + ' ' + jan).trim(), tag: 'sedia-' + a.no, url: './index.html#sedia-' + a.no,
          isi: anak.map(pendek).join(' & ') + ', sila lapor di khemah ' + (satu ? PERMATA[rumah] : 'rumah masing-masing') + ' sekarang. Acara ' + a.no + ' (contoh)' });
      }
    }
    if (g && g.hidup && g.rumah) {
      var p = DEMO.murid.filter(function (m) { return m.rumah === g.rumah && m.acara.indexOf(a.no) >= 0; });
      if (p.length) notis.push({ tajuk: ('Kumpul peserta: ' + a.nama + ' ' + jan).trim(), tag: 'guru-' + a.no, url: './guru.html#sedia-' + a.no,
        isi: p.length + ' peserta: ' + p.map(pendek).join(', ') + '. Hantar ke khemah ' + PERMATA[g.rumah] + ' sekarang. Acara ' + a.no + ' (contoh)' });
    }
    if (!notis.length) return 0;
    navigator.serviceWorker.getRegistration('./').then(function (reg) {
      if (!reg) return;
      notis.forEach(function (n) {
        reg.showNotification(n.tajuk, { body: n.isi, tag: n.tag, renotify: true, requireInteraction: true, icon: 'assets/img/ikon-192.png',
          vibrate: [400, 150, 400, 150, 800], data: { url: n.url } });
      });
    });
    return notis.length;
  }

  function cariDemo(no) {
    for (var i = 0; i < DEMO.acara.length; i++) if (String(DEMO.acara[i].no) === String(no)) return DEMO.acara[i];
    return null;
  }
  function kiraSemua(acara, t) {
    var jumlah = {}, sementara = 0;
    RUMAH.forEach(function (r) { jumlah[r] = 0; });
    acara.forEach(function (a) {
      if (!a.keputusan || !a.keputusan.length) return;
      var rasmi = a.status_keputusan === 'RASMI' && !a.dikunci;
      if (!rasmi && !a.dikunci) sementara++;
      var jadual = a.jenis === 'berpasukan' ? t.berpasukan : t.individu;
      a.keputusan.forEach(function (k) {
        k.bonus = k.rekodBaru && !a.tanpaMata && a.jenis !== 'perbarisan' ? Number(t.bonusRekod) || 0 : 0;
        k.mata = (a.jenis === 'perbarisan' ? (Number(k.markah) || 0) : (Number(jadual[k.kedudukan - 1]) || 0)) + k.bonus;
        if (rasmi) jumlah[k.rumah] = (jumlah[k.rumah] || 0) + k.mata;   // hanya keputusan RASMI dikira
      });
    });
    var rumah = RUMAH.map(function (r) { return { id: r, mata: jumlah[r] }; })
      .sort(function (a, b) { return b.mata - a.mata; });
    rumah.forEach(function (r, i) {
      r.kedudukan = (i > 0 && r.mata === rumah[i - 1].mata) ? rumah[i - 1].kedudukan : i + 1;
    });
    return { rumah: rumah, sementara: sementara };
  }
  function muridAwam(m) {
    return { nama: m.nama, kelas: m.kelas, kategori: m.kategori, jantina: m.jantina, rumah: m.rumah, acara: m.acara.slice() };
  }
  function semakAdmin(kod) { return String(kod || '').trim().toUpperCase() === DEMO_ADMIN; }
  var KUNCI_UNDI = 'sukan_undian_v1';
  function bacaUndianDemo() {
    var s = {};
    try { s = JSON.parse(localStorage.getItem(KUNCI_UNDI) || '{}') || {}; } catch (e) { s = {}; }
    s.mod = s.mod === 'undian' ? 'undian' : 'papan'; s.slot = s.slot || {};
    s.senarai = Array.isArray(s.senarai) ? s.senarai : null; s.v = Number(s.v) || 0; s.khas = s.khas || {};
    s.aktif = s.aktif == null ? null : (s.aktif === 'KHEMAH' || s.aktif === 'LORONG' ? s.aktif : Number(s.aktif));
    return s;
  }
  function simpanUndianDemo(s) { s.v = (s.v || 0) + 1; try { localStorage.setItem(KUNCI_UNDI, JSON.stringify(s)); } catch (e) { /* abaikan */ } }
  function undianTV() { var s = bacaUndianDemo(); return { ok: true, mod: s.mod, senarai: s.senarai, aktif: s.aktif, slot: s.slot, khas: s.khas, akhir: s.akhir || null, v: s.v }; }
  function undianInfoDemo() {
    var k = bacaUndianDemo().khas;
    return { khemah: k.KHEMAH && k.KHEMAH.length === 4 ? k.KHEMAH : null, lorong: k.LORONG && k.LORONG.length === 4 ? k.LORONG : null };
  }
  function semakGod(p) { return String(p || '').trim() === DEMO_GOD; }

  // ---- Bracket (sama seperti susunBracket_ dalam Kod.gs) ----
  var KOD_BR = ['SF1', 'SF2', 'T3', 'AKHIR'];
  function kalahBr(m) { var w = window.Sukan.menangBr(m); return !w ? '' : (w === m.a ? m.b : m.a); }
  function susunBracket(mentah) {
    var br = salin(mentah || {}), M = window.Sukan.menangBr;
    KOD_BR.forEach(function (k) { br[k] = br[k] || { a: '', b: '', skorA: '', skorB: '', status: 'akan', pemenang: '', catatan: '' }; br[k].kod = k; });
    br.T3.a = kalahBr(br.SF1); br.T3.b = kalahBr(br.SF2);
    br.AKHIR.a = M(br.SF1); br.AKHIR.b = M(br.SF2);
    var tamat = M(br.AKHIR) && M(br.T3);
    return { perlawanan: KOD_BR.map(function (k) { return br[k]; }),
      kedudukan: tamat ? [M(br.AKHIR), kalahBr(br.AKHIR), M(br.T3), kalahBr(br.T3)] : null,
      live: KOD_BR.some(function (k) { return br[k].status === 'live'; }) };
  }

  // ---- Liga (sama seperti susunLiga_ dalam Kod.gs) ----
  var SUSUNAN_LIGA = [['BIRU', 'KUNING'], ['MERAH', 'HIJAU'], ['BIRU', 'MERAH'], ['KUNING', 'HIJAU'], ['BIRU', 'HIJAU'], ['KUNING', 'MERAH']];
  function sistemLiga(a) { return /CATUR/i.test(a.nama) ? 'catur' : (/BADMINTON/i.test(a.nama) ? 'set' : 'gol'); }
  function pemenangSet(s) { return Math.max(s[0], s[1]) < 21 || s[0] === s[1] ? -1 : (s[0] > s[1] ? 0 : 1); }
  function kiraSet(set) { var n = [0, 0]; (set || []).forEach(function (s) { var w = pemenangSet(s); if (w >= 0) n[w]++; }); return n; }
  function susunLiga(mentah, sistem) {
    var m = mentah || {}, perlawanan = SUSUNAN_LIGA.map(function (p, i) {
      var x = m['G' + (i + 1)] || {};
      var o = { kod: 'G' + (i + 1), a: p[0], b: p[1], skorA: x.skorA == null ? '' : x.skorA, skorB: x.skorB == null ? '' : x.skorB, status: x.status || 'akan' };
      if (sistem === 'set' && o.status !== 'akan') { o.set = x.set || []; o.skorA = kiraSet(o.set)[0]; o.skorB = kiraSet(o.set)[1]; }
      return o;
    });
    var tamat = perlawanan.filter(function (x) { return x.status === 'tamat'; }), kumpul = {}, sesama = {}, putus = m.SERI || [], seri = [];
    function kira(rumah) {
      var o = {};
      rumah.forEach(function (r) { o[r] = { rumah: r, main: 0, menang: 0, seri: 0, kalah: 0, dapat: 0, lepas: 0, kedua: 0, mata: 0 }; });
      tamat.forEach(function (x) {
        if (!o[x.a] || !o[x.b]) return;
        var poin = (x.set || []).reduce(function (n, t) { return n + t[0] - t[1]; }, 0);
        [[x.a, x.skorA, x.skorB, poin], [x.b, x.skorB, x.skorA, -poin]].forEach(function (y) {
          var q = o[y[0]], h = y[1] > y[2] ? 'menang' : (y[1] < y[2] ? 'kalah' : 'seri');
          q.main++; q[h]++; q.dapat += y[1]; q.lepas += y[2]; q.kedua += sistem === 'set' ? y[3] : y[1];
          q.mata += sistem === 'catur' ? y[1] : { menang: 3, seri: 1, kalah: 0 }[h];
        });
      });
      return o;
    }
    var s = kira(RUMAH), bz = function (r) { return s[r].dapat - s[r].lepas; };
    RUMAH.forEach(function (r) { var k = [s[r].mata, bz(r), s[r].kedua].join('|'); (kumpul[k] = kumpul[k] || []).push(r); });
    Object.keys(kumpul).forEach(function (k) { var o = kira(kumpul[k]); kumpul[k].forEach(function (r) { sesama[r] = o[r].mata; }); });
    function beza(x, y) { return s[y].mata - s[x].mata || bz(y) - bz(x) || s[y].kedua - s[x].kedua || sesama[y] - sesama[x]; }
    var susun = RUMAH.slice().sort(function (x, y) { return beza(x, y) || putus.indexOf(x) - putus.indexOf(y) || RUMAH.indexOf(x) - RUMAH.indexOf(y); }), habis = tamat.length === 6;
    if (habis && putus.length !== 4) susun.forEach(function (r, i) {
      if (i && beza(susun[i - 1], r) === 0) { var k = seri[seri.length - 1]; if (k && k.indexOf(susun[i - 1]) >= 0) k.push(r); else seri.push([susun[i - 1], r]); }
    });
    return { sistem: sistem, perlawanan: perlawanan, jadual: susun.map(function (r) { return s[r]; }), live: perlawanan.some(function (x) { return x.status === 'live'; }), kedudukan: habis && !seri.length ? susun : null, seri: seri };
  }

  // Data penuh (admin): semua keputusan termasuk SEMENTARA & ditolak
  function dataPenuh() {
    pulih();
    // Contoh: acara yang sudah berlangsung dalam data contoh diberi masa mula 4 minit lalu (jam detik TV)
    DEMO.acara.forEach(function (a) { if (a.status === 'berlangsung' && !a.mulaPada) a.mulaPada = new Date(Date.now() - 240000).toISOString(); });
    var acara = salin(DEMO.acara);
    acara.forEach(function (a) { if (DEMO.bracket && DEMO.bracket[a.no]) a.bracket = susunBracket(DEMO.bracket[a.no]); });
    acara.forEach(function (a) { if (window.Sukan.liga(a)) a.liga = susunLiga((DEMO.liga || {})[a.no], sistemLiga(a)); });
    var rekod = tandaRekod(acara);   // sebelum kiraSemua: bonus pecah rekod
    var m = kiraSemua(acara, DEMO.tetapanMata);
    return {
      dikemaskini: new Date().toISOString(),
      info: Object.assign(salin(DEMO.info), { undian: undianInfoDemo() }),
      tetapanMata: salin(DEMO.tetapanMata),
      rumah: m.rumah,
      sementara: m.sementara,
      acara: acara,
      peraturan: salin(DEMO.peraturan),
      rekod: rekod
    };
  }
  // ---- Rekod sekolah (sama seperti bandingRekod_/pemecahRekod_ dalam Kod.gs) ----
  function ukuran(s) {
    s = String(s == null ? '' : s).trim().replace(',', '.');
    var m = s.match(/^(\d+)[:.](\d{1,2})[:.](\d+)/);
    if (m) return Number(m[1]) * 60 + Number(m[2]) + Number('0.' + m[3]);
    m = s.match(/^(\d+):(\d+(?:\.\d+)?)/);
    if (m) return Number(m[1]) * 60 + Number(m[2]);
    m = s.match(/\d+(?:\.\d+)?/);
    return m ? Number(m[0]) : NaN;
  }
  function pecahRekod(baru, lama, arah) {
    var b = ukuran(baru), l = ukuran(lama);
    if (isNaN(b) || isNaN(l) || b <= 0) return false;
    if (arah === 'TINGGI') { if (b < 10 && l >= 50) b *= 100; else if (l < 10 && b >= 50) l *= 100; }
    var nisbah = arah === 'TINGGI' ? b / l : l / b;   // lebih 2 kali ganda = salah taip
    return Math.abs(b - l) >= 1e-6 && nisbah > 1 && nisbah <= 2;
  }
  function tandaRekod(acara) {
    return (DEMO.rekod || []).map(function (x) {
      var a = x.no != null ? acara.filter(function (y) { return y.no === x.no; })[0] : null;
      var o = { acara: x.acara, catatan: x.catatan, nama: x.nama, rumah: x.rumah, tahun: x.tahun, baru: null };
      if (!a) return o;
      a.rekod = { catatan: x.catatan, nama: x.nama, rumah: x.rumah, tahun: x.tahun };
      var p = (a.keputusan || []).filter(function (k) { return k.catatan && pecahRekod(k.catatan, x.catatan, x.arah); })
        .sort(function (u, v) { return u.kedudukan - v.kedudukan; })[0];
      if (p) {
        p.rekodBaru = true;
        if (a.status_keputusan === 'RASMI' && !a.dikunci) o.baru = { catatan: p.catatan, nama: a.jenis === 'individu' ? p.nama : 'Pasukan rumah', rumah: p.rumah };
      }
      return o;
    });
  }

  var demo = {
    // Galeri contoh: gambar rekaan (pelbagai saiz potret / landskap)
    galeri: function () {
      var tajuk = ['Larian 100m', 'Juara Lompat Jauh', 'Perbarisan rumah', 'Tarik tali', 'Sorakan penyokong', 'Garisan penamat', 'Penyampaian pingat', ''];
      var asal = tajuk.map(function (t, i) {
        return { id: 'demo:assets/img/contoh/galeri-' + (i + 1) + '.svg', tajuk: t, t: Date.now() - i * 600000 };
      });
      return Promise.resolve({ ada: true, kongsi: true, semak: false, contoh: true, gambar: DEMO_KONGSI.filter(function (g) { return g.lulus; }).concat(asal).filter(function (g) { return !DEMO_BUANG[g.id]; }) });
    },
    bracket: function (kod, o) {
      if (!semakAdmin(kod)) return gagal('Kod admin tidak sah.');
      var a = cariDemo(o.no); if (!a) return gagal('Acara tiada.');
      var kep = a.keputusan && a.keputusan.length, ditolak = kep && a.dikunci, ada = kep && !ditolak;
      var god = function () { if (!semakGod(o.godMaster)) throw new Error(String(o.godMaster || '').trim() ? 'Password God Master salah.' : 'Perlu password God Master.'); };
      DEMO.bracket = DEMO.bracket || {};
      var lama = DEMO.bracket[a.no] || {}, hantar = null;
      try {
        if (o.tindakan === 'padam') { god(); delete DEMO.bracket[a.no]; }
        else if (o.tindakan === 'cipta') {
          var p = [].concat(o.sf1 || [], o.sf2 || []);
          if (p.length !== 4 || p.some(function (x, i) { return RUMAH.indexOf(x) < 0 || p.indexOf(x) !== i; })) throw new Error('Pilih 4 rumah berbeza untuk separuh akhir.');
          if (ada || KOD_BR.some(function (k) { return lama[k] && lama[k].status !== 'akan'; })) god();
          var k0 = function (x, y) { return { a: x, b: y, skorA: '', skorB: '', status: 'akan', pemenang: '', catatan: '' }; };
          DEMO.bracket[a.no] = { SF1: k0(p[0], p[1]), SF2: k0(p[2], p[3]) };
        } else if (o.tindakan === 'skor') {
          if (!lama.SF1) throw new Error('Bracket belum dicipta.');
          if (ada) god();
          var sus = susunBracket(lama), m = sus.perlawanan.filter(function (x) { return x.kod === o.perlawanan; })[0];
          if (!m) throw new Error('Perlawanan tidak sah.');
          if (!m.a || !m.b) throw new Error('Peserta belum diketahui. Tamatkan separuh akhir dahulu.');
          var sebelum = window.Sukan.menangBr(m);
          m.skorA = o.skorA === '' || o.skorA == null ? '' : Number(o.skorA); m.skorB = o.skorB === '' || o.skorB == null ? '' : Number(o.skorB);
          m.status = o.status || m.status; m.catatan = o.catatan == null ? m.catatan : String(o.catatan).slice(0, 40);
          m.pemenang = o.pemenang === m.a || o.pemenang === m.b ? o.pemenang : '';
          if (m.status === 'tamat') {
            if (m.skorA === '' || m.skorB === '') throw new Error('Masukkan skor kedua-dua rumah.');
            if (m.skorA !== m.skorB) m.pemenang = '';
            else if (!m.pemenang) throw new Error('Skor seri: pilih pemenang (cth. penalti) sebelum tamat.');
          }
          var baru = salin(lama); baru[m.kod] = { a: m.a, b: m.b, skorA: m.skorA, skorB: m.skorB, status: m.status, pemenang: m.pemenang, catatan: m.catatan };
          if ((m.kod === 'SF1' || m.kod === 'SF2') && sebelum && window.Sukan.menangBr(m) !== sebelum) {
            var kena = ['T3', 'AKHIR'].filter(function (x) { return lama[x] && lama[x].status !== 'akan'; });
            if (kena.length) { if (!ada) god(); kena.forEach(function (x) { delete baru[x]; }); }
          }
          DEMO.bracket[a.no] = baru;
          if (m.status === 'live' && (a.status === 'akan' || a.status === 'bersedia')) { a.status = 'berlangsung'; a.mulaPada = new Date().toISOString(); }
          var akhir = susunBracket(baru);
          var lamaSusun = kep ? a.keputusan.map(function (k) { return k.rumah; }).join(',') : '';
          if (akhir.kedudukan && (!ada || akhir.kedudukan.join(',') !== lamaSusun)) hantar = akhir;
        } else throw new Error('Tindakan tidak dikenali.');
      } catch (e) { return gagal(e.message); }
      simpan();
      if (!hantar) return Promise.resolve({ ok: true, mesej: 'Disimpan.' });
      var skor = function (k) { var x = hantar.perlawanan.filter(function (y) { return y.kod === k; })[0]; return x.skorA + '-' + x.skorB + (x.catatan ? ' ' + x.catatan : ''); };
      return demo.keputusan(kod, a.no, hantar.kedudukan.map(function (r, i) {
        return { kedudukan: i + 1, rumah: r, catatan: i < 2 ? 'Akhir ' + skor('AKHIR') : 'T3 ' + skor('T3') };
      }), ada ? o.godMaster : '').then(function (r) { return { ok: true, keputusanDihantar: true, mesej: 'Bracket tamat. ' + r.mesej }; });
    },
    liga: function (kod, o) {
      if (!semakAdmin(kod)) return gagal('Kod admin tidak sah.');
      var a = cariDemo(o.no); if (!a) return gagal('Acara tiada.');
      var sistem = sistemLiga(a), ada = a.keputusan && a.keputusan.length && !a.dikunci;
      if (ada && !semakGod(o.godMaster)) return gagal(String(o.godMaster || '').trim() ? 'Password God Master salah.' : 'Perlu password God Master.');
      DEMO.liga = DEMO.liga || {};
      var m = DEMO.liga[a.no] = DEMO.liga[a.no] || {};
      if (o.tindakan === 'seri') m.SERI = o.susunan;
      else {
        if (o.status === 'tamat' && sistem === 'set' && Math.max.apply(null, kiraSet(o.set)) < 2) return gagal('Habiskan Set ' + (kiraSet(o.set)[0] + kiraSet(o.set)[1] + 1) + ' dahulu.');
        var kosong = o.status === 'akan' || (sistem === 'catur' && o.status !== 'tamat');
        m[o.perlawanan] = { skorA: kosong ? '' : Number(o.skorA), skorB: kosong ? '' : Number(o.skorB), status: o.status }; delete m.SERI;
        if (sistem === 'set' && !kosong) m[o.perlawanan] = { set: o.set && o.set.length ? o.set : [[0, 0]], status: o.status };
        if (o.status === 'live' && (a.status === 'akan' || a.status === 'bersedia')) { a.status = 'berlangsung'; a.mulaPada = new Date().toISOString(); }
      }
      simpan();
      var l = susunLiga(m, sistem), lama = ada ? a.keputusan.map(function (k) { return k.rumah; }).join(',') : '';
      if (!l.kedudukan || l.kedudukan.join(',') === lama) return Promise.resolve({ ok: true, mesej: 'Disimpan.' });
      return demo.keputusan(kod, a.no, l.jadual.map(function (q, i) { return { kedudukan: i + 1, rumah: q.rumah, nama: '', catatan: window.Sukan.skorLiga(q.mata) + ' mata liga' }; }), ada ? o.godMaster : '')
        .then(function (r) { return { ok: true, keputusanDihantar: true, mesej: 'Liga tamat. ' + r.mesej }; });
    },
    buangGambar: function (kod, id) {
      if (!semakAdmin(kod)) return gagal('Kod admin tidak sah.');
      DEMO_BUANG[id] = true; return Promise.resolve({ ok: true });
    },
    // Mod contoh: gambar "diluluskan" sendiri selepas 6 saat (sebenar: Sir/AJK tekan Papar di Telegram)
    kongsiGambar: function (o) {
      var g = { id: 'demo:' + o.gambar, tajuk: o.tajuk || '', oleh: o.nama || '', t: Date.now(), lulus: true };
      DEMO_KONGSI.unshift(g);
      return new Promise(function (ok) { setTimeout(function () { ok({ ok: true, menunggu: false }); }, 700); });
    },
    // Data awam (ibu bapa & guru): hanya keputusan RASMI
    awam: function (contoh) {
      var tr = tiraiDemo(), adaPas = false;
      try { adaPas = localStorage.getItem('sukan_pas') === 'demo'; } catch (e) { /* abaikan */ }
      if (contoh || (!tr.buka && !adaPas && !/guru/.test(location.pathname))) {
        return Promise.resolve({ tutup: true, info: { tarikhISO: tr.tarikh || DEMO.info.tarikhISO }, acara: [], rumah: [], laman: tr, ucapan: tr.ucapan === false ? [] : tr.senarai });
      }
      var d = dataPenuh();
      d.tutup = !tr.buka; d.penuh = true;
      d.sementara = 0;
      d.amaran = { kunci: '', contoh: true };
      d.acara.forEach(function (a) {
        if (a.keputusan && (a.status_keputusan !== 'RASMI' || a.dikunci)) a.keputusan = null;
        if (!a.keputusan) { delete a.status_keputusan; delete a.dikunci; delete a.dihantar; }
      });
      return Promise.resolve(d);
    },
    ucap: function (teks) {
      var tr = tiraiDemo(), u = { id: Math.random().toString(36).slice(2, 10), t: Date.now(), s: String(teks).trim().slice(0, 40) };
      if (/bodoh|babi/i.test(u.s)) return gagal('Mari guna ayat yang baik dan bersemangat.');
      tr.senarai = tr.senarai.concat([u]).slice(-40); simpanTirai(tr);
      return Promise.resolve({ ok: true, ucapan: u });
    },
    masukAwam: function (kod) { return semakAdmin(kod) ? Promise.resolve({ ok: true, pas: 'demo' }) : gagal('Kod admin tidak sah.'); },
    tirai: function (kod, o) {
      if (!semakAdmin(kod)) return gagal('Kod admin tidak sah.');
      var tr = tiraiDemo(), m = '';
      if (o.tindakan === 'simpan') { Object.assign(tr, o.tetapan); m = 'Halaman coming soon disimpan.'; }
      if (o.tindakan === 'web') { tr.buka = o.buka; m = tr.buka ? 'Web kini DIBUKA kepada awam.' : 'Web kini DITUTUP. Orang awam nampak halaman coming soon.'; }
      if (o.tindakan === 'padamUcapan') { tr.senarai = tr.senarai.filter(function (u) { return u.id !== o.id; }); m = 'Ucapan dipadam.'; }
      if (o.tindakan === 'kosongUcapan') { tr.senarai = []; m = 'Semua ucapan dipadam.'; }
      simpanTirai(tr);
      return Promise.resolve({ ok: true, mesej: m, pas: 'demo', tetapan: tr, tarikhInfo: DEMO.info.tarikhISO, ucapan: tr.senarai });
    },
    cari: function (q) {
      var hasil = DEMO.murid.filter(function (m) { return padan(m.nama, q); }).slice(0, 5).map(function (m) {
        var o = muridAwam(m);
        o.adikBeradik = !m.keluarga ? [] : DEMO.murid
          .filter(function (x) { return x.keluarga === m.keluarga && x !== m; }).map(muridAwam);
        return o;
      });
      return Promise.resolve({ hasil: hasil });
    },
    guru: function (kod, rumahDiminta) {
      var r = DEMO.kodGuru[String(kod || '').trim().toUpperCase()];
      if (!r || (rumahDiminta && rumahDiminta !== r)) return gagal('Password salah. Semak semula atau hubungi Sir Akmal.');
      var ahli = DEMO.murid.filter(function (m) { return m.rumah === r; }).map(muridAwam)
        .sort(function (a, b) { return a.nama < b.nama ? -1 : 1; });
      // sheetUrl kosong dalam mod contoh; semak = baris dalam Sheet rumah yang belum Sah (contoh)
      return Promise.resolve({ rumah: r, ahli: ahli, semak: 2, sheetUrl: '' });
    },
    admin: function (kod) {
      if (!semakAdmin(kod)) return gagal('Kod admin tidak sah.');
      return Promise.resolve({ murid: DEMO.murid.map(muridAwam), data: dataPenuh() });
    },
    // ---- Undian bracket mesyuarat (contoh: password DEMO-UNDI) ----
    tv: function () { return Promise.resolve(undianTV()); },
    undian: function (kod, kodUndian, o) {
      if (!semakAdmin(kod)) return gagal('Kod admin tidak sah.');
      if (String(kodUndian || '').trim() !== 'DEMO-UNDI') return gagal('Password undian salah.');
      pulih();
      var s = bacaUndianDemo(), cipta = null;
      var bermula = function (no) {
        var a = cariDemo(no), m = (DEMO.bracket || {})[no] || {};
        return KOD_BR.some(function (k) { return m[k] && m[k].status && m[k].status !== 'akan'; }) || !!(a && a.keputusan && a.keputusan.length && !a.dikunci);
      };
      try {
        if (o.tindakan === 'mod') s.mod = o.mod === 'undian' ? 'undian' : 'papan';
        else if (o.tindakan === 'senarai') s.senarai = (o.senarai || []).map(Number);
        else if (o.tindakan === 'aktif') s.aktif = o.no == null || o.no === '' ? null : (o.no === 'KHEMAH' || o.no === 'LORONG' ? o.no : Number(o.no));
        else if (o.tindakan === 'khas') {
          if (o.jenis !== 'KHEMAH' && o.jenis !== 'LORONG') throw new Error('Jenis cabutan tidak sah.');
          var pk = (o.rumah || []).filter(Boolean);
          if (pk.length === 3) pk.push(RUMAH.filter(function (x) { return pk.indexOf(x) < 0; })[0]);
          if (pk.length !== 4 || pk.some(function (x, i) { return RUMAH.indexOf(x) < 0 || pk.indexOf(x) !== i; })) throw new Error('Masukkan 4 rumah berbeza.');
          s.khas[o.jenis] = pk; s.aktif = o.jenis;
          s.akhir = { khas: o.jenis, serentak: true, rumah: pk, masa: new Date().toISOString() };
        } else if (o.tindakan === 'batal' && (o.no === 'KHEMAH' || o.no === 'LORONG')) {
          if (!s.khas[o.no]) throw new Error('Tiada cabutan untuk dibatalkan.');
          delete s.khas[o.no]; s.akhir = null;
        }
        else if (o.tindakan === 'slot') {
          var no = Number(o.no), cur = (s.slot[no] || []).slice(), r = o.rumah;
          if (RUMAH.indexOf(r) < 0) throw new Error('Rumah tidak sah.');
          if (cur.length >= 4) throw new Error('Undian acara ini sudah lengkap.');
          if (cur.indexOf(r) >= 0) throw new Error('Rumah ini sudah dicabut untuk acara ini.');
          if (bermula(no)) throw new Error('Bracket acara ini sudah bermula. Ubah di tab Bracket (God Master).');
          cur.push(r);
          var auto = '';
          if (cur.length === 3) { auto = RUMAH.filter(function (x) { return cur.indexOf(x) < 0; })[0]; cur.push(auto); }
          s.slot[no] = cur; s.aktif = no;
          s.akhir = { no: no, i: cur.length - (auto ? 2 : 1), rumah: r, auto: auto, masa: new Date().toISOString() };
          if (cur.length === 4) cipta = { no: no, sf1: cur.slice(0, 2), sf2: cur.slice(2) };
        } else if (o.tindakan === 'serentak') {
          var ns = Number(o.no), p = (o.rumah || []).filter(Boolean);
          if (p.length === 3) p.push(RUMAH.filter(function (x) { return p.indexOf(x) < 0; })[0]);
          if (p.length !== 4 || p.some(function (x, i) { return RUMAH.indexOf(x) < 0 || p.indexOf(x) !== i; })) throw new Error('Masukkan 4 rumah berbeza.');
          if (bermula(ns)) throw new Error('Bracket acara ini sudah bermula. Ubah di tab Bracket (God Master).');
          s.slot[ns] = p; s.aktif = ns;
          s.akhir = { no: ns, serentak: true, rumah: p, masa: new Date().toISOString() };
          cipta = { no: ns, sf1: p.slice(0, 2), sf2: p.slice(2) };
        } else if (o.tindakan === 'batal') {
          var nb = Number(o.no), c = (s.slot[nb] || []).slice();
          if (!c.length) throw new Error('Tiada undian untuk dibatalkan.');
          if (c.length === 4) {
            if (bermula(nb)) throw new Error('Bracket acara ini sudah bermula. Ubah di tab Bracket (God Master).');
            c.splice(o.semua ? 0 : 2); if (DEMO.bracket) delete DEMO.bracket[nb]; simpan();
          } else if (o.semua) c.length = 0;
          else c.pop();
          s.slot[nb] = c; s.akhir = null;
        } else if (o.tindakan !== 'masuk') throw new Error('Tindakan tidak dikenali.');
      } catch (e) { return gagal(e.message); }
      if (o.tindakan !== 'masuk') simpanUndianDemo(s);
      var lepas = cipta ? demo.bracket(kod, { no: cipta.no, tindakan: 'cipta', sf1: cipta.sf1, sf2: cipta.sf2 }) : Promise.resolve();
      return lepas.then(function () { return Object.assign(undianTV(), { mesej: cipta ? 'Undian lengkap. Bracket disimpan.' : 'Disimpan.' }); });
    },
    statusAcara: function (kod, no, status) {
      if (!semakAdmin(kod)) return gagal('Kod admin tidak sah.');
      var a = cariDemo(no); if (!a) return gagal('Acara tiada.');
      if (status === 'berlangsung') DEMO.acara.forEach(function (x) { if (x.status === 'berlangsung' && x !== a) x.status = x.keputusan ? 'selesai' : 'akan'; });
      var baru = a.status !== status;
      a.status = status;
      if (status === 'berlangsung' && baru) a.mulaPada = new Date().toISOString();
      // Auto bersedia: acara seterusnya dalam jadual (sama seperti server, lalai 1 acara)
      var auto = [];
      if (status === 'berlangsung' && baru) {
        var susun = DEMO.acara.slice().sort(function (x, y) { return String(x.masa || '99').localeCompare(String(y.masa || '99')) || x.no - y.no; });
        var i = susun.indexOf(a);
        auto = susun.slice(i + 1).filter(function (x) { return !x.keputusan && (x.status === 'akan' || x.status === 'bersedia'); }).slice(0, 1)
          .filter(function (x) { return x.status === 'akan'; });
        auto.forEach(function (x) { x.status = 'bersedia'; });
      }
      simpan();
      var amaran = (status === 'bersedia' && baru ? amaranContoh(a) : 0) + auto.reduce(function (n, x) { return n + amaranContoh(x); }, 0);
      return Promise.resolve({ ok: true, amaran: amaran, autoSedia: auto.map(function (x) { return { no: x.no, tajuk: x.nama }; }) });
    },
    langgan: function (sub, anak) {
      if (!anak || !anak.length) return gagal('Pilih sekurang-kurangnya seorang anak.');
      return Promise.resolve({ ok: true, anak: anak.map(function (k) { return k.nama; }) });
    },
    hentiLanggan: function () { return Promise.resolve({ ok: true }); },
    langganGuru: function (sub, kod) {
      var r = DEMO.kodGuru[String(kod || '').trim().toUpperCase()];
      if (!r) return gagal('Password guru tidak sah. Log masuk semula.');
      return Promise.resolve({ ok: true, rumah: r });
    },
    // Mod contoh: amaran ujian ditunjuk terus pada telefon ini
    ujiAmaran: function () {
      var s; try { s = JSON.parse(localStorage.getItem('sukan_amaran_v1') || 'null'); } catch (e) { s = null; }
      if (!s || !s.hidup || !navigator.serviceWorker) return gagal('Amaran belum hidup di telefon ini. Hidupkan amaran dahulu.');
      return navigator.serviceWorker.getRegistration('./').then(function (reg) {
        if (!reg) throw new Error('Amaran belum hidup di telefon ini. Hidupkan amaran dahulu.');
        return reg.showNotification('Ujian amaran Hari Sukan', {
          body: 'Jika telefon berbunyi, amaran sudah sedia untuk ' + s.anak.map(function (k) { return k.nama.split(/ BIN | BINTI /)[0]; }).join(' & ') + '. Tiada tindakan lain diperlukan. (contoh)',
          tag: 'uji', renotify: true, icon: 'assets/img/ikon-192.png', vibrate: [400, 150, 400, 150, 800], data: { url: './index.html#utama' }
        });
      }).then(function () { return { ok: true }; });
    },
    keputusan: function (kod, no, baris, godMaster) {
      if (!semakAdmin(kod)) return gagal('Kod admin tidak sah.');
      var a = cariDemo(no); if (!a) return gagal('Acara tiada.');
      var semula = !!(a.keputusan && a.keputusan.length && a.dikunci);   // ditolak → hantar semula tanpa God Master
      var pinda = a.keputusan && a.keputusan.length && !semula;
      if (pinda && !semakGod(godMaster)) return gagal('Keputusan acara ini sudah dihantar. Perlu password God Master untuk pinda.');
      a.keputusan = baris.map(function (b) { return { kedudukan: b.kedudukan, rumah: b.rumah, nama: b.nama || '', catatan: b.catatan || '' }; });
      a.status = 'selesai';
      a.dikunci = false;
      if (pinda) { a.status_keputusan = 'RASMI'; a.dihantar = null; }
      else { a.status_keputusan = 'SEMENTARA'; a.dihantar = new Date().toISOString(); }
      simpan();
      return Promise.resolve({ ok: true, mesej: pinda ? 'Keputusan dipinda dan terus RASMI (God Master).' : (semula ? 'Keputusan yang dibetulkan dihantar semula kepada Sir Akmal di Telegram (SEMENTARA). Auto RASMI selepas 30 minit jika tiada tindakan.' : 'Keputusan SEMENTARA dihantar kepada Sir Akmal di Telegram. Auto RASMI selepas 30 minit jika tiada tindakan.') });
    },
    padamKeputusan: function (kod, no, godMaster) {
      if (!semakAdmin(kod)) return gagal('Kod admin tidak sah.');
      if (!semakGod(godMaster)) return gagal('Password God Master salah.');
      var a = cariDemo(no); if (!a) return gagal('Acara tiada.');
      if (!a.keputusan || !a.keputusan.length) return gagal('Acara ini belum ada keputusan.');
      a.keputusan = []; a.status = 'akan'; a.dikunci = false; a.dihantar = null; a.status_keputusan = null;
      simpan();
      return Promise.resolve({ ok: true, mesej: 'Keputusan Acara ' + no + ' dipadam. Markah dikira semula dan acara kembali "akan datang".' });
    },
    perbarisan: function (kod, godMaster, markah) {
      if (!semakAdmin(kod)) return gagal('Kod admin tidak sah.');
      if (!semakGod(godMaster)) return gagal('Password God Master salah.');
      var a = DEMO.acara.filter(function (x) { return x.jenis === 'perbarisan'; })[0];
      if (!a) return gagal('Acara perbarisan tiada.');
      var penuh = DEMO.tetapanMata.perbarisanPenuh || 200;
      var baris = RUMAH.map(function (r) { return { rumah: r, markah: Math.max(0, Math.min(penuh, Number(markah[r]) || 0)) }; })
        .sort(function (x, y) { return y.markah - x.markah; });
      a.keputusan = baris.map(function (b, i) { return { kedudukan: i + 1, rumah: b.rumah, nama: '', catatan: b.markah + '/' + penuh, markah: b.markah }; });
      a.status = 'selesai'; a.status_keputusan = 'RASMI'; a.dikunci = false; a.dihantar = null;
      simpan();
      return Promise.resolve({ ok: true, mesej: 'Markah perbarisan disimpan dan masuk ke jumlah mata.' });
    },
    tetapanMata: function (kod, godMaster, t) {
      if (!semakAdmin(kod)) return gagal('Kod admin tidak sah.');
      if (!semakGod(godMaster)) return gagal('Password God Master salah.');
      DEMO.tetapanMata = t; simpan();
      return Promise.resolve({ ok: true, mesej: 'Nilai mata dikemas kini. Semua markah dikira semula.' });
    },
    infoGuru: function (kod, o) {
      if (!semakAdmin(kod)) return gagal('Kod admin tidak sah.');
      if (o.tutupDaftar && !/^\d{4}-\d{2}-\d{2}$/.test(o.tutupDaftar)) return gagal('Tarikh tutup pendaftaran tidak sah.');
      DEMO.info.tutupDaftar = o.tutupDaftar || null; DEMO.info.masaKumpul = o.masaKumpul || null;
      DEMO.info.pakaian = { BIRU: o.pakaian.BIRU || null, KUNING: o.pakaian.KUNING || null, MERAH: o.pakaian.MERAH || null, HIJAU: o.pakaian.HIJAU || null };
      simpan();
      return Promise.resolve({ ok: true, mesej: 'Info untuk guru disimpan.' });
    },
    kodEmel: function (kod, rumah, emel) {
      if (!semakAdmin(kod)) return gagal('Kod admin tidak sah.');
      return Promise.resolve({ ok: true, emel: emel });   // mod contoh: tiada emel dihantar
    },
    kodLihat: function (kod) {
      if (!semakAdmin(kod)) return gagal('Kod admin tidak sah.');
      return Promise.resolve({ ok: true, password: Object.assign({ BIRU: 'contoh-biru', KUNING: 'contoh-kuning', MERAH: 'contoh-merah', HIJAU: 'contoh-hijau' }, DEMO.kodNilai) });
    },
    kodStatus: function (kod) {
      if (!semakAdmin(kod)) return gagal('Kod admin tidak sah.');
      var k = DEMO.kodSet || { BIRU: true, KUNING: true, MERAH: true, HIJAU: true, UNDIAN: true };
      return Promise.resolve({ ok: true, kod: k });
    },
    tetapKod: function (kod, godMaster, baru) {
      if (!semakAdmin(kod)) return gagal('Kod admin tidak sah.');
      if (!semakGod(godMaster)) return gagal('Password God Master salah.');
      var k = DEMO.kodSet || (DEMO.kodSet = { BIRU: true, KUNING: true, MERAH: true, HIJAU: true, UNDIAN: true }), ada = false;
      Object.keys(baru).forEach(function (r) { if (String(baru[r] || '').trim()) { k[r] = true; ada = true; if (r !== 'UNDIAN') (DEMO.kodNilai = DEMO.kodNilai || {})[r] = baru[r]; } });
      if (!ada) return gagal('Tiada password baharu diisi.');
      return Promise.resolve({ ok: true, kod: k, mesej: 'Password disimpan (mod contoh: tidak benar-benar ditukar).' });
    },
    // Hanya untuk mod contoh: meniru butang Lulus/Gagal di Telegram Sir Akmal
    simulasiTelegram: function (no, tindakan) {
      var a = cariDemo(no); if (!a) return gagal('Acara tiada.');
      if (tindakan === 'LULUS') { a.status_keputusan = 'RASMI'; a.dikunci = false; a.dihantar = null; }
      if (tindakan === 'GAGAL') { a.dikunci = true; a.dihantar = null; }
      simpan();
      return Promise.resolve({ ok: true });
    },
    resetContoh: function () { try { localStorage.removeItem(KUNCI); localStorage.removeItem(KUNCI_UNDI); } catch (e) { /* abaikan */ } location.reload(); }
  };

  function tiraiDemo() {
    try { var t = JSON.parse(localStorage.getItem('sukan_demo_tirai')); if (t) return t; } catch (e) { /* abaikan */ }
    return { buka: false, tajuk: '', sub: '', ayat: '', tarikh: '', muzik: '', ucapan: true, tapis: '',
      senarai: ['Semangat! 🔥', 'Go Ruby ❤️', 'Tak sabar nak lari!', 'Go Sapphire 💙', 'Jumpa di padang', 'Go Emerald 💚', 'Topaz juara 💛', 'Good luck everyone'].map(function (s, i) { return { id: 'd' + i, t: Date.now() - (20 - i) * 60000, s: s }; }) };
  }
  function simpanTirai(t) { try { localStorage.setItem('sukan_demo_tirai', JSON.stringify(t)); } catch (e) { /* abaikan */ } }

  // =========================================================
  // MOD SEBENAR — Apps Script Web App
  // =========================================================
  function jawapan(r) {
    if (!r.ok) throw new Error('Rangkaian bermasalah (' + r.status + ')');
    return r.json().then(function (d) { if (d && d.ralat) throw new Error(d.ralat); return d; });
  }
  function get(params) {
    var qs = Object.keys(params).map(function (k) { return k + '=' + encodeURIComponent(params[k]); }).join('&');
    return fetch(URL_API + (URL_API.indexOf('?') >= 0 ? '&' : '?') + qs, { cache: 'no-store' }).then(jawapan);
  }
  // ID rawak telefon ini (untuk had hantar gambar setiap telefon; bukan data peribadi)
  function peranti() {
    try {
      var p = localStorage.getItem('sukan_peranti');
      if (!p) { p = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem('sukan_peranti', p); }
      return p;
    } catch (e) { return ''; }
  }
  // Pas baca sahaja semasa web ditutup (halaman coming soon). Halaman guru menetapkannya sendiri melalui API.pas.
  function pas() {
    if (window.SukanAPI && window.SukanAPI.pas) return window.SukanAPI.pas;
    if (/guru/.test(location.pathname)) return '';
    try { return localStorage.getItem('sukan_pas') || ''; } catch (e) { return ''; }
  }
  function bersama(o) { var p = pas(); if (p) o.pas = p; return o; }
  function post(body) {
    // text/plain supaya tiada "preflight" CORS dengan Apps Script
    return fetch(URL_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) }).then(jawapan);
  }
  var sebenar = {
    awam: function (contoh) { return get(contoh ? { action: 'awam', tirai: 1 } : bersama({ action: 'awam' })); },
    cari: function (q) { return get(bersama({ action: 'cari', q: q })); },
    ucap: function (teks) { return post({ action: 'ucap', teks: teks, alat: peranti() }); },
    masukAwam: function (kod) { return post({ action: 'masukAwam', kod: kod }); },
    tirai: function (kod, o) { return post(Object.assign({ action: 'tirai', kod: kod }, o)); },
    galeri: function () { return get({ action: 'galeri' }); },
    kongsiGambar: function (o) { return post({ action: 'kongsiGambar', gambar: o.gambar, nama: o.nama || '', tajuk: o.tajuk || '', peranti: peranti() }); },
    liga: function (kod, o) { return post(Object.assign({ action: 'liga', kod: kod }, o)); },
    pengadil: function (siapa, o) { return post(Object.assign({ action: 'pengadil' }, siapa, o)); },
    pengadilAdmin: function (kod, o) { return post(Object.assign({ action: 'pengadilAdmin', kod: kod }, o)); },
    bracket: function (kod, o) { return post(Object.assign({ action: 'bracket', kod: kod }, o)); },
    tv: function () { return get(bersama({ action: 'tv', t: Date.now() })); },
    undian: function (kod, kodUndian, o) { return post(Object.assign({ action: 'undian', kod: kod, kodUndian: kodUndian }, o)); },
    buangGambar: function (kod, id) { return post({ action: 'buangGambar', kod: kod, id: id }); },
    guru: function (kod, rumah) { return post({ action: 'guru', kod: kod, rumah: rumah || '' }); },
    admin: function (kod) { return post({ action: 'admin', kod: kod }); },
    statusAcara: function (kod, no, status) { return post({ action: 'statusAcara', kod: kod, no: no, status: status }); },
    keputusan: function (kod, no, baris, godMaster) { return post({ action: 'keputusan', kod: kod, no: no, keputusan: baris, godMaster: godMaster || '' }); },
    padamKeputusan: function (kod, no, godMaster) { return post({ action: 'padamKeputusan', kod: kod, no: no, godMaster: godMaster || '' }); },
    perbarisan: function (kod, godMaster, markah) { return post({ action: 'perbarisan', kod: kod, godMaster: godMaster, markah: markah }); },
    infoGuru: function (kod, o) { return post({ action: 'infoGuru', kod: kod, info: o }); },
    kodEmel: function (kod, rumah, emel) { return post({ action: 'kodEmel', kod: kod, rumah: rumah, emel: emel }); },
    kodLihat: function (kod) { return post({ action: 'kodLihat', kod: kod }); },
    kodStatus: function (kod) { return post({ action: 'kodStatus', kod: kod }); },
    tetapKod: function (kod, godMaster, baru) { return post({ action: 'tetapKod', kod: kod, godMaster: godMaster, kodBaru: baru }); },
    tetapanMata: function (kod, godMaster, t) { return post({ action: 'tetapanMata', kod: kod, godMaster: godMaster, tetapan: t }); },
    langgan: function (sub, anak) { return post({ action: 'langgan', sub: { endpoint: sub.endpoint }, anak: anak }); },
    hentiLanggan: function (endpoint, jenis) { return post({ action: 'hentiLanggan', endpoint: endpoint, jenis: jenis || '' }); },
    langganGuru: function (sub, kod) { return post({ action: 'langgan', jenis: 'guru', sub: { endpoint: sub.endpoint }, kod: kod }); },
    ujiAmaran: function (endpoint) { return post({ action: 'ujiAmaran', endpoint: endpoint }); },
    // Sijil pencapaian
    sijil: function (t) { return get({ action: 'sijil', s: t }); },
    lulusMasuk: function (p, kata) { return post({ action: 'lulusMasuk', peranan: p, kata: kata }); },
    lulusAktif: function (p, kodSekali, kata) { return post({ action: 'lulusAktif', peranan: p, kodSekali: kodSekali, kata: kata }); },
    lulusData: function (sesi) { return post({ action: 'lulusData', sesi: sesi }); },
    lulusTtd: function (sesi, ttd, nama) { return post({ action: 'lulusTtd', sesi: sesi, ttd: ttd, nama: nama }); },
    lulusPutus: function (sesi, tindakan, t, sebab, ttd) { return post({ action: 'lulusPutus', sesi: sesi, tindakan: tindakan, t: t, sebab: sebab || '', ttd: ttd || '' }); },
    // Olahragawan & Olahragawati (sulit: admin dan Penyelaras Sukan sahaja)
    tokohAdmin: function (kod) { return post({ action: 'tokohAdmin', kod: kod }); },
    tokohPilih: function (kod, kata, pilih, ttd) { return post({ action: 'tokohPilih', kod: kod, kata: kata, pilih: pilih, ttd: ttd }); },
    tokohBatal: function (kod, god, k) { return post({ action: 'tokohBatal', kod: kod, godMaster: god, kumpulan: k }); },
    tokohNotis: function (kod, k, ulang) { return post({ action: 'tokohNotis', kod: kod, kumpulan: k, ulang: !!ulang }); },
    tokohPutus: function (sesi, tindakan, pilih, sebab, ttd) { return post({ action: 'tokohPutus', sesi: sesi, tindakan: tindakan, pilih: pilih, sebab: sebab || '', ttd: ttd || '' }); },
    lulusKeputusan: function (sesi, k, tindakan) { return post({ action: 'lulusKeputusan', sesi: sesi, no: k.no, perlawanan: k.perlawanan, cap: k.cap, tindakan: tindakan }); },
    sijilFail: function (siapa, t, pdf) { return post(Object.assign({ action: 'sijilFail', t: t, pdf: pdf }, siapa)); },
    sijilAdmin: function (kod) { return post({ action: 'sijilAdmin', kod: kod }); },
    sijilJana: function (kod, no) { return post({ action: 'sijilJana', kod: kod, no: no }); },
    sijilKoko: function (kod, t) { return post({ action: 'sijilKoko', kod: kod, t: t }); },
    sijilTetap: function (kod, god, tarikh) { return post({ action: 'sijilTetap', kod: kod, godMaster: god, tarikh: tarikh }); },
    lulusKod: function (kod, god, p) { return post({ action: 'lulusKod', kod: kod, godMaster: god, peranan: p }); },
    lulusEmel: function (kod, p, kodSekali, emel) { return post({ action: 'lulusEmel', kod: kod, peranan: p, kodSekali: kodSekali, emel: emel }); }
  };
  // Mod contoh: sijil dan ruang pengadil perlukan pelayan (kelulusan & tandatangan)
  Object.keys(sebenar).forEach(function (k) { if (!demo[k]) demo[k] = function () { return gagal('Bahagian ini tidak tersedia dalam mod contoh.'); }; });

  window.SukanAPI = URL_API ? sebenar : demo;
  window.SukanAPI.demo = !URL_API;
  window.SukanAPI.norm = norm;
})();
