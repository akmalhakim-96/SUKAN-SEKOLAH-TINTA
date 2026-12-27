/* Popup kiraan hari (permintaan Sir Akmal): tekan kad "90 hari lagi" → animasi → gambar peringatan untuk dikongsi.
   Satu adegan sahaja: lukis(c, t) melukis setiap bingkai animasi DAN gambar yang dikongsi (t = TAMAT), jadi rupanya sentiasa sama.
   Idea: trek balapan 4 lorong warna rumah, bilangan hari di tengah padang. */
(function () {
  'use strict';
  var S = window.Sukan, B = window.SukanBahasa;
  var W = 1080, H = 1350, TAMAT = 4.2;
  var KEPALA = 'ArchivoLaju, Archivo, "Arial Black", sans-serif', BADAN = 'Inter, Arial, sans-serif';
  var URUT = ['BIRU', 'KUNING', 'MERAH', 'HIJAU'];
  var LORONG = ['#1E5BD8', '#F0A800', '#D41843', '#0FA968'], CERAH = ['#9CC0FF', '#FFE59A', '#FF9DB0', '#8FF0C4'];
  // Bulatan trek (tepi luar) dan lebar satu lorong
  var TREK = { x: 50, y: 236, w: 980, h: 724, l: 42 };
  var aset = null, bingkai = 0, fail = null, url = null, data = null;

  function T(s) { return B.bahasa() === 'ar' ? B.en(s) : B.t(s); }   // teks dalam gambar: Arab kekal English
  function had(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function masa(t, mula, lama) { return had((t - mula) / lama); }
  function campur(a, b, x) {
    var p = function (w, i) { return parseInt(w.substr(1 + i * 2, 2), 16); };
    return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(p(a, i) + (p(b, i) - p(a, i)) * x); }).join(',') + ')';
  }
  function keluar(x) { return 1 - Math.pow(1 - x, 4); }

  function sediaAset() {
    if (aset) return aset;
    var fon = Promise.resolve();
    if (window.FontFace) {
      fon = new FontFace('ArchivoLaju', 'url(assets/fonts/archivo-latin-wght-italic.woff2)', { weight: '100 900' }).load()
        .then(function (f) { document.fonts.add(f); return Promise.all([document.fonts.load('700 30px Inter'), document.fonts.load('500 30px Inter')]); })
        .catch(function () { /* fon simpanan */ });
    }
    aset = Promise.all([window.GambarMarkah.muat('assets/img/logo-sekolah-tinta.png'), fon].concat(URUT.map(function (r) { return window.GambarMarkah.muat(S.rumah(r).logo); })))
      .then(function (g) {
        // Permata + bayang dilukis sekali sahaja (bayang setiap bingkai berat untuk telefon)
        return { logo: g[0], permata: g.slice(2).map(function (img) {
          var s = document.createElement('canvas'), x = s.getContext('2d'); s.width = s.height = 132;
          x.shadowColor = 'rgba(4,10,30,.6)'; x.shadowBlur = 18; x.shadowOffsetY = 5; x.drawImage(img, 24, 24, 84, 84);
          return s;
        }) };
      });
    aset.catch(function () { aset = null; });
    return aset;
  }

  // Titik pada tengah lorong k (0 = luar), u = pusingan 0..1 mengikut jam dari garisan penamat (tengah bawah)
  function titik(k, u) {
    var d = TREK.l * (k + .5), r = TREK.h / 2 - d, lurus = TREK.w - TREK.h, lengkung = Math.PI * r, jum = 2 * (lurus + lengkung);
    var s = ((u % 1) + 1) % 1 * jum, cy = TREK.y + TREK.h / 2, x1 = TREK.x + TREK.h / 2, x2 = x1 + lurus, a;
    if (s < lurus / 2) return [x1 + lurus / 2 - s, cy + r];
    s -= lurus / 2;
    if (s < lengkung) { a = Math.PI / 2 + s / r; return [x1 + Math.cos(a) * r, cy + Math.sin(a) * r]; }
    s -= lengkung;
    if (s < lurus) return [x1 + s, cy - r];
    s -= lurus;
    if (s < lengkung) { a = -Math.PI / 2 + s / r; return [x2 + Math.cos(a) * r, cy + Math.sin(a) * r]; }
    return [x2 - (s - lengkung), cy + r];
  }
  function garis(c, k, u0, u1, n) {
    c.beginPath();
    for (var i = 0; i <= n; i++) { var p = titik(k, u0 + (u1 - u0) * i / n); if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }
  }
  function muat(c, teks, berat, saiz, fon, lebar) {   // kecilkan fon sehingga muat
    do { c.font = berat + ' ' + saiz + 'px ' + fon; saiz -= 2; } while (c.measureText(teks).width > lebar && saiz > 18);
  }

  // Serpihan permata: keluar dari tengah padang bila nombor mendarat
  var SERPIH = [];
  for (var q = 0; q < 64; q++) {
    var sd = q * 2.39996, jr = 330 + (q * 97) % 420;
    SERPIH.push({ x: Math.cos(sd) * jr * .92, y: Math.sin(sd) * jr * .98, s: 7 + (q * 31) % 13, w: q % 4, p: (q * 53) % 360, l: 2 + q % 4 });
  }

  function lukis(c, t, A) {
    var n = data.n, i = data.info, k, cx = W / 2, cy = TREK.y + TREK.h / 2, DARAT = 1.75;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1; c.direction = 'ltr'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.fillStyle = '#0B1838'; c.fillRect(0, 0, W, H);
    // Gegaran ringkas ketika nombor mendarat
    var gg = t > DARAT && t < DARAT + .35 ? (1 - (t - DARAT) / .35) * 13 : 0;
    if (gg) c.translate(Math.sin(t * 95) * gg, Math.cos(t * 78) * gg);

    // Padang: cahaya lampu stadium di tengah
    var g = c.createRadialGradient(cx, cy, 20, cx, cy, 560);
    g.addColorStop(0, 'rgba(70,122,214,' + (.6 * masa(t, .1, 1)) + ')'); g.addColorStop(1, 'rgba(11,24,56,0)');
    c.fillStyle = g; c.fillRect(-20, -20, W + 40, H + 40);

    // Trek: empat lorong terbuka satu demi satu
    c.lineCap = 'butt'; c.lineJoin = 'round';
    for (k = 0; k < 4; k++) {
      var buka = keluar(masa(t, .05 + k * .11, 1.05));
      if (buka <= 0) continue;
      garis(c, k, 0, buka, 150); c.strokeStyle = LORONG[k]; c.lineWidth = TREK.l - 3; c.stroke();
    }
    // Garisan penamat
    var fp = masa(t, .9, .3);
    if (fp) for (var b = 0; b < 8; b++) for (var m = 0; m < 3; m++) {
      c.globalAlpha = fp; c.fillStyle = (b + m) % 2 ? '#0B1838' : '#fff';
      c.fillRect(cx - 31 + m * 21, TREK.y + TREK.h - TREK.l * 4 + b * TREK.l / 2, 21, TREK.l / 2);
    }
    c.globalAlpha = 1;

    // Permata berlumba, ekor cahaya; selepas mendarat terus berpusing perlahan
    var letak = [], henti = [.215, .47, .68, .83];
    for (k = 0; k < 4; k++) {
      var lj = masa(t, .35 + k * .07, 2.7), u = (2 + henti[k]) * keluar(lj) + Math.max(0, t - TAMAT) * .022;
      if (lj <= 0) continue;
      var ekor = .13 + .2 * (1 - lj);
      for (var e = 0; e < 40; e++) {   // warna legap bercampur (bukan lutsinar) supaya sambungan tidak kelihatan
        garis(c, k, u - ekor * (1 - e / 40), u - ekor * (1 - (e + 1) / 40) + .001, 3);
        c.strokeStyle = campur(LORONG[k], CERAH[k], .85 * Math.pow(e / 40, 1.7)); c.lineWidth = 6 + 20 * e / 40; c.stroke();
      }
      letak.push([A.permata[k], titik(k, u)]);
    }

    // Serpihan
    var sp = masa(t, DARAT, 1.5);
    if (sp) SERPIH.forEach(function (o) {
      var j = keluar(sp), x = cx + o.x * j, y = cy + o.y * j + 60 * sp * sp;
      if (y > 985 && sp > .6) c.globalAlpha = had((1 - sp) / .4);   // jangan kacau teks tarikh
      else c.globalAlpha = .95;
      if (Math.abs(x - cx) < 300 && Math.abs(y - cy) < 190) c.globalAlpha *= had((1 - sp) / .5);
      if (y < 215) c.globalAlpha *= had((1 - sp) / .4);
      c.save(); c.translate(x, y); c.rotate((o.p + 420 * j) * Math.PI / 180);
      c.beginPath(); c.moveTo(0, -o.s); c.lineTo(o.s * .7, 0); c.lineTo(0, o.s); c.lineTo(-o.s * .7, 0); c.closePath();
      c.fillStyle = CERAH[o.w]; c.fill(); c.restore();
    });
    c.globalAlpha = 1;

    letak.forEach(function (x) { c.drawImage(x[0], x[1][0] - 66, x[1][1] - 66); });

    // Gelang kejutan
    var gl = masa(t, DARAT, .7);
    if (gl && gl < 1) { c.beginPath(); c.ellipse(cx, cy, 120 + 620 * keluar(gl), 90 + 520 * keluar(gl), 0, 0, 7); c.strokeStyle = 'rgba(255,255,255,' + .75 * (1 - gl) + ')'; c.lineWidth = 26 * (1 - gl) + 1; c.stroke(); }

    // Bilangan hari
    var nm = masa(t, .35, 1.1);
    if (nm) {
      var teks = n > 0 ? String(Math.round(n + 60 * Math.pow(1 - had((t - .35) / (DARAT - .35)), 2.2))) : T('HARI INI!');
      var skala = t < DARAT ? .72 + .1 * nm : 1 + .55 * Math.pow(1 - masa(t, DARAT, .42), 3);
      c.save(); c.translate(cx, cy + (n > 0 ? -44 : 0)); c.scale(skala, skala);
      c.globalAlpha = t < DARAT ? .55 * nm : 1;
      c.textAlign = 'center'; muat(c, n > 0 ? String(n) : teks, 900, n > 0 ? 366 : 150, KEPALA, 590);
      var uk = c.measureText(n > 0 ? '0' : 'H'), tg = uk.actualBoundingBoxAscent;
      c.fillStyle = '#FFD83D'; c.fillText(teks, -8, tg / 2);
      c.restore(); c.globalAlpha = 1;
      if (n > 0) {
        var lb = keluar(masa(t, DARAT + .15, .6));
        c.globalAlpha = lb; c.textAlign = 'center'; c.fillStyle = '#fff';
        var label = n === 1 && B.bahasa() !== 'bm' ? 'DAY TO GO' : T('HARI LAGI');
        muat(c, label, 900, 74, KEPALA, 520); c.fillText(label, cx, cy + 166 + 40 * (1 - lb)); c.globalAlpha = 1;
      }
    }

    // Kepala: logo + nama acara
    var kp = keluar(masa(t, .15, .8));
    c.save(); c.globalAlpha = kp; c.translate(0, -50 * (1 - kp));
    c.beginPath(); if (c.roundRect) c.roundRect(50, 56, 238, 134, 26); else c.rect(50, 56, 238, 134); c.fillStyle = '#fff'; c.fill();
    var lh = 202 * A.logo.height / A.logo.width; c.drawImage(A.logo, 68, 123 - lh / 2, 202, lh);
    c.textAlign = 'left'; c.fillStyle = '#FFD83D'; c.font = '700 32px ' + BADAN; c.fillText('THE 4 JEWELS', 324, 102);
    c.fillStyle = '#fff'; muat(c, T('HARI SUKAN 2027'), 900, 76, KEPALA, W - 324 - 50); c.fillText(T('HARI SUKAN 2027'), 320, 174);
    c.restore();

    // Tarikh, masa, tempat
    var baris = [];
    if (i.tarikh) baris.push([T(i.tarikh).toUpperCase(), 900, 92, KEPALA, '#fff', 1078]);
    var mt = [i.masa ? T(i.masa) : '', i.lokasi || ''].filter(Boolean).join('  ·  ');
    if (mt) baris.push([mt, 700, 38, BADAN, '#fff', 1146]);
    baris.push([data.url.replace(/^https?:\/\//, '').replace(/[\/#].*$/, ''), 700, 34, BADAN, '#FFD83D', 1244]);
    baris.forEach(function (r, x) {
      var p = keluar(masa(t, DARAT + .35 + x * .14, .7));
      c.globalAlpha = p; c.textAlign = 'center'; c.fillStyle = r[4]; muat(c, r[0], r[1], r[2], r[3], W - 120);
      c.fillText(r[0], cx, r[5] + 46 * (1 - p));
    });
    c.globalAlpha = 1;
    for (k = 0; k < 4; k++) { c.fillStyle = LORONG[k]; c.fillRect(k * W / 4, H - 22, W / 4 * keluar(masa(t, .3 + k * .1, .8)), 22); }
  }

  function teksKongsi() {
    var i = data.info, n = data.n, kepala = T('Hari Sukan 2027') + ' · Sekolah Tinta';
    var kira = n === 0 ? T('Hari ini!') : n === 1 && B.bahasa() !== 'bm' ? '1 day to go!' : n + ' ' + T('hari lagi') + '!';
    return [kepala, kira, [i.tarikh && T(i.tarikh), i.masa && T(i.masa), i.lokasi].filter(Boolean).join(' · '), data.url].filter(Boolean).join('\n');
  }
  function kanvas() { var cv = document.createElement('canvas'); cv.width = W; cv.height = H; return cv; }

  function dialog() {
    var d = document.getElementById('hitung');
    if (d) return d;
    d = document.createElement('dialog'); d.id = 'hitung'; d.tabIndex = -1; d.className = 'hitung'; d.setAttribute('aria-label', 'Kiraan hari ke Hari Sukan');
    document.body.appendChild(d);
    d.addEventListener('close', function () { cancelAnimationFrame(bingkai); });
    d.addEventListener('click', function (e) {
      if (e.target === d || e.target.closest('[data-tutup]')) { d.close(); return; }
      if (e.target.closest('[data-ulang]')) { main(); return; }
      if (e.target.closest('[data-kongsi]') && fail) navigator.share({ files: [fail], text: teksKongsi() }).catch(function () { /* dibatalkan */ });
    });
    return d;
  }
  function main() {
    var d = dialog(), cv = d.querySelector('canvas'), c = cv.getContext('2d'), mula = null, gegar = false;
    cancelAnimationFrame(bingkai);
    sediaAset().then(function (A) {
      if (!d.open) return;
      cancelAnimationFrame(bingkai);
      if (!S.GERAK) { lukis(c, TAMAT, A); return; }
      bingkai = requestAnimationFrame(function gerak(kini) {
        if (mula === null) mula = kini;
        var t = (kini - mula) / 1000;
        if (t > 1.75 && !gegar) { gegar = true; try { if (navigator.vibrate) navigator.vibrate(45); } catch (e) { /* abaikan */ } }
        lukis(c, t, A);
        if (d.open) bingkai = requestAnimationFrame(gerak);
      });
    }).catch(function () { /* gambar gagal: ditangani oleh sediaGambar */ });
  }
  function sediaGambar() {
    var d = dialog(), kaki = d.querySelector('.hitung-butang');
    return sediaAset().then(function (A) {
      var cv = kanvas(); lukis(cv.getContext('2d'), TAMAT, A);
      return new Promise(function (ok) { cv.toBlob(ok, 'image/png'); });
    }).then(function (blob) {
      var nama = 'hari-sukan-' + data.n + '-hari-lagi.png';
      if (url) URL.revokeObjectURL(url);
      fail = new File([blob], nama, { type: 'image/png' }); url = URL.createObjectURL(blob);
      var boleh = navigator.canShare && navigator.canShare({ files: [fail] });
      kaki.innerHTML = (boleh ? '<button type="button" class="btn hitung-kongsi" data-kongsi>Kongsi gambar</button>' : '') +
        '<a class="btn ' + (boleh ? 'hitung-lain' : 'hitung-kongsi') + '" href="' + url + '" download="' + nama + '">Muat turun</a>';
    }).catch(function (e) { kaki.innerHTML = '<p>' + S.esc('Gambar tidak dapat disediakan (' + ((e && e.message) || '') + ').') + '</p>'; });
  }

  /* o: { n: bilangan hari (0 = hari ini), info: DATA.info, url: alamat web ibu bapa } */
  function buka(o) {
    data = o; fail = null;
    var d = dialog();
    d.innerHTML = '<div class="hitung-isi"><button type="button" class="hitung-tutup" data-tutup aria-label="Tutup">✕</button>' +
      '<button type="button" class="hitung-gambar" data-ulang aria-label="Main semula animasi"><canvas width="' + W + '" height="' + H + '"></canvas></button>' +
      '<div class="hitung-butang"><p>Menyediakan gambar…</p></div></div>';
    if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
    d.focus();
    sediaGambar().then(main);   // gambar dahulu supaya butang Kongsi terus sedia, kemudian animasi
  }
  window.Hitung = { buka: buka, lukis: lukis, aset: sediaAset, TAMAT: TAMAT };
})();
