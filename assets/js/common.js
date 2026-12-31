/* Bahagian bersama untuk ketiga-tiga halaman (ibu bapa, guru, admin). */
(function () {
  'use strict';

  var RUMAH = {
    BIRU:   { id: 'BIRU',   permata: 'SAPPHIRE', warna: 'Biru',   gelap: '#0B2E7A', utama: '#1E5BD8', latar: '#EAF1FF', logo: 'assets/img/sapphire.svg' },
    KUNING: { id: 'KUNING', permata: 'TOPAZ',    warna: 'Kuning', gelap: '#7A4800', utama: '#E39A00', latar: '#FFF6DA', logo: 'assets/img/topaz.svg' },
    MERAH:  { id: 'MERAH',  permata: 'RUBY',     warna: 'Merah',  gelap: '#6E0A1E', utama: '#C8143C', latar: '#FFEAEE', logo: 'assets/img/ruby.svg' },
    HIJAU:  { id: 'HIJAU',  permata: 'EMERALD',  warna: 'Hijau',  gelap: '#064E33', utama: '#0E9F63', latar: '#E4F8EE', logo: 'assets/img/emerald.svg' }
  };
  var URUTAN_RUMAH = ['BIRU', 'KUNING', 'MERAH', 'HIJAU'];
  var KAT = { LT: 'LT', A: 'Kategori A · Tahun 1–2', B: 'Kategori B · Tahun 3–4', C: 'Kategori C · Tahun 5–6', D: 'Kategori D · Menengah', TERBUKA: 'Semua rumah' };
  var KAT_PENDEK = { LT: 'LT', A: 'Kategori A', B: 'Kategori B', C: 'Kategori C', D: 'Kategori D', TERBUKA: 'Terbuka' };
  var JAN_PENDEK = { L: '(L)', P: '(P)', C: '(C)' };
  var JAN = { L: 'Lelaki', P: 'Perempuan', C: 'Campuran' };

  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function rumah(id) {
    return RUMAH[String(id || '').toUpperCase()] ||
      { id: id, permata: id || '?', warna: id || '', gelap: '#15161A', utama: '#555966', latar: '#EEF0F4', logo: 'assets/img/sapphire.svg' };
  }
  var IKON_SEDIA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M3 10.5v3a1 1 0 0 0 1 1h2.5L12 19V5L6.5 9.5H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  function ikonSedia() { return IKON_SEDIA; }
  var IKON_LOCENG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
  function ikonLoceng() { return IKON_LOCENG; }
  function permataKecil() {
    return '<span class="login-gems" aria-hidden="true">' + ['sapphire', 'topaz', 'ruby', 'emerald'].map(function (g) {
      return '<img src="assets/img/' + g + '.svg" alt="">';
    }).join('') + '</span>';
  }
  function hv(id) { var r = rumah(id); return '--h-dark:' + r.gelap + ';--h-main:' + r.utama + ';--h-bg:' + r.latar; }
  function namaRumah(id) { var r = rumah(id); return r.permata + ' · Rumah ' + r.warna; }

  function bahagianHari(h) { return h < 12 ? 'pagi' : (h < 14 ? 'tengah hari' : 'petang'); }
  function masaPapar(t) {
    if (!t) return '';
    var p = String(t).split(':'), h = +p[0];
    return ((h % 12) || 12) + ':' + p[1] + ' ' + bahagianHari(h);
  }
  function masaHTML(t) {
    if (!t) return '<time class="t"></time>';
    var p = String(t).split(':'), h = +p[0];
    return '<time class="t" datetime="' + esc(t) + '"><b>' + ((h % 12) || 12) + ':' + esc(p[1]) + '</b><small>' + bahagianHari(h) + '</small></time>';
  }
  function jamKemaskini(iso) {
    var d = iso ? new Date(iso) : new Date();
    if (isNaN(d)) return '';
    var h = d.getHours(), m = d.getMinutes();
    return 'Dikemas kini ' + ((h % 12) || 12) + ':' + (m < 10 ? '0' : '') + m + ' ' + bahagianHari(h);
  }
  // Acara boleh ada lebih daripada satu kategori, cth. "LT,A" (Sukaneka).
  function katSenarai(k) { return String(k || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); }
  function katPendek(k) { return katSenarai(k).map(function (x) { return KAT_PENDEK[x] || x; }).join(' & '); }
  function katNama(k) {
    var l = katSenarai(k);
    return l.length === 1 ? (KAT[l[0]] || l[0]) : katPendek(k);
  }
  function katAda(k, x) { return katSenarai(k).indexOf(x) >= 0; }
  function tajukAcara(a) { return a.jenis === 'perbarisan' ? a.nama : (a.nama + ' ' + (JAN_PENDEK[a.jantina] || '')).trim(); }
  function subAcara(a) {
    return [katNama(a.kategori), a.jenis !== 'perbarisan' && a.no != null ? 'Acara ' + a.no : ''].filter(Boolean).join(' · ');
  }
  // Susun ikut TARIKH, kemudian MASA, kemudian nombor acara. Acara tanpa tarikh = hari sukan utama (info.tarikhISO).
  var tarikhUtama = '';
  function setTarikhUtama(iso) { tarikhUtama = iso || ''; }
  function hariAcara(a) { return (a && a.tarikhISO) || tarikhUtama || ''; }
  /* '8:30' / '14:00' → minit (banding nombor, bukan teks: '11:30' selepas '8:30') */
  function minit(t) { var m = String(t || '').match(/(\d{1,2}):(\d{2})/); return m ? (+m[1]) * 60 + (+m[2]) : 9999; }
  // Acara liga (CATATAN mengandungi "LIGA") tiada undian bracket; hanya kalah mati diundi.
  // Tempat acara: lajur TEMPAT/LOKASI; jika tiada, ayat pertama CATATAN yang bermula dengan nama tempat
  // (cth. "Dewan Eksplorasi. 6 utama + 4 simpanan" → "Dewan Eksplorasi").
  var TEMPAT_RE = /^(dewan|padang|gelanggang|kolam|balapan|trek|dataran|tapak|stadium|gimnasium|kompleks|bilik|makmal|kelas|surau|kantin|astaka|court|hall|field)\b/i;
  function tempatAcara(a) {
    if (!a) return '';
    if (a.tempat) return a.tempat;
    var c = String(a.catatan || '').trim().split(/[.;\n]/)[0].trim();
    return TEMPAT_RE.test(c) ? c : '';
  }
  function liga(a) { return /\bLIGA\b/i.test((a && a.catatan) || ''); }
  function undiLalai(acara) {
    return (acara || []).filter(function (a) { return a.jenis === 'berpasukan' && /pra/i.test(a.sesi || '') && !liga(a); })
      .sort(ikutMasa).map(function (a) { return a.no; });
  }
  function ikutMasa(a, b) {
    return String(hariAcara(a) || '9999').localeCompare(String(hariAcara(b) || '9999')) ||
      minit(a.masa) - minit(b.masa) || (a.no - b.no);
  }
  var HARI_MS = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
  var BULAN_MS = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
  function hariIni() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  /* '2027-03-13' → 'Sabtu, 13 Mac 2027' (pendek: 'Sab, 13 Mac') */
  function tarikhPapar(iso, pendek) {
    var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return '';
    var d = new Date(+m[1], +m[2] - 1, +m[3]), h = HARI_MS[d.getDay()], b = BULAN_MS[+m[2] - 1];
    return pendek ? h.slice(0, 3) + ', ' + (+m[3]) + ' ' + b.slice(0, 3) : h + ', ' + (+m[3]) + ' ' + b + ' ' + m[1];
  }
  function chevron() {
    return '<svg class="ev-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  function pillKeputusan(a) {
    if (!a.keputusan || !a.keputusan.length) return '';
    return a.status_keputusan === 'SEMENTARA'
      ? '<span class="pill pill-sementara">Sementara</span>'
      : '<span class="pill pill-rasmi">Rasmi</span>';
  }
  // acara (pilihan): tambah lajur kiraan pingat Emas/Perak/Gangsa (web ibu bapa)
  function papanMarkahHTML(rows, acara) {
    var pg = null;
    if (acara) { pg = {}; kiraPingat(acara).forEach(function (x) { pg[x.id] = x; }); }
    rows = (rows || []).slice().sort(function (a, b) { return a.kedudukan - b.kedudukan; });
    var max = Math.max.apply(null, rows.map(function (r) { return r.mata; }).concat([1]));
    var belum = rows.every(function (r) { return !r.mata; });   // sebelum keputusan pertama: tiada "1,1,1,1"
    return rows.map(function (r) {
      var h = rumah(r.id), lead = r.kedudukan === 1 && r.mata > 0;
      return '<li class="sb-row' + (lead ? ' lead' : '') + '" data-id="' + esc(r.id) + '"' + (belum ? '' : ' data-rank="' + esc(r.kedudukan) + '"') + ' style="' + hv(r.id) + '">' +
        (belum ? '<span class="sb-pos" data-pos="0" aria-hidden="true">–</span>'
          : '<span class="sb-pos" data-pos="' + esc(r.kedudukan) + '" aria-label="Kedudukan ' + r.kedudukan + '">' + r.kedudukan + '</span>') +
        '<img class="sb-logo" src="' + h.logo + '" alt="">' +
        '<div class="sb-name"><strong>' + h.permata + '</strong><span>Rumah ' + h.warna + '</span></div>' +
        (pg ? '<div class="sb-pg">' + PINGAT.map(function (g) {
          var n = (pg[r.id] || {})[g[0]] || 0;
          return '<span class="sb-pg-' + g[0] + '" aria-label="' + g[1] + ' ' + n + '">' + n + '</span>';
        }).join('') + '</div>' : '') +
        '<div class="sb-pts"><strong data-kira="' + esc(r.mata) + '">' + esc(r.mata) + '</strong><span>mata</span></div>' +
        '<div class="sb-bar" aria-hidden="true"><i style="width:' + Math.round(Math.max(0, r.mata) / max * 100) + '%"></i></div></li>';
    }).join('');
  }

  // ---------- Pingat: emas/perak/gangsa ikut rumah (keputusan yang dikira sahaja; perbarisan tidak) ----------
  function kiraPingat(acara) {
    var p = {};
    URUTAN_RUMAH.forEach(function (r) { p[r] = { id: r, emas: 0, perak: 0, gangsa: 0 }; });
    (acara || []).forEach(function (a) {
      if (a.jenis === 'perbarisan' || !a.keputusan || a.status_keputusan === 'SEMENTARA' || a.dikunci) return;
      a.keputusan.forEach(function (k) {
        var x = p[k.rumah]; if (!x) return;
        if (+k.kedudukan === 1) x.emas++; else if (+k.kedudukan === 2) x.perak++; else if (+k.kedudukan === 3) x.gangsa++;
      });
    });
    return URUTAN_RUMAH.map(function (r) { var x = p[r]; x.jumlah = x.emas + x.perak + x.gangsa; return x; })
      .sort(function (a, b) { return b.emas - a.emas || b.perak - a.perak || b.gangsa - a.gangsa || URUTAN_RUMAH.indexOf(a.id) - URUTAN_RUMAH.indexOf(b.id); });
  }
  var PINGAT = [['emas', 'Emas'], ['perak', 'Perak'], ['gangsa', 'Gangsa']];
  function ikonPingat(j) { return '<span class="pg pg-' + j + '" aria-hidden="true"></span>'; }
  function pingatHTML(acara) {
    var rows = kiraPingat(acara);
    if (!rows.some(function (r) { return r.jumlah; })) return '<p class="placeholder pad">Pingat dipaparkan selepas keputusan pertama disahkan.</p>';
    return '<table class="pingat"><thead><tr><th scope="col">Rumah</th>' + PINGAT.map(function (g) {
      return '<th scope="col">' + ikonPingat(g[0]) + '<span class="sr-only">' + g[1] + '</span></th>';
    }).join('') + '<th scope="col">Jumlah</th></tr></thead><tbody>' + rows.map(function (r) {
      var h = rumah(r.id);
      return '<tr data-id="' + r.id + '" style="' + hv(r.id) + '"><th scope="row"><img src="' + h.logo + '" alt="">' + h.permata + '</th>' +
        PINGAT.map(function (g) { return '<td>' + r[g[0]] + '</td>'; }).join('') + '<td><b data-kira="' + r.jumlah + '">' + r.jumlah + '</b></td></tr>';
    }).join('') + '</tbody></table>';
  }

  // ---------- Animasi lembut ----------
  var GERAK = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  // Nombor berpusing naik dari nilai lama ke nilai baharu
  function kiraNaik(el, dari, ke, ms) {
    if (!GERAK || dari === ke || isNaN(dari) || isNaN(ke)) { el.textContent = ke; return; }
    var mula = null; ms = ms || 1600;
    function langkah(t) {
      if (!mula) mula = t;
      var x = Math.min(1, (t - mula) / ms), e = x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;   // lembut masuk & keluar
      el.textContent = Math.round(dari + (ke - dari) * e);
      if (x < 1) requestAnimationFrame(langkah);
    }
    requestAnimationFrame(langkah);
  }
  /* Tukar isi bekas dengan animasi: baris [data-id] yang bertukar kedudukan meluncur ke tempat baharu,
     nombor [data-kira] berpusing naik, baris yang berubah berkelip sekali. Kali pertama: kira naik dari 0. */
  function tukarAnimasi(bekas, html) {
    if (!bekas) return;
    if (bekas.__sb === html) return;   // tiada perubahan: jangan bina semula
    bekas.__sb = html;
    var lama = {}, adaLama = $$('[data-id]', bekas).length > 0;
    $$('[data-id]', bekas).forEach(function (el) {
      var n = el.querySelector('[data-kira]');
      var bar = el.querySelector('.sb-bar i');
      lama[el.getAttribute('data-id')] = { top: el.getBoundingClientRect().top, nilai: n ? +n.getAttribute('data-kira') : null, bar: bar ? bar.style.width : null, rank: el.getAttribute('data-rank') };
    });
    bekas.innerHTML = html;
    // Jalur mata: mula dari lebar lama (atau 0), kemudian meluncur ke lebar baharu (transition CSS)
    $$('.sb-bar i', bekas).forEach(function (i) {
      var li = i.closest('[data-id]'), l = li && lama[li.getAttribute('data-id')], akhir = i.style.width;
      if (!GERAK) return;
      i.style.width = l && l.bar != null ? l.bar : '0%';
      void i.offsetWidth;
      requestAnimationFrame(function () { i.style.width = akhir; });
    });
    if (!adaLama) {
      $$('[data-kira]', bekas).forEach(function (n) { kiraNaik(n, 0, +n.getAttribute('data-kira'), 1600); });
      return;
    }
    $$('[data-id]', bekas).forEach(function (el) {
      var l = lama[el.getAttribute('data-id')]; if (!l) return;
      if (GERAK && l.rank !== el.getAttribute('data-rank')) {   // warna kedudukan bertukar: warna baharu muncul perlahan
        el.classList.add('rank-ubah');
        setTimeout(function () { el.classList.toggle('rank-ubah', false); }, 2200);
      }
      var n = el.querySelector('[data-kira]');
      if (n && l.nilai != null) {
        var baru = +n.getAttribute('data-kira');
        if (baru !== l.nilai) {
          kiraNaik(n, l.nilai, baru);
          el.classList.add('berubah');
          setTimeout(function () { el.classList.toggle('berubah', false); }, 1600);
        }
      }
      var dy = l.top - el.getBoundingClientRect().top;
      if (GERAK && Math.abs(dy) > 2 && el.animate) {
        // Tukar kedudukan: baris yang naik terangkat sedikit di hadapan, semua meluncur perlahan
        var naik = dy > 0;
        el.style.position = 'relative'; el.style.zIndex = naik ? 2 : 1;
        var a = el.animate([
          { transform: 'translateY(' + dy + 'px) scale(1)' },
          { transform: 'translateY(' + (dy * .45) + 'px) scale(' + (naik ? 1.025 : .985) + ')', offset: .5 },
          { transform: 'none' }
        ], { duration: 1300, easing: 'cubic-bezier(.65,0,.35,1)' });
        a.onfinish = function () { el.style.zIndex = ''; el.style.position = ''; };
      }
    });
  }

  /* Tukar isi dengan lembut: isi sama → tiada apa berlaku; isi baharu → muncul dari kabur,
     tinggi kotak berubah perlahan (bukan melompat). Kali pertama: terus papar. */
  function lembut(el, html) {
    if (!el) return;
    if (el.__html === html) return;
    var pertama = el.__html == null;
    el.__html = html;
    if (pertama || !GERAK || !el.animate || !el.offsetParent) { el.innerHTML = html; return; }
    var h0 = el.offsetHeight;
    el.innerHTML = html;
    var h1 = el.offsetHeight;
    el.animate([{ opacity: 0.2, filter: 'blur(8px)', transform: 'translateY(8px) scale(.985)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }],
      { duration: 560, easing: 'cubic-bezier(.2,.8,.2,1)' });
    if (Math.abs(h1 - h0) > 4) {
      el.animate([{ height: h0 + 'px', overflow: 'hidden' }, { height: h1 + 'px', overflow: 'hidden' }], { duration: 460, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
  }
  /* Peralihan halaman: guna View Transitions (Chrome/Edge/Safari baharu) jika ada; jika tiada, terus tukar. */
  function peralihan(fn) {
    if (GERAK && document.startViewTransition && !document.hidden) {
      document.documentElement.classList.add('vt');
      var t = document.startViewTransition(fn);
      t.finished.then(function () { document.documentElement.classList.toggle('vt', false); }, function () { document.documentElement.classList.toggle('vt', false); });
      return;
    }
    fn();
  }
  /* Menu bawah "liquid glass": gelembung kaca meluncur ke tab aktif dan meregang semasa bergerak. */
  function tabCahaya(nav) {
    if (!nav) return;
    var b = nav.querySelector('.tab-cahaya');
    if (!b) { b = document.createElement('span'); b.className = 'tab-cahaya'; b.setAttribute('aria-hidden', 'true'); nav.insertBefore(b, nav.firstChild); }
    var a = nav.querySelector('a[aria-current="page"]');
    if (!a) { b.style.opacity = 0; return; }
    var x = a.offsetLeft, w = a.offsetWidth, lama = b.__x;
    b.style.opacity = 1;
    b.style.width = w + 'px';
    b.style.transform = 'translateX(' + x + 'px)';
    if (lama != null && lama !== x && GERAK && b.animate) {
      b.animate([{ scale: '1 1' }, { scale: '1.18 .86', offset: 0.4 }, { scale: '1 1' }], { duration: 520, easing: 'cubic-bezier(.3,.7,.2,1)' });
    }
    b.__x = x;
  }
  window.addEventListener('resize', function () { $$('.tabbar').forEach(function (n) { var b = n.querySelector('.tab-cahaya'); if (b) { b.__x = null; } tabCahaya(n); }); });

  // ---------- Bracket kalah mati (pra-acara): SF1, SF2 → Tempat ketiga + Akhir ----------
  var NAMA_BR = { SF1: 'Separuh akhir 1', SF2: 'Separuh akhir 2', T3: 'Tempat ketiga', AKHIR: 'Akhir' };
  var GANTI_BR = { T3: ['Kalah SA 1', 'Kalah SA 2'], AKHIR: ['Menang SA 1', 'Menang SA 2'] };
  function menangBr(m) {
    if (!m || m.status !== 'tamat' || !m.a || !m.b) return '';
    if (m.pemenang === m.a || m.pemenang === m.b) return m.pemenang;
    var x = Number(m.skorA), y = Number(m.skorB);
    return x > y ? m.a : (y > x ? m.b : '');
  }
  function brPerlawanan(br, kod) { return ((br && br.perlawanan) || []).filter(function (m) { return m.kod === kod; })[0] || { kod: kod }; }
  function brPeserta(m, sisi) {
    var id = m[sisi], skor = sisi === 'a' ? m.skorA : m.skorB, w = menangBr(m);
    if (!id) return '<div class="br-p kosong"><span class="br-logo"></span><b>' + esc(GANTI_BR[m.kod] ? GANTI_BR[m.kod][sisi === 'a' ? 0 : 1] : '—') + '</b><em></em></div>';
    var h = rumah(id);
    return '<div class="br-p' + (w ? (w === id ? ' menang' : ' kalah') : '') + '" style="' + hv(id) + '"><img class="br-logo" src="' + h.logo + '" alt="">' +
      '<b>' + esc(h.permata) + '</b><em>' + (m.status === 'akan' || skor === '' || skor == null ? '' : esc(skor)) + '</em></div>';
  }
  function brPerlawananHTML(m) {
    var lencana = m.status === 'live' ? '<span class="br-live"><span class="dot" aria-hidden="true"></span>LIVE</span>'
      : (m.status === 'tamat' ? '<span class="br-tamat">Tamat</span>' : '');
    return '<div class="br-m br-' + m.kod + (m.status === 'live' ? ' sedang' : '') + (m.status === 'tamat' ? ' tamat' : '') + '">' +
      '<div class="br-m-k"><span>' + NAMA_BR[m.kod] + '</span>' + lencana + '</div>' + brPeserta(m, 'a') + brPeserta(m, 'b') +
      (m.catatan ? '<div class="br-cat">' + esc(m.catatan) + '</div>' : '') + '</div>';
  }
  /* Satu bracket. a = acara (dengan a.bracket). o.tajuk = tunjuk nama acara. */
  function bracketHTML(a, o) {
    o = o || {};
    var br = a.bracket;
    if (!br) return '';
    var juara = br.kedudukan && br.kedudukan[0];
    return '<div class="br' + (br.live ? ' ada-live' : '') + '">' +
      (o.tajuk ? '<div class="br-tajuk"><strong>' + esc(tajukAcara(a)) + '</strong><span>' + esc(subAcara(a)) + '</span></div>' : '') +
      '<div class="br-pokok"><div class="br-sf">' + brPerlawananHTML(brPerlawanan(br, 'SF1')) + brPerlawananHTML(brPerlawanan(br, 'SF2')) + '</div>' +
      '<div class="br-garis" aria-hidden="true"></div>' +
      '<div class="br-akhir">' + brPerlawananHTML(brPerlawanan(br, 'AKHIR')) + brPerlawananHTML(brPerlawanan(br, 'T3')) + '</div></div>' +
      (juara ? '<div class="br-juara" style="' + hv(juara) + '"><img src="' + rumah(juara).logo + '" alt=""><span>Juara</span><strong>' + esc(rumah(juara).permata) + '</strong></div>' : '') +
      '</div>';
  }

  /* Bracket yang sedang berjalan (web ibu bapa, guru & TV) */
  function bracketAktif(acara) {
    // Sedang berlangsung dahulu; kemudian yang sudah bermula tetapi belum ada juara
    return (acara || []).filter(function (a) {
      var b = a.bracket;
      return b && (b.live || (!b.kedudukan && b.perlawanan.some(function (m) { return m.status !== 'akan'; })));
    }).sort(function (x, y) { return (y.bracket.live ? 1 : 0) - (x.bracket.live ? 1 : 0) || ikutMasa(x, y); });
  }
  function bracketKadHTML(list) {
    if (!list.length) return '';
    return '<div class="card kad-br"><div class="card-head"><h2>Pra-acara · Kalah mati</h2>' +
      (list.some(function (a) { return a.bracket.live; }) ? '<span class="br-live"><span class="dot" aria-hidden="true"></span>LIVE</span>' : '') + '</div>' +
      list.map(function (a) { return bracketHTML(a, { tajuk: true }); }).join('') + '</div>';
  }

  // ---------- LIGA (pra-sukan): 6 perlawanan setiap acara + jadual kedudukan (a.liga dari Kod.gs) ----------
  /* 0.5 → ½, 2.5 → 2½ (Catur) */
  function skorLiga(n) { return n === '' || n == null ? '' : (n % 1 ? (Math.floor(n) || '') + '½' : String(n)); }
  function lgSisi(m, sisi) {
    var h = rumah(m[sisi]), lain = sisi === 'a' ? 'b' : 'a', x = m[sisi === 'a' ? 'skorA' : 'skorB'], y = m[lain === 'a' ? 'skorA' : 'skorB'];
    return '<span class="lg-r' + (m.status === 'tamat' && x < y ? ' kalah' : '') + '" style="' + hv(m[sisi]) + '"><img src="' + h.logo + '" alt=""><b>' + esc(h.permata) + '</b></span>';
  }
  function lgSkor(m) {
    var ada = m.status !== 'akan' && m.skorA !== '' && m.skorB !== '';
    return '<span class="lg-s">' + (ada ? '<b>' + skorLiga(m.skorA) + '</b><i>:</i><b>' + skorLiga(m.skorB) + '</b>' : '<small>lwn</small>') + '</span>';
  }
  /* Badminton: semasa LIVE nombor besar = mata set semasa; selepas tamat = bilangan set. Set lain dalam baris kecil. */
  function lgSet(m) {
    var s = m.set || [], live = m.status === 'live', lain = live ? s.slice(0, -1) : s;
    return lain.length ? '<small class="lg-set">' + lain.map(function (x, i) { return '<span><i>Set ' + (i + 1) + '</i> <bdi>' + x[0] + '–' + x[1] + '</bdi></span>'; }).join('') + '</small>' : '';
  }
  function lgPerlawanan(m) {
    var kini = m.status === 'live' && m.set && m.set.length ? m.set[m.set.length - 1] : null;
    return '<li class="lg-m' + (m.status === 'live' ? ' sedang' : '') + '"><small class="lg-k">' + (m.status === 'live' ? '<span class="br-live"><span class="dot" aria-hidden="true"></span>LIVE</span>' : '') +
      '<span>Perlawanan ' + m.kod.slice(1) + '</span>' + (kini ? '<b>Set ' + m.set.length + '</b>' : '') + (m.bahagian ? '<b>' + esc(m.bahagian) + '</b>' : '') + '</small>' + lgSisi(m, 'a') +
      lgSkor(kini ? { status: 'live', skorA: kini[0], skorB: kini[1] } : m) + lgSisi(m, 'b') + lgSet(m) + '</li>';
  }
  function lgJadual(l) {
    var beza = l.sistem !== 'catur';
    return '<table class="lg-t"><thead><tr><th scope="col" colspan="2">Rumah</th><th scope="col">Lawan</th><th scope="col">Menang</th>' + (beza ? '<th scope="col">Beza</th>' : '<th scope="col">Seri</th>') + '<th scope="col">Mata</th></tr></thead><tbody>' +
      l.jadual.map(function (q, i) {
        var h = rumah(q.rumah), d = q.dapat - q.lepas;
        return '<tr style="' + hv(q.rumah) + '"><td class="lg-n">' + (i + 1) + '</td><th scope="row"><img src="' + h.logo + '" alt=""><b>' + esc(h.permata) + '</b></th><td>' + q.main + '</td><td>' + q.menang + '</td><td><bdi>' +
          (beza ? (d > 0 ? '+' + d : d < 0 ? '−' + -d : '0') : q.seri) + '</bdi></td><td class="lg-mata">' + (skorLiga(q.mata) || '0') + '</td></tr>';
      }).join('') + '</tbody></table>';
  }
  /* o.tajuk = nama acara; o.penuh = semua 6 perlawanan (jadual); lalai = yang LIVE, atau perlawanan seterusnya */
  function ligaHTML(a, o) {
    o = o || {};
    var l = a.liga;
    if (!l) return '';
    var kini = l.perlawanan.filter(function (m) { return m.status === 'live'; }), nanti = l.perlawanan.filter(function (m) { return m.status === 'akan'; })[0];
    var tamat = l.perlawanan.filter(function (m) { return m.status === 'tamat'; }).length;
    var list = o.penuh ? l.perlawanan : (kini.length ? kini : (nanti ? [nanti] : []));
    return '<div class="lg' + (l.live ? ' ada-live' : '') + '">' +
      (o.tajuk ? '<div class="br-tajuk"><strong>' + esc(tajukAcara(a)) + '</strong><span>' + esc(subAcara(a)) + '</span></div>' : '') +
      (!o.penuh && !kini.length && nanti ? '<p class="lg-nanti">Perlawanan seterusnya</p>' : '') +
      (list.length ? '<ul class="lg-l">' + list.map(lgPerlawanan).join('') + '</ul>' : '') + lgJadual(l) +
      '<p class="lg-kira">' + tamat + ' daripada ' + l.perlawanan.length + ' perlawanan tamat</p></div>';
  }
  function ligaMula(a) { return !!a.liga && a.liga.perlawanan.some(function (m) { return m.status !== 'akan'; }); }
  function ligaAktif(acara) {
    return (acara || []).filter(function (a) { return ligaMula(a) && (a.liga.live || !a.liga.kedudukan) && a.status !== 'selesai'; })
      .sort(function (x, y) { return (y.liga.live ? 1 : 0) - (x.liga.live ? 1 : 0) || ikutMasa(x, y); });
  }
  function ligaKadHTML(list) {
    if (!list.length) return '';
    return '<div class="card kad-br kad-lg"><div class="card-head"><h2>Pra-acara · Liga</h2>' +
      (list.some(function (a) { return a.liga.live; }) ? '<span class="br-live"><span class="dot" aria-hidden="true"></span>LIVE</span>' : '') + '</div><div class="lg-grid">' +
      list.map(function (a) { return ligaHTML(a, { tajuk: true }); }).join('') + '</div></div>';
  }
  /* Ada perlawanan (bracket atau liga) sedang LIVE → data ditarik lebih kerap */
  function adaPerlawananLive(d) { return !!d && (d.acara || []).some(function (a) { return (a.bracket && a.bracket.live) || (a.liga && a.liga.live); }); }

  // ---------- Ruang pengadil: kad perlawanan (halaman pengadil & admin › Pengadil). x = item senaraiPengadil_ (Kod.gs) ----------
  var ST_PG = { akan: 'Belum mula', live: 'LIVE', gagal: 'Perlu dibetulkan', semak: 'Menunggu Sir', sah: 'Diluluskan', tamat: 'Tamat' };
  function namaPerlawanan(kod) { return NAMA_BR[kod] || 'Perlawanan ' + String(kod).slice(1); }
  /* Nama bahagian ke-i: "Set 2", "Separuh masa 1", "Penalti", "Mata penentu" */
  function pgBahagian(f, i) { return i === 2 && f.j === 'gol' ? 'Penalti' : i === 2 && f.jumlah ? 'Mata penentu' : f.n + ' ' + (i + 1); }
  /* Set ke-i tamat? (sama seperti setTamat_ dalam Kod.gs) */
  function pgSetTamat(f, p, ct, i) {
    var s = p[i];
    return !!s && s[0] !== s[1] && (!!(ct && ct[i]) || (f.pemain ? Math.min(s[0], s[1]) === 0 : Math.max(s[0], s[1]) >= f.had[i]));
  }
  /* Skor perlawanan: jumlah gol, bilangan set dimenangi, atau mata catur */
  function pgSkor(x) {
    var f = x.f, p = x.p || [];
    if (!p.length) return x.skor || [0, 0];
    if (f.j === 'catur') return p[0];
    if (f.j === 'gol') return p.slice(0, 2).reduce(function (t, s) { return [t[0] + s[0], t[1] + s[1]]; }, [0, 0]);
    return p.reduce(function (t, s, i) { if (pgSetTamat(f, p, x.ct, i) && !(f.jumlah && i === 2)) t[s[0] > s[1] ? 0 : 1]++; return t; }, [0, 0]);
  }
  function pgCip(x) { return '<span class="rf-cip rf-' + x.st + '">' + (ST_PG[x.st] || esc(x.st)) + '</span>'; }
  function pgLawan(x) {
    var sisi = function (r) { return r ? '<span class="rf-r"><img src="' + rumah(r).logo + '" alt=""><b>' + esc(rumah(r).permata) + '</b></span>' : '<span class="rf-r"><b>?</b></span>'; };
    var p = x.p || [], main = x.st === 'live' || x.st === 'gagal';
    var kini = main && x.f.j === 'set' && p.length ? p[p.length - 1] : pgSkor(x);
    return '<div class="rf-lw">' + sisi(x.a) + '<strong>' + (x.st === 'akan' || (main && x.f.j === 'catur') ? '<small>lwn</small>' : skorLiga(kini[0]) + ' : ' + skorLiga(kini[1])) + '</strong>' + sisi(x.b) + '</div>' +
      (x.st !== 'akan' && x.f.j !== 'catur' && p.length ? '<p class="rf-butir">' + p.map(function (s, i) { return '<span>' + pgBahagian(x.f, i) + '</span> ' + s[0] + '–' + s[1]; }).join(' · ') + '</p>'
        : (x.catatan ? '<p class="rf-butir">' + esc(x.catatan) + '</p>' : ''));
  }

  // ---------- Rekod sekolah: tanda keputusan yang memecahkan rekod lama ----------
  var URUTAN_R = ['BIRU', 'KUNING', 'MERAH', 'HIJAU'];
  function rumahRekod(id) { return URUTAN_R.indexOf(id) >= 0 ? rumah(id).permata : id; }   // rekod 2026: nama rumah lama
  function rekodBaruHTML(r) { return '<span class="rek-baru">🏅 Rekod baharu sekolah</span>' + (r && r.bonus ? ' <span class="rek-baru">+' + esc(r.bonus) + ' mata bonus</span>' : ''); }
  function adaRekodBaru(a) { return !!(a && (a.keputusan || []).some(function (k) { return k.rekodBaru; })); }
  function notaRekodHTML(a) {
    if (!a || !a.rekod) return '';
    var r = a.rekod, pecah = adaRekodBaru(a);
    var siapa = [r.nama, r.rumah ? rumahRekod(r.rumah) : '', r.tahun].filter(Boolean).map(esc).join(' · ');
    return '<p class="rek-nota' + (pecah ? ' pecah' : '') + '">' + (pecah ? '🏅 Rekod lama: <s>' + esc(r.catatan) + '</s>' : 'Rekod sekolah: <b>' + esc(r.catatan) + '</b>') +
      (siapa ? ' <span>' + siapa + '</span>' : '') + '</p>';
  }

  // ---------- Cabutan tapak khemah & lorong balapan (tab Undian) ----------
  var KHAS = [
    { id: 'KHEMAH', nama: 'Tapak khemah rumah', ikon: '⛺', label: function (i) { return 'Khemah ' + (i + 1); } },
    { id: 'LORONG', nama: 'Lorong balapan', ikon: '🏃', label: function (i) { return 'Lorong ' + (i + 1) + ' & ' + (i + 5); } }
  ];
  function undianKhasHTML(u, kelas) {
    if (!u || (!u.khemah && !u.lorong)) return '';
    var blok = function (k, list) {
      if (!list) return '';
      return '<div class="khas-blok"><h3>' + k.ikon + ' ' + esc(k.nama) + '</h3><ul class="khas-senarai">' + list.map(function (r, i) {
        var h = rumah(r);
        return '<li style="' + hv(r) + '"><span>' + esc(k.label(i)) + '</span><b><img src="' + h.logo + '" alt="">' + esc(h.permata) + '</b></li>';
      }).join('') + '</ul></div>';
    };
    return '<div class="card kad-khas' + (kelas ? ' ' + kelas : '') + '"><div class="card-head"><h2>Keputusan cabutan</h2></div>' +
      blok(KHAS[0], u.khemah) + blok(KHAS[1], u.lorong) + (u.lorong ? '<p class="note">Lorong 5–8 mengikut susunan rumah yang sama seperti lorong 1–4.</p>' : '') + '</div>';
  }

  // ---------- Jawatankuasa Hari Sukan (master list, blok COMMITTEE) — dipapar di semua web ----------
  function ajkHTML(list, kelas) {
    if (!list || !list.length) return '';
    return '<div class="card kad-ajk' + (kelas ? ' ' + kelas : '') + '"><div class="card-head"><h2>Jawatankuasa Hari Sukan</h2><span class="updated">' + list.length + ' orang</span></div>' +
      '<ul class="ajk">' + list.map(function (x, i) {
        var tugas = String(x.jawatan || '').split(/\s*[\/,]\s*/).filter(Boolean);
        return '<li' + (i === 0 ? ' class="ajk-ketua"' : '') + '><strong>' + esc(x.nama) + '</strong>' +
          (tugas.length ? '<span class="ajk-tugas">' + tugas.map(function (t) { return '<em>' + esc(t) + '</em>'; }).join('') + '</span>' : '') + '</li>';
      }).join('') + '</ul></div>';
  }

  // ---------- Guru rumah sukan (master list, dibaca live) — ketua dahulu ----------
  function pecahJawatan(x) {
    var t = String((x && x.jawatan) || '').split(/\s*\/\s*/).filter(Boolean);
    var k = /^KETUA$/i.test(t[0] || '');
    return { ketua: k, tugas: k ? t.slice(1) : t };
  }
  /* tugas = true: papar juga tugas jawatankuasa setiap guru (web guru) */
  function guruSenarai(g, tugas) {
    return '<ul class="guru-senarai' + (tugas ? ' guru-tugas' : '') + '">' + g.map(function (x) {
      var j = pecahJawatan(x);
      return '<li' + (j.ketua ? ' class="ketua"' : '') + '><span class="guru-nama" data-asal>' + esc(x.nama) + '</span>' +
        (j.ketua ? ' <span class="guru-jaw">KETUA</span>' : '') +
        (tugas && j.tugas.length ? '<small data-asal>' + esc(j.tugas.join(' · ')) + '</small>' : '') + '</li>';
    }).join('') + '</ul>';
  }

  window.Sukan = {
    guruSenarai: guruSenarai, pecahJawatan: pecahJawatan,
    ajkHTML: ajkHTML, KHAS: KHAS, undianKhasHTML: undianKhasHTML,
    rekodBaruHTML: rekodBaruHTML, notaRekodHTML: notaRekodHTML, adaRekodBaru: adaRekodBaru, rumahRekod: rumahRekod,
    namaPerlawanan: namaPerlawanan, pgBahagian: pgBahagian, pgSetTamat: pgSetTamat, pgSkor: pgSkor, pgCip: pgCip, pgLawan: pgLawan,
    bracketHTML: bracketHTML, menangBr: menangBr,
    lembut: lembut, peralihan: peralihan, tabCahaya: tabCahaya,
    kiraPingat: kiraPingat, pingatHTML: pingatHTML, ikonPingat: ikonPingat, kiraNaik: kiraNaik, tukarAnimasi: tukarAnimasi, GERAK: GERAK,
    RUMAH: RUMAH, URUTAN_RUMAH: URUTAN_RUMAH, KAT: KAT, KAT_PENDEK: KAT_PENDEK, JAN: JAN,
    permataKecil: permataKecil, ikonSedia: ikonSedia, ikonLoceng: ikonLoceng,
    katSenarai: katSenarai, katPendek: katPendek, katNama: katNama, katAda: katAda,
    $: $, $$: $$, esc: esc, rumah: rumah, hv: hv, namaRumah: namaRumah,
    masaPapar: masaPapar, minit: minit, masaHTML: masaHTML, jamKemaskini: jamKemaskini,
    tajukAcara: tajukAcara, subAcara: subAcara, tempatAcara: tempatAcara, ikutMasa: ikutMasa, liga: liga, undiLalai: undiLalai, chevron: chevron,
    setTarikhUtama: setTarikhUtama, hariAcara: hariAcara, hariIni: hariIni, tarikhPapar: tarikhPapar,
    ligaHTML: ligaHTML, ligaMula: ligaMula, ligaAktif: ligaAktif, ligaKadHTML: ligaKadHTML, skorLiga: skorLiga, adaPerlawananLive: adaPerlawananLive,
    bracketAktif: bracketAktif, bracketKadHTML: bracketKadHTML,
    pillKeputusan: pillKeputusan, papanMarkahHTML: papanMarkahHTML
  };
})();
