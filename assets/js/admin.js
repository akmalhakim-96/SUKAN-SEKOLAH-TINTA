/* Halaman ADMIN — perlu kod admin. Tindakan sensitif perlu password God Master. */
(function () {
  'use strict';
  var API = window.SukanAPI;
  var S = window.Sukan, $ = S.$, esc = S.esc;
  var KUNCI_SESI = 'sukan_admin';
  var AUTO_RASMI_MINIT = 30;

  var kod = null;
  var DATA = null, MURID = [];
  var tab = 'ringkasan';
  var flash = null;            // { jenis: 'ok'|'bad', teks }
  var edit = null;             // { no, baris: [{rumah,nama,catatan}], god }
  var penyKat = 'SEMUA';
  var godPerb = '', godTetapan = '';
  var padam = null;            // { no, god } kotak padam keputusan

  var TABS = [
    ['ringkasan', 'Ringkasan'], ['keputusan', 'Keputusan'], ['penyertaan', 'Penyertaan'],
    ['bracket', 'Bracket & liga'], ['pengadil', 'Pengadil'], ['undian', 'Undian'], ['perbarisan', 'Perbarisan'], ['galeri', 'Galeri'], ['sijil', 'Sijil'], ['tokoh', 'Olahragawan'], ['tirai', 'Coming soon'], ['tetapan', 'Tetapan']
  ];
  // Undian bracket mesyuarat: Penyelaras Sukan sahaja (password undian, disimpan dalam sesi tab ini)
  var UD = null, udKod = '', udSibuk = false, udUbah = false, udMemuat = false, udDraf = { no: null, r: [] };
  try { udKod = sessionStorage.getItem('sukan_undian') || ''; } catch (e) { udKod = ''; }
  var brNo = null, brDraf = null, brEdit = {}, brGod = '', brTimer = {}, brSimpan = '';
  var GALERI_ADM = null, galeriMuat = false, galeriHad = 60, buangTunggu = '';

  // ---------- Pembantu ----------
  function cariAcara(no) {
    var list = (DATA && DATA.acara) || [];
    for (var i = 0; i < list.length; i++) if (String(list[i].no) === String(no)) return list[i];
    return null;
  }
  function peserta(no, rumahId) {
    var urut = S.URUTAN_RUMAH;
    return MURID.filter(function (m) { return m.acara.indexOf(no) >= 0 && (!rumahId || m.rumah === rumahId); })
      .sort(function (a, b) { return (urut.indexOf(a.rumah) - urut.indexOf(b.rumah)) || (a.nama < b.nama ? -1 : 1); });
  }
  function jam(iso, tambahMinit) {
    var d = new Date(new Date(iso).getTime() + (tambahMinit || 0) * 60000);
    return S.masaPapar((d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes());
  }
  function setFlash(jenis, teks) { flash = { jenis: jenis, teks: teks }; }
  function flashHTML() {
    if (!flash) return '';
    var h = '<div class="flash flash-' + flash.jenis + '" role="status">' + esc(flash.teks) + '</div>';
    flash = null;
    return h;
  }
  function houseLogo(id, cls) { return '<img class="' + (cls || 'mini-logo') + '" src="' + S.rumah(id).logo + '" alt="">'; }

  // ---------- Log masuk ----------
  function renderLogin(ralat) {
    $('#admin-tabs').hidden = true; $('#admin-keluar').hidden = true;
    $('#admin-app').innerHTML = '<div class="card"><form id="admin-form" class="login">' +
      '<div class="login-head">' + S.permataKecil() + '<div><h2>Log masuk admin</h2><p>Untuk urus setia Hari Sukan sahaja</p></div></div>' +
      '<p>Masukkan kod admin.</p><label for="admin-kod">Kod admin</label>' +
      '<input id="admin-kod" type="password" autocomplete="off" autocapitalize="characters" spellcheck="false" required>' +
      (ralat ? '<p class="err" role="alert">' + esc(ralat) + '</p>' : '') +
      '<button type="submit" class="btn btn-dark">Masuk</button>' +
      (API.demo ? '<p class="demo-codes">Mod contoh: kod <code>DEMO-ADMIN</code>, password God Master <code>DEMO-GOD</code>.</p>' : '') +
      '</form></div>';
  }
  function masuk(k) {
    $('#admin-app').innerHTML = '<p class="empty">Memuatkan…</p>';
    kod = k;
    return muat().then(function () {
      try { sessionStorage.setItem(KUNCI_SESI, k); } catch (e) { /* abaikan */ }
      $('#admin-tabs').hidden = false; $('#admin-keluar').hidden = false;
      render();
    }).catch(function (e) {
      kod = null;
      try { sessionStorage.removeItem(KUNCI_SESI); } catch (x) { /* abaikan */ }
      renderLogin(e.message);
    });
  }
  function muat() {
    // Admin dapat data penuh (termasuk keputusan SEMENTARA & ditolak) bersama senarai murid
    return API.admin(kod).then(function (r) {
      MURID = r.murid || [];
      if (r.pas) { try { localStorage.setItem('sukan_pas', r.pas); } catch (x) { /* abaikan */ } }   // telefon admin boleh buka web penuh & TV semasa web ditutup
      if (r.data) { DATA = r.data; S.setTarikhUtama((DATA.info || {}).tarikhISO); return; }
      return API.awam().then(function (d) { DATA = d; S.setTarikhUtama((DATA.info || {}).tarikhISO); });
    });
  }

  // ---------- Render utama ----------
  function render() {
    $('#admin-tabs').innerHTML = TABS.map(function (t) {
      return '<button type="button" class="chip" data-tab="' + t[0] + '" aria-pressed="' + (tab === t[0]) + '">' + t[1] + '</button>';
    }).join('');
    var adaFlash = !!flash;
    var html = flashHTML();
    if (tab === 'ringkasan') html += viewRingkasan();
    else if (tab === 'keputusan') html += viewKeputusan();
    else if (tab === 'penyertaan') html += viewPenyertaan();
    else if (tab === 'perbarisan') html += viewPerbarisan();
    else if (tab === 'galeri') html += viewGaleri();
    else if (tab === 'sijil') html += viewSijil();
    else if (tab === 'tokoh') html += window.Tokoh.view();
    else if (tab === 'bracket') html += viewBracket();
    else if (tab === 'pengadil') html += viewPengadil();
    else if (tab === 'undian') html += viewUndian();
    else if (tab === 'tirai') html += viewTirai();
    else html += viewTetapan();
    $('#admin-app').innerHTML = html;
    if (adaFlash) window.scrollTo(0, 0);
  }

  // ---------- COMING SOON: halaman penutup web ibu bapa (teks, tarikh, muzik, ucapan, buka/tutup) ----------
  var TR = null, trMuat = false, trRalat = '', trSah = '', trDraf = null;
  function muatTirai(o) {
    trMuat = true; trRalat = '';
    return API.tirai(kod, o || { tindakan: 'baca' }).then(function (r) {
      TR = r;
      if (r.pas) { try { localStorage.setItem('sukan_pas', r.pas); } catch (x) { /* abaikan */ } }
      if (o && r.mesej) setFlash('ok', r.mesej);
      if (o && o.tindakan === 'simpan') trDraf = null;
    }).catch(function (e) { if (o) setFlash('bad', e.message); else trRalat = e.message; })
      .then(function () { trMuat = false; trSah = ''; if (tab === 'tirai') render(); });
  }
  function viewTirai() {
    if (!TR) {
      if (!trMuat && !trRalat) muatTirai();
      return '<div class="card"><h2 class="mb-s">Coming soon</h2>' + (trRalat ? '<p class="err">' + esc(trRalat) + '</p><button type="button" class="btn btn-dark btn-sm" data-tr="baca">Cuba lagi</button>' : '<p class="empty">Memuatkan…</p>') + '</div>';
    }
    var t = TR.tetapan, d = trDraf || t, l = TR.ucapan || [];
    function medan(nama, label, had, contoh, jenis) {
      return '<label><span>' + label + '</span><input type="' + (jenis || 'text') + '" name="' + nama + '"' + (had ? ' maxlength="' + had + '"' : '') + ' placeholder="' + esc(contoh || '') + '" value="' + esc(d[nama] || '') + '"></label>';
    }
    return '<div class="card tr-suis ' + (t.buka ? 'tr-buka' : 'tr-tutup') + '"><div><h2>' + (t.buka ? 'Web DIBUKA kepada awam' : 'Web DITUTUP: orang awam nampak halaman coming soon') + '</h2>' +
      '<p class="note">' + (t.buka ? 'Semua orang boleh lihat jadual, carian anak dan papan markah.' : 'Jadual dan carian anak tidak dihantar kepada orang awam. Halaman guru, pengadil dan admin berfungsi seperti biasa.') + '</p></div>' +
      '<div class="tr-butang"><button type="button" class="btn ' + (t.buka ? 'btn-ghost' : 'btn-dark') + '" data-tr="web">' + (trSah === 'web' ? 'Tekan sekali lagi untuk sahkan' : t.buka ? 'Tutup semula' : 'Buka web kepada awam') + '</button>' +
      '<a class="btn btn-ghost" href="./?tirai=1" target="_blank" rel="noopener">Lihat halaman coming soon</a></div></div>' +
      '<div class="card"><h2 class="mb-s">Isi halaman coming soon</h2><p class="note mb">Kosongkan kotak untuk guna teks asal. Teks yang ditaip di sini tidak diterjemah.</p><form id="tirai-form">' +
      '<div class="mata-row two">' + medan('tajuk', 'Tajuk besar', 40, 'HARI SUKAN 2027') + medan('sub', 'Teks kecil di atas tajuk', 40, 'The 4 Jewels') +
      medan('ayat', 'Ayat di bawah kiraan hari', 80, 'Empat permata. Satu juara.') +
      medan('tarikh', 'Tarikh kiraan (kosong = tarikh hari sukan)', 0, '', 'date') + '</div>' +
      '<label class="lbl" for="tr-muzik">Pautan muzik</label><div class="tr-muzik"><input class="fld" id="tr-muzik" name="muzik" type="url" maxlength="400" placeholder="https://" value="' + esc(d.muzik || '') + '"><button type="button" class="btn btn-ghost" data-tr="uji">Uji bunyi</button></div>' +
      '<div id="tr-uji" class="tr-uji"></div>' +
      '<p class="note">Boleh guna: fail .mp3, Google Drive (Anyone with the link) atau YouTube. Fail .mp3 paling lancar. Telefon hanya membenarkan muzik bermula selepas pelawat menyentuh skrin kali pertama.</p>' +
      '<label class="lbl tr-cek"><input type="checkbox" name="ucapan"' + (d.ucapan !== false ? ' checked' : '') + '> Benarkan pelawat menaip ucapan</label>' +
      '<label class="lbl" for="tr-tapis">Perkataan tambahan yang disekat (asingkan dengan koma)</label><input class="fld" id="tr-tapis" name="tapis" maxlength="600" value="' + esc(d.tapis || '') + '">' +
      '<button type="submit" class="btn btn-dark mt">Simpan</button></form></div>' +
      '<div class="card"><div class="card-head"><h2>Ucapan pelawat</h2><button type="button" class="btn btn-ghost btn-sm" data-tr="baca">Muat semula</button></div>' +
      '<p class="note mb">Ucapan terus dipapar kepada semua (40 terkini). Kata kesat, pautan dan nombor telefon ditolak sendiri. Tekan Padam jika ada yang tidak sesuai.</p>' +
      (l.length ? '<ul class="links tr-ucapan">' + l.slice().reverse().map(function (u) {
        return '<li><span><strong data-asal>' + esc(u.s) + '</strong><small>' + esc(new Date(u.t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })) + '</small></span><button type="button" class="btn btn-ghost btn-sm" data-tr="padam" data-id="' + esc(u.id) + '">Padam</button></li>';
      }).join('') + '</ul><button type="button" class="btn btn-ghost mt" data-tr="kosong">' + (trSah === 'kosong' ? 'Tekan sekali lagi untuk sahkan' : 'Padam semua ucapan') + '</button>' : '<p class="empty">Belum ada ucapan.</p>') + '</div>';
  }
  function borangTirai() {
    var f = $('#tirai-form'); if (!f) return null;
    var o = {}; ['tajuk', 'sub', 'ayat', 'tarikh', 'muzik', 'tapis'].forEach(function (k) { o[k] = f.elements[k].value.trim(); });
    o.ucapan = f.elements.ucapan.checked; return o;
  }
  function tekanTirai(b) {
    var a = b.getAttribute('data-tr');
    if (a === 'uji') { window.Muzik.uji($('#tr-uji'), $('#tr-muzik').value.trim()); return; }
    trDraf = borangTirai() || trDraf;   // kekalkan teks yang belum disimpan
    if ((a === 'web' || a === 'kosong') && trSah !== a) { trSah = a; render(); return; }
    b.disabled = true;
    muatTirai(a === 'web' ? { tindakan: 'web', buka: !TR.tetapan.buka } : a === 'kosong' ? { tindakan: 'kosongUcapan' } : a === 'padam' ? { tindakan: 'padamUcapan', id: b.getAttribute('data-id') } : null);
  }

  // ---------- PENGADIL: pantau semua gelanggang, link & kod pengadil, lepaskan scoring ----------
  var pgaTaip = '';   // kod baharu yang sedang ditaip (kekal bila skrin dikemas kini)
  var PGA = null, pgaMuat = false, pgaRalat = '', pgaSah = '';   // pgaSah: butang yang menunggu tekan kali kedua
  function muatPengadil(o) {
    if (pgaMuat) return o ? new Promise(function (ya) { setTimeout(ya, 300); }).then(function () { return muatPengadil(o); }) : Promise.resolve();
    pgaMuat = true;
    return API.pengadilAdmin(kod, o || {}).then(function (r) { PGA = r; pgaRalat = ''; if (r.mesej) { setFlash('ok', r.mesej); if (o && o.kodBaru) pgaTaip = ''; }
      else if (o && o.kodBaru) setFlash('bad', 'Sistem sedang dikemas kini. Cuba lagi dalam 10 minit.'); })
      .catch(function (e) {
        var teks = e.message === 'Tindakan tidak dikenali.' ? 'Ruang pengadil sedang dipasang. Cuba lagi dalam 10 minit.' : e.message;
        if (o) setFlash('bad', teks); else pgaRalat = teks;
      }).then(function () { pgaMuat = false; if (tab === 'bracket') brSemuaSegar(); else if (tab === 'pengadil' && (o || !pgaMenaip())) render(); });
  }
  function pgaMenaip() { var a = document.activeElement; return !!a && a.id === 'pga-kod'; }   // jangan tutup papan kekunci telefon
  setInterval(function () { if (kod && tab === 'pengadil' && !document.hidden && !pgaSah && !pgaMenaip()) muatPengadil(); }, 10000);
  document.addEventListener('input', function (e) { if (e.target.id === 'pga-kod') pgaTaip = e.target.value; });
  function viewPengadil() {
    if (!PGA) { if (!pgaMuat && !pgaRalat) muatPengadil(); return '<div class="card"><h2 class="mb-s">Pengadil</h2><p class="empty">' + esc(pgaRalat || 'Memuatkan…') + '</p></div>'; }
    var link = location.href.replace(/[^/]*$/, '') + 'pengadil', l = PGA.perlawanan;
    var kumpul = function (st) { return l.filter(function (x) { return st.indexOf(x.st) >= 0; }); };
    var live = kumpul(['live', 'gagal']), semak = kumpul(['semak']), siap = kumpul(['sah', 'tamat']).sort(function (a, b) { return (b.h || 0) - (a.h || 0); });
    var kad = function (x) {
      var id = esc(x.no + '|' + x.kod), pegang = x.st === 'live' || x.st === 'gagal';
      return '<div class="rf-kad rf-k-' + x.st + '"><div class="rf-atas"><b>' + esc(x.tempat || S.tajukAcara(x)) + '</b>' + S.pgCip(x) + '</div>' +
        '<p class="rf-sub">' + esc(S.tajukAcara(x)) + ' · ' + esc(S.katNama(x.kategori)) + ' · ' + S.namaPerlawanan(x.kod) + '</p>' + S.pgLawan(x) +
        '<div class="rf-kaki"><span>' + (x.o ? '<span>Pengadil:</span> <b data-asal>' + esc(x.o) + '</b>' : 'Tiada pengadil') + '</span>' +
        (pegang && x.o ? '<button type="button" class="btn btn-ghost btn-sm" data-pga-lepas="' + id + '">' + (pgaSah === x.no + '|' + x.kod ? 'Tekan lagi untuk sahkan' : 'Lepaskan scoring') + '</button>' : '') +
        (x.st === 'semak' || x.st === 'sah' ? '<button type="button" class="btn btn-ghost btn-sm" data-pga-ttd="' + id + '">Lihat tandatangan</button>' : '') + '</div></div>';
    };
    var blok = function (tajuk, list, kosong) {
      return list.length || kosong ? '<div class="card"><div class="card-head"><h2>' + tajuk + '</h2>' + (list.length ? '<span class="updated">' + list.length + ' perlawanan</span>' : '') + '</div>' +
        (list.length ? '<div class="rf-grid">' + list.map(kad).join('') + '</div>' : '<p class="muted">' + kosong + '</p>') + '</div>' : '';
    };
    return '<div class="card"><h2 class="mb-s">Pengadil</h2><p class="note mb">Hantar link dan kod ini kepada semua pengadil. Yang tekan Mula sahaja boleh ubah skor; pengadil lain boleh lihat sahaja.</p>' +
      '<ul class="links"><li><span><strong>Link pengadil</strong><small>' + esc(link) + '</small></span><button type="button" class="btn btn-ghost btn-sm" data-salin="' + esc(link) + '">Salin</button></li>' +
      '<li><span><strong>Kod pengadil</strong>' + (PGA.kod ? '<code class="rf-kod" data-asal>' + esc(PGA.kod) + '</code></span><button type="button" class="btn btn-ghost btn-sm" data-salin="' + esc(PGA.kod) + '">Salin</button>' : '<small>Belum ditetapkan</small></span>') + '</li></ul>' +
      '<form id="pga-form"><label for="pga-kod" class="lbl">' + (PGA.kod ? 'Tukar kod pengadil' : 'Tetapkan kod pengadil') + '</label>' +
      '<input id="pga-kod" class="fld" type="text" minlength="4" maxlength="30" autocomplete="off" autocapitalize="off" spellcheck="false" required placeholder="Taip kod yang anda mahu" value="' + esc(pgaTaip) + '">' +
      '<p class="note">Minimum 4 aksara, huruf atau nombor. Jangan guna kod admin. Selepas ditukar, pengadil perlu masuk semula dengan kod baharu.</p>' +
      '<button type="submit" class="btn btn-dark mt">Simpan kod</button></form></div>' +
      blok('Sedang berlangsung', live, 'Tiada perlawanan LIVE sekarang.') + blok('Menunggu Lulus daripada Sir di Telegram', semak, '') + blok('Tamat', siap, '');
  }
  function pgaKlik(t) {
    var minta = t.getAttribute('data-pga-lepas');
    if (minta) {
      if (pgaSah !== minta) { pgaSah = minta; render(); setTimeout(function () { if (pgaSah === minta) { pgaSah = ''; if (tab === 'pengadil') render(); } }, 6000); return true; }
      pgaSah = ''; t.disabled = true; t.textContent = 'Sebentar…';
      var p = minta.split('|');
      muatPengadil({ tindakan: 'lepas', no: Number(p[0]), perlawanan: p[1] });
      return true;
    }
    if (t.hasAttribute('data-pga-ttd')) {
      var q = t.getAttribute('data-pga-ttd').split('|');
      t.disabled = true; t.textContent = 'Memuatkan…';
      API.pengadilAdmin(kod, { tindakan: 'ttd', no: Number(q[0]), perlawanan: q[1] }).then(function (r) {
        var d = document.createElement('dialog'); d.className = 'lulus-dialog rf-ttd';
        d.innerHTML = '<h2 class="mb-s">Tandatangan pengadil</h2>' + (r.ttd ? '<svg viewBox="0 0 400 130" role="img" aria-label="Tandatangan pengadil"><path d="' + esc(r.ttd) + '"/></svg>' : '<p class="muted">Tiada tandatangan.</p>') +
          '<button type="button" class="btn btn-dark">Tutup</button>';
        document.body.appendChild(d); d.querySelector('button').onclick = function () { d.close(); }; d.onclose = function () { d.remove(); };
        d.showModal();
      }).catch(function (e) { setFlash('bad', e.message); }).then(function () { if (tab === 'pengadil') render(); });
      return true;
    }
    return false;
  }

  // ---------- UNDIAN BRACKET MESYUARAT ----------
  var LABEL_SLOT = ['SA1 · A', 'SA1 · B', 'SA2 · A', 'SA2 · B'];
  function udSenarai() {
    var semua = ((DATA && DATA.acara) || []).filter(function (a) { return a.jenis !== 'perbarisan'; });
    var no = UD && UD.senarai ? UD.senarai : S.undiLalai(semua);
    return no.map(cariAcara).filter(function (a) { return a && !S.liga(a); });
  }
  function udSlot(a) {
    var s = UD && UD.slot && UD.slot[a.no];
    if (s && s.length) return s.slice();
    if (a.bracket && a.bracket.perlawanan) { var p = a.bracket.perlawanan; return [p[0].a, p[0].b, p[1].a, p[1].b].filter(Boolean); }
    return [];
  }
  function udKhas(id) { return S.KHAS.filter(function (k) { return k.id === id; })[0] || null; }
  function udKhasSlot(id) { var k = UD && UD.khas && UD.khas[id]; return k && k.length ? k.slice() : []; }
  function udBermula(a) {
    var p = a.bracket && a.bracket.perlawanan;
    return !!((p && p.some(function (m) { return m.status && m.status !== 'akan'; })) || (a.keputusan && a.keputusan.length && !a.dikunci));
  }
  function udMuat() {
    if (udMemuat) return;
    udMemuat = true;
    API.undian(kod, udKod, { tindakan: 'masuk' }).then(function (r) { UD = r; }).catch(function (e) {
      udKod = ''; UD = null; try { sessionStorage.removeItem('sukan_undian'); } catch (x) { /* abaikan */ }
      setFlash('bad', e.message);
    }).then(function () { udMemuat = false; if (tab === 'undian') render(); });
  }
  function udHantar(o, selepas) {
    if (udSibuk) return;
    udSibuk = true; render();
    API.undian(kod, udKod, o).then(function (r) {
      UD = r;
      return (r.mesej && /Bracket disimpan/.test(r.mesej)) || o.tindakan === 'batal' || o.tindakan === 'khas' ? muat() : null;
    }).then(function () { if (selepas) selepas(); }).catch(function (e) { setFlash('bad', e.message); })
      .then(function () { udSibuk = false; render(); });
  }
  function viewUndian() {
    if (!udKod) {
      return '<div class="card ud-kunci"><div class="ud-ikon" aria-hidden="true">🎲</div><h2>Mod Undian Mesyuarat</h2>' +
        '<p class="muted mb">Untuk <strong>Penyelaras Sukan</strong> sahaja. Masukkan password undian untuk membuka alat undian bracket dan alat kawalan paparan TV.</p>' +
        '<label for="ud-kod" class="lbl">Password undian</label><input id="ud-kod" class="fld" type="password" autocomplete="off">' +
        '<div class="row mt"><button type="button" class="btn btn-dark" data-ud-masuk>Buka mod undian</button></div></div>';
    }
    if (!UD) { udMuat(); return '<div class="card"><p class="placeholder pad">Memuat mod undian…</p></div>'; }
    var list = udSenarai(), jum = 0, isi = 0;
    var khasAktif = udKhas(UD.aktif);
    var aktif = khasAktif ? null : (cariAcara(UD.aktif) || (UD.aktif == null ? null : list[0]));
    if (!khasAktif && !aktif) {
      aktif = list.filter(function (a) { return udSlot(a).length < 4; })[0] || null;
      if (!aktif) khasAktif = S.KHAS.filter(function (k) { return udKhasSlot(k.id).length < 4; })[0] || null;
      if (!aktif && !khasAktif) aktif = list[0] || null;
    }
    var html = '<div class="card ud-remote"><div class="card-head"><h2>📺 Alat kawalan paparan TV</h2><button type="button" class="btn btn-ghost btn-sm" data-ud-keluar>Kunci</button></div>' +
      '<p class="muted mb">Tekan untuk tukar paparan di skrin TV (TV yang dibuka dari web admin). Berubah sendiri dalam beberapa saat.</p>' +
      '<div class="ud-mod" role="group" aria-label="Paparan TV">' +
      '<button type="button" data-ud-mod="papan" aria-pressed="' + (UD.mod !== 'undian') + '"' + (udSibuk ? ' disabled' : '') + '><b>📊</b>Papan markah</button>' +
      '<button type="button" data-ud-mod="undian" aria-pressed="' + (UD.mod === 'undian') + '"' + (udSibuk ? ' disabled' : '') + '><b>🎲</b>Mod undian mesyuarat</button></div>' +
      '<button type="button" class="btn btn-ghost btn-sm mt" data-buka-tv>Buka paparan TV di tab baharu</button></div>';
    list.forEach(function (a) { jum += 4; isi += Math.min(4, udSlot(a).length); });
    S.KHAS.forEach(function (k) { jum += 4; isi += udKhasSlot(k.id).length; });
    html += '<div class="card"><div class="card-head"><h2>Senarai cabutan</h2><span class="updated">' + (list.length + 2) + ' cabutan · ' + isi + ' / ' + jum + ' slot</span></div>' +
      '<p class="ud-sa">BRACKET ACARA (' + list.length + ')</p><div class="ud-senarai">' + list.map(function (a) {
        var n = udSlot(a).length;
        return '<button type="button" class="ud-acara' + (aktif && a.no === aktif.no ? ' aktif' : '') + (n >= 4 ? ' siap' : '') + '" data-ud-aktif="' + esc(a.no) + '">' +
          '<b>' + esc(S.tajukAcara(a)) + '</b><span>' + esc(S.katPendek(a.kategori)) + ' · ' + (n >= 4 ? '✓ Siap' : n + '/4') + '</span></button>';
      }).join('') + '</div>' +
      (list.length ? '' : '<p class="placeholder">Tiada acara bracket. Tekan "Ubah senarai acara".</p>') +
      '<p class="ud-sa">TAPAK KHEMAH & LORONG BALAPAN (AKHIR SEKALI)</p><div class="ud-senarai">' + S.KHAS.map(function (k) {
        var n = udKhasSlot(k.id).length;
        return '<button type="button" class="ud-acara khas' + (khasAktif && khasAktif.id === k.id ? ' aktif' : '') + (n >= 4 ? ' siap' : '') + '" data-ud-aktif="' + k.id + '">' +
          '<b>' + k.ikon + ' ' + esc(k.nama) + '</b><span>' + (k.id === 'LORONG' ? 'Lorong 1–4 (5–8 ikut) · ' : 'Tapak 1–4 · ') + (n >= 4 ? '✓ Siap' : n + '/4') + '</span></button>';
      }).join('') + '</div>' +
      '<button type="button" class="btn btn-ghost btn-sm mt" data-ud-ubah>' + (udUbah ? 'Tutup' : 'Ubah senarai acara') + '</button>';
    if (udUbah) {
      var pilih = {}; list.forEach(function (a) { pilih[a.no] = 1; });
      html += '<div class="ud-cek">' + ((DATA && DATA.acara) || []).filter(function (a) { return a.jenis !== 'perbarisan'; }).sort(S.ikutMasa).map(function (a) {
        return '<label><input type="checkbox" data-ud-cek="' + esc(a.no) + '"' + (pilih[a.no] ? ' checked' : '') + '> Acara ' + esc(a.no) + ' · ' + esc(S.tajukAcara(a)) + ' · ' + esc(S.katPendek(a.kategori)) + '</label>';
      }).join('') + '</div><button type="button" class="btn btn-dark btn-sm mt" data-ud-senarai>Simpan senarai</button>';
    }
    html += '</div>';
    var lagiSemua = function (kecuali) {
      var a = list.filter(function (x) { return x.no !== kecuali && udSlot(x).length < 4; })[0];
      if (a) return { id: a.no, nama: S.tajukAcara(a) };
      var k = S.KHAS.filter(function (x) { return x.id !== kecuali && udKhasSlot(x.id).length < 4; })[0];
      return k ? { id: k.id, nama: k.nama } : null;
    };
    if (khasAktif) {
      var ks = udKhasSlot(khasAktif.id), kp = ks.length >= 4;
      if (udDraf.no !== khasAktif.id) udDraf = { no: khasAktif.id, r: [] };
      var kd = kp ? ks : udDraf.r;
      html += '<div class="card ud-aktif"><h2>' + khasAktif.ikon + ' Cabutan ' + esc(khasAktif.nama.toLowerCase()) + '</h2>' +
        '<p class="muted">' + (kp ? '✓ Cabutan disimpan & dipapar di TV dan web ibu bapa/guru.' : 'Semua rumah cabut serentak: tekan rumah ikut nombor ' + (khasAktif.id === 'LORONG' ? 'lorong (1, 2, 3)' : 'tapak khemah (1, 2, 3)') + '. Yang terakhir terisi sendiri.') + '</p>' +
        (khasAktif.id === 'LORONG' ? '<p class="note">Lorong 5–8 ikut susunan sama: rumah di lorong 1 juga lorong 5, lorong 2 → 6, dan seterusnya.</p>' : '') +
        '<div class="ud-khas-baris">' + [0, 1, 2, 3].map(function (i) {
          var r = kd[i], lab = '<span class="ud-khas-lab">' + esc(khasAktif.label(i)) + '</span>';
          if (r) { var h = S.rumah(r); return '<div class="ud-khas-r">' + lab + '<div class="ud-slot isi' + (kp ? '' : ' draf') + '" style="' + S.hv(r) + '"><img src="' + h.logo + '" alt="">' + esc(h.permata) + '</div></div>'; }
          var sasar = !kp && i === kd.length;
          return '<div class="ud-khas-r">' + lab + '<div class="ud-slot' + (sasar ? ' sasar' : '') + '">' + (sasar ? 'Tekan rumah ↓' : '?') + '</div></div>';
        }).join('') + '</div>';
      if (!kp) {
        html += '<div class="ud-rumah">' + ['BIRU', 'KUNING', 'MERAH', 'HIJAU'].map(function (r) {
          var h = S.rumah(r), guna = kd.indexOf(r) >= 0;
          return '<button type="button" style="' + S.hv(r) + '" data-ud-rumah="' + r + '"' + (guna || udSibuk || kd.length >= 4 ? ' disabled' : '') + '><img src="' + h.logo + '" alt="">' + esc(h.permata) + '</button>';
        }).join('') + '</div>' +
          '<div class="row mt">' + (kd.length ? '<button type="button" class="btn btn-ghost btn-sm" data-ud-kosong>Kosongkan</button>' : '') +
          '<button type="button" class="btn btn-dark" data-ud-simpan' + (kd.length === 4 && !udSibuk ? '' : ' disabled') + '>✅ Simpan & papar di TV</button></div>';
      }
      var lg = lagiSemua(khasAktif.id);
      html += '<div class="row mt">' + (kp ? '<button type="button" class="btn btn-ghost btn-sm" data-ud-batal="' + khasAktif.id + '"' + (udSibuk ? ' disabled' : '') + '>↶ Batal cabutan ini</button>' : '') +
        (lg ? '<button type="button" class="btn btn-dark btn-sm" data-ud-aktif="' + esc(lg.id) + '">Seterusnya: ' + esc(lg.nama) + ' →</button>' : '') + '</div></div>';
    }
    if (aktif) {
      var sl = udSlot(aktif), penuh = sl.length >= 4, mula = udBermula(aktif);
      if (udDraf.no !== aktif.no) udDraf = { no: aktif.no, r: [] };
      var d = penuh ? sl : udDraf.r;
      var slotHTML = function (i) {
        var r = d[i];
        if (r) { var h = S.rumah(r); return '<div class="ud-slot isi' + (penuh ? '' : ' draf') + '" style="' + S.hv(r) + '"><img src="' + h.logo + '" alt="">' + esc(h.permata) + '</div>'; }
        return '<div class="ud-slot' + (!penuh && i === d.length ? ' sasar' : '') + '">' + (!penuh && i === d.length ? 'Tekan rumah ↓' : '?') + '</div>';
      };
      html += '<div class="card ud-aktif"><h2>' + esc(S.tajukAcara(aktif)) + ' · ' + esc(S.katPendek(aktif.kategori)) + '</h2>' +
        '<p class="muted">Acara ' + esc(aktif.no) + (penuh ? ' · ✓ Bracket disimpan & dipapar di TV' : ' · Semua rumah cabut serentak: tekan rumah ikut slot (SA1 A, SA1 B, SA2 A). Slot terakhir terisi sendiri.') + '</p>' +
        '<p class="ud-sa">SEPARUH AKHIR 1</p><div class="ud-pasang">' + slotHTML(0) + '<span>lwn</span>' + slotHTML(1) + '</div>' +
        '<p class="ud-sa">SEPARUH AKHIR 2</p><div class="ud-pasang">' + slotHTML(2) + '<span>lwn</span>' + slotHTML(3) + '</div>';
      if (mula) html += '<p class="note mt">Bracket acara ini sudah bermula. Ubah di tab Bracket (God Master).</p>';
      else if (!penuh) {
        html += '<div class="ud-rumah">' + ['BIRU', 'KUNING', 'MERAH', 'HIJAU'].map(function (r) {
          var h = S.rumah(r), guna = d.indexOf(r) >= 0;
          return '<button type="button" style="' + S.hv(r) + '" data-ud-rumah="' + r + '"' + (guna || udSibuk || d.length >= 4 ? ' disabled' : '') + '><img src="' + h.logo + '" alt="">' + esc(h.permata) + '</button>';
        }).join('') + '</div>' +
          '<div class="row mt">' + (d.length ? '<button type="button" class="btn btn-ghost btn-sm" data-ud-kosong>Kosongkan</button>' : '') +
          '<button type="button" class="btn btn-dark" data-ud-simpan' + (d.length === 4 && !udSibuk ? '' : ' disabled') + '>✅ Simpan & papar di TV</button></div>';
      }
      var lagi = lagiSemua(aktif.no);
      html += '<div class="row mt">' + (penuh && !mula ? '<button type="button" class="btn btn-ghost btn-sm" data-ud-batal="' + esc(aktif.no) + '"' + (udSibuk ? ' disabled' : '') + '>↶ Batal undian acara ini</button>' : '') +
        (lagi ? '<button type="button" class="btn btn-dark btn-sm" data-ud-aktif="' + esc(lagi.id) + '">Seterusnya: ' + esc(lagi.nama) + ' →</button>' : '') + '</div></div>';
    }
    var siap = list.filter(function (a) { return udSlot(a).length >= 4; });
    var khasSiap = S.KHAS.filter(function (k) { return udKhasSlot(k.id).length >= 4; }).length;
    html += '<div class="card"><h2 class="mb-s">📄 PDF untuk dicetak</h2>' +
      '<p class="muted mb">' + (siap.length === list.length && list.length ? '✓ Semua undian selesai. ' : siap.length + ' daripada ' + list.length + ' acara sudah diundi (hanya yang sudah diundi dicetak). ') +
      'Pilih <b>Simpan sebagai PDF</b> di tetingkap cetak untuk dapatkan fail PDF.</p>' +
      '<p class="note mb">Satu PDF · landskap · halaman 1 ringkasan undian (termasuk tapak khemah & lorong balapan), kemudian <b>satu helai setiap acara</b> (bracket + ruang markah pengadil). Sesuai untuk cetak, pengadil isi markah dan laporan.</p>' +
      '<button type="button" class="btn btn-dark" data-ud-pdf' + (siap.length || khasSiap ? '' : ' disabled') + '>📄 PDF semua cabutan (' + (siap.length + khasSiap) + ')</button></div>';
    return html;
  }
  // ---- PDF: laporan keputusan undian & borang markah pengadil ----
  function udTarikh() {
    var d = new Date(), b = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
    return d.getDate() + ' ' + b[d.getMonth()] + ' ' + d.getFullYear();
  }
  function udNama(r) { var h = S.rumah(r); return h.permata + ' (' + h.warna + ')'; }
  function udKepala(tajuk) {
    return '<div class="b-head"><span>HARI SUKAN 2027 · SEKOLAH TINTA</span><span>THE 4 JEWELS</span></div><h1 class="ud-p-tajuk">' + tajuk + '</h1>';
  }
  function udKhasPdfHTML() {
    var ada = S.KHAS.filter(function (k) { return udKhasSlot(k.id).length >= 4; });
    if (!ada.length) return '';
    return '<div class="ud-p-khas">' + ada.map(function (k) {
      var s = udKhasSlot(k.id);
      return '<table class="b-table"><thead><tr><th colspan="4">' + esc(k.nama.toUpperCase()) + (k.id === 'LORONG' ? ' <small>(lorong 5–8 ikut susunan 1–4)</small>' : '') + '</th></tr><tr>' +
        s.map(function (r, i) { return '<th>' + esc(k.label(i).toUpperCase()) + '</th>'; }).join('') + '</tr></thead><tbody><tr>' +
        s.map(function (r) { return '<td class="c"><b>' + esc(udNama(r)) + '</b></td>'; }).join('') + '</tr></tbody></table>';
    }).join('') + '</div>';
  }
  function udRingkasanHTML(siap) {
    var tt = '<div class="b-sign"><span>Disahkan: ______________________<br><small>Penyelaras Sukan</small></span><span>Tarikh: ______________________</span></div>';
    var jadual = siap.length ? '<table class="b-table ud-p-jadual"><thead><tr><th>NO</th><th>ACARA</th><th>KATEGORI</th><th>SEPARUH AKHIR 1</th><th>SEPARUH AKHIR 2</th></tr></thead><tbody>' +
      siap.map(function (a) {
        var s = udSlot(a);
        return '<tr><td class="c">' + esc(a.no) + '</td><td><b>' + esc(S.tajukAcara(a)) + '</b></td><td>' + esc(S.katNama(a.kategori)) + '</td>' +
          '<td>' + esc(udNama(s[0])) + ' <small>lwn</small> ' + esc(udNama(s[1])) + '</td><td>' + esc(udNama(s[2])) + ' <small>lwn</small> ' + esc(udNama(s[3])) + '</td></tr>';
      }).join('') + '</tbody></table>' : '';
    return '<div class="ud-helai">' + udKepala('KEPUTUSAN CABUTAN MESYUARAT') +
      '<p class="ud-p-meta">Mesyuarat undian · ' + esc(udTarikh()) + ' · ' + siap.length + ' acara bracket · Format: Separuh akhir → Penentuan tempat ketiga & Akhir</p>' +
      jadual + udKhasPdfHTML() + tt + '</div>';
  }
  // Satu helai (landskap) setiap acara: bracket dengan ruang skor + keputusan akhir + tandatangan
  function udHelaiHTML(a) {
    var s = udSlot(a);
    var pas = function (r) { var h = S.rumah(r); return '<img src="' + h.logo + '" alt="">' + esc(h.permata) + ' <small>(' + esc(h.warna) + ')</small>'; };
    var kotak = function (nama, x, y) {
      return '<table class="ud-k"><thead><tr><th>' + nama + '</th><th>SEPARUH<br>MASA</th><th>SKOR<br>AKHIR</th></tr></thead><tbody>' +
        '<tr><td class="ud-k-p">' + x + '</td><td></td><td></td></tr><tr><td class="ud-k-p">' + y + '</td><td></td><td></td></tr>' +
        '<tr><td colspan="3" class="ud-k-tt">Pemenang: ____________________ &nbsp; Pengadil: ______________ &nbsp; T/T: ________</td></tr></tbody></table>';
    };
    return '<div class="ud-helai">' + udKepala('BRACKET & BORANG MARKAH PENGADIL') +
      '<table class="b-meta"><tr><th>NO. ACARA</th><td>' + esc(a.no) + '</td><th>ACARA</th><td><b>' + esc(S.tajukAcara(a)) + '</b></td>' +
      '<th>KATEGORI</th><td>' + esc(S.katNama(a.kategori)) + '</td><th>TARIKH / MASA</th><td>' + esc([a.tarikh, S.masaPapar(a.masa)].filter(Boolean).join(' · ')) + '</td></tr></table>' +
      '<div class="ud-pokok"><div class="ud-lajur">' + kotak('SEPARUH AKHIR 1', pas(s[0]), pas(s[1])) + kotak('SEPARUH AKHIR 2', pas(s[2]), pas(s[3])) + '</div>' +
      '<div class="ud-garis" aria-hidden="true"><i></i><i></i></div>' +
      '<div class="ud-lajur">' + kotak('AKHIR', 'Menang SA1: ________________', 'Menang SA2: ________________') +
      kotak('PENENTUAN TEMPAT KETIGA', 'Kalah SA1: ________________', 'Kalah SA2: ________________') + '</div></div>' +
      '<table class="b-table ud-p-akhir"><thead><tr><th>JOHAN (1)</th><th>NAIB JOHAN (2)</th><th>KETIGA (3)</th><th>KEEMPAT (4)</th></tr></thead><tbody><tr><td></td><td></td><td></td><td></td></tr></tbody></table>' +
      '<div class="b-sign"><span>Ketua pengadil: ______________________</span><span>Urus setia: ______________________</span><span>Penyelaras Sukan: ______________________</span></div></div>';
  }
  function udCetak() {
    var siap = udSenarai().filter(function (a) { return udSlot(a).length >= 4; });
    if (!siap.length && !S.KHAS.some(function (k) { return udKhasSlot(k.id).length >= 4; })) return;
    var gaya = document.createElement('style');
    gaya.id = 'ud-landskap';
    gaya.textContent = '@page { size: A4 landscape; margin: 9mm; }';
    document.head.appendChild(gaya);
    $('#print-area').innerHTML = '<div class="ud-cetak">' + udRingkasanHTML(siap) + siap.map(udHelaiHTML).join('') + '</div>';
    var buang = function () { var g = document.getElementById('ud-landskap'); if (g) g.parentNode.removeChild(g); window.removeEventListener('afterprint', buang); };
    window.addEventListener('afterprint', buang);
    window.print();
  }
  function udKlik(t) {
    if (t.hasAttribute('data-ud-masuk')) {
      var v = ($('#ud-kod') || {}).value || '';
      if (!v.trim()) { setFlash('bad', 'Masukkan password undian.'); render(); return true; }
      udKod = v.trim(); UD = null;
      try { sessionStorage.setItem('sukan_undian', udKod); } catch (e) { /* abaikan */ }
      render(); return true;
    }
    if (t.hasAttribute('data-ud-keluar')) { udKod = ''; UD = null; try { sessionStorage.removeItem('sukan_undian'); } catch (e) { /* abaikan */ } render(); return true; }
    if (t.hasAttribute('data-ud-mod')) { udHantar({ tindakan: 'mod', mod: t.getAttribute('data-ud-mod') }); return true; }
    if (t.hasAttribute('data-ud-aktif')) { udHantar({ tindakan: 'aktif', no: t.getAttribute('data-ud-aktif') }); return true; }
    if (t.hasAttribute('data-ud-rumah')) {
      var r = t.getAttribute('data-ud-rumah');
      if (udDraf.r.indexOf(r) < 0 && udDraf.r.length < 4) udDraf.r.push(r);
      if (udDraf.r.length === 3) udDraf.r.push(['BIRU', 'KUNING', 'MERAH', 'HIJAU'].filter(function (x) { return udDraf.r.indexOf(x) < 0; })[0]);
      render(); return true;
    }
    if (t.hasAttribute('data-ud-kosong')) { udDraf.r = []; render(); return true; }
    if (t.hasAttribute('data-ud-simpan')) {
      var dr = udDraf.r.slice(), no = udDraf.no;
      if (udKhas(no)) { udHantar({ tindakan: 'khas', jenis: no, rumah: dr }, function () { udDraf = { no: null, r: [] }; setFlash('ok', 'Cabutan disimpan. Dipapar di TV & web.'); }); return true; }
      udHantar({ tindakan: 'serentak', no: no, rumah: dr }, function () { udDraf = { no: null, r: [] }; setFlash('ok', 'Undian disimpan. Bracket dipapar di TV & web.'); });
      return true;
    }
    if (t.hasAttribute('data-ud-batal')) {
      if (!window.confirm(udKhas(t.getAttribute('data-ud-batal')) ? 'Batal cabutan ini? Keempat-empat tempat dikosongkan.' : 'Batal undian acara ini? Keempat-empat slot dikosongkan.')) return true;
      udHantar({ tindakan: 'batal', no: t.getAttribute('data-ud-batal'), semua: true }); return true;
    }
    if (t.hasAttribute('data-ud-pdf')) { udCetak(); return true; }
    if (t.hasAttribute('data-ud-ubah')) { udUbah = !udUbah; render(); return true; }
    if (t.hasAttribute('data-ud-senarai')) {
      var pilih = Array.prototype.map.call(document.querySelectorAll('[data-ud-cek]:checked'), function (c) { return +c.getAttribute('data-ud-cek'); });
      udUbah = false; udHantar({ tindakan: 'senarai', senarai: pilih }); return true;
    }
    return false;
  }

  // ---------- BRACKET kalah mati (pra-acara) ----------
  var NAMA_M = { SF1: 'Separuh akhir 1', SF2: 'Separuh akhir 2', T3: 'Penentuan tempat ketiga', AKHIR: 'Akhir' };
  function brCalon() {
    return ((DATA && DATA.acara) || []).filter(function (a) { return a.jenis !== 'perbarisan'; })
      .sort(function (x, y) {
        var px = (x.bracket ? 0 : 2) + (/pra/i.test(x.sesi || '') ? 0 : 1), py = (y.bracket ? 0 : 2) + (/pra/i.test(y.sesi || '') ? 0 : 1);
        return px - py || S.ikutMasa(x, y);
      });
  }
  function brPilih(no) {
    brNo = no || null; brDraf = null; brGodPaksa = false;
    Object.keys(brEdit).forEach(function (k) { if (!brTimer[k]) delete brEdit[k]; });
    render();
  }
  function brPerluGod(a) { return a.keputusan && a.keputusan.length && !a.dikunci; }
  function viewBracket() { return viewBracketAcara() + '<div class="card" id="br-semua">' + brSemuaHTML() + '</div>'; }
  // ---- Semua acara liga & kalah mati ikut tarikh: siapa lawan siapa, masa, gelanggang dan skor ----
  var brTutup = {};   // tarikh yang dilipat oleh admin (kekal bila skrin dikemas kini)
  function brSemuaHTML() {
    var semua = (DATA && DATA.acara) || [], undi = S.undiLalai(semua), slot = {}, hari = [], ikut = {};
    ((PGA && PGA.perlawanan) || []).forEach(function (x) { slot[x.no + x.kod] = x; });   // masa & gelanggang dari tab JADUAL PERLAWANAN
    semua.filter(function (a) { return a.jenis !== 'perbarisan' && (S.liga(a) || a.bracket || undi.indexOf(a.no) >= 0); }).sort(S.ikutMasa).forEach(function (a) {
      var h = S.hariAcara(a) || '-';
      if (!ikut[h]) { ikut[h] = []; hari.push(h); }
      ikut[h].push(a);
    });
    return '<h2>Semua perlawanan ikut tarikh</h2><p class="muted">Tekan nama acara untuk buka dan kemas kini skornya. Pasangan kalah mati keluar selepas undian disimpan.</p>' +
      (pgaRalat && !PGA ? '<p class="note">Masa dan gelanggang setiap perlawanan tidak dapat dimuatkan. Cuba buka tab ini semula.</p>' : '') +
      (hari.length ? hari.map(function (h) {
        return '<details class="jp-hari" data-jp-hari="' + esc(h) + '"' + (brTutup[h] ? '' : ' open') + '><summary><b>' + (S.tarikhPapar(h) || 'Tarikh belum ditetapkan') + '</b><span class="updated">' + ikut[h].length + ' acara</span></summary>' +
          ikut[h].map(function (a) { return brAcaraHTML(a, slot); }).join('') + '</details>';
      }).join('') : '<p class="empty">Tiada acara liga atau kalah mati.</p>');
  }
  function brAcaraHTML(a, slot) {
    var x = a.liga || a.bracket, l = x ? x.perlawanan.map(function (m) { return { m: m, s: slot[a.no + m.kod] || {} }; }) : [];
    var tempat = l.length && l.every(function (y) { return y.s.tempat && y.s.tempat === l[0].s.tempat; }) ? l[0].s.tempat : '';   // satu gelanggang: tulis sekali sahaja
    if (l.every(function (y) { return S.minit(y.s.masa) < 9999; })) l.sort(function (p, q) { return S.minit(p.s.masa) - S.minit(q.s.masa); });
    return '<section class="jp-acara"><button type="button" class="jp-nama" data-jp-buka="' + esc(a.no) + '"><span><b>' + esc(S.tajukAcara(a)) + ' · ' + esc(S.katPendek(a.kategori)) + '</b><small><span>Acara ' + esc(a.no) + '</span> · <span>' + (S.liga(a) ? 'Liga' : 'Kalah mati') + '</span>' +
      (tempat || !l.length ? [l.length ? '' : S.masaPapar(a.masa), tempat || S.tempatAcara(a)].filter(Boolean).map(function (t) { return ' · <span>' + esc(t) + '</span>'; }).join('') : '') + '</small></span><i aria-hidden="true">›</i></button>' +
      (l.length ? l.map(function (y) { return brBarisHTML(y.m, y.s, tempat); }).join('') : '<p class="jp-undi">' + (S.liga(a) ? 'Jadual liga sedang dipasang.' : 'Menunggu undian') + '</p>') + '</section>';
  }
  function brBarisHTML(m, s, tempat) {
    var ada = m.status !== 'akan' && m.skorA !== '' && m.skorA != null, nanti = m.kod === 'T3' ? 'Kalah separuh akhir ' : 'Menang separuh akhir ';
    var sisi = function (k, n) {
      var r = m[k], kalah = m.status === 'tamat' && ada && Number(m[k === 'a' ? 'skorA' : 'skorB']) < Number(m[k === 'a' ? 'skorB' : 'skorA']);
      return r ? '<span class="jp-r' + (kalah ? ' kalah' : '') + '"><img src="' + S.rumah(r).logo + '" alt=""><b>' + esc(S.rumah(r).permata) + '</b></span>' : '<span class="jp-r jp-nanti">' + nanti + n + '</span>';
    };
    var info = [NAMA_M[m.kod] || '', s.tempat && !tempat ? s.tempat : '', ada && m.catatan ? m.catatan : ''].filter(Boolean);
    return '<div class="jp-baris' + (m.status === 'live' ? ' sedang' : '') + '"><span class="jp-masa">' + (s.masa ? esc(S.masaPapar(s.masa)) : '') + '</span><div class="jp-lawan">' + sisi('a', 1) +
      '<strong>' + (ada ? S.skorLiga(m.skorA) + ' : ' + S.skorLiga(m.skorB) : '<small>lwn</small>') + '</strong>' + sisi('b', 2) + '</div>' +
      (info.length || m.status !== 'akan' ? '<p class="jp-info">' + info.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join(' · ') +
        (m.status === 'live' ? '<span class="br-live"><span class="dot" aria-hidden="true"></span>LIVE</span>' : m.status === 'tamat' ? '<span class="br-tamat">Tamat</span>' : '') + '</p>' : '') + '</div>';
  }
  function brSemuaSegar() { var el = $('#br-semua'); if (el && tab === 'bracket') el.innerHTML = brSemuaHTML(); }
  document.addEventListener('toggle', function (e) {
    var h = e.target.getAttribute && e.target.getAttribute('data-jp-hari');
    if (h) brTutup[h] = !e.target.open;
  }, true);
  function viewBracketAcara() {
    var calon = brCalon();
    if (brNo == null) { var ada = calon.filter(function (a) { return a.bracket; })[0]; brNo = ada ? ada.no : null; }
    var a = cariAcara(brNo);
    var html = '<div class="card"><h2>Bracket kalah mati & liga</h2><p class="muted">Skor dipapar LIVE di web ibu bapa, guru dan TV. ' +
      'Bila semua perlawanan tamat, keputusan Tempat 1–4 terus dihantar untuk kelulusan (SEMENTARA).</p>' +
      '<label for="br-acara" class="lbl">Acara</label><select id="br-acara" class="fld" data-br-acara><option value="">Pilih acara…</option>' + calon.map(function (x) {
        return '<option value="' + esc(x.no) + '"' + (String(x.no) === String(brNo) ? ' selected' : '') + '>' + (x.bracket || S.ligaMula(x) ? '● ' : '') + 'Acara ' + esc(x.no) + ' · ' +
          esc(S.tajukAcara(x)) + ' · ' + esc(S.katPendek(x.kategori)) + (x.sesi ? ' · ' + esc(x.sesi) : '') + '</option>';
      }).join('') + '</select></div>';
    if (!a) return html;
    if (S.liga(a)) return html + viewLiga(a);
    if (!a.bracket || brDraf) return html + brCiptaHTML(a);
    html += '<div class="card"><div class="card-head"><h2>' + esc(S.tajukAcara(a)) + '</h2><span class="adm-simpan" id="br-simpan">' + esc(brSimpan) + '</span></div>' + S.bracketHTML(a) + '</div>';
    if (brPerluGod(a) || brGodPaksa) html += '<div class="card"><p class="muted">' + (brPerluGod(a) ? 'Keputusan acara ini sudah dihantar. ' : '') + ' Ubah skor / padam perlu password God Master' + (brPerluGod(a) ? ' (keputusan dipinda sekali)' : '') + '.</p>' +
      '<label for="br-god" class="lbl">Password God Master</label><input id="br-god" class="fld" type="password" data-br-god autocomplete="off" value="' + esc(brGod) + '"></div>';
    a.bracket.perlawanan.forEach(function (m) { html += brPerlawananAdmin(a, m); });
    html += '<div class="card"><button type="button" class="btn btn-ghost btn-sm" data-br-semula>Tukar pasangan separuh akhir</button> ' +
      '<button type="button" class="btn btn-ghost btn-sm" data-br-padam>Padam bracket (God Master)</button></div>';
    return html;
  }
  function brCiptaHTML(a) {
    var d = brDraf || (brDraf = a.bracket ? [a.bracket.perlawanan[0].a, a.bracket.perlawanan[0].b, a.bracket.perlawanan[1].a, a.bracket.perlawanan[1].b] : ['', '', '', '']);
    var pilih = function (i) {
      return '<select class="fld" data-br-draf="' + i + '"><option value="">Rumah…</option>' + S.URUTAN_RUMAH.map(function (id) {
        return '<option value="' + id + '"' + (d[i] === id ? ' selected' : '') + '>' + esc(S.rumah(id).permata) + ' (' + esc(S.rumah(id).warna) + ')</option>';
      }).join('') + '</select>';
    };
    return '<div class="card"><h2 class="mb-s">' + (a.bracket ? 'Tukar pasangan' : 'Cipta bracket') + ' · ' + esc(S.tajukAcara(a)) + '</h2>' +
      '<p class="muted">Pilih pasangan separuh akhir (atau undi rawak).</p>' +
      '<p class="br-m-k"><span>Separuh akhir 1</span></p><div class="adm-br-lawan">' + pilih(0) + '<span class="vs">lwn</span>' + pilih(1) + '</div>' +
      '<p class="br-m-k"><span>Separuh akhir 2</span></p><div class="adm-br-lawan">' + pilih(2) + '<span class="vs">lwn</span>' + pilih(3) + '</div>' +
      (a.bracket || brPerluGod(a) ? '<label for="br-god" class="lbl">Password God Master (bracket sudah bermula)</label><input id="br-god" class="fld" type="password" data-br-god autocomplete="off" value="' + esc(brGod) + '">' : '') +
      '<div class="adm-m-alat"><button type="button" class="btn btn-ghost btn-sm" data-br-undi>🎲 Undi rawak</button>' +
      '<button type="button" class="btn btn-dark btn-sm" data-br-cipta>Simpan bracket</button>' +
      (a.bracket ? '<button type="button" class="btn btn-ghost btn-sm" data-br-batal>Batal</button>' : '') + '</div></div>';
  }
  function brNilai(a, m) {
    var e = brEdit[a.no + m.kod];
    return e || { skorA: m.skorA === '' || m.skorA == null ? 0 : m.skorA, skorB: m.skorB === '' || m.skorB == null ? 0 : m.skorB, catatan: m.catatan || '', pemenang: m.pemenang || '' };
  }
  function brPerlawananAdmin(a, m) {
    if (!m.a || !m.b) return '<div class="adm-m"><h3>' + NAMA_M[m.kod] + '</h3><p class="muted">Menunggu keputusan separuh akhir.</p></div>';
    if (m.pengadil && m.status === 'live') return '<div class="adm-m sedang"><h3>' + NAMA_M[m.kod] + '<span class="br-live"><span class="dot" aria-hidden="true"></span>LIVE</span></h3>' + pgNota() + '</div>';
    var v = brNilai(a, m), id = a.no + '|' + m.kod;
    var baris = function (sisi) {
      var r = m[sisi], h = S.rumah(r), k = sisi === 'a' ? 'skorA' : 'skorB';
      return '<div class="adm-skor" style="' + S.hv(r) + '"><div class="adm-skor-r"><img src="' + h.logo + '" alt="">' + esc(h.permata) + '</div>' +
        '<div class="adm-skor-k"><button type="button" data-br-skor="' + id + '|' + k + '|-1" aria-label="Tolak satu">−</button><output>' + esc(v[k]) + '</output>' +
        '<button type="button" data-br-skor="' + id + '|' + k + '|1" aria-label="Tambah satu">+</button></div></div>';
    };
    var seri = Number(v.skorA) === Number(v.skorB);
    var lencana = m.status === 'live' ? '<span class="br-live"><span class="dot" aria-hidden="true"></span>LIVE</span>' : (m.status === 'tamat' ? '<span class="br-tamat">Tamat</span>' : '<span class="br-tamat">Belum mula</span>');
    return '<div class="adm-m' + (m.status === 'live' ? ' sedang' : '') + '"><h3>' + NAMA_M[m.kod] + lencana + '</h3>' + baris('a') + baris('b') +
      (seri && m.status !== 'akan' ? '<div class="adm-pen">Seri — pemenang (penalti/lain-lain): ' + [m.a, m.b].map(function (r) {
        return '<button type="button" class="chip" data-br-pemenang="' + id + '|' + r + '" aria-pressed="' + (v.pemenang === r) + '">' + esc(S.rumah(r).permata) + '</button>';
      }).join('') + '</div>' : '') +
      '<div class="adm-m-alat"><input class="fld" type="text" maxlength="40" placeholder="Catatan (cth. Penalti 4-3)" data-br-catatan="' + id + '" value="' + esc(v.catatan) + '">' +
      (m.status === 'akan' ? '<button type="button" class="btn btn-dark btn-sm" data-br-status="' + id + '|live">▶ Mula (LIVE)</button>' : '') +
      (m.status === 'live' ? '<button type="button" class="btn btn-dark btn-sm" data-br-status="' + id + '|tamat">Tamat perlawanan</button>' : '') +
      (m.status === 'tamat' ? '<button type="button" class="btn btn-ghost btn-sm" data-br-status="' + id + '|live">Buka semula</button>' : '') + '</div></div>';
  }
  // Satu simpanan pada satu masa. Skor yang ditekan semasa simpanan masih berjalan kekal dan dihantar selepas itu.
  var brGilir = Promise.resolve();
  function brHantar(no, kodM, status) {
    clearTimeout(brTimer[no + kodM]); delete brTimer[no + kodM];
    brSimpan = 'Menyimpan…'; var el = $('#br-simpan'); if (el) el.textContent = brSimpan;
    return brGilir = brGilir.then(function () {
      var a = cariAcara(no), m = a.bracket.perlawanan.filter(function (x) { return x.kod === kodM; })[0], v = brNilai(a, m), hantar = JSON.stringify(v);
      return API.bracket(kod, { no: no, tindakan: 'skor', perlawanan: kodM, skorA: v.skorA, skorB: v.skorB, status: status || (m.status === 'akan' ? 'live' : m.status),
        catatan: v.catatan, pemenang: v.pemenang, godMaster: brGod }).then(function (r) {
        if (JSON.stringify(brEdit[no + kodM]) === hantar) delete brEdit[no + kodM];
        brSimpan = 'Disimpan ✓ ' + new Date().toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        if (r.keputusanDihantar) setFlash('ok', r.mesej);
        return muat().then(function () { if (!document.activeElement || !document.activeElement.hasAttribute('data-br-catatan')) render(); });
      });
    }).catch(function (er) { brSimpan = ''; setFlash('bad', er.message); render(); });
  }
  // ---------- LIGA: 6 perlawanan tetap setiap acara ----------
  var lgEdit = {}, lgSusun = {};
  function lgCari(no, k) { return cariAcara(no).liga.perlawanan.filter(function (m) { return m.kod === k; })[0]; }
  // Badminton: v.set = [[21,15],…]; set aktif = yang dipilih atau set terakhir
  var lgAktif = {};
  function setSiap(s) { return !!s && Math.max(s[0], s[1]) >= 21 && s[0] !== s[1]; }
  function setMenang(set) { var n = [0, 0]; set.forEach(function (s) { if (setSiap(s)) n[s[0] > s[1] ? 0 : 1]++; }); return Math.max(n[0], n[1]); }
  function lgKe(id, v) { var i = lgAktif[id]; return i != null && i < v.set.length ? i : v.set.length - 1; }
  function lgNilai(no, k) {
    var m = lgCari(no, k), id = no + '|' + k;
    if (cariAcara(no).liga.sistem === 'set') return lgEdit[id] || { set: m.set && m.set.length ? m.set.map(function (s) { return s.slice(); }) : [[0, 0]] };
    return lgEdit[no + '|' + k] || { a: m.skorA === '' ? 0 : m.skorA, b: m.skorB === '' ? 0 : m.skorB };
  }
  function viewLiga(a) {
    if (!a.liga) return '<div class="card"><p class="muted">Skor liga sedang dipasang. Cuba lagi dalam 10 minit.</p></div>';
    var l = a.liga, catur = l.sistem === 'catur';
    var html = '<div class="card"><div class="card-head"><h2>' + esc(S.tajukAcara(a)) + '</h2><span class="adm-simpan" id="br-simpan">' + esc(brSimpan) + '</span></div>' + S.ligaHTML(a) +
      '<p class="note">' + (catur ? 'Menang 1, seri ½, kalah 0. Jika sama: keputusan sesama mereka.'
        : (l.sistem === 'set' ? 'Terbaik 3 set, 21 mata setiap set. Menang 3, kalah 0. Jika sama: beza set, beza mata, kemudian keputusan sesama mereka.'
        : 'Menang 3, seri 1, kalah 0. Jika sama: beza skor, jumlah skor, kemudian keputusan sesama mereka.')) + '</p></div>';
    if (brPerluGod(a)) html += '<div class="card"><p class="muted">Keputusan acara ini sudah dihantar. Ubah skor perlu password God Master (keputusan dipinda sekali).</p>' +
      '<label for="br-god" class="lbl">Password God Master</label><input id="br-god" class="fld" type="password" data-br-god autocomplete="off" value="' + esc(brGod) + '"></div>';
    if (l.seri.length) {
      var s = lgSusun[a.no] || [];
      html += '<div class="card"><h2 class="mb-s">Kedudukan masih seri</h2><p class="muted">Penyelaras sukan putuskan. Tekan rumah ikut susunan, yang di atas dahulu.</p>' + l.seri.map(function (g) {
        return '<div class="adm-pen">' + g.map(function (r) {
          var i = s.filter(function (x) { return g.indexOf(x) >= 0; }).indexOf(r);
          return '<button type="button" class="chip" data-lg-susun="' + esc(a.no) + '|' + r + '" aria-pressed="' + (i >= 0) + '">' + (i >= 0 ? (i + 1) + '. ' : '') + esc(S.rumah(r).permata) + '</button>';
        }).join('') + '</div>';
      }).join('') + '<div class="adm-m-alat"><button type="button" class="btn btn-dark btn-sm" data-lg-seri="' + esc(a.no) + '"' + (s.length < [].concat.apply([], l.seri).length ? ' disabled' : '') + '>Sahkan susunan</button></div></div>';
    }
    return html + l.perlawanan.map(function (m) { return lgPerlawananAdmin(a, m, catur); }).join('');
  }
  // Skor sedang dikawal pengadil: admin lihat sahaja di sini
  function pgNota() { return '<p class="muted">Pengadil sedang buat scoring. Lihat atau lepaskan di tab Pengadil.</p>'; }
  function lgPerlawananAdmin(a, m, catur) {
    var id = a.no + '|' + m.kod, v = lgNilai(a.no, m.kod), nama = function (r) { return esc(S.rumah(r).permata); };
    var lencana = m.status === 'live' ? '<span class="br-live"><span class="dot" aria-hidden="true"></span>LIVE</span>' : '<span class="br-tamat">' + (m.status === 'tamat' ? 'Tamat' : 'Belum mula') + '</span>';
    var kepala = '<h3>Perlawanan ' + m.kod.slice(1) + lencana + '</h3>';
    var logo = function (r) { return '<span class="adm-skor-r" style="' + S.hv(r) + '"><img src="' + S.rumah(r).logo + '" alt="">' + nama(r) + '</span>'; };
    if (m.status !== 'live') return '<div class="adm-m">' + kepala + '<div class="adm-lg-b">' + logo(m.a) + '<strong>' + (m.status === 'tamat' ? S.skorLiga(m.skorA) + ' : ' + S.skorLiga(m.skorB) : 'lwn') + '</strong>' + logo(m.b) + '</div>' +
      (m.status === 'tamat' && m.set ? '<p class="adm-lg-set">' + m.set.map(function (s) { return s[0] + '–' + s[1]; }).join(' · ') + '</p>' : '') +
      '<div class="adm-m-alat">' + (m.status === 'akan' ? '<button type="button" class="btn btn-dark btn-sm" data-lg-status="' + id + '|live">▶ Mula (LIVE)</button>'
        : '<button type="button" class="btn btn-ghost btn-sm" data-lg-status="' + id + '|live">Buka semula</button>') + '</div></div>';
    if (m.pengadil) return '<div class="adm-m sedang">' + kepala + pgNota() + '</div>';
    if (catur) return '<div class="adm-m sedang">' + kepala + '<div class="adm-lg-c">' + [[1, 0, m.a], [0.5, 0.5, ''], [0, 1, m.b]].map(function (x) {
      return '<button type="button" class="btn btn-sm ' + (x[2] ? 'btn-dark' : 'btn-ghost') + '" data-lg-catur="' + id + '|' + x[0] + '|' + x[1] + '">' + (x[2] ? '<span>Menang</span> <span>' + nama(x[2]) + '</span>' : 'Seri') + '</button>';
    }).join('') + '</div><div class="adm-m-alat"><button type="button" class="btn btn-ghost btn-sm" data-lg-status="' + id + '|akan">Batal mula</button></div></div>';
    var ke = v.set ? lgKe(id, v) : -1, papar = v.set ? { a: v.set[ke][0], b: v.set[ke][1] } : v;
    var baris = function (sisi) {
      var r = m[sisi];
      return '<div class="adm-skor" style="' + S.hv(r) + '"><div class="adm-skor-r"><img src="' + S.rumah(r).logo + '" alt="">' + nama(r) + '</div><div class="adm-skor-k"><button type="button" data-lg-skor="' + id + '|' + sisi + '|-1" aria-label="Tolak satu">−</button>' +
        '<input type="number" inputmode="numeric" min="0" max="999" data-lg-isi="' + id + '|' + sisi + '" aria-label="Skor ' + nama(r) + '" value="' + esc(papar[sisi]) + '"><button type="button" data-lg-skor="' + id + '|' + sisi + '|1" aria-label="Tambah satu">+</button></div></div>';
    };
    return '<div class="adm-m sedang">' + kepala + (v.set ? '<div class="adm-lg-sets" data-lg-cip="' + id + '">' + lgCip(id, v) + '</div>' : '') + baris('a') + baris('b') +
      '<div class="adm-m-alat" data-lg-alat="' + id + '">' + lgAlat(id, v) + '</div></div>';
  }
  function lgCip(id, v) {
    return v.set.map(function (s, i) {
      return '<button type="button" class="chip" data-lg-set="' + id + '|' + i + '" aria-pressed="' + (i === lgKe(id, v)) + '"><span>Set ' + (i + 1) + '</span> ' + s[0] + '–' + s[1] + '</button>';
    }).join('');
  }
  // Badminton: butang Tamat hanya selepas satu rumah menang 2 set. 1–1 = Set 3 dahulu.
  function lgAlat(id, v) {
    var siap = !v.set || setMenang(v.set) >= 2, n = v.set ? v.set.length : 0, sudah = v.set && v.set.every(setSiap);
    return (siap ? '<button type="button" class="btn btn-dark btn-sm" data-lg-status="' + id + '|tamat">Tamat perlawanan</button>'
      : (sudah && n < 3 ? '<button type="button" class="btn btn-dark btn-sm" data-lg-mulaset="' + id + '">▶ Mula Set ' + (n + 1) + '</button>'
        : '<span class="note">Habiskan Set ' + (v.set.findIndex(function (s) { return !setSiap(s); }) + 1) + ' dahulu (21 mata).</span>')) +
      '<button type="button" class="btn btn-ghost btn-sm" data-lg-status="' + id + '|akan">Batal mula</button>';
  }
  function lgSiap(janji) {
    return janji.then(function (r) {
      brSimpan = 'Disimpan ✓ ' + new Date().toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      if (r.keputusanDihantar) setFlash('ok', r.mesej);
      return muat().then(function () {
        if (!document.activeElement || !document.activeElement.hasAttribute('data-lg-isi')) render();
        else $('#br-simpan').textContent = brSimpan;
      });
    }).catch(function (er) { brSimpan = ''; setFlash('bad', er.message); render(); });
  }
  function lgHantar(no, k, status, skor) {
    var id = no + '|' + k;
    clearTimeout(brTimer[id]); delete brTimer[id];
    brSimpan = 'Menyimpan…'; var el = $('#br-simpan'); if (el) el.textContent = brSimpan;
    return brGilir = lgSiap(brGilir.then(function () {
      var v = skor || lgNilai(no, k), hantar = JSON.stringify(v);
      return API.liga(kod, { no: no, tindakan: 'skor', perlawanan: k, skorA: v.a, skorB: v.b, set: v.set, status: status || lgCari(no, k).status, godMaster: brGod }).then(function (r) {
        if (status === 'akan' || JSON.stringify(lgEdit[id]) === hantar) delete lgEdit[id];
        return r;
      });
    }));
  }
  function lgTukar(no, k, sisi, n) {
    var v = lgEdit[no + '|' + k] = lgNilai(no, k), id = no + '|' + k;
    if (v.set) {
      var s = v.set[lgKe(id, v)], x = sisi === 'a' ? 0 : 1;
      n = s[x] = Math.min(s[1 - x] >= 21 ? 20 : 21, Math.max(0, Math.round(n) || 0));   // 21 mata, tiada deuce
      var alat = $('[data-lg-alat="' + id + '"]'), cip = $('[data-lg-cip="' + id + '"]');
      if (alat) alat.innerHTML = lgAlat(id, v);
      if (cip) cip.innerHTML = lgCip(id, v);
    } else n = v[sisi] = Math.min(999, Math.max(0, Math.round(n) || 0));
    clearTimeout(brTimer[id]);
    brTimer[id] = setTimeout(function () { lgHantar(no, k); }, 700);
    return n;
  }
  function lgKlik(t) {
    var p;
    if (t.hasAttribute('data-lg-skor')) {
      p = t.getAttribute('data-lg-skor').split('|');
      t.parentNode.querySelector('input').value = lgTukar(p[0], p[1], p[2], Number(t.parentNode.querySelector('input').value) + Number(p[3]));
      return true;
    }
    if (t.hasAttribute('data-lg-status')) { p = t.getAttribute('data-lg-status').split('|'); t.disabled = true; lgHantar(p[0], p[1], p[2]); return true; }
    if (t.hasAttribute('data-lg-set')) { p = t.getAttribute('data-lg-set').split('|'); lgAktif[p[0] + '|' + p[1]] = Number(p[2]); render(); return true; }
    if (t.hasAttribute('data-lg-mulaset')) {
      p = t.getAttribute('data-lg-mulaset').split('|'); var ids = p.join('|'), vs = lgEdit[ids] = lgNilai(p[0], p[1]);
      vs.set.push([0, 0]); delete lgAktif[ids]; render(); lgHantar(p[0], p[1]); return true;
    }
    if (t.hasAttribute('data-lg-catur')) { p = t.getAttribute('data-lg-catur').split('|'); t.disabled = true; lgHantar(p[0], p[1], 'tamat', { a: Number(p[2]), b: Number(p[3]) }); return true; }
    if (t.hasAttribute('data-lg-susun')) {
      p = t.getAttribute('data-lg-susun').split('|');
      var s = lgSusun[p[0]] = lgSusun[p[0]] || [], g = cariAcara(p[0]).liga.seri.filter(function (x) { return x.indexOf(p[1]) >= 0; })[0];
      if (s.indexOf(p[1]) >= 0) s = lgSusun[p[0]] = s.filter(function (x) { return g.indexOf(x) < 0; });   // tekan semula = mula semula kumpulan ini
      else s.push(p[1]);
      var baki = g.filter(function (x) { return s.indexOf(x) < 0; });
      if (baki.length === 1) s.push(baki[0]);
      render(); return true;
    }
    if (t.hasAttribute('data-lg-seri')) {
      var no = t.getAttribute('data-lg-seri'), l = cariAcara(no).liga, pilih = lgSusun[no] || [];
      // Susunan penuh: rumah yang seri ditukar tempat sesama mereka, yang lain kekal
      var penuh = l.jadual.map(function (q) { return q.rumah; });
      l.seri.forEach(function (x) { var di = penuh.reduce(function (o, r, i) { return x.indexOf(r) >= 0 ? o.concat(i) : o; }, []), ikut = pilih.filter(function (r) { return x.indexOf(r) >= 0; }); di.forEach(function (d, i) { penuh[d] = ikut[i]; }); });
      t.disabled = true; delete lgSusun[no];
      lgSiap(API.liga(kod, { no: no, tindakan: 'seri', susunan: penuh, godMaster: brGod })); return true;
    }
    return false;
  }
  function brKlik(t) {
    if (t.hasAttribute('data-jp-buka')) {
      brPilih(t.getAttribute('data-jp-buka'));
      var kotak = $('#br-acara'); if (kotak) kotak.closest('.card').scrollIntoView({ block: 'start' });
      return true;
    }
    if (lgKlik(t)) return true;
    if (t.hasAttribute('data-br-skor')) {
      var p = t.getAttribute('data-br-skor').split('|'), no = p[0], km = p[1], k = p[2], d = Number(p[3]);
      var a = cariAcara(no), m = a.bracket.perlawanan.filter(function (x) { return x.kod === km; })[0];
      var v = brEdit[no + km] = brNilai(a, m);
      v[k] = Math.max(0, Number(v[k]) + d);
      t.parentNode.querySelector('output').textContent = v[k];
      clearTimeout(brTimer[no + km]);   // satu pemasa setiap perlawanan: SF1 dan SF2 boleh ditekan serentak
      brTimer[no + km] = setTimeout(function () { brHantar(no, km); }, 700);
      return true;
    }
    if (t.hasAttribute('data-br-status')) {
      var q = t.getAttribute('data-br-status').split('|');
      t.disabled = true; brHantar(q[0], q[1], q[2]); return true;
    }
    if (t.hasAttribute('data-br-pemenang')) {
      var w = t.getAttribute('data-br-pemenang').split('|'), aw = cariAcara(w[0]), mw = aw.bracket.perlawanan.filter(function (x) { return x.kod === w[1]; })[0];
      brNilai(aw, mw); (brEdit[w[0] + w[1]] = brNilai(aw, mw)).pemenang = w[2];
      if (mw.status === 'tamat') brHantar(w[0], w[1], 'tamat'); else render();
      return true;
    }
    if (t.hasAttribute('data-br-undi')) {
      var r = S.URUTAN_RUMAH.slice();
      for (var i = r.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = r[i]; r[i] = r[j]; r[j] = x; }
      brDraf = r; render(); return true;
    }
    if (t.hasAttribute('data-br-cipta')) {
      t.disabled = true;
      API.bracket(kod, { no: brNo, tindakan: 'cipta', sf1: brDraf.slice(0, 2), sf2: brDraf.slice(2), godMaster: brGod }).then(function () {
        brDraf = null; brGod = ''; setFlash('ok', 'Bracket disimpan. Tekan "Mula (LIVE)" bila perlawanan bermula.'); return muat().then(render);
      }).catch(function (er) { setFlash('bad', er.message); render(); });
      return true;
    }
    if (t.hasAttribute('data-br-batal')) { brDraf = null; render(); return true; }
    if (t.hasAttribute('data-br-semula')) { var ab = cariAcara(brNo).bracket.perlawanan; brDraf = [ab[0].a, ab[0].b, ab[1].a, ab[1].b]; render(); return true; }
    if (t.hasAttribute('data-br-padam')) {
      if (!brGod.trim()) { setFlash('bad', 'Masukkan password God Master dahulu (kotak di atas), kemudian tekan Padam sekali lagi.'); brGodPaksa = true; render(); return true; }
      if (!window.confirm('Padam bracket acara ini?')) return true;
      API.bracket(kod, { no: brNo, tindakan: 'padam', godMaster: brGod }).then(function () {
        brGod = ''; setFlash('ok', 'Bracket dipadam.'); return muat().then(render);
      }).catch(function (er) { setFlash('bad', er.message); render(); });
      return true;
    }
    return false;
  }
  var brGodPaksa = false;

  // ---------- GALERI: buang gambar yang tidak sesuai ----------
  function muatGaleriAdm() {
    if (galeriMuat) return;
    galeriMuat = true;
    API.galeri().then(function (r) { GALERI_ADM = (r && r.gambar) || []; })
      .catch(function (er) { GALERI_ADM = GALERI_ADM || []; setFlash('bad', er.message); })
      .then(function () { galeriMuat = false; if (tab === 'galeri') render(); });
  }
  function masaGambar(t) {
    var d = new Date(t), j = d.getHours(), m = d.getMinutes();
    return d.getDate() + '/' + (d.getMonth() + 1) + ' · ' + S.masaPapar((j < 10 ? '0' : '') + j + ':' + (m < 10 ? '0' : '') + m);
  }
  function viewGaleri() {
    if (!GALERI_ADM) { muatGaleriAdm(); return '<div class="card"><p class="empty">Memuatkan galeri…</p></div>'; }
    var g = GALERI_ADM;
    var html = '<div class="card"><div class="adm-gl-kepala"><div><h2>Galeri foto</h2>' +
      '<p class="muted">' + g.length + ' gambar · terbaru di atas. Tekan 🗑 dua kali untuk buang (masuk Trash Drive).</p></div>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-gl-segar>↻ Muat semula</button></div>';
    if (!g.length) return html + '<p class="empty">Belum ada gambar dalam galeri.</p></div>';
    html += '<div class="adm-gl">' + g.slice(0, galeriHad).map(function (x) {
      var pasti = buangTunggu === x.id;
      return '<figure class="adm-gl-item" data-gid="' + esc(x.id) + '">' +
        '<img loading="lazy" decoding="async" src="' + esc(window.Galeri.url(x, 400)) + '" alt="' + esc(x.tajuk || 'Gambar') + '">' +
        '<figcaption>' + (x.tajuk ? '<b>' + esc(x.tajuk) + '</b>' : '') +
        '<span>' + (x.oleh ? '📷 ' + esc(x.oleh) + ' · ' : '') + masaGambar(x.t) + '</span></figcaption>' +
        '<button type="button" class="adm-gl-buang' + (pasti ? ' pasti' : '') + '" data-buang="' + esc(x.id) + '" aria-label="Buang gambar">' +
        (pasti ? 'Pasti buang?' : '🗑') + '</button></figure>';
    }).join('') + '</div>';
    if (g.length > galeriHad) html += '<button type="button" class="btn btn-ghost mt" data-gl-lagi>Tunjuk ' + Math.min(60, g.length - galeriHad) + ' lagi</button>';
    return html + '</div>';
  }
  function buangGambar(btn) {
    var id = btn.getAttribute('data-buang');
    if (buangTunggu !== id) {
      buangTunggu = id;
      document.querySelectorAll('.adm-gl-buang.pasti').forEach(function (b) { b.classList.toggle('pasti', false); b.textContent = '🗑'; });
      btn.classList.toggle('pasti', true); btn.textContent = 'Pasti buang?';
      return;
    }
    buangTunggu = '';
    var kad = btn.closest('.adm-gl-item');
    btn.disabled = true; btn.textContent = 'Membuang…';
    API.buangGambar(kod, id).then(function () {
      GALERI_ADM = GALERI_ADM.filter(function (x) { return x.id !== id; });
      kad.classList.toggle('hilang', true);
      setTimeout(function () { if (tab === 'galeri') render(); }, 420);
    }).catch(function (er) {
      btn.disabled = false; btn.classList.toggle('pasti', false); btn.textContent = '🗑';
      setFlash('bad', er.message); render();
    });
  }

  // ---------- RINGKASAN ----------
  function viewRingkasan() {
    var had = (DATA.tetapanMata && DATA.tetapanMata.hadAcara) || 0;
    var acaraKuota = DATA.acara.filter(function (a) { return a.kuota; });
    var lengkap = acaraKuota.filter(function (a) {
      return S.URUTAN_RUMAH.every(function (r) { return peserta(a.no, r).length >= a.kuota; });
    }).length;
    var tiada = MURID.filter(function (m) { return !m.acara.length; });
    var penuh = had ? MURID.filter(function (m) { return m.acara.length >= had; }).length : 0;
    var menunggu = DATA.acara.filter(function (a) { return a.keputusan && a.keputusan.length && a.status_keputusan === 'SEMENTARA'; });
    var live = DATA.acara.filter(function (a) { return a.status === 'berlangsung'; });
    var sedia = DATA.acara.filter(function (a) { return a.status === 'bersedia'; }).sort(S.ikutMasa);

    var html = '<div class="card adm-tv"><div><h2>Paparan TV / projektor</h2><p class="note">Papan markah besar untuk skrin di padang. Dikemas kini sendiri, mata naik turun beranimasi.</p></div>' +
      '<button type="button" class="btn btn-dark" data-buka-tv><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 21h8M12 17v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Buka paparan TV</button></div>';
    html += '<button type="button" class="tk-butang" data-tab="tokoh"><span aria-hidden="true">🏆</span><span><strong>Olahragawan & Olahragawati</strong><small>3 teratas lelaki dan perempuan, dikemas kini sendiri</small></span></button>';
    html += '<div class="card"><div class="card-head"><h2>Papan Markah</h2><span class="updated">' + esc(S.jamKemaskini(DATA.dikemaskini)) + '</span></div>' +
      '<div class="sb-kepala" aria-hidden="true"><span>Rumah</span><span class="sb-pg"><i title="Emas">🥇</i><i title="Perak">🥈</i><i title="Gangsa">🥉</i></span><span>Mata</span></div><ol class="scoreboard sb-pingat">' + S.papanMarkahHTML(DATA.rumah, DATA.acara) + '</ol>' +
      '<p class="note sb-notis">ℹ Kedudukan rumah sukan ditentukan oleh jumlah mata terkumpul, bukan bilangan pingat.</p>' +
      '<p class="note">Mata RASMI sahaja (sama seperti paparan ibu bapa)' +
      (DATA.sementara ? '. ' + DATA.sementara + ' keputusan menunggu kelulusan belum dikira.' : '.') + '</p></div>';

    html += '<div class="card"><h2 class="mb">Persediaan</h2><div class="stats">' +
      '<div class="stat' + (lengkap < acaraKuota.length ? ' warn' : ' good') + '"><strong>' + lengkap + '/' + acaraKuota.length + '</strong><span>Acara cukup kuota (4 rumah)</span></div>' +
      '<div class="stat' + (tiada.length ? ' warn' : ' good') + '"><strong>' + tiada.length + '</strong><span>Murid belum ada acara</span></div>' +
      (had ? '<div class="stat"><strong>' + penuh + '</strong><span>Murid sudah cukup ' + had + ' acara</span></div>' : '') + '</div>' +
      '<p class="note">Setiap murid wajib masuk sekurang-kurangnya 1 acara' + (had ? ', paling banyak ' + had + '. Acara seterusnya ditolak secara automatik.' : '. Tiada had maksimum.') + '</p>' +
      '<ul class="house-split">' + S.URUTAN_RUMAH.map(function (r) {
        var n = tiada.filter(function (m) { return m.rumah === r; }).length;
        var jumlah = MURID.filter(function (m) { return m.rumah === r; }).length;
        return '<li style="' + S.hv(r) + '">' + houseLogo(r) + '<span><strong>' + S.rumah(r).permata + '</strong> · ' + n + ' daripada ' + jumlah + ' belum ada acara</span></li>';
      }).join('') + '</ul></div>';

    html += '<div class="card"><h2 class="mb">Sedang berlangsung</h2>' + (live.length ? live.map(function (a) {
      return '<p><strong>' + esc(S.tajukAcara(a)) + '</strong><br><span class="note">' + esc(S.subAcara(a)) + '</span></p>';
    }).join('') : '<p class="placeholder">Tiada acara ditanda sedang berlangsung.</p>') +
      '<h3 class="adm-sub">Sila bersedia</h3>' + (sedia.length ? sedia.map(function (a) {
        return '<p><span class="pill pill-sedia">Bersedia</span> <strong>' + esc(S.tajukAcara(a)) + '</strong><br><span class="note">' + esc(S.subAcara(a)) + '</span></p>';
      }).join('') : '<p class="placeholder">Tiada acara diumumkan bersedia.</p>') +
      '<button type="button" class="btn btn-ghost btn-sm mt" data-tab="keputusan">Urus acara & keputusan</button></div>';

    html += '<div class="card"><h2 class="mb">Menunggu kelulusan</h2>' + (menunggu.length ? '<ul class="quota">' + menunggu.map(function (a) {
      return '<li><div><strong>' + esc(S.tajukAcara(a)) + ' · ' + esc(S.katPendek(a.kategori)) + '</strong><span class="sub">' + statusKelulusan(a) + '</span></div>' +
        (a.dikunci ? '<span class="pill pill-bad">Ditolak</span>' : '<span class="pill pill-sementara">Sementara</span>') + '</li>';
    }).join('') + '</ul>' : '<p class="placeholder">Tiada keputusan menunggu.</p>') + '</div>';
    html += S.ajkHTML((DATA.info || {}).ajk) || '<div class="card"><h2 class="mb-s">Jawatankuasa Hari Sukan</h2><p class="placeholder">Tiada senarai. Isi blok COMMITTEE 2027 (NO | NAMA | JAWATAN) dalam master list tab "RUMAH SUKAN 2027".</p></div>';
    return html;
  }
  function statusKelulusan(a) {
    if (a.dikunci) return 'Ditolak. Betulkan dan hantar semula untuk kelulusan.';
    if (a.dihantar) return 'Dihantar ' + esc(jam(a.dihantar)) + ' · auto RASMI ' + esc(jam(a.dihantar, AUTO_RASMI_MINIT)) + ' jika tiada tindakan';
    return 'Menunggu kelulusan Ketua Hakim';
  }

  // ---------- KEPUTUSAN ----------
  function viewKeputusan() {
    var list = DATA.acara.slice().sort(S.ikutMasa);
    var ditolak = list.filter(function (a) { return a.dikunci && a.keputusan && a.keputusan.length; });
    return (ditolak.length ? '<div class="tolak-ringkas" role="alert"><strong>⚠️ ' + ditolak.length + ' keputusan DITOLAK perlu dibetulkan</strong>' +
        '<span>Tidak dikira dalam markah. Betulkan dan hantar semula: Ketua Hakim akan semak semula.</span><div class="actions">' +
        ditolak.map(function (a) { return '<button type="button" class="btn btn-sm btn-tolak" data-lompat="' + esc(a.no) + '">Acara ' + esc(a.no) + ' · ' + esc(S.tajukAcara(a)) + '</button>'; }).join('') +
        '</div></div>' : '') +
      '<p class="hint mb">Tekan <strong>Mula</strong> bila acara bermula: acara <strong>seterusnya dalam jadual</strong> terus dipanggil bersedia dan amaran dihantar kepada ibu bapa & guru. Butang <strong>Sedia</strong> hanya untuk panggil awal secara manual. Masukkan keputusan selepas tamat.</p>' +
      '<div class="ev-list">' + list.map(function (a) {
        var ada = a.keputusan && a.keputusan.length;
        var pills = (a.status === 'berlangsung' ? '<span class="pill pill-live">Berlangsung</span>' : '') +
          (a.status === 'bersedia' ? '<span class="pill pill-sedia">Bersedia</span>' : '') +
          (ada ? (a.dikunci ? '<span class="pill pill-bad">Ditolak</span>' : S.pillKeputusan(a)) : '');
        var tolak = ada && a.dikunci;
        var html = '<div class="ev adm-ev' + (tolak ? ' is-tolak' : '') + (a.status === 'berlangsung' ? ' is-live' : (a.status === 'bersedia' ? ' is-sedia' : '')) + '" id="ev-' + esc(a.no) + '"><div class="ev-row">' + S.masaHTML(a.masa) +
          '<div class="ev-title"><strong>' + esc(S.tajukAcara(a)) + '</strong><span>' + esc(S.subAcara(a)) + '</span></div><span class="ev-side">' + pills + '</span></div>';
        html += '<div class="ev-body">';
        if (tolak) html += '<div class="tolak-banner"><span class="tolak-alih">SEMENTARA <b>→</b> DITOLAK</span>' +
          '<p>Ketua Hakim menekan <b>Gagal</b>. Keputusan ini <b>tidak dikira</b> dalam markah. Tekan <b>Betulkan keputusan</b>, semak tempat dan nama, kemudian tekan <b>Hantar semula</b>. Ketua Hakim akan semak semula (Lulus/Gagal).</p></div>';
        if (ada) html += hasilHTML(a, a.status_keputusan === 'SEMENTARA' || (edit && String(edit.no) === String(a.no)));
        if (edit && String(edit.no) === String(a.no)) {
          html += editorHTML(a);
        } else {
          html += '<div class="actions">';
          if (a.jenis === 'perbarisan') {
            html += '<button type="button" class="btn btn-ghost btn-sm" data-tab="perbarisan">Isi markah perbarisan</button>';
          } else {
            if (a.status === 'akan') html += '<button type="button" class="btn btn-ghost btn-sm" data-status="bersedia" data-no="' + esc(a.no) + '">Sedia</button>';
            if (a.status === 'akan' || a.status === 'bersedia') html += '<button type="button" class="btn btn-ghost btn-sm" data-mula="' + esc(a.no) + '">Mula</button>';
            if (a.status === 'bersedia') html += '<button type="button" class="btn btn-ghost btn-sm" data-status="akan" data-no="' + esc(a.no) + '">Batal sedia</button>';
            if (a.status !== 'akan' || ada) html += '<button type="button" class="btn ' + (tolak ? 'btn-tolak' : (ada ? 'btn-ghost' : 'btn-dark')) + ' btn-sm" data-edit="' + esc(a.no) + '">' + (tolak ? 'Betulkan keputusan' : (ada ? 'Pinda keputusan' : 'Masukkan keputusan')) + '</button>';
            if (ada) html += '<button type="button" class="btn btn-ghost btn-sm btn-padam" data-padam="' + esc(a.no) + '">Padam keputusan</button>';
            if (a.status === 'akan' && !ada) html += '<button type="button" class="btn btn-ghost btn-sm" data-edit="' + esc(a.no) + '">Keputusan</button>';
          }
          html += '</div>';
          if (padam && String(padam.no) === String(a.no)) {
            html += '<div class="padam-kotak"><p><b>Padam keputusan Acara ' + esc(a.no) + '?</b> Semua tempat dan mata acara ini dibuang, dan acara kembali "akan datang". Perlu password God Master.</p>' +
              '<label for="god-padam" class="lbl">Password God Master</label><input id="god-padam" class="fld" type="password" autocomplete="off" value="' + esc(padam.god) + '">' +
              '<div class="actions"><button type="button" class="btn btn-sm btn-tolak" data-padam-ya="' + esc(a.no) + '">Ya, padam</button><button type="button" class="btn btn-ghost btn-sm" data-padam-batal>Batal</button></div></div>';
          }
        }
        return html + '</div></div>';
      }).join('') + '</div>';
  }
  function hasilHTML(a, buka) {
    var urut = a.keputusan.slice().sort(function (x, y) { return x.kedudukan - y.kedudukan; });
    var html = '<details class="adm-res"' + (buka ? ' open' : '') + '><summary><span class="order">' +
      urut.map(function (r) { return '<b>' + esc(r.kedudukan) + '</b><img src="' + S.rumah(r.rumah).logo + '" alt="' + esc(S.rumah(r.rumah).warna) + '">'; }).join('') +
      (S.adaRekodBaru(a) ? '<span class="pill pill-record" title="Rekod baharu sekolah">🏅 Rekod</span>' : '') +
      '</span><span class="row-gap">Lihat keputusan' + S.chevron() + '</span></summary><ol class="results mb-s">' + urut.map(function (r) {
      var h = S.rumah(r.rumah);
      return '<li class="res" style="' + S.hv(r.rumah) + '"><span class="res-pos">' + esc(r.kedudukan) + '</span><img src="' + h.logo + '" alt="">' +
        '<div class="res-who"><strong>' + esc(h.permata) + '</strong><span>' + esc(a.jenis === 'individu' && r.nama ? r.nama : 'Rumah ' + h.warna) + (r.catatan ? ' · ' + esc(r.catatan) : '') + '</span>' +
        (r.rekodBaru ? S.rekodBaruHTML(r) : '') + '</div>' +
        '<span class="res-pts">+' + esc(r.mata) + '</span></li>';
    }).join('') + '</ol>' + S.notaRekodHTML(a) + '</details>';
    if (a.status_keputusan === 'SEMENTARA' && !a.dikunci) {
      html += '<p class="note mb-s">' + statusKelulusan(a) + '</p>';
      if (API.demo && !a.dikunci) {
        html += '<div class="actions sim"><span class="note">Simulasi butang Telegram Sir Akmal:</span>' +
          '<button type="button" class="btn btn-sm pill-ok" data-sim="LULUS" data-no="' + esc(a.no) + '">Lulus</button>' +
          '<button type="button" class="btn btn-sm pill-bad" data-sim="GAGAL" data-no="' + esc(a.no) + '">Gagal</button></div>';
      }
    }
    return html;
  }
  function mulaEdit(no) {
    var a = cariAcara(no);
    var baris = [];
    for (var i = 0; i < 4; i++) {
      var k = a.keputusan && a.keputusan.filter(function (x) { return x.kedudukan === i + 1; })[0];
      baris.push({ rumah: k ? k.rumah : '', nama: k ? k.nama : '', catatan: k ? k.catatan : '' });
    }
    edit = { no: a.no, baris: baris, god: '' };
  }
  function editorHTML(a) {
    var semula = !!(a.keputusan && a.keputusan.length && a.dikunci);   // ditolak: hantar semula tanpa God Master
    var ada = a.keputusan && a.keputusan.length && !semula;
    var html = '<form class="editor" id="editor" data-no="' + esc(a.no) + '">' +
      '<p class="note">Pilih rumah bagi setiap tempat. Mata dikira automatik.</p>';
    edit.baris.forEach(function (b, i) {
      html += '<fieldset class="pos"><legend>Tempat ' + (i + 1) + '</legend><div class="house-pick" role="group" aria-label="Rumah tempat ' + (i + 1) + '">' +
        S.URUTAN_RUMAH.map(function (r) {
          var h = S.rumah(r);
          return '<button type="button" class="hp" style="' + S.hv(r) + '" data-pos="' + i + '" data-rumah="' + r + '" aria-pressed="' + (b.rumah === r) + '">' +
            '<img src="' + h.logo + '" alt=""><span>' + h.warna + '</span></button>';
        }).join('') + '</div>';
      if (a.jenis === 'individu' && b.rumah) {
        var calon = peserta(a.no, b.rumah);
        // Nama yang sudah dipilih di tempat lain tidak ditawarkan lagi
        var dipakai = edit.baris.filter(function (x, j) { return j !== i && x.nama; }).map(function (x) { return API.norm(x.nama); });
        var bebas = calon.filter(function (m) { return dipakai.indexOf(API.norm(m.nama)) < 0; });
        html += '<label class="sr-only" for="nm-' + i + '">Nama peserta tempat ' + (i + 1) + '</label>' +
          '<input id="nm-' + i + '" class="fld" data-fld="nama" data-pos="' + i + '" placeholder="Nama peserta (tekan nama di bawah atau taip)" value="' + esc(b.nama) + '" autocomplete="off">' +
          (bebas.length ? '<div class="nm-pilih" role="group" aria-label="Peserta berdaftar">' + bebas.map(function (m) {
            return '<button type="button" class="chip nm-pick" data-pos="' + i + '" data-nama="' + esc(m.nama) + '" aria-pressed="' + (API.norm(b.nama) === API.norm(m.nama)) + '">' + esc(m.nama) + '</button>';
          }).join('') + '</div>'
            : '<span class="note">' + (calon.length ? 'Semua peserta berdaftar rumah ini sudah dipilih di tempat lain.' : 'Tiada peserta berdaftar dari rumah ini.') + '</span>');
      }
      html += '<label class="sr-only" for="ct-' + i + '">Masa atau jarak tempat ' + (i + 1) + '</label>' +
        '<input id="ct-' + i + '" class="fld" data-fld="catatan" data-pos="' + i + '" placeholder="Masa / jarak (pilihan)" value="' + esc(b.catatan) + '"></fieldset>';
    });
    if (ada) {
      html += '<label for="god-edit" class="lbl">Password God Master (untuk pinda)</label>' +
        '<input id="god-edit" class="fld" type="password" autocomplete="off" data-fld="god" value="' + esc(edit.god) + '">';
    }
    html += '<div class="actions"><button type="submit" class="btn btn-dark">' + (ada ? 'Simpan pindaan' : (semula ? 'Hantar semula untuk kelulusan' : 'Hantar keputusan')) + '</button>' +
      '<button type="button" class="btn btn-ghost" id="batal-edit">Batal</button></div>' +
      (!ada ? '<p class="note">Keputusan akan berstatus SEMENTARA dan dihantar ' + (semula ? 'semula ' : '') + 'untuk kelulusan Ketua Hakim.</p>' : '') +
      '</form>';
    return html;
  }
  function hantarEdit() {
    var a = cariAcara(edit.no);
    var baris = [];
    for (var i = 0; i < edit.baris.length; i++) {
      var b = edit.baris[i];
      if (!b.rumah) break;
      baris.push({ kedudukan: i + 1, rumah: b.rumah, nama: a.jenis === 'individu' ? String(b.nama || '').trim().toUpperCase() : '', catatan: String(b.catatan || '').trim() });
    }
    for (var j = baris.length; j < edit.baris.length; j++) {
      if (edit.baris[j].rumah) { setFlash('bad', 'Isi tempat mengikut turutan: Tempat ' + (baris.length + 1) + ' masih kosong.'); render(); return; }
    }
    if (!baris.length) { setFlash('bad', 'Pilih sekurang-kurangnya rumah untuk Tempat 1.'); render(); return; }
    if (a.jenis === 'berpasukan') {
      var dup = baris.filter(function (b, i) { return baris.findIndex(function (x) { return x.rumah === b.rumah; }) !== i; });
      if (dup.length) { setFlash('bad', 'Acara berpasukan: setiap rumah hanya satu tempat.'); render(); return; }
    } else {
      var dn = baris.filter(function (b, i) { return b.nama && baris.findIndex(function (x) { return API.norm(x.nama) === API.norm(b.nama); }) !== i; });
      if (dn.length) { setFlash('bad', 'Nama yang sama dipilih dua kali: ' + dn[0].nama); render(); return; }
    }
    API.keputusan(kod, a.no, baris, edit.god).then(function (r) {
      edit = null; setFlash('ok', r.mesej || 'Keputusan disimpan.');
      return muat().then(render);
    }).catch(function (e) { setFlash('bad', e.message); render(); });
  }

  // ---------- PENYERTAAN ----------
  function viewPenyertaan() {
    var ada = {};
    DATA.acara.forEach(function (a) { if (a.kuota) S.katSenarai(a.kategori).forEach(function (k) { ada[k] = 1; }); });
    var pilihan = ['SEMUA'].concat(['LT', 'A', 'B', 'C', 'D'].filter(function (k) { return ada[k]; }));
    var list = DATA.acara.filter(function (a) { return a.kuota && (penyKat === 'SEMUA' || S.katAda(a.kategori, penyKat)); }).sort(function (a, b) { return a.no - b.no; });
    var tiada = MURID.filter(function (m) { return !m.acara.length; });

    var html = '<div class="card"><div class="card-head"><h2>Acara & peserta</h2>' +
      (list.length ? '<button type="button" class="btn btn-dark btn-sm" data-cetak-semua>Cetak semua (' + list.length + ') · PDF</button>' : '') + '</div>' +
      '<p class="note mb">Cetak semua: satu borang setiap muka surat. Pilih <b>Simpan sebagai PDF</b> di tetingkap cetak untuk dapatkan fail PDF.</p>' +
      '<div class="chips" role="group" aria-label="Tapis kategori">' + pilihan.map(function (k) {
        return '<button type="button" class="chip" data-pk="' + k + '" aria-pressed="' + (penyKat === k) + '">' + (k === 'SEMUA' ? 'Semua' : (k === 'LT' ? 'LT' : 'Kategori ' + k)) + '</button>';
      }).join('') + '</div><ul class="quota">' + list.map(function (a) {
        return '<li><div><strong>Acara ' + esc(a.no) + ' · ' + esc(S.tajukAcara(a)) + '</strong><span class="sub">' + esc(S.katNama(a.kategori)) + ' · kuota ' + a.kuota + ' setiap rumah</span>' +
          '<span class="counts">' + S.URUTAN_RUMAH.map(function (r) {
            var n = peserta(a.no, r).length;
            return '<span class="cnt ' + (n === a.kuota ? 'ok' : (n < a.kuota ? 'bad' : 'over')) + '" style="' + S.hv(r) + '">' + houseLogo(r, 'cnt-logo') + n + '/' + a.kuota + '</span>';
          }).join('') + '</span></div>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-cetak="' + esc(a.no) + '">Cetak</button></li>';
      }).join('') + '</ul></div>';

    html += '<div class="card"><h2 class="mb-s">Murid belum ada acara (' + tiada.length + ')</h2>' + S.URUTAN_RUMAH.map(function (r) {
      var l = tiada.filter(function (m) { return m.rumah === r; });
      return '<details class="acc"><summary><span class="row-gap">' + houseLogo(r) + S.rumah(r).permata + ' · ' + l.length + ' murid</span>' + S.chevron() + '</summary>' +
        (l.length ? '<ul class="plain">' + l.map(function (m) { return '<li>' + esc(m.nama) + ' <span class="note">· ' + esc(m.kelas) + '</span></li>'; }).join('') + '</ul>' : '<p class="note pad">Semua sudah ada acara.</p>') +
        '</details>';
    }).join('') + '</div>';
    return html;
  }
  function cetak(no) {
    var a = cariAcara(no);
    if (!a) return;
    $('#print-area').innerHTML = borangHTML(a);
    window.print();
  }
  // Semua borang (ikut tapisan kategori semasa) dalam satu cetakan / PDF
  function cetakSemua() {
    var list = DATA.acara.filter(function (a) { return a.kuota && (penyKat === 'SEMUA' || S.katAda(a.kategori, penyKat)); }).sort(function (a, b) { return a.no - b.no; });
    if (!list.length) return;
    $('#print-area').innerHTML = list.map(borangHTML).join('');
    window.print();
  }
  function borangHTML(a) {
    var p = peserta(a.no);
    var minBaris = Math.max(8, p.length);
    var rows = '';
    for (var i = 0; i < minBaris; i++) {
      var m = p[i];
      rows += '<tr><td class="c">' + (i + 1) + '</td><td>' + (m ? esc(m.nama) : '') + '</td><td>' + (m ? esc(m.kelas) : '') + '</td><td>' +
        (m ? esc(S.rumah(m.rumah).permata + ' (' + S.rumah(m.rumah).warna + ')') : '') + '</td><td></td><td></td></tr>';
    }
    return '<div class="borang"><div class="b-head"><span>HARI SUKAN 2027 · SEKOLAH TINTA</span><span>THE 4 JEWELS</span></div>' +
      '<table class="b-meta"><tr><th>NO. ACARA</th><td>' + esc(a.no) + '</td><th>ACARA</th><td>' + esc(a.nama) + '</td></tr>' +
      '<tr><th>JANTINA</th><td>' + esc((S.JAN[a.jantina] || '').toUpperCase()) + '</td><th>KATEGORI</th><td>' + esc(S.katNama(a.kategori)) + '</td></tr>' +
      '<tr><th>MASA</th><td>' + esc(S.masaPapar(a.masa)) + '</td><th>JENIS</th><td>' + (a.jenis === 'berpasukan' ? 'Berpasukan' : 'Individu') + '</td></tr></table>' +
      '<table class="b-table"><thead><tr><th>LORONG / NO</th><th>NAMA</th><th>KELAS</th><th>RUMAH</th><th>MASA / KEDUDUKAN</th><th>MATA</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="b-sign"><span>Hakim: ______________________</span><span>Pencatat masa: ______________________</span></div></div>';
  }

  // ---------- PERBARISAN ----------
  function viewPerbarisan() {
    var a = DATA.acara.filter(function (x) { return x.jenis === 'perbarisan'; })[0];
    var penuh = (DATA.tetapanMata && DATA.tetapanMata.perbarisanPenuh) || 200;
    var sedia = {};
    if (a && a.keputusan) a.keputusan.forEach(function (k) { sedia[k.rumah] = k.markah != null ? k.markah : k.mata; });
    return '<div class="card"><h2 class="mb-s">Markah perbarisan</h2><p class="note mb">Masukkan markah akhir selepas potongan juri (penuh ' + penuh + '). Markah masuk terus ke jumlah mata rumah.</p>' +
      '<form id="perb-form" class="form-grid">' + S.URUTAN_RUMAH.map(function (r) {
        var h = S.rumah(r);
        return '<label class="house-input" style="' + S.hv(r) + '">' + houseLogo(r) + '<span>' + h.permata + '<small>Rumah ' + h.warna + '</small></span>' +
          '<input type="number" inputmode="numeric" min="0" max="' + penuh + '" step="1" name="' + r + '" value="' + esc(sedia[r] != null ? sedia[r] : '') + '" required></label>';
      }).join('') +
      '<label for="god-perb" class="lbl">Password God Master</label><input id="god-perb" class="fld" type="password" autocomplete="off" value="' + esc(godPerb) + '" required>' +
      '<button type="submit" class="btn btn-dark">Simpan markah perbarisan</button></form></div>';
  }

  // ---------- SIJIL ----------
  var SJ = null, sjMuat = false, sjTapis = 'SEMUA', sjSibuk = '', sjKod = null;
  var SJ_P = [['KOKURIKULUM', 'Ketua Hakim'], ['PENYELARAS', 'Penyelaras Sukan'], ['PRINCIPAL', 'Principal']];
  var SJ_ST = { 'MENUNGGU KOKURIKULUM': ['Menunggu Ketua Hakim', 'pill-sementara'], 'MENUNGGU PENYELARAS & PRINCIPAL': ['Menunggu Penyelaras Sukan dan Principal', 'pill-sementara'], 'MENUNGGU PENYELARAS': ['Menunggu Penyelaras Sukan', 'pill-sementara'], 'MENUNGGU PRINCIPAL': ['Menunggu Principal', 'pill-sementara'], DIRILIS: ['Dirilis', 'pill-ok'], DITOLAK: ['Ditolak', 'pill-bad'] };
  function muatSijil() {
    if (sjMuat) return; sjMuat = true;
    API.sijilAdmin(kod).then(function (r) { SJ = r; }).catch(function (e) { SJ = { ralat: e.message }; }).then(function () { sjMuat = false; if (tab === 'sijil') { render(); sjDrive(); } });
  }
  // Simpan sijil dirilis yang belum ada dalam Drive (biasanya sudah dibuat oleh pelayar Principal)
  var sjDriveTeks = '', sjDrive = window.Sijil.keDrive({
    senarai: function () { return SJ && SJ.sijil ? sjDirilis().filter(function (s) { return s.drive === false; }) : []; },
    pelulus: function () { return SJ.pelulus; },
    hantar: function (t, pdf) {
      return API.sijilFail({ kod: kod }, t, pdf).then(function (r) {
        if (SJ && SJ.sijil) { SJ.folder = r.folder; SJ.sijil.forEach(function (s) { if (s.t === t) s.drive = true; }); }
      });
    },
    papar: function (teks, siap) { sjDriveTeks = teks; var el = $('#sj-drive'); if (el) el.innerHTML = sjDriveHTML(); if (siap) sjDriveTeks = ''; }
  });
  function sjDriveHTML() {
    if (!SJ || !SJ.sijil) return '';
    var l = sjDirilis(), ada = l.filter(function (s) { return s.drive; }).length;
    if (!l.length || l[0].drive === undefined) return '';
    return '<p class="lbl">Google Drive, ikut kelas</p><p class="note">' + ada + '/' + l.length + ' sijil disimpan</p>' + (sjDriveTeks ? '<p class="note" role="status">' + esc(sjDriveTeks) + '</p>' : '') +
      (SJ.folder ? '<a class="btn btn-ghost btn-sm" href="' + esc(SJ.folder) + '" target="_blank" rel="noopener">Buka folder sijil</a><p class="note">Folder ini peribadi: hanya akaun Google Sir boleh buka.</p>' : '') + sjPajskHTML();
  }
  function sjPajskHTML() {
    var p = SJ.pajsk;
    return !p ? '' : '<p class="lbl">Rekod kokurikulum.sekolahtinta.my</p><p class="note">' + p.masuk + '/' + p.jumlah + ' pencapaian sudah masuk</p>' +
      (p.ralat ? '<p class="sj-sebab">' + esc(p.ralat) + '</p>' : '');
  }
  function sjDirilis() { var l = SJ.sijil.filter(function (s) { return s.status === 'DIRILIS'; }); window.Sijil.pasangCap(l, SJ.cap); return l; }
  function viewSijil() {
    if (!SJ) { muatSijil(); return '<p class="empty">Memuatkan sijil…</p>'; }
    if (SJ.ralat) return '<div class="flash flash-bad">' + esc(SJ.ralat) + '</div><button type="button" class="btn btn-ghost" data-sj-segar>Cuba lagi</button>';
    var kira = {}; SJ.sijil.forEach(function (s) { kira[s.status] = (kira[s.status] || 0) + 1; });
    var html = '<div class="card"><div class="card-head"><h2>Sijil pencapaian</h2><button type="button" class="btn btn-ghost btn-sm" data-sj-segar>Muat semula</button></div>' +
      '<p class="note mb">Sijil dijana sendiri dalam 1 minit selepas keputusan RASMI. Ibu bapa hanya nampak sijil yang sudah dirilis.</p>' +
      '<div class="chips">' + [['SEMUA', 'Semua', SJ.sijil.length]].concat(Object.keys(SJ_ST).map(function (k) { return [k, SJ_ST[k][0], kira[k] || 0]; })).map(function (x) {
        return '<button type="button" class="chip" data-sj-tapis="' + x[0] + '" aria-pressed="' + (sjTapis === x[0]) + '">' + x[1] + ' (' + x[2] + ')</button>';
      }).join('') + '</div>';
    var rilis = sjDirilis();
    if (rilis.length) {
      var kelas = {}, no = {};
      rilis.forEach(function (s) { kelas[s.kelas || '-'] = 1; no[s.no] = s; });
      html += '<label for="sj-cetak" class="lbl">Cetak sijil yang dirilis (PDF)</label><div class="sj-cetak"><select id="sj-cetak" class="fld"><option value="semua">Semua (' + rilis.length + ')</option>' +
        '<optgroup label="Ikut acara">' + Object.keys(no).map(Number).sort(function (a, b) { return a - b; }).map(function (n) { return '<option value="no|' + n + '">Acara ' + n + ' · ' + esc(sjTajuk(no[n])) + '</option>'; }).join('') + '</optgroup>' +
        '<optgroup label="Ikut kelas">' + Object.keys(kelas).sort().map(function (k) { return '<option value="kelas|' + esc(k) + '">' + esc(k) + '</option>'; }).join('') + '</optgroup></select>' +
        '<button type="button" class="btn btn-dark" data-sj-pdf' + (sjSibuk ? ' disabled' : '') + '>' + (sjSibuk === 'pdf' ? 'Menyediakan…' : 'Sediakan PDF') + '</button></div><div id="sj-drive">' + sjDriveHTML() + '</div>';
    }
    html += '</div>';

    var ikut = {};
    SJ.sijil.forEach(function (s) { if (sjTapis === 'SEMUA' || s.status === sjTapis) (ikut[s.no] = ikut[s.no] || { l: [], kurang: [] }).l.push(s); });
    if (sjTapis === 'SEMUA') SJ.kurang.forEach(function (k) { (ikut[k.no] = ikut[k.no] || { l: [], kurang: [] }).kurang.push(k); });
    var nos = Object.keys(ikut).map(Number).sort(function (a, b) { return a - b; });
    if (!nos.length) html += '<p class="empty">' + (sjTapis === 'SEMUA' ? 'Belum ada sijil. Sijil dijana selepas keputusan acara RASMI.' : 'Tiada sijil dalam senarai ini.') + '</p>';
    nos.forEach(function (n) {
      var x = ikut[n], a = cariAcara(n), tolak = x.l.some(function (s) { return s.status === 'DITOLAK'; });
      html += '<details class="card sj-acara"' + (tolak || x.kurang.length ? ' open' : '') + '><summary><span><strong>' + esc(a ? S.tajukAcara(a) : sjTajuk(x.l[0])) + '</strong><small>Acara ' + n + ' · ' + x.l.length + ' sijil</small></span>' +
        (tolak ? '<span class="pill pill-bad">Ditolak</span>' : '') + S.chevron() + '</summary><ul class="sj-senarai">' +
        x.l.sort(function (p, q) { return p.kedudukan - q.kedudukan || (p.nama < q.nama ? -1 : 1); }).map(function (s) {
          return '<li>' + houseLogo(s.rumah) + '<span><strong>' + esc(s.kedudukan) + '. ' + esc(s.nama) + '</strong><small>' + esc([s.kod, s.kelas || 'kelas tiada'].join(' · ')) + '</small>' +
            (s.sebab ? '<small class="sj-sebab">' + esc(s.sebab) + '</small>' : '') + (s.status === 'DIRILIS' && !s.bukanMurid && s.masuk !== undefined ? '<small class="' + (s.masuk ? 'sj-masuk' : '') + '">' + (s.tiadaPajsk ? 'Tiada rekod kokurikulum (Tahun 4 ke atas sahaja)' : s.masuk ? '✓ Sudah masuk kokurikulum' : '⏳ Belum masuk kokurikulum') + '</small>' : '') + '<button type="button" class="btn btn-ghost btn-sm" data-sj-lihat="' + esc(s.t) + '">Lihat sijil</button></span><span class="pill ' + SJ_ST[s.status][1] + '">' + SJ_ST[s.status][0] + '</span></li>';
        }).join('') + x.kurang.map(function (k) {
          return '<li>' + houseLogo(k.rumah) + '<span><strong>' + esc(k.kedudukan) + '. Tiada nama</strong><small class="sj-sebab">' + (a && a.jenis === 'berpasukan' ? 'Tiada ahli pasukan yang Sah dalam Sheet rumah.' : 'Nama peserta tidak diisi dalam keputusan.') + '</small></span></li>';
        }).join('') + '</ul><p class="note">Nama atau kelas salah: betulkan di master list, kemudian tekan Jana semula. Pemenang salah: pinda di tab Keputusan (God Master).</p>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-sj-jana="' + n + '"' + (sjSibuk ? ' disabled' : '') + '>' + (sjSibuk === 'jana' + n ? 'Menjana… (sehingga 1 minit)' : 'Jana semula') + '</button></details>';
    });

    var pl = SJ.pelulus, baris = SJ_P.filter(function (p) { return pl[p[0]]; });
    html += '<div class="card"><h2 class="mb-s">Pelulus & tarikh sijil</h2><p class="note mb">Halaman kelulusan: <b>' + esc(location.href.replace(/[^/]*$/, '') + 'lulus') + '</b></p>' +
      '<form id="sijil-form"><label for="sj-tarikh" class="lbl">Tarikh pada sijil (kosong = tarikh acara)</label><input id="sj-tarikh" class="fld" type="date" name="tarikh" value="' + esc(SJ.tetap.tarikh) + '">' +
      baris.map(function (p) {
        var o = pl[p[0]];
        return '<p class="lbl">' + p[1] + '</p>' + (o.nama ? '<p class="sj-pelulus">' + esc(o.nama) + '</p>' : '') + '<p class="note">' + (o.aktif ? '✅ Password ditetapkan' : (o.kod ? '⏳ Kod sekali guna belum digunakan' : '⚠️ Belum ada password')) + ' · ' + (o.ttd ? '✅ tandatangan ada' : '⚠️ tandatangan belum ada') + '</p>';
      }).join('') +
      '<p class="note">Pelulus isi nama dan tandatangan sendiri di halaman kelulusan.</p>' +
      '<div class="actions"><button type="button" class="btn btn-ghost btn-sm" data-sj-contoh>Pratonton sijil contoh</button></div>' +
      '<label for="god-sijil" class="lbl">Password God Master</label><input id="god-sijil" class="fld" type="password" autocomplete="off" required>' +
      '<div class="actions"><button type="submit" class="btn btn-dark">Simpan tarikh</button></div>' +
      '<p class="lbl">Kod sekali guna (kali pertama atau lupa password)</p><p class="note">Pelulus bermula semula: password, nama dan tandatangan lama dipadam. Sijil yang sudah lulus tidak berubah. Isi God Master di atas dahulu.</p><div class="actions">' +
      baris.map(function (p) { return '<button type="button" class="btn btn-ghost btn-sm" data-sj-kod="' + p[0] + '">Jana kod ' + p[1] + '</button>'; }).join('') + '</div></form>' +
      (sjKod ? '<div class="flash flash-ok"><p>Kod sekali guna <b>' + esc(sjKod.siapa) + '</b> (sah 7 hari):</p><p class="sj-kod">' + esc(sjKod.kod) + '</p><p>Beri terus kepada beliau atau hantar melalui emel. Kod ini tidak dipapar lagi.</p>' +
        '<label for="sj-emel" class="lbl">Emel ' + esc(sjKod.siapa) + '</label><div class="sj-cetak"><input id="sj-emel" class="fld" type="email" maxlength="120" autocomplete="off" placeholder="nama@contoh.com" required value="' + esc(sjKod.emel) + '">' +
        '<button type="button" class="btn btn-dark" data-sj-emel' + (sjKod.hantar ? ' disabled' : '') + '>' + (sjKod.hantar ? 'Menghantar…' : 'Hantar ke emel') + '</button></div>' +
        (sjKod.ralat ? '<p class="sj-sebab" role="alert">' + esc(sjKod.ralat) + '</p>' : '') + (sjKod.siap ? '<p role="status"><b>' + esc('✅ Dihantar ke ' + sjKod.siap) + '</b></p>' : '') + '</div>' : '') + '</div>';
    return html;
  }
  function sjTajuk(s) { return S.tajukAcara({ nama: s.acara, jantina: s.jantina, jenis: '' }) + ' ' + S.katPendek(s.kategori); }
  function sjPapar(s, oleh, nota, tera) {
    var d = $('#sj-dialog');
    d.innerHTML = '<p class="note">' + esc(nota) + '</p><canvas class="sj-kanvas" role="img" aria-label="Pratonton sijil"></canvas><button type="button" class="btn btn-dark sj-penuh" data-sj-tutup>Tutup</button>';
    d.showModal();
    window.Sijil.siap().then(function () { var c = $('canvas', d); window.Sijil.lukis(c, s, oleh, 2); if (tera) window.Sijil.tera(c, tera); }).catch(function (e) { $('.note', d).textContent = e.message; });
  }
  // Sijil sebenar: tandatangan hanya daripada pelulus yang sudah menekan Lulus
  function sjLihat(t) {
    var s = SJ.sijil.filter(function (x) { return x.t === t; })[0], siap = s.status === 'DIRILIS', oleh = {};
    ['PENYELARAS', 'PRINCIPAL'].forEach(function (p) {
      var id = s.cap && s.cap[p], o = SJ.cap && SJ.cap[id] || SJ.pelulus[p];
      oleh[p] = { nama: o.nama, ttd: siap || (id && id.indexOf('kini:') !== 0) ? o.ttd : '' };
    });
    var x = {}; Object.keys(s).forEach(function (k) { if (k !== 'oleh') x[k] = s[k]; });
    sjPapar(x, oleh, siap ? 'Sijil sebenar yang sudah dirilis.' : 'Belum dirilis. Tandatangan keluar selepas pelulus menekan Lulus.', siap ? '' : 'NOT RELEASED');
  }
  function sjContoh() {
    var pl = SJ.pelulus, ada = pl.PENYELARAS.ttd && pl.PRINCIPAL.ttd;
    sjPapar({ kod: 'HS27/00', t: '00000000000000000000000000000000', no: 0, acara: '100M', jantina: 'P', kategori: 'C', kedudukan: 1, nama: 'NAMA MURID CONTOH', kelas: '5 CONTOH', rumah: 'BIRU', tarikh: SJ.tetap.tarikh || (DATA && DATA.info && DATA.info.tarikhISO) || '' },
      pl, ada ? 'Contoh sahaja, dengan nama dan tandatangan pelulus yang terkini.' : 'Contoh sahaja. Nama atau tandatangan pelulus belum lengkap.', 'SAMPLE');
  }
  function sjKlik(t) {
    if (t.hasAttribute('data-sj-lihat')) { sjLihat(t.getAttribute('data-sj-lihat')); return true; }
    if (t.hasAttribute('data-sj-contoh')) { sjContoh(); return true; }
    if (t.hasAttribute('data-sj-tutup')) { $('#sj-dialog').close(); return true; }
    if (t.hasAttribute('data-sj-segar')) { SJ = null; render(); return true; }
    if (t.hasAttribute('data-sj-tapis')) { sjTapis = t.getAttribute('data-sj-tapis'); render(); return true; }
    if (t.hasAttribute('data-sj-jana')) {
      var no = t.getAttribute('data-sj-jana'); sjSibuk = 'jana' + no; render();
      API.sijilJana(kod, no).then(function (r) { SJ = r; setFlash('ok', r.mesej); }).catch(function (e) { setFlash('bad', e.message); }).then(function () { sjSibuk = ''; render(); });
      return true;
    }
    if (t.hasAttribute('data-sj-kod')) {
      var p = t.getAttribute('data-sj-kod'), god = $('#god-sijil').value;
      if (!god.trim()) { $('#god-sijil').focus(); return true; }
      if (!window.confirm('Jana kod baharu? Password, nama dan tandatangan lama pelulus ini akan dipadam. Sijil yang sudah lulus tidak berubah.')) return true;
      t.disabled = true;
      API.lulusKod(kod, god, p).then(function (r) {
        sjKod = { p: p, siapa: SJ_P.filter(function (x) { return x[0] === p; })[0][1], kod: r.kod, emel: (SJ && SJ.pelulus && SJ.pelulus[p].emel) || '' };
        return API.sijilAdmin(kod).then(function (x) { SJ = x; }).catch(function () { /* kod tetap dipapar */ });
      }).then(function () { render(); var k = $('.sj-kod'); if (k) k.scrollIntoView({ block: 'center' }); }).catch(function (e) { setFlash('bad', e.message); render(); });
      return true;
    }
    if (t.hasAttribute('data-sj-emel')) {
      var em = $('#sj-emel'), k0 = sjKod;
      if (!em.reportValidity()) return true;
      k0.emel = em.value.trim(); k0.hantar = true; k0.ralat = k0.siap = ''; t.disabled = true; t.textContent = 'Menghantar…';
      API.lulusEmel(kod, k0.p, k0.kod, k0.emel).then(function (r) { k0.siap = r.emel; if (SJ && SJ.pelulus) SJ.pelulus[k0.p].emel = r.emel; })
        .catch(function (e) { k0.ralat = e.message === 'Tindakan tidak dikenali.' ? 'Kod.gs versi baharu belum dipasang dalam Apps Script.' : e.message; })
        .then(function () { k0.hantar = false; if (tab === 'sijil' && sjKod === k0) render(); });
      return true;
    }
    if (t.hasAttribute('data-sj-pdf')) {
      var v = $('#sj-cetak').value, i = v.indexOf('|'), jenis = v.slice(0, i), nilai = v.slice(i + 1);
      var l = sjDirilis().filter(function (s) { return v === 'semua' || (jenis === 'no' ? String(s.no) === nilai : (s.kelas || '-') === nilai); })
        .sort(function (a, b) { return a.no - b.no || a.kedudukan - b.kedudukan; });
      sjSibuk = 'pdf'; t.disabled = true;
      window.Sijil.pdf(l, SJ.pelulus, function (n, j) { t.textContent = 'Menyediakan ' + n + '/' + j; }).then(function (f) {
        return window.Sijil.simpan(f, 'Sijil Hari Sukan 2027 ' + (v === 'semua' ? 'semua' : (jenis === 'no' ? 'Acara ' + nilai : nilai)).replace(/[^\w ]+/g, ' ') + '.pdf');
      }).catch(function (e) { setFlash('bad', 'PDF gagal: ' + e.message); }).then(function () { sjSibuk = ''; if (tab === 'sijil') render(); });
      return true;
    }
    return false;
  }

  // ---------- TETAPAN ----------
  var KOD_STATUS = null, kodMuat = false, KOD_LIHAT = null;   // KOD_LIHAT: password 4 rumah, hanya dalam ingatan selepas admin tekan Tunjuk
  function muatKodStatus() {
    if (kodMuat) return; kodMuat = true;
    API.kodStatus(kod).then(function (r) { KOD_STATUS = r.kod || {}; })
      .catch(function () { KOD_STATUS = {}; })
      .then(function () { kodMuat = false; if (tab === 'tetapan') render(); });
  }
  function kadKod() {
    if (!KOD_STATUS) { muatKodStatus(); return '<div class="card"><h2 class="mb-s">Password rumah sukan</h2><p class="empty">Memuatkan…</p></div>'; }
    var baris = S.URUTAN_RUMAH.map(function (r) {
      var h = S.rumah(r), id = r.toUpperCase();
      return '<div class="kod-row"><span><strong>' + esc(h.permata) + '</strong><small>Rumah ' + esc(h.warna) + ' · ' + (KOD_STATUS[id] ? '✅ sudah ditetapkan' : '⚠️ belum ditetapkan') + '</small>' +
        (KOD_STATUS[id] ? '<span class="kod-kini"><code>' + (KOD_LIHAT ? esc(KOD_LIHAT[id] || '-') : '••••••') + '</code>' +
          (KOD_LIHAT && KOD_LIHAT[id] ? '<button type="button" class="btn btn-ghost btn-sm" data-salin="' + esc(KOD_LIHAT[id]) + '">Salin</button>' +
            '<span class="kod-emel"><input class="fld" type="email" form="" maxlength="120" autocomplete="off" required placeholder="nama@contoh.com" aria-label="Emel ' + esc(h.permata) + '">' +
            '<button type="button" class="btn btn-dark btn-sm" data-kod-emel="' + id + '">Hantar ke emel</button></span><small class="kod-emel-nota" role="status"></small>' : '') + '</span>' : '') + '</span>' +
        '<input class="fld" type="text" name="' + id + '" aria-label="' + esc(h.permata) + '" autocomplete="off" placeholder="Password baharu (kosong = tidak tukar)"></div>';
    }).join('');
    return '<div class="card"><div class="card-head"><h2>Password rumah sukan</h2><button type="button" class="btn btn-ghost btn-sm" data-kod-lihat>' + (KOD_LIHAT ? 'Sembunyi password' : 'Tunjuk password') + '</button></div>' +
      '<p class="note mb">Guru taip password rumah sahaja; password menentukan rumah. Untuk tukar, isi kotak password baharu; kosongkan kotak yang tidak mahu ditukar.</p>' +
      '<form id="kod-form">' + baris +
      '<label class="kod-row"><span><strong>Penyelaras undian</strong><small>Mod Undian Mesyuarat · ' + (KOD_STATUS.UNDIAN ? '✅ sudah ditetapkan' : '⚠️ belum ditetapkan') + '</small></span>' +
      '<input class="fld" type="text" name="UNDIAN" autocomplete="off" placeholder="Password undian baharu (min 6)"></label>' +
      '<label for="god-kod" class="lbl">Password God Master</label><input id="god-kod" class="fld" type="password" autocomplete="off" required>' +
      '<button type="submit" class="btn btn-dark mt">Simpan password</button></form></div>';
  }
  function viewTetapan() {
    var t = DATA.tetapanMata || {};
    function inputs(nama, arr) {
      return '<div class="mata-row">' + [0, 1, 2, 3].map(function (i) {
        return '<label><span>Tempat ' + (i + 1) + '</span><input type="number" inputmode="numeric" min="0" step="1" name="' + nama + i + '" value="' + esc(arr && arr[i] != null ? arr[i] : '') + '" required></label>';
      }).join('') + '</div>';
    }
    var asas = location.href.replace(/[^/]*$/, '');
    var inf = DATA.info || {}, pk = inf.pakaian || {};
    function tutupBerperingkat(i) { return (i.tutupSenarai || []).some(function (x) { return x.label; }); }
    var html = '<div class="card"><h2 class="mb-s">Info untuk guru</h2><p class="note mb">Dipapar di halaman guru rumah. Kosongkan untuk sembunyi.</p><form id="info-guru-form">' +
      '<div class="mata-row two">' + (tutupBerperingkat(inf)
        // Tarikh ikut peringkat ditetapkan dalam tab INFO Sheet Admin (TUTUP PENDAFTARAN <peringkat>)
        ? '<div><span class="lbl">Tarikh tutup pendaftaran</span><ul class="note">' + inf.tutupSenarai.map(function (x) {
            return '<li>' + esc(x.label || 'Umum') + ': ' + esc(S.tarikhPapar(x.tarikh)) + (x.acara ? ' (' + esc(x.acara) + ')' : '') + '</li>';
          }).join('') + '</ul><p class="note">Ubah dalam tab INFO Sheet Admin.</p><input type="hidden" name="tutup" value=""></div>'
        : '<label><span>Tarikh tutup pendaftaran</span><input type="date" name="tutup" value="' + esc(inf.tutupDaftar || '') + '"></label>') +
      '<label><span>Masa berkumpul (hari sukan)</span><input type="text" name="kumpul" maxlength="200" placeholder="cth. 7:00 pagi" value="' + esc(inf.masaKumpul || '') + '"></label></div>' +
      '<p class="lbl">Pakaian setiap rumah</p><div class="mata-row two">' + S.URUTAN_RUMAH.map(function (r) {
        return '<label><span>Rumah ' + esc(S.rumah(r).warna) + '</span><input type="text" name="pk' + r + '" maxlength="200" value="' + esc(pk[r] || '') + '"></label>';
      }).join('') + '</div>' +
      '<button type="submit" class="btn btn-dark mt">Simpan info guru</button></form></div>';
    html += '<div class="card"><h2 class="mb-s">Nilai mata & had acara</h2><p class="note mb">Bila diubah, semua markah dikira semula.</p><form id="tetapan-form">' +
      '<p class="lbl">Acara individu</p>' + inputs('ind', t.individu) +
      '<p class="lbl">Acara berpasukan</p>' + inputs('ber', t.berpasukan) +
      '<div class="mata-row two"><label><span>Markah penuh perbarisan</span><input type="number" min="1" name="penuh" value="' + esc(t.perbarisanPenuh || 200) + '" required></label>' +
      '<label><span>Maksimum acara setiap murid (0 = tiada had)</span><input type="number" min="0" step="1" name="had" value="' + esc(t.hadAcara || 0) + '" required></label></div>' +
      '<div class="mata-row two"><label style="grid-column:1/-1"><span>Bonus pecah rekod sekolah (0 = tiada)</span><input type="number" inputmode="numeric" min="0" name="bonus" value="' + esc(t.bonusRekod || 0) + '" required></label></div>' +
      '<label for="god-tetapan" class="lbl">Password God Master</label><input id="god-tetapan" class="fld" type="password" autocomplete="off" value="' + esc(godTetapan) + '" required>' +
      '<button type="submit" class="btn btn-dark mt">Simpan & kira semula</button></form></div>';

    html += kadKod();

    html += '<div class="card"><h2 class="mb-s">Pautan untuk diedarkan</h2><ul class="links">' +
      '<li><span><strong>Ibu bapa</strong><small>' + esc(asas) + '</small></span><button type="button" class="btn btn-ghost btn-sm" data-salin="' + esc(asas) + '">Salin</button></li>' +
      '<li><span><strong>Guru (semua rumah)</strong><small>' + esc(asas + 'guru.html') + '</small></span><button type="button" class="btn btn-ghost btn-sm" data-salin="' + esc(asas + 'guru.html') + '">Salin</button></li>' +
      '<li><span><strong>Admin</strong><small>' + esc(asas + 'admin.html') + '</small></span><button type="button" class="btn btn-ghost btn-sm" data-salin="' + esc(asas + 'admin.html') + '">Salin</button></li>' +
      '<li><span><strong>Kelulusan sijil</strong><small>' + esc(asas + 'lulus.html') + '</small></span><button type="button" class="btn btn-ghost btn-sm" data-salin="' + esc(asas + 'lulus.html') + '">Salin</button></li>' +
      '</ul><p class="note">Password tidak ada dalam pautan. Beri password rumah kepada guru rumah masing-masing secara berasingan.</p></div>';

    if (API.demo) {
      html += '<div class="card"><h2 class="mb-s">Mod contoh</h2><p class="note mb">Perubahan dalam mod contoh hanya disimpan dalam pelayar ini.</p>' +
        '<button type="button" class="btn btn-ghost" id="reset-contoh">Set semula data contoh</button></div>';
    }
    return html;
  }

  // ---------- Peristiwa ----------
  document.addEventListener('click', function (e) {
    var tvb = e.target.closest && e.target.closest('[data-buka-tv]');
    if (tvb) { try { localStorage.setItem('sukan_tv', '1'); } catch (x) { /* abaikan */ } window.open('./#tv', '_blank'); return; }
    var t = e.target.closest('button');
    if (!t) return;
    if (t.hasAttribute('data-tr')) { tekanTirai(t); return; }
    if (t.id === 'admin-keluar') {
      kod = null; edit = null; udKod = ''; UD = null; KOD_LIHAT = null;
      try { sessionStorage.removeItem('sukan_undian'); } catch (x) { /* abaikan */ }
      try { sessionStorage.removeItem(KUNCI_SESI); } catch (x) { /* abaikan */ }
      renderLogin(); return;
    }
    if (t.hasAttribute('data-tab')) { tab = t.getAttribute('data-tab'); edit = null; KOD_LIHAT = null; if (tab === 'tokoh') window.Tokoh.segar(); if (tab === 'sijil' && !sjSibuk) SJ = null; sjKod = null; render(); window.scrollTo(0, 0);
      if (tab === 'bracket') muatPengadil();   // masa & gelanggang setiap perlawanan
      if (tab === 'bracket') muat().then(function () { if (tab === 'bracket' && !brDraf && !Object.keys(brTimer).length) render(); }).catch(function () { /* kekal data tadi */ });   // skor pengadil terkini
      return; }
    if (brKlik(t) || pgaKlik(t)) return;
    if (udKlik(t)) return;
    if (sjKlik(t) || window.Tokoh.klik(t)) return;
    if (t.hasAttribute('data-buang')) { buangGambar(t); return; }
    if (t.hasAttribute('data-gl-segar')) { GALERI_ADM = null; render(); return; }
    if (t.hasAttribute('data-gl-lagi')) { galeriHad += 60; render(); return; }
    if (t.hasAttribute('data-pk')) { penyKat = t.getAttribute('data-pk'); render(); return; }
    if (t.hasAttribute('data-cetak')) { cetak(t.getAttribute('data-cetak')); return; }
    if (t.hasAttribute('data-cetak-semua')) { cetakSemua(); return; }
    if (t.hasAttribute('data-status')) {
      var st = t.getAttribute('data-status');
      API.statusAcara(kod, t.getAttribute('data-no'), st).then(function (r) {
        setFlash('ok', st === 'bersedia' ? 'Peserta dipanggil: semua paparan tunjuk "Sila bersedia".' +
          (r && r.amaran ? ' Amaran dihantar ke ' + r.amaran + ' telefon ibu bapa.' : '') : 'Panggilan bersedia dibatalkan.');
        return muat().then(render);
      }).catch(function (er) { setFlash('bad', er.message); render(); });
      return;
    }
    if (t.hasAttribute('data-mula')) {
      var no = t.getAttribute('data-mula');
      API.statusAcara(kod, no, 'berlangsung').then(function (r) {
        var au = (r && r.autoSedia) || [];
        setFlash('ok', 'Acara ditanda sedang berlangsung.' + (au.length ? ' Auto bersedia: ' + au.map(function (x) { return 'Acara ' + x.no; }).join(', ') +
          (r.amaran ? ' (amaran ke ' + r.amaran + ' telefon).' : '.') : ''));
        return muat().then(render);
      }).catch(function (er) { setFlash('bad', er.message); render(); });
      return;
    }
    if (t.hasAttribute('data-edit')) {
      mulaEdit(t.getAttribute('data-edit')); render();
      var el = $('#ev-' + edit.no); if (el) el.scrollIntoView({ block: 'start' });
      return;
    }
    if (t.id === 'batal-edit') { edit = null; render(); return; }
    if (t.hasAttribute('data-lompat')) {
      var ev = $('#ev-' + t.getAttribute('data-lompat')); if (ev) ev.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (t.hasAttribute('data-padam')) { padam = { no: t.getAttribute('data-padam'), god: '' }; edit = null; render(); var gp = $('#god-padam'); if (gp) gp.focus(); return; }
    if (t.hasAttribute('data-padam-batal')) { padam = null; render(); return; }
    if (t.hasAttribute('data-padam-ya')) {
      if (!padam.god.trim()) { setFlash('bad', 'Masukkan password God Master.'); render(); return; }
      t.disabled = true;
      API.padamKeputusan(kod, padam.no, padam.god).then(function (r) {
        padam = null; setFlash('ok', r.mesej); return muat().then(render);
      }).catch(function (er) { setFlash('bad', er.message); render(); });
      return;
    }
    if (t.classList.contains('nm-pick')) {
      var bb = edit.baris[+t.getAttribute('data-pos')];
      bb.nama = API.norm(bb.nama) === API.norm(t.getAttribute('data-nama')) ? '' : t.getAttribute('data-nama');
      render(); return;
    }
    if (t.classList.contains('hp')) {
      var pos = +t.getAttribute('data-pos'), r = t.getAttribute('data-rumah');
      var b = edit.baris[pos];
      if (b.rumah !== r) b.nama = '';
      b.rumah = b.rumah === r ? '' : r;
      render(); return;
    }
    if (t.hasAttribute('data-sim')) {
      API.simulasiTelegram(t.getAttribute('data-no'), t.getAttribute('data-sim')).then(function () {
        setFlash('ok', t.getAttribute('data-sim') === 'LULUS' ? 'Sir Akmal tekan Lulus: keputusan kini RASMI.' : 'Sir Akmal tekan Gagal: keputusan dikunci, perlu semak semula.');
        return muat().then(render);
      });
      return;
    }
    if (t.hasAttribute('data-kod-emel')) {
      var kotak = t.previousElementSibling, nota = t.parentNode.nextElementSibling;
      if (!kotak.reportValidity()) return;
      t.disabled = true; t.textContent = 'Menghantar…'; nota.textContent = '';
      API.kodEmel(kod, t.getAttribute('data-kod-emel'), kotak.value.trim()).then(function () { nota.className = 'kod-emel-nota'; nota.textContent = '✅ Emel dihantar'; })
        .catch(function (e) { nota.className = 'kod-emel-nota gagal'; nota.textContent = e.message === 'Tindakan tidak dikenali.' ? 'Kod.gs versi baharu belum dipasang dalam Apps Script.' : e.message; })
        .then(function () { t.disabled = false; t.textContent = 'Hantar ke emel'; });
      return;
    }
    if (t.hasAttribute('data-kod-lihat')) {
      // Ubah kad ini sahaja (bukan render penuh) supaya apa yang sedang ditaip tidak hilang
      var tukarKad = function () {
        var borang = $('#kod-form'); if (!borang) return;
        var isi = {}; Array.prototype.forEach.call(borang.elements, function (x) { if (x.name || x.id) isi[x.name || x.id] = x.value; });
        borang.closest('.card').outerHTML = kadKod(); borang = $('#kod-form');
        Object.keys(isi).forEach(function (n) { if (borang.elements[n]) borang.elements[n].value = isi[n]; });
      };
      if (KOD_LIHAT) { KOD_LIHAT = null; tukarKad(); return; }
      t.disabled = true; t.textContent = 'Memuatkan…';
      var kodMinta = kod;
      API.kodLihat(kod).then(function (r) { if (kod === kodMinta) { KOD_LIHAT = r.password || {}; tukarKad(); } }).catch(function (e) {
        setFlash('bad', e.message === 'Tindakan tidak dikenali.' ? 'Kod.gs versi baharu belum dipasang dalam Apps Script.' : e.message);
        if (tab === 'tetapan') render();
      });
      return;
    }
    if (t.hasAttribute('data-salin')) {
      var u = t.getAttribute('data-salin');
      (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () {
        t.textContent = 'Disalin';
      }).catch(function () { window.prompt('Salin pautan ini:', u); });
      return;
    }
    if (t.id === 'reset-contoh') { if (window.confirm('Set semula semua data contoh?')) API.resetContoh(); }
  });
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (edit && el.hasAttribute('data-fld')) {
      var f = el.getAttribute('data-fld');
      if (f === 'god') edit.god = el.value;
      else edit.baris[+el.getAttribute('data-pos')][f] = el.value;
    }
    if (el.id === 'god-perb') godPerb = el.value;
    if (el.id === 'god-padam' && padam) padam.god = el.value;
    if (el.id === 'god-tetapan') godTetapan = el.value;
    if (el.hasAttribute('data-br-god')) brGod = el.value;
    if (el.hasAttribute('data-lg-isi') && el.value !== '') { var li = el.getAttribute('data-lg-isi').split('|'), lb = lgTukar(li[0], li[1], li[2], Number(el.value)); if (lb !== Number(el.value)) el.value = lb; }
    if (el.hasAttribute('data-br-catatan')) {
      var p = el.getAttribute('data-br-catatan').split('|'), a = cariAcara(p[0]), m = a.bracket.perlawanan.filter(function (x) { return x.kod === p[1]; })[0];
      (brEdit[p[0] + p[1]] = brNilai(a, m)).catatan = el.value;
      clearTimeout(brTimer[p[0] + p[1]]);
      brTimer[p[0] + p[1]] = setTimeout(function () { if (m.status !== 'akan') brHantar(p[0], p[1]); }, 1500);
    }
  });
  document.addEventListener('change', function (e) {
    if (e.target.hasAttribute('data-br-acara')) { brPilih(e.target.value); return; }
    if (e.target.hasAttribute('data-br-draf')) { brDraf[+e.target.getAttribute('data-br-draf')] = e.target.value; return; }
    var el = e.target;
    if (edit && el.tagName === 'SELECT' && el.hasAttribute('data-fld')) edit.baris[+el.getAttribute('data-pos')].nama = el.value;
  });
  document.addEventListener('submit', function (e) {
    var f = e.target;
    e.preventDefault();
    if (f.id === 'admin-form') { var k = $('#admin-kod').value.trim().toUpperCase(); if (k) masuk(k); }
    else if (f.id === 'editor') hantarEdit();
    else if (f.id === 'pga-form') {
      var pb = f.querySelector('button'); pb.disabled = true; pb.textContent = 'Menyimpan…';
      muatPengadil({ tindakan: 'kod', kodBaru: pgaTaip.trim() });
    }
    else if (f.id === 'perb-form') {
      var markah = {};
      S.URUTAN_RUMAH.forEach(function (r) { markah[r] = Number(f.elements[r].value); });
      API.perbarisan(kod, godPerb, markah).then(function (r) {
        godPerb = ''; setFlash('ok', r.mesej || 'Disimpan.'); return muat().then(render);
      }).catch(function (er) { setFlash('bad', er.message); render(); });
    } else if (f.id === 'kod-form') {
      var baru = {};
      ['BIRU', 'KUNING', 'MERAH', 'HIJAU', 'UNDIAN'].forEach(function (r) { var v = f.elements[r].value.trim(); if (v) baru[r] = v; });
      var gm = f.elements['god-kod'] ? f.elements['god-kod'].value : $('#god-kod').value;
      API.tetapKod(kod, gm, baru).then(function (r) {
        KOD_STATUS = r.kod || KOD_STATUS;
        if (KOD_LIHAT) S.URUTAN_RUMAH.forEach(function (h) { var id = h.toUpperCase(); if (baru[id]) KOD_LIHAT[id] = baru[id]; });
        setFlash('ok', r.mesej || 'Disimpan.'); render();
      }).catch(function (er) { setFlash('bad', er.message); render(); });
    } else if (f.id === 'sijil-form') {
      API.sijilTetap(kod, $('#god-sijil').value, f.elements.tarikh.value).then(function (r) {
        SJ = r; setFlash('ok', r.mesej); render();
      }).catch(function (er) { setFlash('bad', er.message); render(); });
    } else if (f.id === 'tirai-form') {
      trDraf = borangTirai();
      muatTirai({ tindakan: 'simpan', tetapan: trDraf });
    } else if (f.id === 'info-guru-form') {
      var pak = {};
      S.URUTAN_RUMAH.forEach(function (r) { pak[r] = f.elements['pk' + r].value.trim(); });
      API.infoGuru(kod, { tutupDaftar: f.elements.tutup.value, masaKumpul: f.elements.kumpul.value.trim(), pakaian: pak }).then(function (r) {
        setFlash('ok', r.mesej || 'Disimpan.'); return muat().then(render);
      }).catch(function (er) { setFlash('bad', er.message); render(); });
    } else if (f.id === 'tetapan-form') {
      var n = function (x) { return Number(f.elements[x].value); };
      var t = {
        individu: [n('ind0'), n('ind1'), n('ind2'), n('ind3')],
        berpasukan: [n('ber0'), n('ber1'), n('ber2'), n('ber3')],
        perbarisanPenuh: n('penuh'), hadAcara: n('had'), bonusRekod: n('bonus')
      };
      API.tetapanMata(kod, godTetapan, t).then(function (r) {
        godTetapan = ''; setFlash('ok', r.mesej || 'Disimpan.'); return muat().then(render);
      }).catch(function (er) { setFlash('bad', er.message); render(); });
    }
  });

  // ---------- Mula ----------
  window.Tokoh.pasang({ kod: function () { return kod; }, aktif: function () { return !!kod && tab === 'tokoh'; }, render: function (jenis, teks) { if (teks) setFlash(jenis, teks); render(); },
    markah: function () { return muat(); } });
  if (API.demo) $('#demo-bar').hidden = false;
  if (/^#galeri/.test(location.hash)) tab = 'galeri';
  var simpanan = null;
  try { simpanan = sessionStorage.getItem(KUNCI_SESI); } catch (e) { /* abaikan */ }
  if (simpanan) masuk(simpanan); else renderLogin();
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target && e.target.id === 'ud-kod') { var b = document.querySelector('[data-ud-masuk]'); if (b) b.click(); }
  });
})();
