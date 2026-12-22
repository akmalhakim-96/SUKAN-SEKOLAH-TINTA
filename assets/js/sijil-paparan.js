/* sijil?s=<token>: dibuka oleh kod QR (pengesahan) dan butang "Claim sijil". Data terus dari pelayan,
   jadi sijil yang diubah suai akan menunjukkan butiran sebenar di sini. */
(function () {
  'use strict';
  var API = window.SukanAPI, S = window.Sukan, J = window.Sijil, $ = S.$, esc = S.esc;
  var t = (/[?&]s=([a-f0-9]+)/.exec(location.search) || [])[1] || '', D = null;
  var SEBAB = {
    belum: ['Sijil belum diluluskan', 'Sijil ini masih menunggu kelulusan sekolah. Cuba lagi kemudian.'],
    batal: ['Sijil dibatalkan', 'Sijil ini sudah dibatalkan atau diganti dengan sijil baharu. Cari nama murid untuk sijil terkini.'],
    tiada: ['Sijil tidak sah', 'Tiada rekod sijil ini dalam sistem Sekolah Tinta.']
  };
  function salah(tajuk, isi) {
    $('#sijil-app').innerHTML = '<div class="sj-status sj-tidak" role="alert"><span aria-hidden="true">✕</span><div><h1>' + esc(tajuk) + '</h1><p>' + esc(isi) + '</p></div></div>' +
      '<a class="btn btn-dark sj-penuh" href="./#cari">Cari nama anak</a>';
  }
  function papar() {
    var s = D.sijil, r = J.RUMAH[s.rumah] || ['', '', '', 'sapphire'];
    var baris = function (a, b) { return b ? '<div><dt>' + a + '</dt><dd>' + esc(b) + '</dd></div>' : ''; };
    $('#sijil-app').innerHTML = '<div class="sj-status sj-sah" role="status"><span aria-hidden="true">✓</span><div><h1>Sijil sah</h1><p>Disahkan oleh Sekolah Tinta · ' + esc(s.kod) + '</p></div></div>' +
      '<canvas id="sj-kanvas" class="sj-kanvas" role="img" aria-label="Sijil ' + esc(J.namaOrang(s.nama)) + '"></canvas>' +
      '<button type="button" class="btn btn-dark sj-penuh" id="sj-pdf">Muat turun PDF</button><p id="sj-mesej" class="note" role="status"></p>' +
      '<dl class="sj-butir">' + baris('Nama', J.namaOrang(s.nama)) + baris('Kelas', s.kelas) + baris('Rumah', r[0]) +
      baris('Acara', J.namaAcara(s) + ', ' + J.kategori(s.kategori)) + baris('Kedudukan', J.TEMPAT[s.kedudukan]) +
      baris('Diluluskan oleh', [D.pelulus.PENYELARAS.nama, D.pelulus.PRINCIPAL.nama].filter(Boolean).join(' & ')) + '</dl>';
    J.siap().then(function () { J.lukis($('#sj-kanvas'), s, D.pelulus, 2); }).catch(function (e) { $('#sj-mesej').textContent = e.message; });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('#sj-pdf');
    if (!b) return;
    b.disabled = true; b.textContent = 'Menyediakan PDF…'; $('#sj-mesej').textContent = '';
    J.pdf([D.sijil], D.pelulus).then(function (f) { return J.simpan(f, J.namaFail(D.sijil)); })
      .catch(function (er) { $('#sj-mesej').textContent = 'PDF gagal disediakan: ' + er.message; })
      .then(function () { b.disabled = false; b.textContent = 'Muat turun PDF'; });
  });
  if (!t) salah.apply(null, SEBAB.tiada);
  else API.sijil(t).then(function (d) { if (!d.sah) { salah.apply(null, SEBAB[d.sebab] || SEBAB.tiada); return; } D = d; papar(); })
    .catch(function (e) { salah('Tidak dapat disemak', 'Sijil tidak dapat disemak sekarang. Semak internet dan cuba lagi. ' + e.message); });
})();
