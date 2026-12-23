/* PDF senarai untuk guru rumah (A4 potret, teks sebenar, dijana dalam pelayar):
   SenaraiPDF.murid   = semua murid rumah ikut kelas
   SenaraiPDF.peserta = peserta rumah ikut acara
   Bahasa ikut butang EN | BM. Tiada data dihantar ke mana-mana. */
(function () {
  'use strict';
  var S = window.Sukan;
  var L = 595.28, T = 841.89, TEPI = 40, BAWAH = 48;
  // Lebar huruf Helvetica / Helvetica-Bold (kod 32–126), per 1000
  var LEBAR = {
    F1: [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584],
    F2: [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584]
  };
  var GANTI = { '\u2013': '\x96', '\u2014': '\x97', '\u2018': '\x91', '\u2019': '\x92', '\u201C': '\x93', '\u201D': '\x94', '\u2022': '\x95', '\u2026': '\x85' };

  function t(s) { return window.SukanBahasa ? window.SukanBahasa.t(s) : s; }
  // Unicode → WinAnsi; huruf luar set itu dipermudah (ā → a) atau jadi "?"
  function ansi(s) {
    return String(s == null ? '' : s).replace(/[^\x20-\x7E]/g, function (c) {
      if (GANTI[c]) return GANTI[c];
      if (c >= '\xA0' && c <= '\xFF') return c;
      if (/\s/.test(c)) return ' ';
      var d = c.normalize ? c.normalize('NFKD').replace(/[^\x20-\x7E]/g, '') : '';
      return d || (/[\u0300-\u036F\uD800-\uDFFF]/.test(c) ? '' : '?');
    });
  }
  function lebar(s, f, z) {
    var n = 0;
    for (var i = 0; i < s.length; i++) n += LEBAR[f][s.charCodeAt(i) - 32] || (s.charCodeAt(i) === 183 ? 278 : 556);
    return n * z / 1000;
  }
  function balut(s, f, z, w) {
    var out = [], b = '';
    ansi(s).split(' ').forEach(function (p) {
      var c = b ? b + ' ' + p : p;
      if (b && lebar(c, f, z) > w) { out.push(b); b = p; } else b = c;
    });
    out.push(b);
    return out;
  }
  function rgb(hex) { return [1, 3, 5].map(function (i) { return (parseInt(hex.substr(i, 2), 16) / 255).toFixed(3); }).join(' '); }

  // Logo rumah (SVG) → JPEG berlatar warna kepala; jika gagal, PDF tetap siap tanpa logo
  function logoJPEG(h) {
    return new Promise(function (ok) {
      var im = new Image();
      im.onload = function () {
        try {
          var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 240;
          x.fillStyle = h.gelap; x.fillRect(0, 0, 240, 240); x.drawImage(im, 0, 0, 240, 240);
          ok(atob(c.toDataURL('image/jpeg', 0.92).split(',')[1]));
        } catch (e) { ok(''); }
      };
      im.onerror = function () { ok(''); };
      im.src = h.logo;
    });
  }

  /* Dokumen: menyusun baris ke muka surat. o: { h, tajuk, info[] , lajur[] } */
  function Dok(o) {
    this.o = o; this.hal = []; this.y = 0; this.baru();
  }
  Dok.prototype = {
    tulis: function (x, y, s, f, z, warna, kanan) {
      s = ansi(s);
      if (kanan) x -= lebar(s, f, z);
      this.c.push('BT /' + f + ' ' + z + ' Tf ' + rgb(warna) + ' rg ' + x.toFixed(2) + ' ' + y.toFixed(2) + ' Td (' + s.replace(/[\\()]/g, '\\$&') + ') Tj ET');
    },
    kotak: function (x, y, w, h, warna) { this.c.push(rgb(warna) + ' rg ' + [x, y, w, h].map(function (n) { return n.toFixed(2); }).join(' ') + ' re f'); },
    baru: function () {
      var o = this.o, me = this, pertama = !this.hal.length, tinggi = pertama ? 86 : 44;
      this.c = []; this.hal.push(this.c);
      this.kotak(0, T - tinggi, L, tinggi, o.h.gelap);
      this.kotak(0, T - tinggi - 4, L, 4, o.h.utama);
      if (pertama) {
        if (o.logo) this.c.push('q 58 0 0 58 ' + TEPI + ' ' + (T - 72) + ' cm /I Do Q');
        var x = TEPI + (o.logo ? 72 : 0);
        this.tulis(x, T - 40, o.h.permata + ' · ' + t('Rumah ' + o.h.warna), 'F2', 20, '#FFFFFF');
        this.tulis(x, T - 60, o.tajuk + ' · ' + t('Hari Sukan 2027'), 'F1', 11.5, '#FFFFFF');
        this.y = T - tinggi - 24;
        o.info.forEach(function (s) {
          balut(s, 'F1', 10, L - 2 * TEPI).forEach(function (b) { me.tulis(TEPI, me.y, b, 'F1', 10, '#333A48'); me.y -= 14; });
        });
        this.y -= 4;
      } else {
        this.tulis(TEPI, T - 27, o.h.permata + ' · ' + o.tajuk, 'F2', 12, '#FFFFFF');
        this.y = T - tinggi - 18;
      }
      if (o.lajur) {
        this.y -= 6;
        o.lajur.forEach(function (l) { me.tulis(l.x, me.y, l.t, 'F2', 9, '#5B6472'); });
        this.y -= 6;
      }
    },
    muat: function (n) { if (this.y - n < BAWAH) { this.baru(); return true; } return false; },
    kumpulan: function (kiri, kanan, perlu) {
      this.muat(24 + (perlu || 18));
      this.y -= 24;
      this.kotak(TEPI, this.y, L - 2 * TEPI, 19, this.o.h.latar);
      this.tulis(TEPI + 6, this.y + 6, kiri, 'F2', 10, this.o.h.gelap);
      if (kanan) this.tulis(L - TEPI - 6, this.y + 6, kanan, 'F1', 9, this.o.h.gelap, true);
    },
    /* sel: [teks, …] ikut lajur; teks panjang dibalut, tidak dipotong */
    baris: function (sel, lajur) {
      var me = this, b = sel.map(function (s, i) { return balut(s, 'F1', 10, lajur[i].w); });
      var n = Math.max.apply(null, b.map(function (x) { return x.length; })), tg = 5 + n * 12;
      this.muat(tg);
      b.forEach(function (l, i) { l.forEach(function (s, k) { me.tulis(lajur[i].x, me.y - 12 - k * 12, s, 'F1', 10, '#15161A'); }); });
      this.y -= tg;
      this.kotak(TEPI, this.y, L - 2 * TEPI, 0.5, '#DDE2EA');
    },
    siap: function () {
      var me = this, j = this.hal.length, kini = new Date();
      var cap = t('Dicetak ' + S.tarikhPapar(S.hariIni()) + ', ' + S.masaPapar(kini.getHours() + ':' + ('0' + kini.getMinutes()).slice(-2)));
      this.hal.forEach(function (c, i) {
        me.c = c;
        me.tulis(TEPI, 26, 'Sekolah Tinta · ' + cap, 'F1', 8, '#6B7280');
        me.tulis(L - TEPI, 26, t('Muka ' + (i + 1) + ' / ' + j), 'F1', 8, '#6B7280', true);
      });
      return binaPDF(this.hal.map(function (c) { return c.join('\n'); }), this.o.logo);
    }
  };

  function binaPDF(hal, logo) {
    var d = '%PDF-1.4\n', xref = [];
    function obj(no, isi, strim) {
      xref[no] = d.length;
      d += no + ' 0 obj\n' + (strim == null ? isi : '<<' + isi + '/Length ' + strim.length + '>>\nstream\n' + strim + '\nendstream') + '\nendobj\n';
    }
    obj(1, '<</Type/Catalog/Pages 2 0 R>>');
    obj(2, '<</Type/Pages/Count ' + hal.length + '/Kids[' + hal.map(function (x, i) { return (6 + i * 2) + ' 0 R'; }).join(' ') + ']>>');
    obj(3, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>');
    obj(4, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>');
    if (logo) obj(5, '/Type/XObject/Subtype/Image/Width 240/Height 240/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode', logo);
    else obj(5, 'null');
    hal.forEach(function (c, i) {
      obj(6 + i * 2, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 ' + L + ' ' + T + ']/Resources<</Font<</F1 3 0 R/F2 4 0 R>>' +
        (logo ? '/XObject<</I 5 0 R>>' : '') + '>>/Contents ' + (7 + i * 2) + ' 0 R>>');
      obj(7 + i * 2, '', c);
    });
    var mula = d.length;
    d += 'xref\n0 ' + xref.length + '\n0000000000 65535 f \n' + xref.slice(1).map(function (x) { return ('000000000' + x).slice(-10) + ' 00000 n \n'; }).join('') +
      'trailer\n<</Size ' + xref.length + '/Root 1 0 R>>\nstartxref\n' + mula + '\n%%EOF';
    var a = new Uint8Array(d.length);
    for (var i = 0; i < d.length; i++) a[i] = d.charCodeAt(i);
    return new Blob([a], { type: 'application/pdf' });
  }

  function barisGuru(id, data) {
    var l = ((data.info || {}).guru || {})[id] || [];
    var k = l.filter(function (g) { return S.pecahJawatan(g).ketua; }), lain = l.filter(function (g) { return k.indexOf(g) < 0; });
    function nama(x) { return x.map(function (g) { return g.nama; }).join(', '); }
    return (k.length ? [t('Ketua rumah') + ': ' + nama(k)] : []).concat(lain.length ? [t('Guru rumah') + ': ' + nama(lain)] : []);
  }
  var KAT = ['LT', 'A', 'B', 'C', 'D'];
  function ikutKelas(a, b) {
    return KAT.indexOf(a.kategori) - KAT.indexOf(b.kategori) || String(a.kelas).localeCompare(String(b.kelas)) || a.nama.localeCompare(b.nama);
  }
  function jantina(m) { return t(S.JAN[m.jantina] || m.jantina).charAt(0); }
  function fail(blob, tajuk, h) { return { blob: blob, nama: (tajuk + ' ' + h.permata + ' 2027.pdf').replace(/[^\w .-]+/g, ' ') }; }

  function murid(id, ahli, data) {
    var h = S.rumah(id), tajuk = t('Senarai murid rumah sukan'), list = ahli.slice().sort(ikutKelas);
    var nL = list.filter(function (m) { return m.jantina === 'L'; }).length;
    var lajur = [{ t: t('Bil.'), x: TEPI + 6, w: 26 }, { t: t('Nama'), x: TEPI + 36, w: 310 }, { t: t('L/P'), x: TEPI + 356, w: 26 }, { t: t('Acara'), x: TEPI + 392, w: 118 }];
    return logoJPEG(h).then(function (logo) {
      var d = new Dok({ h: h, logo: logo, tajuk: tajuk, lajur: lajur,
        info: barisGuru(id, data).concat([t('Jumlah') + ': ' + t(list.length + ' murid') + ' (' + t('Lelaki') + ' ' + nL + ', ' + t('Perempuan') + ' ' + (list.length - nL) + ')']) });
      var kelas = null, n = 0;
      list.forEach(function (m) {
        var kunci = m.kategori + '|' + m.kelas;
        if (kunci !== kelas) {
          kelas = kunci;
          d.kumpulan(m.kelas === m.kategori ? m.kelas : m.kelas + ' · ' + t(S.katPendek(m.kategori)),
            t(list.filter(function (x) { return x.kategori + '|' + x.kelas === kunci; }).length + ' murid'));
        }
        d.baris([String(++n), m.nama, jantina(m), m.acara.length ? m.acara.slice().sort(function (a, b) { return a - b; }).map(function (x) { return '#' + x; }).join(', ') : '-'], lajur);
      });
      return fail(d.siap(), tajuk, h);
    });
  }

  function peserta(id, ahli, data) {
    var h = S.rumah(id), tajuk = t('Senarai peserta sukan');
    var acara = (data.acara || []).filter(function (a) { return a.jenis !== 'perbarisan' && !a.tanpaMata; }).slice().sort(function (a, b) { return a.no - b.no; });
    var lajur = [{ x: TEPI + 6, w: 26 }, { x: TEPI + 36, w: 330 }, { x: TEPI + 380, w: 130 }];
    var ikut = acara.map(function (a) { return { a: a, p: ahli.filter(function (m) { return m.acara.indexOf(a.no) >= 0; }).sort(ikutKelas) }; });
    var orang = ahli.filter(function (m) { return m.acara.length; }).length;
    var masuk = ikut.reduce(function (n, o) { return n + o.p.length; }, 0);
    return logoJPEG(h).then(function (logo) {
      var d = new Dok({ h: h, logo: logo, tajuk: tajuk,
        info: barisGuru(id, data).concat([t('Jumlah') + ': ' + t(orang + ' murid') + ' · ' + t(masuk + ' penyertaan')]) });
      ikut.forEach(function (o) {
        var a = o.a, bila = [S.tarikhPapar(S.hariAcara(a), true), S.masaPapar(a.masa)].filter(Boolean).map(t).join(', ');
        d.kumpulan(t('Acara ' + a.no) + ' · ' + t(S.tajukAcara(a)) + ' · ' + t(S.katPendek(a.kategori)),
          [bila, a.kuota ? o.p.length + '/' + a.kuota : String(o.p.length)].filter(Boolean).join(' · '));
        if (o.p.length) o.p.forEach(function (m, i) { d.baris([String(i + 1), m.nama, m.kelas], lajur); });
        else d.baris(['-', t('Tiada peserta lagi'), ''], lajur);
      });
      return fail(d.siap(), tajuk, h);
    });
  }

  window.SenaraiPDF = { murid: murid, peserta: peserta };
})();
