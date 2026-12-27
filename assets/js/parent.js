/* Halaman IBU BAPA — awam, tanpa login */
(function () {
  'use strict';
  var C = window.SUKAN_CONFIG || {};
  var API = window.SukanAPI;
  var S = window.Sukan, $ = S.$, esc = S.esc;
  var BELUM = '<span class="placeholder">Belum disahkan</span>';

  var DATA = null;
  var filterKat = 'SEMUA', hanyaKeputusan = false;
  var hasilCari = [], cariSusunan = null, cariLebih = false;

  function cariAcara(no) {
    var list = (DATA && DATA.acara) || [];
    for (var i = 0; i < list.length; i++) if (String(list[i].no) === String(no)) return list[i];
    return null;
  }
  function pillStatus(a) {
    if (a.status === 'berlangsung') return '<span class="pill pill-live">Berlangsung</span>';
    if (a.status === 'bersedia') return '<span class="pill pill-sedia">Bersedia</span>';
    if (a.status === 'selesai' && !(a.keputusan && a.keputusan.length)) return '<span class="pill pill-done">Menunggu keputusan</span>';
    return '';
  }
  function urlAwam() { return C.URL_AWAM || location.href.split('#')[0]; }
  function kongsiWA(teks) {
    teks = window.SukanBahasa.teks(teks);
    window.open('https://wa.me/?text=' + encodeURIComponent(teks + '\n\n' + urlAwam()), '_blank', 'noopener');
  }

  // ---------- UTAMA ----------
  function renderLive() { S.lembut($('#live'), liveHTML()); }
  // ---------- Bracket pra-acara (kalah mati) ----------
  function bracketAktif() { return S.bracketAktif(DATA.acara); }
  function adaLive() { return S.adaPerlawananLive(DATA); }
  function renderBracket() { S.lembut($('#bracket'), S.bracketKadHTML(bracketAktif()) + S.ligaKadHTML(S.ligaAktif(DATA.acara))); }
  // "7:00 pagi" jika hari ini / tanpa tarikh; "Sab, 13 Mac · 7:00 pagi" jika hari lain
  function bilaAcara(a) {
    var h = S.hariAcara(a), m = a.masa ? S.masaPapar(a.masa) : '';
    if (!h || h === S.hariIni()) return m;
    return S.tarikhPapar(h, true) + (m ? ' · ' + m : '');
  }
  // "DODGEBALL (P)" — jantina ringkas (L)/(P)/(C); kategori pada baris bawah ("Kategori B")
  function namaPendek(a) {
    return S.tajukAcara(a);
  }
  function katPenuh(a) {
    if (a.jenis === 'perbarisan') return '';
    return S.katPendek(a.kategori);
  }
  function liveHTML() {
    var list = DATA.acara.slice().sort(S.ikutMasa);
    var now = list.filter(function (a) { return a.status === 'berlangsung'; });
    // Ikut jadual: "seterusnya" hanya acara SELEPAS acara terakhir yang sudah dipanggil,
    // berlangsung atau selesai. Acara yang sudah lepas (cth. perbarisan) tidak diulang.
    var akhir = -1;
    list.forEach(function (a, i) { if (a.status !== 'akan' || (a.keputusan && a.keputusan.length)) akhir = i; });
    var next = list.filter(function (a, i) { return i > akhir && a.status === 'akan'; }).slice(0, 3);
    var html, hari0;
    if (now.length) {
      html = '<div class="card live"><span class="live-label"><span class="dot" aria-hidden="true"></span>Sedang berlangsung</span>' +
        now.map(function (a) {
          return '<p class="live-now">' + esc(S.tajukAcara(a)) + '</p><p class="live-sub">' + esc(S.subAcara(a)) + '</p>';
        }).join('');
    } else if (!next.length) {
      html = '<div class="card live done"><span class="live-label">Tamat</span><p class="live-now">Semua acara telah selesai</p><p class="live-sub">Terima kasih kerana bersama kami.</p>';
    } else {
      // Kad ringkas: label kecil, nama acara besar, tarikh+masa dalam pil kuning.
      var pertama = !list.some(function (a) { return a.status === 'selesai'; });
      var bila0 = bilaAcara(next[0]);
      hari0 = S.hariAcara(next[0]);
      html = '<div class="card live"><span class="live-label">' + (pertama ? 'Belum bermula · Acara pertama' : 'Rehat · Acara seterusnya') + '</span>' +
        '<p class="live-now">' + esc(namaPendek(next[0])) + '</p>' +
        (katPenuh(next[0]) ? '<p class="live-sub">' + esc(katPenuh(next[0])) + '</p>' : '') +
        (S.tempatAcara(next[0]) ? '<p class="live-tempat">📍 ' + esc(S.tempatAcara(next[0])) + '</p>' : '') +
        (bila0 ? '<span class="live-bila">' + esc(bila0) + '</span>' : '');
      next = next.slice(1);
    }
    if (next.length) {
      html += '<div class="live-next"><span class="live-next-label">Seterusnya</span><ul>' + next.map(function (a) {
        var t = (hari0 !== undefined && S.hariAcara(a) === hari0 && a.masa) ? S.masaPapar(a.masa) : bilaAcara(a);
        return '<li><time>' + (t ? esc(t) : 'Acara ' + a.no) + '</time><span>' + esc(namaPendek(a)) + ((katPenuh(a) || S.tempatAcara(a)) ? '<small>' + esc([katPenuh(a), S.tempatAcara(a) ? '📍 ' + S.tempatAcara(a) : ''].filter(Boolean).join(' · ')) + '</small>' : '') + '</span></li>';
      }).join('') + '</ul></div>';
    }
    return html + '</div>' + kadSedia(list);
  }

  // Acara yang Sir Akmal umumkan "bersedia" (contoh: /sedia 12 di Telegram)
  function kadSedia(list) {
    var sedia = list.filter(function (a) { return a.status === 'bersedia'; });
    if (!sedia.length) return '';
    return '<section class="card sedia" aria-live="polite"><div class="sedia-head">' + S.ikonSedia() +
      '<div><span class="sedia-label"><span class="dot dot-sedia" aria-hidden="true"></span>Sila bersedia</span>' +
      '<p class="sedia-note">Peserta acara di bawah, sila lapor di khemah rumah masing-masing sekarang.</p></div></div>' +
      '<ul class="sedia-list">' + sedia.map(function (a) {
        return '<li><time>' + esc(S.masaPapar(a.masa)) + '</time><div><strong>' + esc(S.tajukAcara(a)) + '</strong><span>' + esc(S.subAcara(a)) + '</span></div></li>';
      }).join('') + '</ul>' +
      '<a class="btn btn-sedia" href="#cari">Semak acara anak saya</a>' + barisAmaran() + '</section>';
  }

  // Pilihan amaran telefon (hanya jika telefon menyokong)
  function barisAmaran() {
    var A = window.Amaran;
    if (!A || !A.tersedia()) return '';
    if (A.hidup() && !A.siap()) {
      return '<button type="button" class="sedia-amaran" data-amaran>' + S.ikonLoceng() + '<span>Notifikasi belum siap: pop-up wajib dihidupkan.</span><b>Selesaikan</b></button>';
    }
    if (A.hidup()) {
      return '<button type="button" class="sedia-amaran on" data-amaran>' + S.ikonLoceng() + '<span>Notifikasi dipasang untuk ' +
        esc(A.anak().map(function (k) { return k.nama.split(' ')[0]; }).join(', ')) + '</span><b>Urus</b></button>';
    }
    return '<button type="button" class="sedia-amaran" data-amaran>' + S.ikonLoceng() +
      '<span>Mahu telefon berbunyi bila anak anda dipanggil?</span><b>Pasang notifikasi</b></button>';
  }

  /* Kedudukan sejak lawatan terakhir: papan markah mula dari kedudukan LAMA (yang ibu bapa lihat kali lepas)
     lalu meluncur ke TERKINI; setiap rumah ada lencana ▲▼ + "dulu #n" dan "+mata". */
  var KUNCI_LAWAT = 'sukan_lawatan_v1', lawatMula = false, lawatBeza = null;
  function bacaLawat() { try { var s = JSON.parse(localStorage.getItem(KUNCI_LAWAT)); return s && s.rumah && s.rumah.length ? s : null; } catch (e) { return null; } }
  function simpanLawat() {
    try { localStorage.setItem(KUNCI_LAWAT, JSON.stringify({ t: Date.now(), rumah: DATA.rumah.map(function (r) { return { id: r.id, mata: r.mata, kedudukan: r.kedudukan }; }) })); } catch (e) { /* abaikan */ }
  }
  function sudahLama(t) {
    var m = Math.max(1, Math.round((Date.now() - t) / 60000));
    return m < 60 ? m + ' minit' : m < 1440 ? Math.round(m / 60) + ' jam' : Math.round(m / 1440) + ' hari';
  }
  function bezaLawat(lama) {
    var peta = {}, ada = false, rows = DATA.rumah.map(function (r) {
      var l = lama.rumah.filter(function (x) { return x.id === r.id; })[0];
      if (!l) return { id: r.id, mata: r.mata, kedudukan: r.kedudukan };
      if (l.mata !== r.mata || l.kedudukan !== r.kedudukan) ada = true;
      peta[r.id] = { dulu: l.kedudukan, kini: r.kedudukan, mata: r.mata - l.mata };
      return { id: r.id, mata: l.mata, kedudukan: l.kedudukan };
    });
    return ada ? { t: lama.t, rows: rows, rumah: peta } : null;
  }
  function lencanaLawat() {
    var sb = $('#scoreboard'), nota = $('#sb-lawat');
    if (!lawatBeza) { nota.hidden = true; return; }
    Object.keys(lawatBeza.rumah).forEach(function (id) {
      var b = lawatBeza.rumah[id], nm = sb.querySelector('[data-id="' + id + '"] .sb-name');
      if (!nm || nm.querySelector('.sb-ubah')) return;
      var naik = b.dulu - b.kini, teks = [];
      if (naik > 0) teks.push('▲ ' + naik); else if (naik < 0) teks.push('▼ ' + Math.abs(naik));
      if (b.mata) teks.push('+' + b.mata);
      if (!teks.length) return;
      var e = document.createElement('em');
      e.className = 'sb-ubah ' + (naik > 0 ? 'naik' : naik < 0 ? 'turun' : 'sama');
      e.textContent = teks.join(' · ') + (naik ? ' · dulu #' + b.dulu : '');
      nm.appendChild(e);
    });
    nota.hidden = false;
    nota.innerHTML = 'Perubahan sejak anda lawat <b>' + esc(sudahLama(lawatBeza.t)) + ' lalu</b> <button type="button" class="sb-lawat-tutup" data-lawat-tutup>Tutup</button>';
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-lawat-tutup]')) {
      lawatBeza = null; $('#sb-lawat').hidden = true;
      S.$$('#scoreboard .sb-ubah').forEach(function (x) { x.style.display = 'none'; });
    }
  });
  function papanLawat() {
    var sb = $('#scoreboard');
    if (!sb.__awal) { sb.__awal = true; sb.classList.add('sb-awal'); setTimeout(function () { sb.classList.remove('sb-awal'); }, 1800); }
    if (DATA.__cache) { S.tukarAnimasi(sb, S.papanMarkahHTML(DATA.rumah, DATA.acara)); return; }   // data simpanan: paparan segera, bukan "lawatan"
    if (!lawatMula) {
      lawatMula = true;
      var lama = bacaLawat(); lawatBeza = lama ? bezaLawat(lama) : null;
      if (lawatBeza && S.GERAK) {
        var html = S.papanMarkahHTML(lawatBeza.rows, DATA.acara);
        sb.innerHTML = html; sb.__sb = html;
        var nota = $('#sb-lawat'); nota.hidden = false; nota.textContent = 'Kedudukan terakhir anda lihat… bergerak ke kedudukan terkini';
        setTimeout(function () { S.tukarAnimasi(sb, S.papanMarkahHTML(DATA.rumah, DATA.acara)); setTimeout(lencanaLawat, 1700); }, 1100);
        simpanLawat();
        return;
      }
    }
    S.tukarAnimasi(sb, S.papanMarkahHTML(DATA.rumah, DATA.acara));
    lencanaLawat();
    simpanLawat();
  }

  // Papan markah naik satu per satu (tempat 1 dahulu) setiap kali discroll masuk ke skrin (permintaan Sir Akmal)
  var naikDah = false;
  function naikSekali() {
    if (naikDah || !S.GERAK || !('IntersectionObserver' in window)) return;
    naikDah = true;
    var sb = $('#scoreboard'), mula = Date.now(), tm;
    sb.classList.add('sb-tunggu');
    new IntersectionObserver(function (e) {
      var x = e[e.length - 1];
      if (!x.isIntersecting) { clearTimeout(tm); sb.classList.remove('sb-naik'); sb.classList.add('sb-tunggu'); return; }
      if (x.intersectionRatio < 0.3) return;
      clearTimeout(tm);
      tm = setTimeout(function () {   // baru buka laman: tunggu laman siap masuk supaya animasi jelas
        sb.classList.remove('sb-tunggu'); sb.classList.add('sb-naik');
        tm = setTimeout(function () { sb.classList.remove('sb-naik'); }, 2200);
      }, Math.max(0, 900 - (Date.now() - mula)));
    }, { threshold: [0, 0.3] }).observe(sb);
  }

  function renderPapanMarkah() {
    naikSekali();
    papanLawat();
    S.$$('#scoreboard .sb-row').forEach(function (li) {
      li.setAttribute('tabindex', '0'); li.setAttribute('role', 'button');
      li.setAttribute('aria-label', 'Butiran ' + S.namaRumah(li.getAttribute('data-id')));
    });
    S.tukarAnimasi($('#pingat'), S.pingatHTML(DATA.acara));
    $('#updated').textContent = S.jamKemaskini(DATA.dikemaskini);
    var note = $('#sb-note');
    if (DATA.sementara > 0) {
      note.hidden = false;
      note.textContent = 'Termasuk ' + DATA.sementara + ' keputusan sementara yang belum disahkan.';
    } else note.hidden = true;
  }

  // ---------- Banner utama: tarikh, kira detik, lokasi ----------
  function hariLagi(iso) {
    if (!iso) return null;
    var d = new Date(iso + 'T00:00:00'), kini = new Date();
    if (isNaN(d)) return null;
    kini.setHours(0, 0, 0, 0);
    return Math.round((d - kini) / 864e5);
  }
  function sudahMula() {
    return DATA.acara.some(function (a) { return a.status !== 'akan' || (a.keputusan && a.keputusan.length); });
  }
  function butangPeta(i) {
    return i.petaUrl && /^https:\/\//.test(i.petaUrl)
      ? '<a class="btn btn-ghost btn-sm" href="' + esc(i.petaUrl) + '" target="_blank" rel="noopener">' + IKON_PETA + 'Buka peta</a>' : '';
  }
  var IKON_PETA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="9.5" r="2.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  function renderHero() {
    var i = DATA.info || {}, n = hariLagi(i.tarikhISO);
    if (sudahMula()) {   // hari sukan: banner besar diganti kad ringkas di bawah
      S.lembut($('#hero'), '');
      S.lembut($('#info-mini'), '<div class="card"><div class="card-head"><h2>Info ringkas</h2><a href="#info" class="updated">Info lanjut</a></div>' +
        '<dl class="facts"><div><dt>Tarikh</dt><dd>' + (i.tarikh ? esc(i.tarikh) : BELUM) + '</dd></div>' +
        '<div><dt>Lokasi</dt><dd>' + (i.lokasi ? esc(i.lokasi) : BELUM) + '</dd></div></dl>' +
        (butangPeta(i) ? '<div class="mt">' + butangPeta(i) + '</div>' : '') + '</div>');
      return;
    }
    S.lembut($('#info-mini'), '');
    var detik = n == null ? '' : (n > 0 ? '<button type="button" class="hero-detik" data-hitung aria-haspopup="dialog"><strong data-kira="' + n + '">' + n + '</strong><span>hari lagi</span></button>'
      : (n === 0 ? '<button type="button" class="hero-detik hari-ini" data-hitung aria-haspopup="dialog"><strong>Hari ini!</strong></button>' : ''));
    var peta = i.petaUrl && /^https:\/\//.test(i.petaUrl) ? ' <a class="hero-peta" href="' + esc(i.petaUrl) + '" target="_blank" rel="noopener">' + IKON_PETA + 'Peta</a>' : '';
    S.lembut($('#hero'), '<section class="card hero hero-ringkas" aria-label="Hari Sukan 2027">' +
      '<div class="hero-atas"><span class="hero-kicker">' + esc(i.tema || 'Sukan Tahunan Sekolah Tinta') + '</span>' + detik + '</div>' +
      '<dl class="hero-fakta"><div><dt>Tarikh</dt><dd>' + (i.tarikh ? esc(i.tarikh) : BELUM) + '</dd></div>' +
      '<div><dt>Masa</dt><dd>' + (i.masa ? esc(i.masa) : BELUM) + '</dd></div>' +
      '<div><dt>Lokasi</dt><dd>' + (i.lokasi ? esc(i.lokasi) : BELUM) + peta + '</dd></div></dl></section>');
  }

  // ---------- Keputusan terkini (3 acara terakhir yang ada keputusan) ----------
  function acaraBerkeputusan() {
    return DATA.acara.filter(function (a) { return a.keputusan && a.keputusan.length; }).sort(S.ikutMasa);
  }
  function podiumHTML(a, had) {
    return '<ol class="podium">' + a.keputusan.slice().sort(function (x, y) { return x.kedudukan - y.kedudukan; }).slice(0, had || 3).map(function (r) {
      var h = S.rumah(r.rumah);
      return '<li style="' + S.hv(r.rumah) + '"><span class="pd-pos pd-' + esc(r.kedudukan) + '">' + esc(r.kedudukan) + '</span><img src="' + h.logo + '" alt="">' +
        '<span class="pd-nama"><b>' + esc(h.permata) + '</b>' + (a.jenis === 'individu' && r.nama ? '<small>' + esc(r.nama) + '</small>' : '') +
        (r.rekodBaru ? '<small class="pd-rekod">🏅 Rekod baharu · ' + esc(r.catatan) + '</small>' : '') + '</span></li>';
    }).join('') + '</ol>';
  }
  function terkiniHTML(had) {
    var list = acaraBerkeputusan().reverse().slice(0, had || 3);
    if (!list.length) return '';
    return list.map(function (a) {
      return '<div class="tk' + (S.adaRekodBaru(a) ? ' tk-rekod' : '') + '" data-id="tk-' + esc(a.no) + '"><div class="tk-kepala"><strong>' + esc(S.tajukAcara(a)) + '</strong><span>' + esc(S.subAcara(a)) + '</span></div>' +
        (S.adaRekodBaru(a) ? '<p class="tk-rekod-teks">🏅 Rekod baharu sekolah!' + (a.rekod ? ' Rekod lama: <s>' + esc(a.rekod.catatan) + '</s>' : '') + '</p>' : '') +
        (a.jenis === 'perbarisan' ? podiumHTML(a, 4) : podiumHTML(a)) + '</div>';
    }).join('');
  }
  function renderTerkini() {
    var isi = terkiniHTML(3);
    S.lembut($('#terkini'), isi ? '<div class="card"><div class="card-head"><h2>Keputusan Terkini</h2><a class="updated" href="#jadual" data-semua-keputusan>Semua keputusan</a></div>' + isi + '</div>' : '');
  }

  // ---------- Butiran rumah (tekan papan markah / pingat) ----------
  function bukaRumah(id) {
    var d = $('#rumah-dialog'), h = S.rumah(id), i = DATA.info || {};
    var baris = DATA.rumah.filter(function (r) { return r.id === id; })[0] || { mata: 0, kedudukan: '-' };
    var pg = S.kiraPingat(DATA.acara).filter(function (r) { return r.id === id; })[0];
    var menang = [];
    acaraBerkeputusan().forEach(function (a) {
      a.keputusan.forEach(function (k) { if (k.rumah === id) menang.push({ a: a, k: k }); });
    });
    menang.sort(function (x, y) { return x.k.kedudukan - y.k.kedudukan || S.ikutMasa(x.a, y.a); });
    d.setAttribute('style', S.hv(id));
    d.innerHTML = '<div class="rd-kepala"><img src="' + h.logo + '" alt=""><div><span>Rumah ' + esc(h.warna) + '</span><h2 id="rd-tajuk">' + esc(h.permata) + '</h2></div>' +
      '<button type="button" class="sheet-tutup" data-tutup-rumah aria-label="Tutup">✕</button></div>' +
      '<div class="rd-stat"><div><strong>' + esc(baris.kedudukan) + '</strong><span>Kedudukan</span></div><div><strong>' + esc(baris.mata) + '</strong><span>Mata</span></div>' +
      '<div><strong>' + S.ikonPingat('emas') + pg.emas + '</strong><span>Emas</span></div><div><strong>' + S.ikonPingat('perak') + pg.perak + '</strong><span>Perak</span></div>' +
      '<div><strong>' + S.ikonPingat('gangsa') + pg.gangsa + '</strong><span>Gangsa</span></div></div>' +
      '<dl class="facts rd-fakta">' + (i.guru && (i.guru[id] || []).length ? '<div><dt>Guru rumah</dt><dd>' + S.guruSenarai(i.guru[id]) + '</dd></div>'
        : (i.ketua && i.ketua[id] ? '<div><dt>Guru rumah</dt><dd>' + esc(i.ketua[id]) + '</dd></div>' : '')) +
      '<div><dt>Pakaian</dt><dd>' + (i.pakaian && i.pakaian[id] ? esc(i.pakaian[id]) : BELUM) + '</dd></div></dl>' +
      '<h3 class="rd-sub">Keputusan rumah ini</h3>' +
      (menang.length ? '<ul class="rd-senarai">' + menang.map(function (m) {
        return '<li><span class="pd-pos pd-' + esc(m.k.kedudukan) + '">' + esc(m.k.kedudukan) + '</span><div><strong>' + esc(S.tajukAcara(m.a)) + '</strong><span>' +
          esc(S.katPendek(m.a.kategori)) + (m.a.jenis === 'individu' && m.k.nama ? ' · ' + esc(m.k.nama) : '') + '</span></div>' + (m.a.tanpaMata ? '' : '<b>+' + esc(m.k.mata) + '</b>') + '</li>';
      }).join('') + '</ul>' : '<p class="placeholder pad">Belum ada keputusan.</p>') +
      '<button type="button" class="btn btn-dark rd-ok" data-tutup-rumah>Tutup</button>';
    if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  }
  function tutupRumah() { var d = $('#rumah-dialog'); if (d.open) d.close(); }

  // ---------- Paparan TV / projektor (#tv) ----------
  var jamTV = null;
  function tarikhPenuh(d) {
    var hari = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
    var bulan = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
    return hari[d.getDay()] + ', ' + d.getDate() + ' ' + bulan[d.getMonth()] + ' ' + d.getFullYear();
  }
  function jamPenuh(d) {
    var h = d.getHours(), m = d.getMinutes();
    return ((h % 12) || 12) + ':' + (m < 10 ? '0' : '') + m + ' ' + (h < 12 ? 'pagi' : (h < 14 ? 'tengah hari' : 'petang'));
  }
  function detikJam() { var j = $('#tv-jam'); if (j) { var d = new Date(); j.innerHTML = '<b>' + jamPenuh(d) + '</b><span>' + tarikhPenuh(d) + '</span>'; } }
  function renderTV() {
    if (!$('#tv-sb')) {
      $('#tv').innerHTML = '<div class="tv-kepala"><span class="logo-chip"><img src="assets/img/logo-sekolah-tinta.png" alt="Sekolah Tinta"></span>' +
        '<div class="tv-judul"><span>The 4 Jewels</span><h1>HARI SUKAN 2027</h1></div><div class="tv-qr" id="tv-qr" hidden></div><div class="tv-jam" id="tv-jam"></div>' +
        '<div class="tv-alat"><span data-bahasa></span><button type="button" class="btn btn-ghost btn-sm" data-tv-galeri>Galeri</button>' +
        '<button type="button" class="btn btn-sm tv-penuh" data-skrin-penuh><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Skrin penuh</span></button>' +
        '<a class="btn btn-ghost btn-sm" href="admin.html">Keluar</a></div></div>' +
        '<div class="tv-grid"><section class="tv-kad tv-papan"><h2>Papan Markah</h2><div class="tv-umum" id="tv-umum" aria-live="polite"></div><div class="sb-kepala tv-kepala" aria-hidden="true"><span>Rumah</span><span class="sb-pg"><i title="Emas">🥇</i><i title="Perak">🥈</i><i title="Gangsa">🥉</i></span><span>Mata</span></div><ol class="scoreboard" id="tv-sb"></ol></section>' +
        '<section class="tv-panggung" id="tv-panggung" aria-live="polite"></section>' +
        '<div class="tv-sisi"><div id="tv-bracket"></div><div id="tv-live"></div><section class="tv-kad"><h2>Kedudukan Pingat</h2><div id="tv-pingat"></div></section>' +
        '<section class="tv-kad"><h2>Keputusan Terkini</h2><div id="tv-terkini"></div></section></div></div>' +
        '<div class="tv-undi" id="tv-undi" aria-hidden="true"><div class="ud-kepala"><span class="logo-chip"><img src="assets/img/logo-sekolah-tinta.png" alt="Sekolah Tinta"></span>' +
        '<div class="ud-judul"><span>Mesyuarat · Khemah · Lorong · Bracket pra-acara</span><h1>Cabutan Hari Sukan 2027</h1></div><div class="ud-kemajuan" id="ud-kemajuan"></div>' +
        '<button type="button" class="btn btn-sm tv-penuh" data-skrin-penuh><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Skrin penuh</span></button></div>' +
        '<div class="ud-lapis" id="ud-grid">' +
          '<section class="ud-lap ud-lap-1"><h3 class="ud-lap-t"><i></i>Menunggu cabut undi<small id="ud-l1-n"></small></h3><div class="ud-baris" id="ud-l1"></div></section>' +
          '<section class="ud-lap ud-lap-2"><h3 class="ud-lap-t"><i></i>Baru dicabut</h3><div class="ud-baris" id="ud-l2"></div></section>' +
          '<section class="ud-lap ud-lap-3"><h3 class="ud-lap-t"><i></i>Sudah dicabut</h3><div class="ud-jalur" id="ud-l3"></div></section></div>' +
        '<div class="ud-dedah" id="ud-dedah" aria-live="assertive"></div></div>' +
        '<div class="tv-selang" id="tv-selang" hidden><div id="tv-slaid"></div><div class="tv-qr tv-qr-besar" id="tv-qr-selang" hidden></div></div>';
    }
    detikJam();
    renderQRTV();
    // Acara berlangsung → panggung besar + papan markah kecil. Keputusan RASMI → papan markah besar semula, mata naik.
    var f = kiraFokus(), fokus = !!(f && f.a), body = document.body;
    var baruRasmi = rasmiBaharu();
    var tukarSusun = fokus !== body.classList.contains('tv-fokus');
    var isiPanggung = fokus ? panggungHTML(f) : '';
    clearTimeout(tvPapanT);
    if (tukarSusun) {
      if (fokus) tvSelang(false);
      S.peralihan(function () { body.classList.toggle('tv-fokus', fokus); var p = $('#tv-panggung'); p.__html = isiPanggung; p.innerHTML = isiPanggung; detikLive(); });
      if (!fokus) tvPapanT = setTimeout(function () { kemasPapan(baruRasmi); }, S.GERAK ? 1100 : 0);
      else kemasPapan(baruRasmi);
    } else {
      S.lembut($('#tv-panggung'), isiPanggung); detikLive();
      kemasPapan(baruRasmi);
    }
    S.lembut($('#tv-live'), liveHTML());
    if (TVST && document.body.classList.contains('tv-mod-undian') && !$('#ud-dedah').classList.contains('buka')) renderUndianTV(TVST, null);
    else if (!TVST) tarikTV();
    var bt = bracketAktif().slice(0, 1);
    S.lembut($('#tv-bracket'), bt.length ? '<section class="tv-kad tv-br"><h2>' + esc(S.tajukAcara(bt[0])) + ' <small>' + esc(S.katPendek(bt[0].kategori)) + '</small></h2>' + S.bracketHTML(bt[0]) + '</section>' : '');
    S.tukarAnimasi($('#tv-pingat'), S.pingatHTML(DATA.acara));
    S.lembut($('#tv-terkini'), terkiniHTML(2) || '<p class="placeholder pad">Belum ada keputusan.</p>');
  }
  var TV_GILIR = 12000;
  var tvFokus = null, tvPapanT = null, tvRasmi = null, tvMata = null, tvUmumT = null;
  function kiraFokus() {
    var semua = DATA.acara.filter(function (a) { return a.status === 'berlangsung'; }).sort(S.ikutMasa);
    // Beberapa acara serentak (gelanggang berlainan): panggung bergilir setiap TV_GILIR saat
    var i = semua.length > 1 ? Math.floor(Date.now() / TV_GILIR) % semua.length : 0, now = semua[i];
    if (now) { tvFokus = { no: now.no, masa: Date.now() }; return { a: now, tahap: 'live', ke: i + 1, bil: semua.length }; }
    if (tvFokus) {
      var a = cariAcara(tvFokus.no);
      // Acara tamat, keputusan belum RASMI (sedang disahkan): kekal di panggung sehingga 45 minit
      if (a && a.status === 'selesai' && !(a.keputusan && a.keputusan.length) && Date.now() - tvFokus.masa < 45 * 60000) return { a: a, tahap: 'tunggu' };
      tvFokus = null;
    }
    return null;
  }
  // Tukar panggung bila tiba giliran acara lain, tanpa menunggu data baharu
  function gilirPanggung() {
    if (document.hidden || !DATA || !document.body.classList.contains('tv-fokus')) return;
    var lama = tvFokus && tvFokus.no, f = kiraFokus();
    if (f && f.tahap === 'live' && f.bil > 1 && f.a.no !== lama) S.lembut($('#tv-panggung'), panggungHTML(f));
  }
  function rasmiBaharu() {
    var kini = {}, baru = [];
    DATA.acara.forEach(function (a) { if (a.keputusan && a.keputusan.length) kini[a.no] = 1; });
    if (tvRasmi) DATA.acara.forEach(function (a) { if (kini[a.no] && !tvRasmi[a.no]) baru.push(a); });
    tvRasmi = kini;
    return baru;
  }
  function kemasPapan(baruRasmi) {
    var sb = $('#tv-sb');
    if (!sb) return;
    var lama = tvMata;
    tvMata = {};
    DATA.rumah.forEach(function (r) { tvMata[r.id] = r.mata; });
    S.tukarAnimasi(sb, S.papanMarkahHTML(DATA.rumah, DATA.acara));
    if (lama) DATA.rumah.forEach(function (r) {
      var beza = r.mata - (lama[r.id] || 0), li = sb.querySelector('[data-id="' + r.id + '"] .sb-pts');
      if (!beza || !li) return;
      var c = document.createElement('span');
      c.className = 'sb-tambah' + (beza < 0 ? ' kurang' : '');
      c.textContent = (beza > 0 ? '+' : '−') + Math.abs(beza);
      li.appendChild(c);
      setTimeout(function () { c.hidden = true; }, 4200);
    });
    if (baruRasmi && baruRasmi.length) umumRasmi(baruRasmi[baruRasmi.length - 1]);
  }
  function umumRasmi(a) {
    var el = $('#tv-umum');
    if (!el) return;
    var k = (a.keputusan || []).slice(0, 3);
    el.innerHTML = '<div class="tv-umum-isi"><span class="tv-umum-k">✓ Keputusan rasmi</span><strong>' + esc(S.tajukAcara(a)) + ' <small>' + esc(S.katPendek(a.kategori)) + '</small></strong>' +
      '<ol>' + k.map(function (r) { var h = S.rumah(r.rumah); return '<li style="' + S.hv(r.rumah) + '"><img src="' + h.logo + '" alt=""><span>' + esc(h.permata) + '</span><b>+' + r.mata + '</b></li>'; }).join('') + '</ol></div>';
    el.classList.toggle('buka', false); void el.offsetWidth; el.classList.add('buka');
    clearTimeout(tvUmumT);
    tvUmumT = setTimeout(function () { el.classList.toggle('buka', false); }, 20000);   // 20 saat, permintaan Sir Akmal
  }
  function jamDetik(iso) {
    var s = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
    var j = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, d = s % 60;
    return (j ? j + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (d < 10 ? '0' : '') + d;
  }
  function detikLive() { Array.prototype.forEach.call(document.querySelectorAll('[data-detik-mula]'), function (b) { b.textContent = jamDetik(b.getAttribute('data-detik-mula')); }); }
  function panggungHTML(f) {
    var a = f.a, live = f.tahap === 'live';
    var list = DATA.acara.slice().sort(S.ikutMasa), i = list.indexOf(a);
    var next = list.slice(i + 1).filter(function (x) { return x.status === 'akan' || x.status === 'bersedia'; }).slice(0, 2);
    var br = live && a.bracket ? S.bracketHTML(a) : (live && a.liga ? S.ligaHTML(a) : '');
    return '<div class="pg-label' + (live ? '' : ' tunggu') + '"><span class="dot" aria-hidden="true"></span>' + (live ? 'Sedang berlangsung' : 'Menunggu pengesahan keputusan') + '</div>' +
      (live && f.bil > 1 ? '<div class="pg-gilir" aria-hidden="true">' + Array(f.bil + 1).join('<i></i>').replace(/<i>/g, (function () { var n = 0; return function () { return ++n === f.ke ? '<i class="kini">' : '<i>'; }; })()) + '</div>' : '') +
      '<p class="pg-no">' + esc(S.subAcara(a)) + '</p><h2 class="pg-tajuk">' + esc(S.tajukAcara(a)) + '</h2>' +
      (br ? '<div class="pg-br' + (a.liga ? ' pg-lg' : '') + '">' + br + '</div>' : '') +
      (live && a.mulaPada ? '<div class="pg-detik"><span>Masa berjalan</span><b data-detik-mula="' + esc(a.mulaPada) + '"></b><small>Bermula ' + esc(jamPenuh(new Date(a.mulaPada))) + '</small></div>' : '') +
      (live ? '' : '<div class="pg-tunggu"><span class="pg-titik" aria-hidden="true"><i></i><i></i><i></i></span><p>Keputusan sedang disahkan oleh Penyelaras Kokurikulum.<br>Mata dimasukkan ke papan markah sebaik sahaja RASMI.</p></div>') +
      (next.length ? '<div class="pg-next"><span>Seterusnya</span><ul>' + next.map(function (x) {
        return '<li' + (x.status === 'bersedia' ? ' class="pg-sedia"' : '') + '><time>' + esc(bilaAcara(x) || 'Acara ' + x.no) + '</time><b>' + esc(S.tajukAcara(x)) + ' · ' + esc(S.katPendek(x.kategori)) + '</b>' +
          (x.status === 'bersedia' ? '<em>Sila bersedia</em>' : '') + '</li>';
      }).join('') + '</ul></div>' : '');
  }
  /* ---------- TV: MOD UNDIAN MESYUARAT (alat kawalan jauh dari web admin) ---------- */
  var udAnimHingga = 0, TVST = null, tvUndiT = null, udKad = {}, udUrutan = null, udJalurKunci = null, udDedahT = null, udMasukT = null, udAkhir = '';
  function tarikTV() {
    if (document.hidden || !document.body.classList.contains('mod-tv') || !API.tv) return;
    (T.tutup ? Promise.resolve(null) : API.tv()).then(function (st) { if (st && st.ok !== false) terapTV(st); }).catch(function () { /* cuba lagi kemudian */ });
  }
  function udSenaraiTV(st) {
    var no = st && st.senarai ? st.senarai : S.undiLalai(DATA.acara);
    // Bracket acara dahulu (liga tiada undian); tapak khemah kedua terakhir, lorong balapan paling akhir
    return no.map(cariAcara).filter(function (a) { return a && !S.liga(a); }).concat(S.KHAS.map(function (k) { return { no: k.id, khas: k }; }));
  }
  function udSlotTV(st, a) {
    if (a.khas) { var k = st && st.khas && st.khas[a.no]; return k && k.length ? k : []; }
    var s = st && st.slot && st.slot[a.no];
    if (s && s.length) return s;
    if (a.bracket && a.bracket.perlawanan) { var p = a.bracket.perlawanan; return [p[0].a, p[0].b, p[1].a, p[1].b].filter(Boolean); }
    return [];
  }
  function terapTV(st) {
    if (!DATA) return;
    var lama = TVST, body = document.body, undi = st.mod === 'undian';
    TVST = st;
    if (undi !== body.classList.contains('tv-mod-undian')) {
      var lapis = $('#tv-undi');
      if (undi) {
        tvSelang(false);
        renderUndianTV(st, null);
        lapis.setAttribute('aria-hidden', 'false');
        lapis.classList.add('masuk'); clearTimeout(udMasukT);
        udMasukT = setTimeout(function () { lapis.classList.toggle('masuk', false); }, 2600);
      } else lapis.setAttribute('aria-hidden', 'true');
      requestAnimationFrame(function () { body.classList.toggle('tv-mod-undian', undi); });
      return;
    }
    if (!undi) return;
    // Cabutan baharu: dedah nama rumah besar di tengah skrin, kemudian masuk ke slot
    var a = st.akhir, kunciA = a ? (a.khas || a.no) + '|' + a.i + '|' + a.masa : '';
    if (lama && a && kunciA !== udAkhir && lama.v !== st.v) {
      udAkhir = kunciA;
      dedahRumah(a, function () { renderUndianTV(st, a); });
    } else {
      udAkhir = kunciA;
      if (!$('#ud-dedah').classList.contains('buka')) renderUndianTV(st, null);
    }
  }
  function dedahRumah(a, lepas) {
    var el = $('#ud-dedah'), ac = a.khas ? null : cariAcara(a.no);
    if (!S.GERAK) { lepas(); return; }
    var tutupNanti = function (ms) {
      clearTimeout(udDedahT);
      udDedahT = setTimeout(function () { el.classList.toggle('buka', false); el.classList.add('tutup'); lepas();
        setTimeout(function () { el.classList.toggle('tutup', false); el.classList.toggle('serentak', false); }, 900); }, ms);
    };
    if (a.khas) {
      // Tapak khemah / lorong balapan: 4 baris label → rumah, muncul satu demi satu
      var kh = S.KHAS.filter(function (x) { return x.id === a.khas; })[0];
      el.setAttribute('style', '--h-main:#FFD83D');
      el.innerHTML = '<div class="ud-dedah-isi udx udk"><span class="ud-dedah-k">' + kh.ikon + ' Cabutan</span><h2 class="udx-t">' + esc(kh.nama) + '</h2>' +
        (a.rumah || []).map(function (r, i) {
          var x = S.rumah(r);
          return '<div class="udk-b" style="--d:' + (0.35 + i * 0.3) + 's"><span>' + esc(kh.label(i)) + '</span><div class="udx-r" style="' + S.hv(r) + ';--d:' + (0.45 + i * 0.3) + 's"><img src="' + x.logo + '" alt=""><b>' + esc(x.permata) + '</b></div></div>';
        }).join('') + (a.khas === 'LORONG' ? '<p class="udk-n" style="--d:1.8s">Lorong 5–8 ikut susunan yang sama</p>' : '') + '</div>';
      el.classList.toggle('buka', false); el.classList.add('serentak'); void el.offsetWidth; el.classList.add('buka');
      tutupNanti(5600);
      return;
    }
    if (a.serentak) {
      // Semua rumah dicabut serentak: dedah kedua-dua perlawanan separuh akhir sekali gus
      var p = a.rumah || [], pas = function (r, i) { var x = S.rumah(r); return '<div class="udx-r" style="' + S.hv(r) + ';--d:' + (0.35 + i * 0.22) + 's"><img src="' + x.logo + '" alt=""><b>' + esc(x.permata) + '</b></div>'; };
      el.setAttribute('style', '--h-main:#FFD83D');
      el.innerHTML = '<div class="ud-dedah-isi udx"><span class="ud-dedah-k">' + esc(ac ? S.tajukAcara(ac) + ' · ' + S.katPendek(ac.kategori) : 'Undian') + '</span>' +
        '<h2 class="udx-t">Keputusan undian</h2>' +
        '<div class="udx-sa"><small>Separuh akhir 1</small><div class="udx-p">' + pas(p[0], 0) + '<span style="--d:.5s">lwn</span>' + pas(p[1], 1) + '</div></div>' +
        '<div class="udx-sa"><small>Separuh akhir 2</small><div class="udx-p">' + pas(p[2], 2) + '<span style="--d:.95s">lwn</span>' + pas(p[3], 3) + '</div></div></div>';
      el.classList.toggle('buka', false); el.classList.add('serentak'); void el.offsetWidth; el.classList.add('buka');
      clearTimeout(udDedahT);
      udDedahT = setTimeout(function () { el.classList.toggle('buka', false); el.classList.add('tutup'); lepas();
        setTimeout(function () { el.classList.toggle('tutup', false); el.classList.toggle('serentak', false); }, 900); }, 5200);
      return;
    }
    var h = S.rumah(a.rumah);
    el.setAttribute('style', S.hv(a.rumah));
    el.innerHTML = '<div class="ud-dedah-isi"><span class="ud-dedah-k">' + esc(ac ? S.tajukAcara(ac) + ' · ' + S.katPendek(ac.kategori) : 'Undian') + ' · ' + (a.i < 2 ? 'Separuh akhir 1' : 'Separuh akhir 2') + '</span>' +
      '<img src="' + h.logo + '" alt=""><strong>' + esc(h.permata) + '</strong><span class="ud-dedah-w">Rumah ' + esc(h.warna) + '</span></div>';
    el.classList.toggle('buka', false); void el.offsetWidth; el.classList.add('buka');
    clearTimeout(udDedahT);
    udDedahT = setTimeout(function () { el.classList.toggle('buka', false); el.classList.add('tutup'); lepas();
      setTimeout(function () { el.classList.toggle('tutup', false); }, 900); }, 2300);
  }
  /* Mod undian TV, 3 lapisan (permintaan Sir Akmal):
     1 = menunggu cabut undi (acara sedang diundi di depan), 2 = baru dicabut (4 terkini),
     3 = sudah dicabut lebih awal, bergerak perlahan dari kanan ke kiri. */
  var UD_L1 = 4, UD_L2 = 4;
  function udTajuk(a) { return a.khas ? a.khas.ikon + ' ' + a.khas.nama : a.nama + (a.jantina === 'L' ? ' Lelaki' : a.jantina === 'P' ? ' Perempuan' : ''); }
  function udTag(penuh, aktif) { return '<span class="ud-tag ' + (penuh ? 'siap">✓ Siap' : aktif ? 'kini"><i></i>Sedang diundi' : 'belum">Belum') + '</span>'; }
  function udKadHTML(st, a, aktif, baru) {
    var sl = udSlotTV(st, a), penuh = sl.length >= 4, t = udTajuk(a);
    var kb = baru && (a.khas ? baru.khas === a.no : baru.no === a.no);
    var isi = function (r, anim, lambat) {
      var h = S.rumah(r);
      return '<div class="ud-s isi' + (anim ? ' ud-baru' + (lambat ? ' ud-auto' : '') : '') + '" style="' + S.hv(r) + (anim && (a.khas || baru.serentak) ? ';animation-delay:' + anim + 's' : '') + '"><img src="' + h.logo + '" alt=""><b>' + esc(h.permata) + '</b></div>';
    };
    var kosong = '<div class="ud-s' + (aktif ? ' tunggu' : ' kosong') + '">' + (aktif ? 'Cabut undi…' : '?') + '</div>';
    var badan;
    if (a.khas) {
      // Notis sebelum cabutan tapak khemah (permintaan Sir Akmal)
      badan = '<div class="ud-khas">' + [0, 1, 2, 3].map(function (i) {
        return '<div class="ud-kb"><span>' + esc(a.khas.label(i)) + '</span>' + (sl[i] ? isi(sl[i], kb ? (i * 0.18) || 0.01 : 0) : kosong) + '</div>';
      }).join('') + '</div>';
      if (a.no === 'KHEMAH' && !penuh) badan = '<div class="ud-khemah-b"><p class="ud-notis"><b>📢 Notis</b>Kedudukan khemah akan mempengaruhi kedudukan perbarisan dan tempat duduk rumah sukan.</p>' + badan + '</div>';
    } else {
      var slot = function (i) {
        if (!sl[i]) return kosong;
        var anim = kb && (baru.serentak || i === baru.i || (baru.auto && i === 3));
        return isi(sl[i], anim ? (baru.serentak ? (i * 0.18) || 0.01 : 1) : 0, kb && baru.auto && i === 3);
      };
      badan = '<div class="ud-sa-b"><p class="ud-sa">Separuh akhir 1</p><div class="ud-p">' + slot(0) + '<span>lwn</span>' + slot(1) + '</div></div>' +
        '<div class="ud-sa-b"><p class="ud-sa">Separuh akhir 2</p><div class="ud-p">' + slot(2) + '<span>lwn</span>' + slot(3) + '</div></div>';
    }
    return '<section class="ud-kad' + (a.khas ? ' ud-kad-khas' : '') + (a.no === 'KHEMAH' && !penuh ? ' ud-luas' : '') + (aktif ? ' aktif' : '') + (penuh ? ' siap' : '') + (penuh && kb ? ' ud-lengkap' : '') + '">' +
      '<div class="ud-kad-k"><small>' + (a.khas ? (a.no === 'LORONG' ? 'Lorong 5–8 ikut 1–4' : 'Cabutan umum') : esc(S.katPendek(a.kategori))) + '</small>' + udTag(penuh, aktif) + '</div>' +
      '<strong class="ud-kad-t' + (t.length > 20 ? ' panjang' : '') + '">' + esc(t) + '</strong>' + badan + '</section>';
  }
  function udMiniHTML(st, a) {
    var sl = udSlotTV(st, a), t = udTajuk(a);
    var r = function (x) { var h = S.rumah(x); return '<b class="ud-m-r" style="' + S.hv(x) + '"><img src="' + h.logo + '" alt="">' + esc(h.permata) + '</b>'; };
    var badan = a.khas
      ? '<div class="ud-m-khas">' + [0, 1, 2, 3].map(function (i) { return '<div><span>' + esc(a.khas.label(i).replace(/^Lorong /, 'L').replace(/^Khemah /, 'K')) + '</span>' + r(sl[i]) + '</div>'; }).join('') + '</div>'
      : '<div class="ud-m-p"><span>SA1</span>' + r(sl[0]) + '<i>lwn</i>' + r(sl[1]) + '</div><div class="ud-m-p"><span>SA2</span>' + r(sl[2]) + '<i>lwn</i>' + r(sl[3]) + '</div>';
    return '<article class="ud-mini"><div class="ud-m-k"><strong>' + esc(t) + '</strong><small>' + (a.khas ? 'Cabutan umum' : esc(S.katPendek(a.kategori))) + '</small></div>' + badan + '</article>';
  }
  function renderUndianTV(st, baru) {
    if (baru) udAnimHingga = Date.now() + 2600;
    else if (Date.now() < udAnimHingga) return;   // biar animasi slot terbalik habis dahulu
    var list = udSenaraiTV(st), l1 = $('#ud-l1'), l2 = $('#ud-l2'), l3 = $('#ud-l3');
    if (!l1) return;
    var penuh = function (a) { return udSlotTV(st, a).length >= 4; };
    var siap = list.filter(penuh), tunggu = list.filter(function (a) { return !penuh(a); });
    var aktifNo = st.aktif != null && tunggu.some(function (a) { return a.no === st.aktif; }) ? st.aktif : (tunggu[0] || {}).no;
    // Susunan siap: paling baharu dahulu (diingat di TV; muat semula = ikut senarai, terakhir dahulu)
    var adaSiap = {}; siap.forEach(function (a) { adaSiap[a.no] = 1; });
    if (!udUrutan) {
      udUrutan = siap.map(function (a) { return a.no; }).reverse();
      var ak = st.akhir && (st.akhir.khas || st.akhir.no);
      if (ak != null && adaSiap[ak]) udUrutan = [ak].concat(udUrutan.filter(function (n) { return n !== ak; }));
    } else {
      udUrutan = udUrutan.filter(function (n) { return adaSiap[n]; });
      siap.forEach(function (a) { if (udUrutan.indexOf(a.no) < 0) udUrutan.unshift(a.no); });
    }
    var ikutNo = {}; list.forEach(function (a) { ikutNo[a.no] = a; });
    tunggu.sort(function (x, y) { return (y.no === aktifNo) - (x.no === aktifNo); });
    // Lapisan 1: menunggu
    // Kad tapak khemah (belum siap) lebar 2 lajur kerana ada notis
    var unit = function (a) { return a.no === 'KHEMAH' ? 2 : 1; }, jumU = tunggu.reduce(function (t, a) { return t + unit(a); }, 0);
    var nampak = 0, u = 0, had = jumU > UD_L1 ? UD_L1 - 1 : UD_L1;
    while (nampak < tunggu.length && u + unit(tunggu[nampak]) <= had) u += unit(tunggu[nampak++]);
    if (!nampak && tunggu.length) nampak = 1;
    var lebih = tunggu.length - nampak;
    var h1 = tunggu.slice(0, nampak).map(function (a) { return udKadHTML(st, a, a.no === aktifNo, baru); }).join('');
    if (lebih) h1 += '<section class="ud-lagi"><b>+' + lebih + '</b><span>lagi menunggu</span><ul>' +
      tunggu.slice(nampak, nampak + 4).map(function (a) { return '<li>' + esc(udTajuk(a)) + (a.khas ? '' : ' <small>' + esc(S.katPendek(a.kategori)) + '</small>') + '</li>'; }).join('') +
      (lebih > 4 ? '<li>…</li>' : '') + '</ul></section>';
    if (!tunggu.length) h1 = '<p class="ud-lap-kosong">🎉 Semua cabutan selesai</p>';
    if (udKad.l1 !== h1 || baru) { udKad.l1 = h1; l1.innerHTML = h1; }
    $('#ud-l1-n').textContent = tunggu.length ? tunggu.length + ' acara' : '';
    // Lapisan 2: baru dicabut
    var baruNo = udUrutan.slice(0, UD_L2);
    var h2 = baruNo.map(function (n) { return udKadHTML(st, ikutNo[n], false, baru); }).join('') || '<p class="ud-lap-kosong">Acara yang siap dicabut akan muncul di sini</p>';
    if (udKad.l2 !== h2 || baru) { udKad.l2 = h2; l2.innerHTML = h2; }
    // Lapisan 3: sudah dicabut (lebih awal), bergerak kanan → kiri tanpa henti
    var lama = udUrutan.slice(UD_L2).slice().reverse();
    var kunci3 = lama.map(function (n) { return n + ':' + udSlotTV(st, ikutNo[n]).join('-'); }).join('|');
    if (kunci3 !== udJalurKunci) {
      udJalurKunci = kunci3;
      if (!lama.length) l3.innerHTML = '<p class="ud-lap-kosong">Cabutan yang lebih awal akan bergerak di sini</p>';
      else {
        var set = lama.map(function (n) { return udMiniHTML(st, ikutNo[n]); });
        var satu = []; while (satu.length < 6) satu = satu.concat(set);   // cukup panjang untuk lebih lebar skrin
        l3.innerHTML = '<div class="ud-trek" style="--saat:' + (satu.length * 8) + 's">' + satu.join('') + satu.join('') + '</div>';
      }
    }
    var jum = list.length * 4, isi = 0;
    list.forEach(function (a) { isi += Math.min(4, udSlotTV(st, a).length); });
    var k = $('#ud-kemajuan');
    if (k) k.innerHTML = '<b>' + isi + ' / ' + jum + '</b><span>slot telah diundi</span><div class="ud-bar"><i style="width:' + (jum ? Math.round(isi / jum * 100) : 0) + '%"></i></div>';
  }
  /* TV: setiap 90 saat, galeri foto dimainkan skrin penuh selama ~30 saat, kemudian kembali ke papan markah */
  var selangTV = null, tutupSelangT = null, indeksTV = 0;
  function tvSelang(buka) {
    var el = $('#tv-selang');
    if (!el) return;
    clearTimeout(tutupSelangT);
    if (!buka || !GALERI || !GALERI.length || !document.body.classList.contains('mod-tv') || document.body.classList.contains('tv-fokus') || document.body.classList.contains('tv-mod-undian')) {
      if (el.hidden) return;
      el.classList.toggle('buka', false);
      if (slaidTV) indeksTV = slaidTV.indeks() + 1;
      tutupSelangT = setTimeout(function () { el.hidden = true; if (slaidTV) slaidTV.jeda(true); }, 900);
      return;
    }
    if (!slaidTV) slaidTV = window.Galeri.Slaid($('#tv-slaid'), { kawalan: false, kicker: 'Galeri · Hari Sukan 2027', label: 'Galeri foto' });
    el.hidden = false;
    slaidTV.set(GALERI, indeksTV % GALERI.length);
    slaidTV.jeda(false);
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('buka'); }); });
    tutupSelangT = setTimeout(function () { tvSelang(false); }, Math.min(6, GALERI.length) * 5500 + 1200);
  }
  function modTV(hidup) {
    document.body.classList.toggle('mod-tv', hidup);
    if (!hidup) { document.body.classList.toggle('tv-fokus', false); document.body.classList.toggle('tv-mod-undian', false); TVST = null; }
    clearInterval(tvUndiT); tvUndiT = null;
    clearInterval(jamTV); jamTV = null;
    clearInterval(selangTV); selangTV = null;
    tvSelang(false);
    if (hidup) {
      selangTV = setInterval(function () { tvSelang(true); }, 90000);
      jamTV = setInterval(function () { gilirPanggung(); detikLive(); if (new Date().getSeconds() === 0) detikJam(); }, 1000);
      if (DATA) { renderTV(); tarikTV(); }
      tvUndiT = setInterval(tarikTV, 3000);
    }
  }

  // ---------- CARI ----------
  function keputusanAnak(a, k) {
    if (!a || !a.keputusan) return null;
    var n = API.norm(k.nama);
    for (var i = 0; i < a.keputusan.length; i++) {
      var r = a.keputusan[i];
      if (a.jenis === 'individu' ? API.norm(r.nama) === n : r.rumah === k.rumah) return r;
    }
    return null;
  }
  function kadAnak(k, idx) {
    var h = S.rumah(k.rumah);
    var ev = (k.acara || []).map(cariAcara).filter(Boolean).sort(S.ikutMasa);
    var html = '<article class="card kid" style="' + S.hv(k.rumah) + '">' +
      '<div class="kid-head"><img src="' + h.logo + '" alt="">' +
      '<div><div class="kid-name">' + esc(k.nama) + '</div>' +
      '<div class="kid-meta">' + esc(k.kelas || '') + (k.kategori ? ' · ' + esc(S.katPendek(k.kategori)) : '') + '</div>' +
      '<div class="kid-house">' + esc(S.namaRumah(k.rumah)) + '</div></div></div>';
    var sediaAnak = ev.filter(function (a) { return a.status === 'bersedia'; });
    if (sediaAnak.length) {
      html += '<div class="kid-alert" role="status">' + S.ikonSedia() + '<p><strong>Sila bersedia: ' +
        sediaAnak.map(function (a) { return esc(S.tajukAcara(a)); }).join(', ') + '</strong>' +
        'Lapor di khemah ' + esc(h.permata) + ' (Rumah ' + esc(h.warna) + ') sekarang.</p></div>';
    }
    var A = window.Amaran, ikut = A && A.ikut(k);
    var btnAmaran = A && A.tersedia() ? '<button type="button" class="btn btn-sm btn-amaran' + (ikut ? ' on' : '') + '" data-amaran-anak="' + idx + '">' + S.ikonLoceng() + (ikut ? (A.siap() ? 'Notifikasi dipasang' : 'Selesaikan notifikasi') : 'Pasang notifikasi') + '</button>' : '';
    var kenapa = btnAmaran && !ikut ? '<p class="kid-kenapa"><b>Kenapa?</b> Bila acara anak hampir bermula, telefon anda akan berbunyi supaya anak sempat lapor di khemah rumah. Tak perlu pantau web sepanjang hari. Percuma dan boleh dimatikan bila-bila masa.</p>' : '';
    html += claimHTML(k);
    if (!ev.length) {
      // Permintaan Sir Akmal: amaran boleh dihidupkan walaupun belum ada acara (langganan ikut nama anak;
      // bila guru daftarkan acara kemudian, telefon tetap berbunyi bila anak dipanggil)
      html += '<p class="kid-none">Belum didaftarkan dalam mana-mana acara.' +
        (btnAmaran ? (ikut ? ' Notifikasi sudah dipasang: telefon akan berbunyi bila anak dipanggil selepas didaftarkan.'
          : ' Anda boleh pasang notifikasi sekarang.') : '') + '</p>' +
        (btnAmaran ? '<div class="share-row">' + btnAmaran + '</div>' + kenapa : '');
    } else {
      html += '<ul class="kid-events">' + ev.map(function (a) {
        var r = keputusanAnak(a, k);
        var side = r ? '<span class="pill pill-place">Tempat ' + r.kedudukan + (a.status_keputusan === 'SEMENTARA' ? '*' : '') + '</span>' : pillStatus(a);
        return '<li class="kid-ev' + (a.status === 'bersedia' ? ' is-sedia' : (a.status === 'berlangsung' ? ' is-live' : '')) + '">' + S.masaHTML(a.masa) +
          '<div><strong>' + esc(S.tajukAcara(a)) + '</strong><span class="sub">' + esc(S.subAcara(a)) + '</span></div>' + side + '</li>';
      }).join('') + '</ul>';
      if (ev.some(function (a) { return a.status_keputusan === 'SEMENTARA' && keputusanAnak(a, k); })) {
        html += '<p class="note">* Keputusan sementara, menunggu pengesahan.</p>';
      }
      html += '<div class="share-row"><button type="button" class="btn btn-ghost btn-sm" data-share="anak" data-idx="' + idx + '">Kongsi ke WhatsApp</button>' + btnAmaran + '</div>' + kenapa;
    }
    return html + '</article>';
  }

  // Butang "Claim sijil": hanya sijil yang sudah dirilis (diluluskan Penyelaras Sukan & Principal)
  function claimHTML(k) {
    if (!k.sijil || !k.sijil.length) return '';
    return '<div class="kid-sijil">' + k.sijil.slice().sort(function (a, b) { return a.kedudukan - b.kedudukan; }).map(function (s) {
      var a = cariAcara(s.no);
      return '<a class="btn btn-claim" href="sijil.html?s=' + encodeURIComponent(s.t) + '"><b class="claim-no claim-no-' + esc(s.kedudukan) + '">' + esc(s.kedudukan) + '</b>' +
        '<span><strong>Claim sijil</strong><small>' + esc(a ? S.tajukAcara(a) : 'Acara ' + s.no) + '</small></span></a>';
    }).join('') + '</div>';
  }
  function binaHasil() {
    return cariSusunan.map(function (x) {
      return x.adik ? '<p class="sib-title">Adik-beradik ' + esc(x.adik) + '</p>' : kadAnak(hasilCari[x.i], x.i);
    }).join('') + (cariLebih ? '<p class="note">Hanya 5 nama pertama ditunjukkan. Taip nama yang lebih lengkap.</p>' : '');
  }

  var tCari = null, cariSiri = 0;
  function jalankanCari(q) {
    q = String(q || '').trim();
    var out = $('#cari-hasil');
    if (API.norm(q).replace(/ /g, '').length < 3) { out.innerHTML = ''; return; }
    var siri = ++cariSiri;
    cariSusunan = null;
    out.innerHTML = '<p class="empty">Mencari…</p>';
    API.cari(q).then(function (d) {
      if (siri !== cariSiri) return;
      var hasil = d.hasil || [];
      hasilCari = [];
      if (!hasil.length) {
        out.innerHTML = '<p class="empty">Tiada nama sepadan.<br>Cuba taip sebahagian nama sahaja, contohnya nama pertama.</p>';
        return;
      }
      var susun = [], dah = {};
      hasil.forEach(function (k) {
        if (dah[k.nama]) return;
        dah[k.nama] = 1;
        hasilCari.push(k); susun.push({ i: hasilCari.length - 1 });
        var adik = (k.adikBeradik || []).filter(function (s) { return !dah[s.nama]; });
        if (adik.length) {
          susun.push({ adik: k.nama.split(' ')[0] });
          adik.forEach(function (s) { dah[s.nama] = 1; hasilCari.push(s); susun.push({ i: hasilCari.length - 1 }); });
        }
      });
      cariSusunan = susun; cariLebih = hasil.length >= 5;
      out.innerHTML = binaHasil();
    }).catch(function (e) {
      if (siri !== cariSiri) return;
      out.innerHTML = '<p class="empty">Carian gagal: ' + esc(e.message) + '</p>';
    });
  }

  // ---------- JADUAL ----------
  function renderPenapis() {
    var ada = {};
    DATA.acara.forEach(function (a) { S.katSenarai(a.kategori).forEach(function (k) { if (S.KAT_PENDEK[k] && k !== 'TERBUKA') ada[k] = 1; }); });
    var pilihan = ['SEMUA'].concat(['LT', 'A', 'B', 'C', 'D'].filter(function (k) { return ada[k]; }));
    $('#kat-filter').innerHTML = pilihan.map(function (k) {
      return '<button type="button" class="chip" data-kat="' + k + '" aria-pressed="' + (k === filterKat) + '">' +
        (k === 'SEMUA' ? 'Semua' : (k === 'LT' ? 'LT' : 'Kategori ' + k)) + '</button>';
    }).join('') + '<button type="button" class="chip chip-kep" data-kep aria-pressed="' + hanyaKeputusan + '">✓ Ada keputusan</button>';
  }
  function senaraiKeputusan(a) {
    var why = a.status_keputusan === 'SEMENTARA' ? 'Menunggu pengesahan' : 'Telah disahkan';
    return '<div class="res-status"><span class="why">' + why + '</span></div>' +
      '<ol class="results">' + a.keputusan.slice().sort(function (x, y) { return x.kedudukan - y.kedudukan; }).map(function (r) {
        var h = S.rumah(r.rumah);
        var siapa = a.jenis === 'individu' && r.nama ? r.nama : 'Rumah ' + h.warna;
        return '<li class="res" style="' + S.hv(r.rumah) + '"><span class="res-pos">' + esc(r.kedudukan) + '</span>' +
          '<img src="' + h.logo + '" alt="">' +
          '<div class="res-who"><strong>' + esc(h.permata) + '</strong><span>' + esc(siapa) + (r.catatan ? ' · ' + esc(r.catatan) : '') + '</span>' +
          (r.rekodBaru ? S.rekodBaruHTML(r) : '') + '</div>' +
          '<span class="res-pts">+' + esc(r.mata) + '</span></li>';
      }).join('') + '</ol>' + S.notaRekodHTML(a) +
      '<button type="button" class="btn btn-ghost btn-sm" style="margin-top:10px" data-share="acara" data-no="' + esc(a.no) + '">Kongsi keputusan</button>';
  }
  function renderJadual() {
    var terbuka = {};
    S.$$('#jadual-list details[open]').forEach(function (d) { terbuka[d.getAttribute('data-no')] = 1; });
    var list = DATA.acara.filter(function (a) {
      return (filterKat === 'SEMUA' || S.katAda(a.kategori, filterKat) || S.katAda(a.kategori, 'TERBUKA')) &&
        (!hanyaKeputusan || (a.keputusan && a.keputusan.length));
    }).sort(S.ikutMasa);
    if (!list.length) { S.lembut($('#jadual-list'), '<p class="empty">' + (hanyaKeputusan ? 'Belum ada keputusan untuk pilihan ini.' : 'Tiada acara.') + '</p>'); return; }
    var hariSemua = list.map(S.hariAcara).filter(function (h, i, arr) { return arr.indexOf(h) === i; });
    var kumpul = hariSemua.length > 1 || (hariSemua[0] && hariSemua[0] !== (DATA.info || {}).tarikhISO);
    // Satu bahagian setiap hari: tajuk penuh lebar, kemudian grid kad ikut masa
    S.lembut($('#jadual-list'), hariSemua.map(function (h) {
      var hari = list.filter(function (x) { return S.hariAcara(x) === h; });
      var tajuk = '';
      if (kumpul) {
        var sesi = hari.map(function (x) { return x.sesi; }).filter(Boolean);
        tajuk = '<h3 class="ev-hari">' + (h ? esc(S.tarikhPapar(h)) : 'Hari Sukan · tarikh akan dimaklumkan') +
          (sesi.length && sesi.every(function (x) { return x === sesi[0]; }) ? '<span>' + esc(sesi[0]) + '</span>' : '') +
          (h === S.hariIni() ? '<em>Hari ini</em>' : '') + '<small>' + hari.length + ' acara</small></h3>';
      }
      return '<section class="ev-hari-blok">' + tajuk + '<div class="ev-list">' + hari.map(kad).join('') + '</div></section>';
    }).join(''));
    function kad(a) {
      var kepala = S.masaHTML(a.masa) +
        '<div class="ev-title"><strong>' + esc(S.tajukAcara(a)) + '</strong><span>' + esc(S.subAcara(a)) + '</span></div>';
      var cls = 'ev' + (a.status === 'berlangsung' ? ' is-live' : (a.status === 'bersedia' ? ' is-sedia' : ''));
      if (a.bracket || a.liga) {
        var pl = a.bracket || a.liga, adaK = a.keputusan && a.keputusan.length;
        return '<details class="' + cls + '" data-no="' + esc(a.no) + '"' + (terbuka[a.no] || pl.live ? ' open' : '') + '><summary>' + kepala +
          '<span class="ev-side">' + (adaK ? S.pillKeputusan(a) : (pl.live ? '<span class="pill pill-live">LIVE</span>' : (a.status === 'berlangsung' || a.status === 'bersedia' ? pillStatus(a) : '<span class="pill">' + (a.bracket ? 'Bracket' : 'Liga') + '</span>'))) + S.chevron() + '</span></summary>' +
          '<div class="ev-body">' + (a.bracket ? S.bracketHTML(a) : S.ligaHTML(a, { penuh: true })) + (adaK ? senaraiKeputusan(a) : '') + '</div></details>';
      }
      if (a.keputusan && a.keputusan.length) {
        return '<details class="' + cls + '" data-no="' + esc(a.no) + '"' + (terbuka[a.no] ? ' open' : '') + '><summary>' + kepala +
          '<span class="ev-side">' + (S.adaRekodBaru(a) ? '<span class="pill pill-record" title="Rekod baharu sekolah">🏅</span>' : '') + S.pillKeputusan(a) + S.chevron() + '</span></summary>' +
          '<div class="ev-body">' + senaraiKeputusan(a) + '</div></details>';
      }
      return '<div class="' + cls + '"><div class="ev-row">' + kepala + '<span class="ev-side">' + pillStatus(a) + '</span></div>' +
        (a.rekod ? '<div class="ev-rekod">' + S.notaRekodHTML(a) + '</div>' : '') + '</div>';
    }
  }

  // ---------- Guru rumah sukan (dari master list) ----------
  function guruRumahHTML(i) {
    var g = i.guru || {};
    if (!S.URUTAN_RUMAH.some(function (id) { return (g[id] || []).length; })) return '';
    return '<div class="card"><h2 class="mb">Guru rumah sukan</h2><div class="guru-grid">' + S.URUTAN_RUMAH.map(function (id) {
      var h = S.rumah(id), l = g[id] || [];
      return '<div class="guru-rumah" style="' + S.hv(id) + '"><div class="guru-kepala"><img src="' + h.logo + '" alt=""><div><strong>' + esc(h.permata) + '</strong><span>Rumah ' + esc(h.warna) + '</span></div></div>' +
        (l.length ? S.guruSenarai(l) : '<p class="placeholder">Akan dikemas kini.</p>') + '</div>';
    }).join('') + '</div></div>';
  }

  // ---------- INFO ----------
  function renderInfo() {
    var i = DATA.info || {}, t = DATA.tetapanMata || {};
    var html = '<div class="card"><h2 class="mb">Maklumat penting</h2><dl class="facts">' +
      '<div><dt>Tarikh</dt><dd>' + (i.tarikh ? esc(i.tarikh) : BELUM) + '</dd></div>' +
      '<div><dt>Masa</dt><dd>' + (i.masa ? esc(i.masa) : BELUM) + '</dd></div>' +
      '<div><dt>Lokasi</dt><dd>' + (i.lokasi ? esc(i.lokasi) : BELUM) +
      (i.petaUrl && /^https:\/\//.test(i.petaUrl) ? '<br><a href="' + esc(i.petaUrl) + '" target="_blank" rel="noopener">Buka peta</a>' : '') + '</dd></div>' +
      '</dl>' + ((i.nota || []).length ? '<ul class="bullets">' + i.nota.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : '') + '</div>';

    html += S.undianKhasHTML(i.undian);
    html += S.ajkHTML(i.ajk);
    var p = i.pakaian || {};
    html += '<div class="card"><h2 class="mb">Pakaian</h2><ul class="houses">' + S.URUTAN_RUMAH.map(function (id) {
      var h = S.rumah(id);
      return '<li style="' + S.hv(id) + '"><img src="' + h.logo + '" alt=""><div><strong>' + h.permata + ' · Rumah ' + h.warna + '</strong><span>' +
        (p[id] ? esc(p[id]) : BELUM) + '</span></div></li>';
    }).join('') + '</ul></div>';

    html += guruRumahHTML(i);

    var ind = t.individu || [], ber = t.berpasukan || [];
    var A = window.Amaran;
    if (A && A.tersedia()) {
      html += '<div class="card"><h2 class="mb-s">Notifikasi telefon <small class="pilihan">pilihan</small></h2>' +
        '<p class="note mb">' + (A.hidup() && !A.siap() ? 'Notifikasi belum siap: pop-up wajib dihidupkan.' : A.hidup() ? 'Notifikasi dipasang untuk ' + esc(A.anak().map(function (k) { return k.nama; }).join(', ')) + '.'
          : 'Telefon berbunyi bila acara anak anda diminta bersedia, supaya anak sempat lapor di khemah rumah. Tak perlu pantau web sepanjang hari. Tidak wajib: web tetap boleh digunakan tanpa notifikasi.') + '</p>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-amaran>' + S.ikonLoceng() + (A.hidup() ? (A.siap() ? 'Urus notifikasi' : 'Selesaikan') : 'Pasang notifikasi') + '</button></div>';
    }
    var lajur = [], nLajur = Math.max(ind.length, ber.length, 1);
    for (var lx = 0; lx < nLajur; lx++) lajur.push(lx);
    var barisMata = function (nama, senarai) {
      return '<tr><th scope="row">' + nama + '</th>' + lajur.map(function (x) {
        return '<td>' + (senarai[x] == null ? '–' : esc(senarai[x])) + '</td>';
      }).join('') + '</tr>';
    };
    html += '<div class="card"><h2 class="mb-s">Cara mata dikira</h2><table class="jadual-mata">' +
      '<thead><tr><th scope="col">Tempat</th>' + lajur.map(function (x) {
        return '<th scope="col"><span class="jm-no jm-' + (x + 1) + '">' + (x + 1) + '</span></th>';
      }).join('') + '</tr></thead><tbody>' + barisMata('Individu', ind) + barisMata('Pasukan', ber) +
      '<tr><th scope="row">Perbarisan</th><td class="jm-penuh" colspan="' + nLajur + '"><b>Markah penuh ' + esc(t.perbarisanPenuh || 200) + '</b>' +
      '<small>Masuk terus ke jumlah mata rumah</small></td></tr>' +
      (t.bonusRekod > 0 ? '<tr><th scope="row">Pecah rekod sekolah</th><td class="jm-penuh" colspan="' + nLajur + '"><b>+' + esc(t.bonusRekod) + ' mata bonus untuk rumah</b></td></tr>' : '') +
      '</tbody></table></div>';

    var sos = i.sosial || {}, NAMA_SOS = { facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube' };
    var pautan = [[i.infopack, 'Infopack (PDF)'], [i.jawatankuasa, 'Jawatankuasa'], [i.galeri, 'Galeri foto']]
      .concat(Object.keys(NAMA_SOS).map(function (k) { return [sos[k], NAMA_SOS[k]]; }))
      .filter(function (x) { return x[0] && /^https:\/\//.test(x[0]); });
    if (pautan.length) html += '<div class="card"><h2 class="mb">Pautan</h2><div class="pautan">' + pautan.map(function (x) {
      return '<a class="btn btn-ghost btn-sm" href="' + esc(x[0]) + '" target="_blank" rel="noopener">' + esc(x[1]) + '</a>';
    }).join('') + '</div></div>';

    var per = DATA.peraturan || [];
    html += '<div class="card"><h2 class="mb-s">Peraturan acara</h2>' + (per.length ? per.map(function (r) {
      return '<details class="acc"><summary>' + esc(r.tajuk) + S.chevron() + '</summary><ul>' +
        (r.isi || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></details>';
    }).join('') : '<p class="placeholder pad">Peraturan akan dikemas kini.</p>') + '</div>';

    var rek = DATA.rekod || [];
    html += '<div class="card"><h2 class="mb">Rekod sekolah</h2>' + (rek.length ? '<ul class="records">' + rek.map(function (r) {
      if (r.baru) {
        var hb = S.rumah(r.baru.rumah);
        return '<li class="rec new"><div class="rec-top"><strong>' + esc(r.acara) + '</strong><span class="pill pill-record">Rekod baharu</span></div>' +
          '<p class="rec-mark">' + esc(r.baru.catatan) + '</p><p class="rec-who">' + esc(r.baru.nama) + (r.baru.rumah ? ' · ' + esc(hb.permata) : '') + '</p>' +
          '<p class="rec-old">Rekod lama: <s>' + esc(r.catatan) + '</s>' + [r.nama, r.tahun].filter(Boolean).map(function (x) { return ' · ' + esc(x); }).join('') + '</p></li>';
      }
      return '<li class="rec"><div class="rec-top"><strong>' + esc(r.acara) + '</strong></div><p class="rec-mark">' + esc(r.catatan) + '</p>' +
        '<p class="rec-who">' + [r.nama, r.rumah ? S.rumahRekod(r.rumah) : '', r.tahun].filter(Boolean).map(esc).join(' · ') + '</p></li>';
    }).join('') + '</ul>' : '<p class="placeholder">Data rekod akan dikemas kini.</p>') + '</div>';

    if ((i.penaja || []).length) html += '<div class="card"><h2 class="mb">Terima kasih kepada penaja</h2><ul class="penaja">' +
      i.penaja.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul></div>';
    S.lembut($('#info-full'), html);
  }

  // ---------- Kod QR (TV): ibu bapa imbas → terus ke borang kongsi gambar ----------
  function qrSVG(teks) {
    if (typeof window.qrcode !== 'function') return '';
    var q = window.qrcode(0, 'M');
    q.addData(teks); q.make();
    var n = q.getModuleCount(), d = '';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (q.isDark(y, x)) d += 'M' + (x + 2) + ' ' + (y + 2) + 'h1v1h-1z';
    return '<svg viewBox="0 0 ' + (n + 4) + ' ' + (n + 4) + '" shape-rendering="crispEdges" role="img" aria-label="Kod QR kongsi gambar"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#0C2D52"/></svg>';
  }
  function urlKongsi() { return urlAwam().replace(/#.*$/, '') + '#kongsi'; }
  function renderQRTV() {
    var html = GALERI_KONGSI ? '<div class="tv-qr-kod">' + qrSVG(urlKongsi()) + '</div><div class="tv-qr-teks"><b>Kongsi gambar sukan</b><span>Imbas dengan kamera telefon</span></div>' : '';
    ['#tv-qr', '#tv-qr-selang'].forEach(function (k) {
      var el = $(k);
      if (!el) return;
      el.hidden = !html;
      if (el.__html !== html) { el.__html = html; el.innerHTML = html; }
    });
  }

  // ---------- Navigasi ----------
  var VIEWS = ['utama', 'cari', 'jadual', 'galeri', 'info', 'tv'], viewKini = null, mintaKongsi = false;
  function tukarView() {
    var v = (location.hash || '#utama').slice(1);
    // #kongsi (daripada kod QR): buka Galeri dan terus borang kongsi gambar
    if (v === 'kongsi') {
      mintaKongsi = true; v = 'galeri';
      if (history.replaceState) history.replaceState(null, '', '#galeri');
    }
    if (VIEWS.indexOf(v) < 0) v = 'utama';
    // Paparan TV hanya dibuka dari web admin (keputusan Sir Akmal): admin set tanda pada pelayar ini
    var tukar = function () {
      VIEWS.forEach(function (x) { $('#v-' + x).hidden = x !== v; });
      S.$$('.tabbar a').forEach(function (a) {
        if (a.getAttribute('data-tab') === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
      modTV(v === 'tv');
      document.body.classList.toggle('di-utama', v === 'utama');
      S.tabCahaya($('.tabbar'));
      window.scrollTo(0, 0);
    };
    // Peralihan lembut antara tab (kecuali kali pertama dan mod TV)
    if (viewKini && viewKini !== v && v !== 'tv' && viewKini !== 'tv') S.peralihan(tukar); else tukar();
    viewKini = v;
    if (v === 'galeri') { renderGaleri(); if (Date.now() - galeriMasa > 30000) muatGaleri(); else bukaKongsiDiminta(); }
    if (v === 'cari') setTimeout(function () { var i = $('#cari-input'); if (i && !i.value) i.focus(); }, 50);
  }

  // ---------- GALERI (folder Google Drive "Galeri Sukan 2027") ----------
  var galeriMasa = 0;
  var GALERI_SEMAK = false;
  var GALERI = null, GALERI_KONGSI = false, slaidGaleri = null, slaidMini = null, slaidPenuh = null, slaidTV = null;
  function muatGaleri() {
    if (!API.galeri || T.tutup) return Promise.resolve();
    return API.galeri().then(function (d) {
      GALERI = (d && d.gambar) || [];
      GALERI_KONGSI = !!(d && d.kongsi);
      GALERI_SEMAK = !!(d && d.semak);
      galeriMasa = Date.now();
      renderGaleri();
      renderQRTV();
      bukaKongsiDiminta();
      if (DATA && document.body.classList.contains('mod-tv')) renderTV();
    }).catch(function () { if (!GALERI) { GALERI = []; renderGaleri(); } });
  }
  function renderGaleri() {
    if (!GALERI || !window.Galeri) return;
    var ada = GALERI.length > 0;
    // Kad kecil di laman utama (hanya bila ada gambar)
    var mini = $('#galeri-mini');
    if (mini) {
      mini.hidden = !ada;
      if (ada) {
        if (!slaidMini) slaidMini = window.Galeri.Slaid($('#gl-mini'), { kawalan: false, label: 'Galeri gambar terkini', tekan: bukaPenuh });
        slaidMini.set(GALERI);
        $('#gl-mini-kira').textContent = GALERI.length + ' gambar';
      }
    }
    var isi = $('#galeri-isi');
    if (!isi || viewKini !== 'galeri') return;
    var cta = GALERI_KONGSI ? '<button type="button" class="card gl-cta" data-kongsi-gambar>' + IKON_MUAT + '<span><strong>Kongsi gambar anda</strong>' +
      '<span>Ada gambar menarik hari ini? Hantar di sini' + (GALERI_SEMAK ? '. Gambar disemak oleh sekolah sebelum dipaparkan.' : ', terus keluar dalam galeri.') + '</span></span></button>' : '';
    if (!ada) {
      isi.__kunci = null; slaidGaleri = null;
      S.lembut(isi, '<div class="card gl-kosong"><div class="gl-kosong-ikon" aria-hidden="true">' + IKON_KAMERA + '</div>' +
        '<h2>Galeri akan dikemas kini</h2><p class="note">Gambar-gambar Hari Sukan 2027 akan dimuat naik di sini. Nantikan!</p></div>' + cta);
      return;
    }
    var kunci = GALERI.map(function (g) { return g.id; }).join(',');
    if (isi.__kunci === kunci) return;
    if (!slaidGaleri || !$('#gl-slaid')) {
      isi.__html = null;
      isi.innerHTML = '<div class="gl-utama"><div id="gl-slaid"></div></div><div id="gl-cta"></div>' +
        '<div class="card-head gl-kepala"><h2>Semua gambar</h2><span class="updated" id="gl-bil"></span></div><div id="gl-senarai"></div>';
      slaidGaleri = window.Galeri.Slaid($('#gl-slaid'), { penuh: bukaPenuh, label: 'Slaid galeri' });
    }
    // Gambar baharu: grid kekal, hanya gambar baharu masuk dengan animasi; slaid terus ke gambar terbaru
    var kenal = null;
    if (isi.__kunci) { kenal = {}; isi.__kunci.split(',').forEach(function (id) { kenal[id] = 1; }); }
    isi.__kunci = kunci;
    $('#gl-cta').innerHTML = cta;
    $('#gl-bil').textContent = GALERI.length + ' gambar · tekan untuk besarkan';
    $('#gl-senarai').innerHTML = window.Galeri.gridHTML(GALERI, kenal);
    slaidGaleri.set(GALERI);
  }
  function bukaPenuh(n) {
    var d = $('#galeri-dialog');
    if (!d || !GALERI || !GALERI.length) return;
    if (!slaidPenuh) {
      d.innerHTML = '<button type="button" class="gl-tutup" data-tutup-galeri aria-label="Tutup">✕</button><div id="gl-penuh"></div>';
      slaidPenuh = window.Galeri.Slaid($('#gl-penuh'), { label: 'Galeri skrin penuh' });
    }
    if (slaidGaleri) slaidGaleri.jeda(true);
    if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
    slaidPenuh.set(GALERI, n || 0);
    slaidPenuh.jeda(false);
    setTimeout(function () { var el = $('#gl-penuh'); if (el) el.focus(); }, 60);
  }
  function tutupPenuh() {
    var d = $('#galeri-dialog');
    if (d && d.open) d.close();
    if (slaidPenuh) slaidPenuh.jeda(true);
    if (slaidGaleri) slaidGaleri.jeda(false);
  }
  var IKON_MUAT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>';

  // ---------- Ibu bapa hantar gambar (disemak sekolah sebelum keluar) ----------
  var pilihanGambar = [];
  function bukaKongsiGambar() {
    var d = $('#hantar-dialog');
    pilihanGambar = [];
    d.innerHTML = '<div class="kg-kepala"><h2>Kongsi gambar anda</h2><button type="button" class="sheet-tutup" data-tutup-hantar aria-label="Tutup">✕</button></div>' +
      '<form id="hantar-form" class="hantar-isi">' +
      '<label class="hantar-pilih" for="hantar-fail">' + IKON_MUAT + '<strong>Pilih gambar</strong><span>Maksimum 5 gambar sekali hantar</span></label>' +
      '<input id="hantar-fail" type="file" accept="image/*" multiple hidden>' +
      '<div id="hantar-pratonton" class="hantar-pratonton"></div>' +
      '<label class="medan"><span>Nama anda (pilihan)</span><input id="hantar-nama" maxlength="40" placeholder="Contoh: Ibu Aisyah"></label>' +
      '<label class="medan"><span>Keterangan (pilihan)</span><input id="hantar-tajuk" maxlength="80" placeholder="Contoh: Larian 100m Kat. C"></label>' +
      '<label class="hantar-setuju"><input type="checkbox" id="hantar-setuju"><span>Saya setuju gambar ini dipaparkan kepada umum di web sekolah, dan gambar ini sesuai untuk dikongsi.</span></label>' +
      '<p class="note">' + (GALERI_SEMAK ? 'Semua gambar disemak oleh pihak sekolah sebelum dipaparkan dalam galeri.' : 'Gambar terus dipaparkan dalam galeri. Pihak sekolah boleh membuang gambar yang tidak sesuai.') + '</p>' +
      '<p id="hantar-ralat" class="hantar-ralat" hidden></p>' +
      '<button type="submit" class="btn btn-dark" id="hantar-btn" disabled>Hantar gambar</button></form>';
    if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  }
  function bukaKongsiDiminta() {
    if (!mintaKongsi || !GALERI) return;
    mintaKongsi = false;
    if (GALERI_KONGSI) setTimeout(bukaKongsiGambar, 350);
  }
  function tutupKongsiGambar() { var d = $('#hantar-dialog'); if (d && d.open) d.close(); }
  function kemasHantar() {
    var btn = $('#hantar-btn');
    if (!btn) return;
    btn.disabled = !pilihanGambar.length || !$('#hantar-setuju').checked;
    btn.textContent = pilihanGambar.length ? 'Hantar ' + pilihanGambar.length + ' gambar' : 'Hantar gambar';
  }
  // Kecilkan gambar dalam telefon (maks 1920px, JPEG) supaya cepat dihantar
  function kecilkan(fail) {
    return new Promise(function (ok, gagal) {
      var u = URL.createObjectURL(fail), img = new Image();
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, 1920 / Math.max(w, h));
        var c = document.createElement('canvas');
        c.width = Math.round(w * k); c.height = Math.round(h * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        ok(c.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = function () { URL.revokeObjectURL(u); gagal(new Error('Format gambar ini tidak disokong. Pilih gambar JPG atau PNG.')); };
      img.src = u;
    });
  }
  function tambahGambar(files) {
    var ralat = $('#hantar-ralat');
    ralat.hidden = true;
    var baki = 5 - pilihanGambar.length;
    var senarai = Array.prototype.slice.call(files || []).filter(function (f) { return /^image\//.test(f.type) || /\.(jpe?g|png|heic|webp)$/i.test(f.name); });
    if (senarai.length > baki) { ralat.hidden = false; ralat.textContent = 'Maksimum 5 gambar sekali hantar.'; senarai = senarai.slice(0, baki); }
    Promise.all(senarai.map(function (f) {
      return kecilkan(f).then(function (data) { pilihanGambar.push({ data: data }); }, function (e) { ralat.hidden = false; ralat.textContent = e.message; });
    })).then(function () {
      $('#hantar-pratonton').innerHTML = pilihanGambar.map(function (g, x) {
        return '<figure class="hp-item" data-hp="' + x + '"><img src="' + g.data + '" alt=""><button type="button" class="hp-buang" data-hp-buang="' + x + '" aria-label="Buang">✕</button><i></i></figure>';
      }).join('');
      kemasHantar();
    });
  }
  function hantarSemua() {
    var nama = $('#hantar-nama').value, tajuk = $('#hantar-tajuk').value, btn = $('#hantar-btn'), ralat = $('#hantar-ralat');
    btn.disabled = true; btn.textContent = 'Menghantar…'; ralat.hidden = true;
    $('#hantar-form').classList.add('menghantar');
    var berjaya = 0, x = 0, menunggu = false;
    function seterusnya() {
      if (x >= pilihanGambar.length) return Promise.resolve();
      var i = x++, el = $('[data-hp="' + i + '"]');
      if (el) el.classList.add('naik');
      return API.kongsiGambar({ gambar: pilihanGambar[i].data, nama: nama, tajuk: tajuk }).then(function (r) {
        berjaya++; if (r && r.menunggu) menunggu = true; if (el) { el.classList.toggle('naik', false); el.classList.add('siap'); }
        return seterusnya();
      }, function (e) {
        if (el) { el.classList.toggle('naik', false); el.classList.add('gagal'); }
        ralat.hidden = false; ralat.textContent = e.message;
        return seterusnya();
      });
    }
    seterusnya().then(function () {
      if (!berjaya) { btn.disabled = false; btn.textContent = 'Cuba hantar semula'; $('#hantar-form').classList.toggle('menghantar', false); return; }
      setTimeout(function () {
        $('#hantar-dialog').innerHTML = '<div class="hantar-siap"><div class="hs-tanda" aria-hidden="true"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></div>' +
          '<h2>Terima kasih!</h2><p>' + berjaya + ' gambar ' + (menunggu ? 'diterima. Gambar akan dipaparkan dalam galeri selepas disemak oleh pihak sekolah.' : 'sudah masuk dalam galeri.') + '</p>' +
          '<button type="button" class="btn btn-dark" data-tutup-hantar>' + (menunggu ? 'Selesai' : 'Lihat dalam galeri') + '</button></div>';
        if (!menunggu) muatGaleri();   // gambar baharu terus masuk slaid & grid dengan animasi
      }, 500);
    });
  }

  var IKON_KAMERA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg>';

  // ---------- Panggilan: popup bila acara anak dipanggil ----------
  var acaraAnak = {}, paksaNo = null, paksaRekod = null;   // "NAMA|KELAS" → [no acara]
  function anakIkut() { return window.Amaran ? window.Amaran.anak() : []; }
  function muatAcaraAnak() {
    var anak = anakIkut();
    return Promise.all(anak.map(function (k) {
      return API.cari(k.nama).then(function (d) {
        (d.hasil || []).forEach(function (m) {
          [m].concat(m.adikBeradik || []).forEach(function (x) { if (x.nama === k.nama && x.kelas === k.kelas) acaraAnak[k.nama + '|' + k.kelas] = x.acara || []; });
        });
      }).catch(function () { /* abaikan */ });
    }));
  }
  function semakPanggilan() {
    if (!window.Panggilan || !DATA) return;
    var anak = anakIkut(), calon = [];
    DATA.acara.filter(function (a) { return a.status === 'bersedia'; }).sort(S.ikutMasa).forEach(function (a) {
      var ikut = anak.filter(function (k) { return (acaraAnak[k.nama + '|' + k.kelas] || []).indexOf(a.no) >= 0; });
      var ikutRumah = {};
      ikut.forEach(function (k) { (ikutRumah[k.rumah] = ikutRumah[k.rumah] || []).push(k.nama); });
      Object.keys(ikutRumah).forEach(function (r) {
        var h = S.rumah(r);
        calon.push({ kunci: 'ibubapa:' + a.no + ':' + r, no: a.no, acara: S.tajukAcara(a), sub: S.katNama(a.kategori), rumah: r, nama: ikutRumah[r],
          arahan: 'Sila lapor ke <b>KHEMAH ' + esc(h.permata) + '</b> (Rumah ' + esc(h.warna) + ') sekarang.' });
      });
    });
    window.Panggilan.semak(calon, paksaNo);
    paksaNo = null;
    semakTahniah(anak);
  }
  // Tahniah: anak yang diikuti memecahkan rekod sekolah (keputusan RASMI sahaja; sekali bagi setiap rekod)
  function semakTahniah(anak) {
    if (document.body.classList.contains('mod-tv')) return;
    var list = [];
    DATA.acara.forEach(function (a) {
      var r = (a.keputusan || []).filter(function (k) { return k.rekodBaru; })[0];
      if (!r) return;
      var siapa = anak.filter(function (k) {
        return k.rumah === r.rumah && (a.jenis === 'individu' ? API.norm(r.nama) === API.norm(k.nama) : (acaraAnak[k.nama + '|' + k.kelas] || []).indexOf(a.no) >= 0);
      });
      if (siapa.length) list.push({ kunci: a.no + '|' + r.catatan + '|' + siapa.map(function (k) { return k.nama; }).join('&'), no: a.no, acara: S.tajukAcara(a), sub: S.katNama(a.kategori),
        rumah: r.rumah, nama: siapa.map(function (k) { return k.nama; }), catatan: r.catatan, lama: a.rekod ? a.rekod.catatan : '',
        pemegang: a.rekod ? { nama: a.rekod.nama || '', rumah: a.rekod.rumah ? S.rumahRekod(a.rekod.rumah) : '', tahun: a.rekod.tahun || '' } : null, bonus: r.bonus || 0 });
    });
    window.Panggilan.tahniah(list, paksaRekod);
    paksaRekod = null;
  }
  function dariNotifikasi() {
    var no = window.Panggilan && window.Panggilan.noDariAlamat();
    if (no) { paksaNo = no; return true; }
    no = window.Panggilan && window.Panggilan.noDariAlamat('rekod');
    if (no) { paksaRekod = no; return true; }
    return false;
  }

  // ---------- Muat data ----------
  function renderSemua() {
    renderLive(); renderBracket(); renderPapanMarkah(); renderHero(); renderTerkini();
    if (document.body.classList.contains('mod-tv')) renderTV();
    renderPenapis(); renderJadual(); renderInfo();
    if (cariSusunan && $('#cari-hasil')) $('#cari-hasil').innerHTML = binaHasil();
  }
  var KUNCI_CACHE = 'sukan_cache_v1', T = window.Tirai;
  document.addEventListener('tirai:semak', function () { muat(); });
  document.addEventListener('tirai:buka', function () { muat(); muatGaleri(); });
  function paparCache() {
    if (T.tutup) return;   // web belum dibuka: jadual lama dalam telefon pun tidak dipapar
    // Paparan segera dari data kali lepas (tiada skrin kosong); data segar menggantikannya dengan animasi
    try {
      var c = JSON.parse(localStorage.getItem(KUNCI_CACHE));
      if (!c || !c.rumah || !c.acara) return;
      c.__cache = true; DATA = c;
      S.setTarikhUtama((DATA.info || {}).tarikhISO);
      renderSemua();
    } catch (e) { /* abaikan */ }
  }
  function simpanCache(d) { try { localStorage.setItem(KUNCI_CACHE, JSON.stringify(d)); } catch (e) { /* penuh: abaikan */ } }
  function muat() {
    return API.awam(T.contoh).then(function (d) {
      if (T.terap(d)) { DATA = null; try { localStorage.removeItem(KUNCI_CACHE); } catch (e) { /* abaikan */ } return; }
      DATA = d; simpanCache(d);
      S.setTarikhUtama((DATA.info || {}).tarikhISO);
      if (!DATA.acara) DATA.acara = [];
      if (window.Amaran) window.Amaran.set(DATA.amaran);
      renderSemua();
      semakPanggilan();
    }).catch(function (e) {
      if (DATA || T.tutup) return; // kekalkan data lama jika muat semula gagal
      $('#live').innerHTML = '<div class="card"><p><strong>Tidak dapat memuat data.</strong></p><p class="note">' + esc(e.message) +
        '</p><button type="button" class="btn btn-dark btn-sm mt" id="cuba-lagi">Cuba lagi</button></div>';
    });
  }

  // ---------- Kongsi gambar papan markah ----------
  var gambarFail = null, gambarUrl = null;
  function teksKongsi() { return window.SukanBahasa.teks('Hari Sukan 2027 · Sekolah Tinta — kedudukan terkini') + '\n' + urlAwam(); }
  function kongsiGambar() {
    var d = $('#kongsi-dialog');
    d.innerHTML = '<div class="kg-kepala"><h2>Kongsi papan markah</h2><button type="button" class="sheet-tutup" data-tutup-kongsi aria-label="Tutup">✕</button></div>' +
      '<div class="kg-gambar"><p class="empty">Menyediakan gambar…</p></div><div class="kg-butang"></div>';
    if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
    window.GambarMarkah.lukis(DATA, urlAwam()).then(function (blob) {
      if (gambarUrl) URL.revokeObjectURL(gambarUrl);
      var t = new Date(), nama = 'markah-hari-sukan-' + t.getFullYear() + ('0' + (t.getMonth() + 1)).slice(-2) + ('0' + t.getDate()).slice(-2) + '-' + ('0' + t.getHours()).slice(-2) + ('0' + t.getMinutes()).slice(-2) + '.png';
      gambarFail = new File([blob], nama, { type: 'image/png' });
      gambarUrl = URL.createObjectURL(blob);
      var bolehKongsi = navigator.canShare && navigator.canShare({ files: [gambarFail] });
      $('.kg-gambar', d).innerHTML = '<img src="' + gambarUrl + '" alt="Gambar papan markah terkini">';
      $('.kg-butang', d).innerHTML = (bolehKongsi ? '<button type="button" class="btn btn-wa" data-kongsi-fail>Kongsi gambar (WhatsApp dan lain-lain)</button>' : '') +
        '<a class="btn ' + (bolehKongsi ? 'btn-ghost' : 'btn-dark') + '" href="' + gambarUrl + '" download="' + nama + '">Muat turun gambar</a>' +
        '<button type="button" class="btn btn-ghost" data-share="markah-teks">Hantar teks sahaja</button>' +
        (bolehKongsi ? '' : '<p class="note">Muat turun gambar, kemudian lampirkan dalam WhatsApp.</p>');
    }).catch(function (e) {
      $('.kg-gambar', d).innerHTML = '<p class="empty">Gambar tidak dapat disediakan (' + esc(e.message) + ').</p>';
      $('.kg-butang', d).innerHTML = '<button type="button" class="btn btn-wa" data-share="markah-teks">Hantar teks ke WhatsApp</button>';
    });
  }
  function tutupKongsi() { var d = $('#kongsi-dialog'); if (d.open) d.close(); }

  // ---------- Peristiwa ----------
  // Tekan baris papan markah / pingat → butiran rumah
  document.addEventListener('click', function (e) {
    var d = $('#rumah-dialog');
    if (e.target === d) { tutupRumah(); return; }
    if (e.target === $('#kongsi-dialog')) { tutupKongsi(); return; }
    if (e.target === $('#galeri-dialog')) { tutupPenuh(); return; }
    if (e.target === $('#hantar-dialog') && !document.querySelector('#hantar-form.menghantar')) { tutupKongsiGambar(); return; }
    if (e.target.closest && e.target.closest('#tv-selang')) { tvSelang(false); return; }
    var row = e.target.closest('#scoreboard .sb-row, #pingat tr[data-id]');
    if (row && DATA) bukaRumah(row.getAttribute('data-id'));
  });
  document.addEventListener('keydown', function (e) {
    var row = e.target.closest && e.target.closest('#scoreboard .sb-row');
    if (row && (e.key === 'Enter' || e.key === ' ') && DATA) { e.preventDefault(); bukaRumah(row.getAttribute('data-id')); }
  });
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button, a');
    if (!t) return;
    if (t.id === 'cuba-lagi') { muat(); return; }
    if (t.hasAttribute('data-hitung')) { window.Hitung.buka({ n: hariLagi((DATA.info || {}).tarikhISO), info: DATA.info || {}, url: urlAwam() }); return; }
    if (t.hasAttribute('data-tutup-rumah')) { tutupRumah(); return; }
    if (t.hasAttribute('data-tutup-kongsi')) { tutupKongsi(); return; }
    if (t.hasAttribute('data-tutup-galeri')) { tutupPenuh(); return; }
    if (t.hasAttribute('data-kongsi-gambar')) { bukaKongsiGambar(); return; }
    if (t.hasAttribute('data-tutup-hantar')) { tutupKongsiGambar(); return; }
    if (t.hasAttribute('data-hp-buang')) {
      pilihanGambar.splice(+t.getAttribute('data-hp-buang'), 1);
      $('#hantar-pratonton').innerHTML = pilihanGambar.map(function (g, x) {
        return '<figure class="hp-item" data-hp="' + x + '"><img src="' + g.data + '" alt=""><button type="button" class="hp-buang" data-hp-buang="' + x + '" aria-label="Buang">✕</button><i></i></figure>';
      }).join('');
      kemasHantar(); return;
    }
    if (t.hasAttribute('data-gi')) { bukaPenuh(+t.getAttribute('data-gi')); return; }
    if (t.hasAttribute('data-tv-galeri')) { tvSelang(true); return; }
    if (t.hasAttribute('data-kongsi-fail') && gambarFail) {
      navigator.share({ files: [gambarFail], text: teksKongsi() }).catch(function () { /* dibatalkan */ });
      return;
    }
    if (t.hasAttribute('data-kep')) { hanyaKeputusan = !hanyaKeputusan; renderPenapis(); renderJadual(); return; }
    if (t.hasAttribute('data-semua-keputusan')) { hanyaKeputusan = true; filterKat = 'SEMUA'; renderPenapis(); renderJadual(); return; }
    if (t.hasAttribute('data-skrin-penuh')) {
      var el = document.documentElement;
      if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(function () {});
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      return;
    }
    if (t.hasAttribute('data-amaran')) { window.Amaran.buka(); return; }
    if (t.hasAttribute('data-amaran-anak')) { window.Amaran.buka(hasilCari[+t.getAttribute('data-amaran-anak')]); return; }
    if (t.hasAttribute('data-kat')) { filterKat = t.getAttribute('data-kat'); renderPenapis(); renderJadual(); return; }
    var s = t.getAttribute('data-share');
    if (s === 'markah' && DATA) { kongsiGambar(); return; }
    if (s === 'markah-teks' && DATA) {
      var rows = DATA.rumah.slice().sort(function (a, b) { return a.kedudukan - b.kedudukan; });
      kongsiWA('Hari Sukan 2027 · Sekolah Tinta\nKedudukan terkini:\n' + rows.map(function (r) {
        var h = S.rumah(r.id); return r.kedudukan + '. ' + h.permata + ' (Rumah ' + h.warna + '): ' + r.mata + ' mata';
      }).join('\n') + (DATA.sementara ? '\n(termasuk keputusan sementara)' : ''));
    } else if (s === 'anak') {
      var k = hasilCari[+t.getAttribute('data-idx')];
      if (!k) return;
      var ev = (k.acara || []).map(cariAcara).filter(Boolean).sort(S.ikutMasa);
      kongsiWA('Hari Sukan 2027 · Sekolah Tinta\n' + k.nama + ' (' + S.rumah(k.rumah).permata + ')\n' + ev.map(function (a) {
        var r = keputusanAnak(a, k);
        return S.masaPapar(a.masa) + ' · ' + S.tajukAcara(a) + ' ' + S.katPendek(a.kategori) + (r ? ' · Tempat ' + r.kedudukan : '');
      }).join('\n'));
    } else if (s === 'acara') {
      var a = cariAcara(t.getAttribute('data-no'));
      if (!a || !a.keputusan) return;
      kongsiWA('Hari Sukan 2027 · ' + S.tajukAcara(a) + ' (' + S.katPendek(a.kategori) + ')\nKeputusan ' +
        (a.status_keputusan === 'SEMENTARA' ? 'sementara' : 'rasmi') + ':\n' +
        a.keputusan.slice().sort(function (x, y) { return x.kedudukan - y.kedudukan; }).map(function (r) {
          var h = S.rumah(r.rumah);
          return r.kedudukan + '. ' + h.permata + (a.jenis === 'individu' && r.nama ? ': ' + r.nama : '') + (r.catatan ? ' (' + r.catatan + ')' : '') +
            (r.rekodBaru ? ' 🏅 REKOD BAHARU SEKOLAH' : '');
        }).join('\n') + (S.adaRekodBaru(a) && a.rekod ? '\nRekod lama: ' + a.rekod.catatan + (a.rekod.tahun ? ' (' + a.rekod.tahun + ')' : '') : ''));
    }
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id === 'cari-form') { e.preventDefault(); clearTimeout(tCari); jalankanCari($('#cari-input').value); }
    if (e.target.id === 'hantar-form') { e.preventDefault(); if (pilihanGambar.length && $('#hantar-setuju').checked) hantarSemua(); }
  });
  document.addEventListener('change', function (e) {
    if (e.target.id === 'hantar-fail') { tambahGambar(e.target.files); e.target.value = ''; }
    if (e.target.id === 'hantar-setuju') kemasHantar();
  });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'cari-input') {
      clearTimeout(tCari);
      var v = e.target.value;
      tCari = setTimeout(function () { jalankanCari(v); }, 450);
    }
  });
  window.addEventListener('hashchange', function () {
    if (dariNotifikasi()) { tukarView(); muat(); return; }
    tukarView();
  });

  // ---------- Mula ----------
  if (API.demo) $('#demo-bar').hidden = false;
  dariNotifikasi();
  tukarView();
  paparCache();
  muatAcaraAnak().then(muat);
  muatGaleri();
  window.addEventListener('load', function () { S.tabCahaya($('.tabbar')); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { S.tabCahaya($('.tabbar')); });
  // Gambar baharu di folder Drive keluar sendiri (semak setiap 2 minit)
  setInterval(function () { if (!document.hidden) muatGaleri(); }, 120000);
  (function () { var d = $('#galeri-dialog'); if (d) d.addEventListener('close', function () { if (slaidPenuh) slaidPenuh.jeda(true); if (slaidGaleri) slaidGaleri.jeda(false); }); })();
  setInterval(function () { if (!document.hidden) muat(); }, Math.max(20, C.REFRESH_SAAT || 60) * 1000);
  // Perlawanan bracket / liga LIVE: skor dikemas kini setiap 15 saat
  setInterval(function () { if (!document.hidden && adaLive()) muat(); }, 15000);
  // Paparan TV: muat lebih kerap (setiap 20 saat)
  setInterval(function () { if (!document.hidden && document.body.classList.contains('mod-tv')) muat(); }, 20000);
  document.addEventListener('amaran:ubah', function () { if (DATA) renderSemua(); muatAcaraAnak(); });
  document.addEventListener('panggilan:push', function () { muatAcaraAnak().then(muat); });
  // Kembali ke laman (buka semula telefon): terus muat data terkini
  document.addEventListener('visibilitychange', function () { if (!document.hidden && DATA) { muat(); if (Date.now() - galeriMasa > 30000) muatGaleri(); } });
})();
