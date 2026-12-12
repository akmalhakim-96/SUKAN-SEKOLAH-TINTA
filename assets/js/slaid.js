/* Galeri Sukan 2027: slaid gambar dari folder Google Drive.
   - Gambar ikut bentuk: landskap/potret yang sepadan dengan skrin → penuh (Ken Burns);
     tidak sepadan → gambar penuh di tengah atas latar kabur gambar yang sama (tiada jalur hitam, tiada potong kepala);
     dua gambar potret berturut-turut di skrin lebar → dipapar berpasangan.
   - Peralihan lembut (kabur-zum / sapu), tajuk muncul perkataan demi perkataan.
   - Tekan kiri/kanan atau leret untuk tukar, tekan lama untuk jeda. */
(function () {
  'use strict';
  var GERAK = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function url(g, w) {
    if (String(g.id).indexOf('demo:') === 0) return g.id.slice(5);
    return 'https://lh3.googleusercontent.com/d/' + encodeURIComponent(g.id) + '=w' + (w || 1600);
  }
  function urlGanti(g, w) {
    return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(g.id) + '&sz=w' + (w || 1600);
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // Muat gambar sekali sahaja; simpan nisbah lebar/tinggi
  var simpanan = {};
  function muat(g, w) {
    var k = g.id + '@' + w;
    if (simpanan[k]) return simpanan[k];
    simpanan[k] = new Promise(function (ok) {
      var img = new Image(), cuba = 0;
      img.decoding = 'async';
      img.onload = function () {
        var siap = function () { ok({ src: img.src, r: img.naturalWidth / Math.max(1, img.naturalHeight) }); };
        if (img.decode) img.decode().then(siap, siap); else siap();
      };
      img.onerror = function () {
        if (!cuba++ && String(g.id).indexOf('demo:') !== 0) { img.src = urlGanti(g, w); return; }
        ok(null);
      };
      img.src = url(g, w);
    });
    return simpanan[k];
  }
  function lebarMuat(el) {
    var w = Math.max(320, el.clientWidth || 800) * Math.min(2, window.devicePixelRatio || 1);
    return Math.min(2048, Math.ceil(w / 400) * 400);
  }

  var SAAT = 5.5;            // lama setiap slaid
  var PERALIHAN = ['kabur', 'sapu', 'kabur', 'naik'];

  function Slaid(bekas, opsyen) {
    opsyen = opsyen || {};
    var senarai = [], i = 0, kiraFrame = 0, sibuk = false, jeda = false, luar = false, tahanT = null, ditahan = false, mula = null, rosak = {};
    bekas.classList.add('slaid');
    bekas.setAttribute('tabindex', '0');
    bekas.setAttribute('role', 'region');
    bekas.setAttribute('aria-roledescription', 'slaid');
    bekas.setAttribute('aria-label', opsyen.label || 'Galeri gambar');
    bekas.innerHTML = '<div class="sl-pentas"></div>' +
      '<div class="sl-atas"><div class="sl-kemajuan"><i></i></div><span class="sl-kira"></span></div>' +
      '<div class="sl-tajuk" aria-live="polite"></div>' +
      (opsyen.kawalan === false ? '' :
        '<div class="sl-alat">' +
        '<button type="button" class="sl-btn" data-sl="main" aria-label="Jeda">' + IKON.jeda + '</button>' +
        (opsyen.penuh ? '<button type="button" class="sl-btn" data-sl="penuh" aria-label="Skrin penuh">' + IKON.penuh + '</button>' : '') +
        '</div>');
    var pentas = bekas.querySelector('.sl-pentas'), bar = bekas.querySelector('.sl-kemajuan i'),
      kira = bekas.querySelector('.sl-kira'), tajuk = bekas.querySelector('.sl-tajuk');

    function nisbahPentas() { return (bekas.clientWidth || 16) / Math.max(1, bekas.clientHeight || 10); }
    function sah(n) { return ((n % senarai.length) + senarai.length) % senarai.length; }

    // Bina satu "frame": 1 gambar, atau 2 potret bersebelahan
    function bina(n) {
      var w = lebarMuat(bekas), g1 = senarai[n], g2 = senarai[sah(n + 1)];
      var p1 = muat(g1, w);
      var s = nisbahPentas();
      var bolehPasang = s > 1.2 && senarai.length > 2 && g2 !== g1;
      return Promise.all([p1, bolehPasang ? muat(g2, Math.round(w / 2 / 400 + 1) * 400) : null]).then(function (h) {
        var a = h[0], b = h[1];
        if (!a) return null;
        if (bolehPasang && b && a.r < 0.9 && b.r < 0.9) return { pasang: true, n: n, langkah: 2, g: [g1, g2], d: [a, b] };
        return { pasang: false, n: n, langkah: 1, g: [g1], d: [a], muat: Math.abs(Math.log(a.r / s)) > 0.36 };
      });
    }
    function kenBurns() {
      if (!GERAK) return '';
      var arah = [[-3, -2], [3, -2], [-3, 2], [3, 2], [0, -3], [0, 3]][Math.floor(Math.random() * 6)];
      var masuk = Math.random() < 0.6;
      var s0 = masuk ? 1.02 : 1.14, s1 = masuk ? 1.14 : 1.03;
      return '--s0:' + s0 + ';--s1:' + s1 + ';--x0:' + (masuk ? 0 : arah[0]) + '%;--y0:' + (masuk ? 0 : arah[1]) + '%;--x1:' + (masuk ? arah[0] : 0) + '%;--y1:' + (masuk ? arah[1] : 0) + '%;--kb:' + (SAAT + 1.6) + 's';
    }
    function htmlFrame(f) {
      if (f.pasang) {
        return '<div class="sl-pasang">' + f.d.map(function (d, x) {
          return '<div class="sl-separuh"><img class="sl-img kb" style="' + kenBurns() + '" src="' + esc(d.src) + '" alt="' + esc(f.g[x].tajuk || 'Gambar galeri') + '"></div>';
        }).join('') + '</div>';
      }
      var d = f.d[0], alt = esc(f.g[0].tajuk || 'Gambar galeri');
      if (f.muat) {
        return '<img class="sl-latar" src="' + esc(d.src) + '" alt="" aria-hidden="true">' +
          '<img class="sl-img muat' + (d.r < 1 ? ' potret' : ' landskap') + '" style="' + kenBurns().replace(/1\.14/g, '1.05') + '" src="' + esc(d.src) + '" alt="' + alt + '">';
      }
      return '<img class="sl-img kb" style="' + kenBurns() + '" src="' + esc(d.src) + '" alt="' + alt + '">';
    }
    function htmlTajuk(f) {
      var t = f.g.map(function (g) { return g.tajuk; }).filter(Boolean).join(' · ');
      var oleh = f.g.map(function (g) { return g.oleh; }).filter(Boolean).join(', ');
      var kata = t ? t.split(/\s+/) : [];
      return '<span class="sl-k">' + esc(opsyen.kicker || 'Galeri Sukan 2027') + '</span>' +
        (kata.length ? '<strong>' + kata.map(function (k, x) { return '<span style="--d:' + (0.25 + x * 0.06).toFixed(2) + 's">' + esc(k) + '</span>'; }).join(' ') + '</strong>' : '') +
        (oleh ? '<em class="sl-oleh">📷 ' + esc(oleh) + '</em>' : '');
    }

    function papar(n, arah) {
      if (!senarai.length) return;
      sibuk = true;
      var nombor = ++kiraFrame;
      bina(sah(n)).then(function (f) {
        if (nombor !== kiraFrame) return;
        if (!f) {   // gambar rosak: langkau
          rosak[senarai[sah(n)].id] = 1;
          if (Object.keys(rosak).length >= senarai.length) { sibuk = false; pentas.innerHTML = '<p class="sl-kosong">Gambar tidak dapat dimuatkan.</p>'; return; }
          papar(n + (arah < 0 ? -1 : 1), arah); return;
        }
        i = f.n;
        var lama = pentas.querySelectorAll('.sl-lapis:not(.keluar)');
        var jenis = !GERAK ? 'pudar' : (arah < 0 ? 'sapu-balik' : PERALIHAN[kiraFrame % PERALIHAN.length]);
        var lapis = document.createElement('div');
        lapis.className = 'sl-lapis masuk ' + jenis;
        lapis.innerHTML = htmlFrame(f);
        pentas.appendChild(lapis);
        Array.prototype.forEach.call(lama, function (l) {
          l.className = 'sl-lapis keluar ' + jenis;
          setTimeout(function () { if (l.parentNode) l.parentNode.removeChild(l); }, 1300);
        });
        setTimeout(function () { lapis.classList.remove('masuk'); }, 1300);
        tajuk.innerHTML = htmlTajuk(f);
        kira.textContent = (f.n + 1) + (f.pasang ? '–' + (sah(f.n + 1) + 1) : '') + ' / ' + senarai.length;
        bekas._langkah = f.langkah;
        // bar kemajuan: tamat → slaid seterusnya (jeda = animasi berhenti sendiri)
        bar.style.animation = 'none'; void bar.offsetWidth;
        bar.style.animation = 'sl-jalan ' + (SAAT * (f.pasang ? 1.3 : 1)) + 's linear forwards';
        sibuk = false;
        // muat awal gambar seterusnya
        var w = lebarMuat(bekas);
        muat(senarai[sah(f.n + f.langkah)], w); muat(senarai[sah(f.n + f.langkah + 1)], w);
        if (opsyen.ubah) opsyen.ubah(f.n);
      });
    }
    function maju() { papar(i + (bekas._langkah || 1), 1); }
    function undur() { papar(i - 1, -1); }
    bar.addEventListener('animationend', function () { if (!sibuk && senarai.length > 1) maju(); });

    function setJeda(v) {
      jeda = v;
      bekas.classList.toggle('jeda', jeda || luar || ditahan);
      var b = bekas.querySelector('[data-sl="main"]');
      if (b) { b.innerHTML = jeda ? IKON.main : IKON.jeda; b.setAttribute('aria-label', jeda ? 'Main' : 'Jeda'); }
    }
    function kemas() { bekas.classList.toggle('jeda', jeda || luar || ditahan); }

    // Sentuhan: kiri/kanan, leret, tahan untuk jeda
    bekas.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.sl-btn')) return;
      mula = { x: e.clientX, y: e.clientY, t: Date.now() };
      tahanT = setTimeout(function () { ditahan = true; kemas(); }, 320);
    });
    function lepas(e) {
      clearTimeout(tahanT);
      if (!mula) return;
      var dx = e.clientX - mula.x, dy = e.clientY - mula.y, tahan = ditahan;
      mula = null; ditahan = false; kemas();
      if (tahan || e.type === 'pointercancel') return;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) maju(); else undur(); return; }
      if (Math.abs(dx) > 10 || Math.abs(dy) > 10) return;
      var r = bekas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
      if (opsyen.tekan && x > 0.3 && x < 0.7) { opsyen.tekan(i); return; }
      if (x < 0.35) undur(); else if (x > 0.65) maju(); else setJeda(!jeda);
    }
    bekas.addEventListener('pointerup', lepas);
    bekas.addEventListener('pointercancel', lepas);
    bekas.addEventListener('pointerleave', function () { clearTimeout(tahanT); if (ditahan) { ditahan = false; kemas(); } mula = null; });
    bekas.addEventListener('contextmenu', function (e) { if (e.target.closest('.sl-pentas')) e.preventDefault(); });
    bekas.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); maju(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); undur(); }
      else if (e.key === ' ' && e.target === bekas) { e.preventDefault(); setJeda(!jeda); }
    });
    bekas.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sl]');
      if (!b) return;
      if (b.getAttribute('data-sl') === 'main') setJeda(!jeda);
      else if (b.getAttribute('data-sl') === 'penuh' && opsyen.penuh) opsyen.penuh(i);
    });
    // Jimat data: berhenti bila tidak kelihatan
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { luar = !en[0].isIntersecting; kemas(); }, { threshold: 0.2 }).observe(bekas);
    }

    return {
      set: function (list, dari) {
        var lamaId = senarai.map(function (g) { return g.id; }).join(',');
        senarai = (list || []).slice();
        bekas.classList.toggle('satu', senarai.length < 2);
        if (!senarai.length) { pentas.innerHTML = ''; tajuk.innerHTML = ''; kira.textContent = ''; return; }
        if (lamaId === senarai.map(function (g) { return g.id; }).join(',') && dari == null) return;   // tiada perubahan
        papar(dari == null ? 0 : dari, 1);
      },
      ke: function (n) { papar(n, 1); },
      jeda: setJeda,
      indeks: function () { return i; }
    };
  }

  var IKON = {
    jeda: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/></svg>',
    main: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor"/></svg>',
    penuh: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  // Grid "semua gambar": ikut bentuk asal gambar (lajur seperti Pinterest)
  function gridHTML(list, kenal) {
    return '<div class="gl-grid">' + list.map(function (g, x) {
      var lama = kenal && kenal[g.id], baru = kenal && !lama;
      return '<button type="button" class="gl-item' + (lama ? ' ada' : '') + (baru ? ' baru' : '') + '" data-gi="' + x + '" style="--d:' + (kenal ? 0 : Math.min(x, 12) * 0.04) + 's">' +
        '<img loading="lazy" decoding="async" src="' + esc(url(g, 600)) + '" alt="' + esc(g.tajuk || 'Gambar ' + (x + 1)) + '"' +
        ' onload="this.parentNode.classList.add(\'ada\')" onerror="if(!this.dataset.g&&this.src.indexOf(\'lh3.\')>0){this.dataset.g=1;this.src=\'' + (String(g.id).indexOf('demo:') ? esc(urlGanti(g, 600)) : '') + '\'}else{this.parentNode.hidden=true}">' +
        (g.tajuk || g.oleh ? '<span>' + esc(g.tajuk || '') + (g.oleh ? '<small>📷 ' + esc(g.oleh) + '</small>' : '') + '</span>' : '') + '</button>';
    }).join('') + '</div>';
  }

  window.Galeri = { Slaid: Slaid, url: url, gridHTML: gridHTML };
})();
