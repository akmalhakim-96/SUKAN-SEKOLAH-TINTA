/* Gambar papan markah (PNG) untuk dikongsi ke WhatsApp: kedudukan, mata, pingat, jam dan tarikh.
   Dilukis terus di <canvas> dalam pelayar; tiada perkhidmatan luar. */
(function () {
  'use strict';
  var S = window.Sukan, B = window.SukanBahasa;
  function T(s) { return B.bahasa() === 'ar' ? B.en(s) : B.t(s); }   // teks dalam gambar ikut bahasa pilihan (Arab: gambar kekal English)
  var W = 1080, H = 1260;
  var HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
  var BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];

  function muatGambar(src) {
    // SVG tanpa width/height tidak dilukis oleh sesetengah pelayar: tambah saiz dahulu
    if (/\.svg$/.test(src)) {
      return fetch(src).then(function (r) { return r.text(); }).then(function (t) {
        t = t.replace('<svg ', '<svg width="200" height="200" ');
        return muatGambar(URL.createObjectURL(new Blob([t], { type: 'image/svg+xml' })));
      });
    }
    return new Promise(function (ok, gagal) {
      var i = new Image();
      i.onload = function () { ok(i); };
      i.onerror = function () { gagal(new Error('Gambar tidak dapat dimuat: ' + src)); };
      i.src = src;
    });
  }
  function bulat(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function jam(d) {
    var h = d.getHours(), m = d.getMinutes();
    return ((h % 12) || 12) + ':' + (m < 10 ? '0' : '') + m + ' ' + (h < 12 ? 'pagi' : (h < 14 ? 'tengah hari' : 'petang'));
  }
  var WARNA_POS = { 1: ['#FFE38A', '#E0A412', '#4A3300'], 2: ['#F1F3F7', '#B9C1CE', '#2E3440'], 3: ['#F6CFA6', '#C27B3F', '#3E1F06'] };
  var WARNA_PINGAT = { emas: '#F2B705', perak: '#AEB6C2', gangsa: '#CD7F32' };

  function lukis(DATA, url) {
    var rows = (DATA.rumah || []).slice().sort(function (a, b) { return a.kedudukan - b.kedudukan; });
    var pg = {};
    S.kiraPingat(DATA.acara).forEach(function (p) { pg[p.id] = p; });
    var bila = DATA.dikemaskini ? new Date(DATA.dikemaskini) : new Date();
    if (isNaN(bila)) bila = new Date();
    var fon = document.fonts && document.fonts.load ? Promise.all([
      document.fonts.load('900 64px Archivo'), document.fonts.load('700 30px Inter'), document.fonts.load('400 26px Inter')
    ]).catch(function () {}) : Promise.resolve();
    return Promise.all([fon, muatGambar('assets/img/logo-sekolah-tinta.png')].concat(rows.map(function (r) { return muatGambar(S.rumah(r.id).logo); })))
      .then(function (g) {
        var logo = g[1], lr = g.slice(2);
        var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        var c = cv.getContext('2d');
        var HEAD = 'Archivo, "Arial Black", sans-serif', BADAN = 'Inter, Arial, sans-serif';

        // Latar
        var lg = c.createLinearGradient(0, 0, W, H); lg.addColorStop(0, '#071F45'); lg.addColorStop(.55, '#0F4C8C'); lg.addColorStop(1, '#186CB4');
        c.fillStyle = lg; c.fillRect(0, 0, W, H);
        var rg = c.createRadialGradient(W, 0, 0, W, 0, 700); rg.addColorStop(0, 'rgba(255,216,61,.35)'); rg.addColorStop(1, 'rgba(255,216,61,0)');
        c.fillStyle = rg; c.fillRect(0, 0, W, H);
        c.save(); c.globalAlpha = .05; c.strokeStyle = '#fff'; c.lineWidth = 3;
        for (var x = -H; x < W; x += 34) { c.beginPath(); c.moveTo(x, H); c.lineTo(x + H, 0); c.stroke(); }
        c.restore();

        // Kepala
        bulat(c, 60, 56, 230, 124, 24); c.fillStyle = '#fff'; c.fill();
        var lw = 196, lh = lw * logo.height / logo.width; c.drawImage(logo, 77, 118 - lh / 2, lw, lh);
        c.fillStyle = '#FFD83D'; c.font = '800 26px ' + BADAN; c.fillText('THE 4 JEWELS', 322, 100);
        c.fillStyle = '#fff'; c.font = '900 62px ' + HEAD; c.fillText(T('HARI SUKAN 2027'), 320, 162);
        c.fillStyle = '#FFD83D'; c.font = '900 34px ' + HEAD; c.fillText(T('KEDUDUKAN TERKINI'), 60, 262);
        c.fillStyle = 'rgba(255,255,255,.75)'; c.font = '600 24px ' + BADAN; c.textAlign = 'right';
        c.fillText(T(HARI[bila.getDay()] + ', ' + bila.getDate() + ' ' + BULAN[bila.getMonth()] + ' ' + bila.getFullYear()), W - 60, 262);
        c.textAlign = 'left';

        // Baris rumah
        var max = Math.max.apply(null, rows.map(function (r) { return r.mata; }).concat([1]));
        rows.forEach(function (r, i) {
          var h = S.rumah(r.id), y = 300 + i * 200, p = pg[r.id] || { emas: 0, perak: 0, gangsa: 0 };
          bulat(c, 60, y, W - 120, 180, 30); c.fillStyle = i === 0 && r.mata > 0 ? '#FFFFFF' : 'rgba(255,255,255,.94)'; c.fill();
          if (i === 0 && r.mata > 0) { c.lineWidth = 6; c.strokeStyle = h.utama; c.stroke(); }
          // kedudukan
          var wp = WARNA_POS[r.kedudukan] || ['#fff', '#E1E6F0', '#56607A'];
          var gp = c.createLinearGradient(90, y + 60, 150, y + 120); gp.addColorStop(0, wp[0]); gp.addColorStop(1, wp[1]);
          c.beginPath(); c.arc(122, y + 90, 32, 0, Math.PI * 2); c.fillStyle = gp; c.fill();
          c.fillStyle = wp[2]; c.font = '900 34px ' + HEAD; c.textAlign = 'center'; c.fillText(String(r.kedudukan), 122, y + 102); c.textAlign = 'left';
          c.drawImage(lr[i], 176, y + 28, 124, 124);
          c.fillStyle = h.gelap; c.font = '900 50px ' + HEAD; c.fillText(h.permata, 326, y + 82);
          c.fillStyle = '#56607A'; c.font = '500 26px ' + BADAN; c.fillText(T('Rumah ' + h.warna), 328, y + 118);
          // pingat
          c.font = '500 26px Inter, Arial, sans-serif';
          var px = Math.max(520, 328 + c.measureText(T('Rumah ' + h.warna)).width + 40);
          [['emas', p.emas], ['perak', p.perak], ['gangsa', p.gangsa]].forEach(function (m) {
            c.beginPath(); c.arc(px, y + 109, 13, 0, Math.PI * 2); c.fillStyle = WARNA_PINGAT[m[0]]; c.fill();
            c.fillStyle = '#0F1A33'; c.font = '800 28px ' + BADAN; c.fillText(String(m[1]), px + 20, y + 119);
            px += 74;
          });
          // mata
          c.textAlign = 'right'; c.fillStyle = '#0C2D52'; c.font = '900 78px ' + HEAD; c.fillText(String(r.mata), W - 96, y + 100);
          c.fillStyle = '#56607A'; c.font = '600 24px ' + BADAN; c.fillText(T('mata'), W - 98, y + 132); c.textAlign = 'left';
          // bar
          bulat(c, 176, y + 152, W - 120 - 176 + 60 - 36, 12, 6); c.fillStyle = 'rgba(16,24,40,.08)'; c.fill();
          var bw = Math.max(12, (W - 120 - 176 + 60 - 36) * Math.max(0, r.mata) / max);
          var gb = c.createLinearGradient(176, 0, 176 + bw, 0); gb.addColorStop(0, h.gelap); gb.addColorStop(1, h.utama);
          bulat(c, 176, y + 152, bw, 12, 6); c.fillStyle = gb; c.fill();
        });

        // Kaki
        var yk = 300 + rows.length * 200 + 20;
        c.fillStyle = '#fff'; c.font = '700 30px ' + BADAN;
        c.fillText(T('Dikemas kini ' + jam(bila)), 60, yk + 30);
        c.fillStyle = 'rgba(255,255,255,.8)'; c.font = '500 24px ' + BADAN;
        c.fillText(T('Mata rasmi · Unit Kokurikulum Sekolah Tinta'), 60, yk + 68);
        if (url) { c.textAlign = 'right'; c.fillStyle = '#FFD83D'; c.font = '800 28px ' + BADAN; c.fillText(url.replace(/^https?:\/\//, '').replace(/\/$/, ''), W - 60, yk + 30); c.textAlign = 'left'; }
        ['#1E5BD8', '#E39A00', '#C8143C', '#0E9F63'].forEach(function (w, k) { c.fillStyle = w; c.fillRect(k * W / 4, H - 16, W / 4, 16); });

        return new Promise(function (ok) { cv.toBlob(function (b) { ok(b); }, 'image/png'); });
      });
  }

  window.GambarMarkah = { lukis: lukis, muat: muatGambar };
})();
