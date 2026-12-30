/* Olahragawan & Olahragawati (permintaan Sir Akmal): tab dalam web admin + kad untuk Penyelaras Sukan di /lulus.
   3 teratas ikut pingat (keputusan RASMI), dikemas kini sendiri setiap 20 saat. SULIT: tiada apa-apa di web ibu bapa, guru atau TV.
   Aliran: Ketua Hakim pilih + tandatangan (di sini) → Penyelaras Sukan lulus + tandatangan (/lulus) → mata rumah → notifikasi manual. */
(function () {
  'use strict';
  var API = window.SukanAPI, S = window.Sukan, J = window.Sijil, $ = S.$, esc = S.esc;
  var H = null, D = null, ralat = '', memuat = false, pilih = {}, seri = {}, pad = null;
  var HURUF = { MENUNGGU: 'Menunggu Penyelaras Sukan', SAH: 'Disahkan', TOLAK: 'Ditolak' };

  function barisPingat(p) { return '<span class="tk-pingat">' + ['🥇', '🥈', '🥉'].map(function (e, i) { return '<b class="' + (p[i] ? '' : 'kosong') + '"><i aria-hidden="true">' + e + '</i>' + esc(p[i]) + '</b>'; }).join('') + '</span>'; }
  /* Individu di atas (diutamakan dalam kiraan), berpasukan di bawah */
  function pingat(x) {
    if (!x.ind) return barisPingat(x.pingat);
    return '<span class="tk-jenis"><small>Individu</small>' + barisPingat(x.ind) + '<small>Berpasukan</small>' + barisPingat(x.pingat.map(function (n, i) { return n - x.ind[i]; })) + '</span>';
  }
  function capaian(l) {
    return l.length ? '<ul class="tk-acara">' + l.map(function (a) {
      return '<li><b class="lulus-no lulus-no-' + esc(a.kedudukan) + '">' + esc(a.kedudukan) + '</b><span><strong>' + esc(S.tajukAcara({ no: a.no, nama: a.acara, jantina: a.jantina, kategori: a.kategori })) + '</strong><small><span>' + esc(S.katNama(a.kategori)) + '</span> · <span>' + (a.individu ? 'Individu' : 'Berpasukan') + '</span>' +
        (a.catatan && a.individu ? ' · <span data-asal>' + esc(a.catatan) + '</span>' : '') + (a.rekod ? ' · <span>🏅 Rekod baharu sekolah</span>' : '') + '</small></span></li>';
    }).join('') + '</ul>' : '';
  }
  function siapa(x) {
    var h = S.rumah(x.rumah);
    return '<span class="tk-siapa"><strong data-asal>' + esc(J.namaOrang(x.nama)) + '</strong><small><img src="' + h.logo + '" alt=""><span data-asal>' + esc(x.kelas) + '</span> · <span>' + esc(h.permata) + '</span></small></span>';
  }
  function ttd(o, jawatan) {
    return o ? '<div class="tk-ttd"><svg viewBox="0 0 400 130" role="img" aria-label="Tandatangan"><path d="' + esc(o.ttd) + '"/></svg><strong data-asal>' + esc(o.nama) + '</strong><span>' + jawatan + '</span></div>' : '';
  }
  /* Kad murid yang sudah dipilih (admin dan /lulus) */
  function kad(x, penuh) {
    return '<div class="tk-pilihan" style="' + S.hv(x.rumah) + '"><p class="tk-gelar">' + esc(x.tajuk) + '</p><div class="tk-kepala">' + siapa(x) + pingat(x) + '</div>' + capaian(x.acara || []) +
      (x.berubah ? '<p class="flash flash-bad">Kiraan pingat sudah berubah sejak murid ini dipilih.</p>' : '') +
      '<div class="tk-dua">' + ttd(x.pilihOleh, 'Ketua Hakim') + (penuh ? ttd(x.sahOleh, 'Penyelaras Sukan') : '') + '</div></div>';
  }

  function muat(senyap) {
    if (memuat) return Promise.resolve();
    memuat = true;
    return API.tokohAdmin(H.kod()).then(function (r) { D = r; ralat = ''; }).catch(function (e) {
      ralat = e.message === 'Tindakan tidak dikenali.' ? 'Bahagian ini sedang dipasang. Cuba lagi dalam 10 minit.' : e.message;
      if (senyap && D) ralat = '';
    }).then(function () { memuat = false; if (H.aktif() && !dialogBuka()) H.render(); });
  }
  function dialogBuka() { var d = $('#tk-dialog'); return !!d && d.open; }
  function pilihanBagi(id) { return D.pilihan.filter(function (x) { return x.id === id; })[0]; }
  function terbuka(g) { var p = pilihanBagi(g.id); return !p || p.st !== 'SAH'; }
  function calonDipilih(g) { return g.calon.filter(function (c) { return c.id === pilih[g.id]; })[0]; }

  function view() {
    if (!D) { if (!memuat && !ralat) muat(); return '<div class="card"><h2 class="mb-s">Olahragawan & Olahragawati</h2><p class="empty">' + esc(ralat || 'Memuatkan…') + '</p>' + (ralat ? '<button type="button" class="btn btn-ghost btn-sm" data-tk="segar">Cuba lagi</button>' : '') + '</div>'; }
    var baki = D.jumlahAcara - D.rasmi, dipilih = D.kumpulan.filter(function (g) { return terbuka(g) && calonDipilih(g); }).length;
    var html = '<div class="card"><div class="card-head"><h2>Olahragawan & Olahragawati</h2><button type="button" class="btn btn-ghost btn-sm" data-tk="segar">Muat semula</button></div>' +
      '<p class="note">Sulit: tidak dipapar di web ibu bapa, guru, TV atau Telegram.</p>' +
      '<div class="tk-maju" role="img" aria-label="Kemajuan keputusan rasmi"><i style="width:' + (D.jumlahAcara ? Math.round(D.rasmi / D.jumlahAcara * 100) : 0) + '%"></i></div>' +
      '<p class="note"><span>' + D.rasmi + ' daripada ' + D.jumlahAcara + ' acara sudah RASMI</span>. <span>' + (baki ? 'Senarai masih boleh berubah.' : 'Kiraan sudah muktamad.') + '</span></p>' +
      (D.tiada.length ? '<p class="flash flash-bad"><span>Nama ini tiada dalam master list, jadi pingatnya belum dikira:</span> <span data-asal>' + esc(D.tiada.join(', ')) + '</span></p>' : '') + '</div>';
    D.pilihan.filter(function (p) { return !D.kumpulan.some(function (g) { return g.id === p.id; }); }).forEach(function (p) { html += '<div class="card">' + status(p) + '</div>'; });
    html += '<div class="tk-grid">' + D.kumpulan.map(function (g) {
      var p = pilihanBagi(g.id), buka = terbuka(g), semua = seri[g.id], l = semua ? g.calon : g.calon.slice(0, 3), lebih = g.calon.length - 3;
      return '<section class="card tk-kumpulan"><h2>' + esc(g.tajuk) + '</h2>' + (p ? status(p) : '') +
        (g.calon.length ? '<ol class="tk-calon">' + l.map(function (c) {
          var on = pilih[g.id] === c.id;
          return '<li class="' + (on && buka ? 'dipilih' : '') + '" style="' + S.hv(c.rumah) + '"><label><b class="lulus-no lulus-no-' + esc(c.tempat) + '">' + esc(c.tempat) + '</b>' + siapa(c) + pingat(c) +
            (buka ? '<input type="radio" name="tk-' + g.id + '" data-tk-calon="' + g.id + '" value="' + esc(c.id) + '"' + (on ? ' checked' : '') + '>' : '') + '</label>' + capaian(c.acara) + '</li>';
        }).join('') + '</ol>' + (lebih > 0 ? '<button type="button" class="btn btn-ghost btn-sm" data-tk="seri" data-id="' + g.id + '">' + (semua ? 'Tunjuk 3 sahaja' : 'Tunjuk ' + lebih + ' lagi yang seri') + '</button>' : '')
          : '<p class="placeholder">Belum ada pingat. Senarai keluar selepas keputusan pertama RASMI.</p>') + '</section>';
    }).join('') + '</div>';
    if (dipilih) html += '<div class="lulus-bar"><div class="actions"><button type="button" class="btn btn-dark" data-tk="sahkan">Sahkan pilihan & tandatangan (' + dipilih + ')</button></div></div>';
    return html + '<div class="card"><h2 class="mb-s">Cara kiraan</h2><p class="note">Pingat individu diutamakan: emas dahulu, kemudian perak, kemudian gangsa. Selepas itu pingat berpasukan (setiap ahli dapat satu pingat). Jika masih seri: rekod sekolah yang dipecahkan.</p>' +
      '<p class="note">Setiap pemenang yang disahkan menambah ' + esc(D.mata) + ' mata kepada rumahnya. Orang ramai akan nampak jumlah mata rumah bertambah, tetapi bukan nama atau sebabnya.</p></div>';
  }
  function status(p) {
    var cip = '<span class="pill ' + ({ SAH: 'pill-ok', TOLAK: 'pill-bad' }[p.st] || 'pill-sementara') + '">' + HURUF[p.st] + '</span>', h = '<div class="tk-status">' + cip;
    if (p.st === 'TOLAK') return h + '<p><b data-asal>' + esc(J.namaOrang(p.nama)) + '</b></p><p class="sj-sebab">Sebab: <span data-asal>' + esc(p.sebab) + '</span></p><p class="note">Pilih semula di bawah.</p></div>';
    h += kad(p, true);
    if (p.st === 'MENUNGGU') return h + '<p class="note">Penyelaras Sukan meluluskan di halaman kelulusan (/lulus). Sebelum itu, pilihan masih boleh ditukar di bawah.</p></div>';
    return h + (p.notis ? '<p class="note">✓ <span>Notifikasi dihantar ' + esc(new Date(p.notis.t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })) + '</span> · <span>' + esc(p.notis.bil) + ' telefon</span></p>' : '<p class="note">Ibu bapa belum dimaklumkan.</p>') +
      '<div class="actions"><button type="button" class="btn ' + (p.notis ? 'btn-ghost' : 'btn-dark') + '" data-tk="notis" data-id="' + p.id + '">' + (p.notis ? 'Hantar semula notifikasi' : 'Hantar notifikasi kepada ibu bapa') + '</button>' +
      '<button type="button" class="btn btn-ghost" data-tk="batal" data-id="' + p.id + '">Batalkan pilihan</button></div></div>';
  }

  // ---------- Tandatangan ----------
  function Pad(k) {
    var garis = [], tekan = false, c = k.getContext('2d');
    function laluan(jarak) {
      return garis.map(function (g) {
        var l = null, o = '';
        g.forEach(function (p, i) { if (l && i < g.length - 1 && Math.abs(p[0] - l[0]) + Math.abs(p[1] - l[1]) < jarak) return; o += (l ? 'L' : 'M') + p[0] + ' ' + p[1]; l = p; });
        return g.length === 1 ? o + 'L' + g[0][0] + ' ' + g[0][1] : o;
      }).join('');
    }
    function lukis() { c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 400, 130); c.strokeStyle = '#12235A'; c.lineWidth = 3.5; c.lineCap = c.lineJoin = 'round'; if (garis.length) c.stroke(new Path2D(laluan(1))); }
    function titik(e) { var b = k.getBoundingClientRect(), had = function (v, m) { return Math.max(0, Math.min(m, Math.round(v))); }; return [had((e.clientX - b.left) / b.width * 400, 400), had((e.clientY - b.top) / b.height * 130, 130)]; }
    k.addEventListener('pointerdown', function (e) { e.preventDefault(); tekan = true; try { k.setPointerCapture(e.pointerId); } catch (x) { /* abaikan */ } garis.push([titik(e)]); lukis(); });
    k.addEventListener('pointermove', function (e) { if (tekan) { garis[garis.length - 1].push(titik(e)); lukis(); } });
    ['pointerup', 'pointercancel'].forEach(function (n) { k.addEventListener(n, function () { tekan = false; }); });
    return { padam: function () { garis = []; lukis(); }, nilai: function () { var j = 3, l; do { l = laluan(j); j += 2; } while (l.length > 6000 && j < 40); return l.length < 60 ? '' : l; } };
  }

  // ---------- Popup ----------
  function popup(isi) { var d = $('#tk-dialog'); d.innerHTML = isi + '<p id="tk-ralat" class="sj-sebab" role="alert"></p>'; if (!d.open) d.showModal(); return d; }
  function popSahkan() {
    var l = D.kumpulan.filter(function (g) { return terbuka(g) && calonDipilih(g); }), baki = D.jumlahAcara - D.rasmi;
    var d = popup('<h2 class="mb-s">Sahkan pilihan ini?</h2><ul class="tk-ringkas">' + l.map(function (g) { var c = calonDipilih(g); return '<li><small>' + esc(g.tajuk) + '</small><strong data-asal>' + esc(J.namaOrang(c.nama)) + '</strong>' + pingat(c) + '</li>'; }).join('') + '</ul>' +
      (baki ? '<p class="flash flash-bad">' + baki + ' acara belum RASMI. Kedudukan masih boleh berubah.</p>' : '') +
      (D.pelulus.KOKURIKULUM ? '' : '<p class="flash flash-bad">Ketua Hakim belum menetapkan password dan nama di halaman kelulusan.</p>') +
      '<p class="lbl">Tandatangan Ketua Hakim</p><canvas class="ttd-kotak" width="800" height="260" aria-label="Kotak tandatangan"></canvas>' +
      '<label for="tk-kata" class="lbl">Password Ketua Hakim (sama seperti di halaman kelulusan)</label><input id="tk-kata" class="fld" type="password" autocomplete="off">' +
      '<div class="actions"><button type="button" class="btn btn-dark" data-tk="hantar-pilih">Sahkan</button><button type="button" class="btn btn-ghost" data-tk="padam-ttd">Padam tandatangan</button><button type="button" class="btn btn-ghost" data-tk="tutup">Batal</button></div>');
    pad = Pad($('canvas', d));
  }
  function popBatal(id) {
    popup('<h2 class="mb-s">Batalkan pilihan ini?</h2><p class="note">Mata rumah ditarik balik dan kedua-dua tandatangan perlu dibuat semula.</p>' + (pilihanBagi(id).notis ? '<p class="flash flash-bad">Ibu bapa sudah menerima notifikasi.</p>' : '') +
      '<label for="tk-god" class="lbl">Password God Master</label><input id="tk-god" class="fld" type="password" autocomplete="off">' +
      '<div class="actions"><button type="button" class="btn btn-tolak" data-tk="hantar-batal" data-id="' + id + '">Batalkan pilihan</button><button type="button" class="btn btn-ghost" data-tk="tutup">Kembali</button></div>');
  }
  function popNotis(id) {
    var p = pilihanBagi(id);
    popup('<h2 class="mb-s">Hantar notifikasi sekarang?</h2><p class="note">Hanya telefon yang mengikuti murid ini akan menerima mesej. Ia tidak boleh ditarik balik.</p><ul class="tk-ringkas"><li><small>' + esc(p.tajuk) + '</small><strong data-asal>' + esc(J.namaOrang(p.nama)) + '</strong></li></ul>' +
      '<div class="actions"><button type="button" class="btn btn-dark" data-tk="hantar-notis" data-id="' + id + '">Ya, hantar</button><button type="button" class="btn btn-ghost" data-tk="tutup">Batal</button></div>');
  }
  function hantar(b, janji, selepas) {
    var asal = b.textContent; b.disabled = true; b.textContent = 'Sebentar…';
    janji.then(function (r) { D = r; if (selepas) selepas(); $('#tk-dialog').close(); H.markah().catch(function () { /* data tadi kekal */ }).then(function () { if (H.aktif()) H.render('ok', r.mesej); }); })
      .catch(function (e) { b.disabled = false; b.textContent = asal; var el = $('#tk-ralat'); if (el) el.textContent = e.message; });
  }
  function klik(b) {
    var a = b.getAttribute('data-tk'); if (!a) return false;
    var id = b.getAttribute('data-id'), el = $('#tk-ralat');
    if (a === 'segar') { D = null; ralat = ''; H.render(); }
    else if (a === 'seri') { seri[id] = !seri[id]; H.render(); }
    else if (a === 'sahkan') popSahkan();
    else if (a === 'batal') popBatal(id);
    else if (a === 'notis') popNotis(id);
    else if (a === 'tutup') $('#tk-dialog').close();
    else if (a === 'padam-ttd') pad.padam();
    else if (a === 'hantar-pilih') {
      var t = pad.nilai(), kata = $('#tk-kata').value, p = {};
      if (!t) { el.textContent = 'Kotak tandatangan masih kosong.'; return true; }
      if (!kata) { el.textContent = 'Isi password dahulu.'; $('#tk-kata').focus(); return true; }
      D.kumpulan.forEach(function (g) { if (terbuka(g) && calonDipilih(g)) p[g.id] = pilih[g.id]; });
      hantar(b, API.tokohPilih(H.kod(), kata, p, t), function () { pilih = {}; });
    } else if (a === 'hantar-batal') {
      if (!$('#tk-god').value) { $('#tk-god').focus(); return true; }
      hantar(b, API.tokohBatal(H.kod(), $('#tk-god').value, id));
    } else if (a === 'hantar-notis') hantar(b, API.tokohNotis(H.kod(), id, !!pilihanBagi(id).notis));
    return true;
  }
  function pasang(h) {
    H = h;
    document.addEventListener('change', function (e) { var g = e.target.getAttribute && e.target.getAttribute('data-tk-calon'); if (g) { pilih[g] = e.target.value; H.render(); } });
    setInterval(function () { if (H.aktif() && !document.hidden && !dialogBuka()) muat(true); }, 20000);
  }
  window.Tokoh = { pasang: pasang, view: view, klik: klik, kad: kad, segar: function () { D = null; ralat = ''; pilih = {}; seri = {}; } };
})();
