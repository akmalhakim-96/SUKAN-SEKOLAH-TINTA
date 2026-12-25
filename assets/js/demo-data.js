/* DATA CONTOH SAHAJA — semua nama murid di sini rekaan.
   Digunakan apabila API_URL dalam config.js kosong.
   Data sebenar datang daripada Google Sheet melalui Apps Script. */
(function () {
  'use strict';

  // ---- Penjana nombor rawak tetap (supaya contoh sama setiap kali) ----
  var seed = 2027;
  function rand() {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
  function pick(arr) { return arr[Math.floor(rand() * arr.length)]; }

  var RUMAH = ['BIRU', 'KUNING', 'MERAH', 'HIJAU'];
  var KELAS = {
    A: ['1 EXPLORER', '1 READER', '2 MAKER', '2 DISCOVERER'],
    B: ['3 INVENTOR', '3 DESIGNER', '3 ENGINEER', '4 INNOVATOR', '4 MOTIVATOR', '4 AUTHOR'],
    C: ['5 LEADER', '5 DEVELOPER', '6 PIONEER', '6 RESEARCHER'],
    D: ['1 SCHOLAR', '2 SCIENTIST', '3 INSPIRER', '4 INTEGRITY']
  };
  var NAMA_L = ['ADAM', 'AMMAR', 'ARIF', 'AYDEN', 'FAWWAZ', 'HAMZAH', 'HARRAZ', 'IRFAN', 'ISA', 'KHALEEF', 'MIKAIL', 'NAUFAL', 'QAYYUM', 'RAYYAN', 'SAIF', 'UMAR', 'YUSUF', 'ZAYD'];
  var NAMA_P = ['AFIFA', 'ALEESYA', 'DHIA', 'ELIYA', 'HANA', 'INARA', 'IRDINA', 'LAYLA', 'MARYAM', 'NAILA', 'QAISARA', 'RAIHANA', 'SAFIYYA', 'SOFIA', 'WARDAH', 'ZAHRA'];
  var TENGAH_L = ['AQIL', 'DANISH', 'FARIS', 'HAKIM', 'ILHAN', 'RIZQ', 'ZAHIN'];
  var TENGAH_P = ['AMANI', 'BALQIS', 'IMAN', 'NUR', 'SOFEA', 'ALYA'];
  var BAPA = ['ABDULLAH', 'AZHAR', 'FIRDAUS', 'HAFIZ', 'HISYAM', 'ISMAIL', 'KHAIRUL', 'MAHMUD', 'NAZRI', 'RASHID', 'SHAFIQ', 'YAHYA', 'ZULKIFLI'];

  // ---- Acara contoh (berdasarkan susunan acara balapan 2026) ----
  var senarai = [
    [0, 'Perbarisan Rumah', '', 'TERBUKA', 'perbarisan'],
    [1, '50M', 'L', 'A', 'individu'], [2, '50M', 'P', 'A', 'individu'],
    [3, '80M', 'L', 'A', 'individu'], [4, '80M', 'P', 'A', 'individu'],
    [5, '80M', 'L', 'B', 'individu'], [6, '80M', 'P', 'B', 'individu'],
    [7, '4 x 50M', 'L', 'A', 'berpasukan'], [8, '4 x 50M', 'P', 'A', 'berpasukan'],
    [9, '100M', 'L', 'C', 'individu'], [10, '100M', 'P', 'C', 'individu'],
    [11, '100M', 'L', 'D', 'individu'], [12, '100M', 'P', 'D', 'individu'],
    [13, '100M', 'L', 'B', 'individu'], [14, '100M', 'P', 'B', 'individu'],
    [15, '200M', 'L', 'C', 'individu'], [16, '200M', 'P', 'C', 'individu'],
    [17, '200M', 'L', 'D', 'individu'], [18, '200M', 'P', 'D', 'individu'],
    [19, '4 x 100M', 'L', 'B', 'berpasukan'], [20, '4 x 100M', 'P', 'B', 'berpasukan'],
    [21, '4 x 100M', 'L', 'C', 'berpasukan'], [22, '4 x 100M', 'P', 'C', 'berpasukan']
  ];
  // Pra-acara (kalah mati: separuh akhir, tempat ketiga, akhir) — bracket di bawah
  var praAcara = [[31, 'Futsal', 'L', 'C', 'berpasukan', '07:00', 'berlangsung'], [32, 'Bola Jaring', 'P', 'C', 'berpasukan', '07:00', 'akan'],
    [33, 'Dodgeball', 'L', 'C', 'berpasukan', '08:00', 'akan'], [34, 'Dodgeball', 'P', 'C', 'berpasukan', '08:00', 'akan'],
    [35, 'Futsal', 'L', 'D', 'berpasukan', '09:00', 'akan'], [36, 'Bola Jaring', 'P', 'D', 'berpasukan', '09:00', 'akan'],
    [37, 'Badminton', 'P', 'C', 'berpasukan', '09:00', 'berlangsung', 'LIGA'], [38, 'Catur', 'L', 'C', 'individu', '09:00', 'akan', 'LIGA']];
  function masaKe(i) {
    if (i === 0) return '07:30';
    var min = 8 * 60 + (i - 1) * 10;
    var h = Math.floor(min / 60), m = min % 60;
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }
  var acara = senarai.map(function (a, i) {
    return {
      no: a[0], nama: a[1], jantina: a[2], kategori: a[3], jenis: a[4],
      masa: masaKe(i),
      kuota: a[4] === 'berpasukan' ? 4 : (a[4] === 'individu' ? 2 : 0),
      status: i <= 7 ? 'selesai' : (i === 8 ? 'berlangsung' : (i === 9 || i === 10 ? 'bersedia' : 'akan')),
      keputusan: null
    };
  });
  praAcara.forEach(function (p) {
    acara.push({ no: p[0], nama: p[1], jantina: p[2], kategori: p[3], jenis: p[4], masa: p[5], sesi: 'Pra-acara', tarikh: '13/3/2027', tarikhISO: '2027-03-13', kuota: 6, status: p[6], catatan: p[7] || '', keputusan: null });
  });
  function cariAcara(no) { for (var i = 0; i < acara.length; i++) if (acara[i].no === no) return acara[i]; return null; }

  // ---- Murid contoh yang dinamakan (untuk cubaan carian) ----
  var murid = [
    { nama: 'DANIAL HAKIM BIN FAUZI', kelas: '2 MAKER', kategori: 'A', jantina: 'L', rumah: 'BIRU', keluarga: 'F01', acara: [1, 7] },
    { nama: 'DAMIA HANNA BINTI FAUZI', kelas: '4 AUTHOR', kategori: 'B', jantina: 'P', rumah: 'MERAH', keluarga: 'F01', acara: [6, 14] },
    { nama: 'DARWISY HAKIM BIN FAUZI', kelas: '2 SCIENTIST', kategori: 'D', jantina: 'L', rumah: 'BIRU', keluarga: 'F01', acara: [] },
    { nama: 'ALYA SOFEA BINTI RAZLAN', kelas: '2 DISCOVERER', kategori: 'A', jantina: 'P', rumah: 'KUNING', keluarga: '', acara: [2, 8] },
    { nama: 'ARYAN ZAFRAN BIN KAMAL', kelas: '3 INVENTOR', kategori: 'B', jantina: 'L', rumah: 'KUNING', keluarga: '', acara: [5, 13, 19] },
    { nama: 'IMAN NAQIUDDIN BIN SAIFUL', kelas: '5 LEADER', kategori: 'C', jantina: 'L', rumah: 'HIJAU', keluarga: '', acara: [9, 15, 21] },
    { nama: 'NUR QISTINA BINTI HELMI', kelas: '6 PIONEER', kategori: 'C', jantina: 'P', rumah: 'MERAH', keluarga: '', acara: [10, 16, 22] },
    { nama: 'ZAFIR ILHAN BIN MUSA', kelas: '1 READER', kategori: 'A', jantina: 'L', rumah: 'HIJAU', keluarga: '', acara: [1, 3] },
    { nama: 'AISYAH HUMAIRA BINTI AZMAN', kelas: '1 EXPLORER', kategori: 'A', jantina: 'P', rumah: 'MERAH', keluarga: '', acara: [2, 4] }
  ];

  // ---- Murid rekaan tambahan: 18 setiap rumah ----
  var kat = ['A', 'B', 'C', 'D'];
  RUMAH.forEach(function (r) {
    for (var i = 0; i < 18; i++) {
      var k = kat[i % 4];
      var j = rand() < 0.5 ? 'L' : 'P';
      var nama = j === 'L'
        ? pick(NAMA_L) + ' ' + pick(TENGAH_L) + ' BIN ' + pick(BAPA)
        : pick(NAMA_P) + ' ' + pick(TENGAH_P) + ' BINTI ' + pick(BAPA);
      murid.push({ nama: nama, kelas: pick(KELAS[k]), kategori: k, jantina: j, rumah: r, keluarga: '', acara: [] });
    }
  });

  // ---- Isi penyertaan sehingga (hampir) cukup kuota ----
  acara.forEach(function (a) {
    if (!a.kuota) return;
    RUMAH.forEach(function (r) {
      var ada = murid.filter(function (m) { return m.rumah === r && m.acara.indexOf(a.no) >= 0; }).length;
      var sasaran = (a.no % 5 === 0 && r === 'MERAH') ? a.kuota - 1 : a.kuota; // sengaja tak cukup
      var calon = murid.filter(function (m) {
        return m.rumah === r && String(a.kategori).split(',').indexOf(m.kategori) >= 0 && (a.jantina === 'C' || m.jantina === a.jantina) &&
          m.acara.indexOf(a.no) < 0 && m.keluarga === '' && m.acara.length < 3 && m.nama.indexOf(' ') > 0 && murid.indexOf(m) >= 9;
      });
      while (ada < sasaran && calon.length) {
        var m = calon.splice(Math.floor(rand() * calon.length), 1)[0];
        if (rand() < 0.35) continue; // tinggalkan sebahagian murid tanpa acara
        m.acara.push(a.no); ada++;
      }
    });
  });

  // ---- Keputusan contoh untuk acara yang sudah selesai ----
  var tetapanMata = { individu: [10, 7, 5, 3], berpasukan: [20, 14, 10, 6], perbarisanPenuh: 200, hadAcara: 3 }; // 0 = tiada had
  var susunan = {
    1: [['HIJAU', '8.9s'], ['BIRU', '9.1s'], ['KUNING', '9.3s'], ['MERAH', '9.6s']],
    2: [['KUNING', '9.4s'], ['MERAH', '9.5s'], ['BIRU', '9.8s'], ['HIJAU', '10.1s']],
    3: [['BIRU', '13.2s'], ['HIJAU', '13.4s'], ['MERAH', '13.9s'], ['KUNING', '14.0s']],
    4: [['MERAH', '13.8s'], ['KUNING', '14.1s'], ['HIJAU', '14.3s'], ['BIRU', '14.9s']],
    5: [['KUNING', '11.8s'], ['BIRU', '12.0s'], ['HIJAU', '12.2s'], ['MERAH', '12.5s']],
    6: [['MERAH', '12.1s'], ['HIJAU', '12.6s'], ['KUNING', '12.9s'], ['BIRU', '13.0s']],
    7: [['BIRU', '38.2s'], ['HIJAU', '39.0s'], ['KUNING', '39.4s'], ['MERAH', '40.1s']]
  };
  Object.keys(susunan).forEach(function (no) {
    var a = cariAcara(+no);
    a.status_keputusan = +no === 7 ? 'SEMENTARA' : 'RASMI';
    a.keputusan = susunan[no].map(function (s, i) {
      var peserta = '';
      if (a.jenis === 'individu') {
        var m = murid.filter(function (x) { return x.rumah === s[0] && x.acara.indexOf(a.no) >= 0; })[0];
        peserta = m ? m.nama : '';
      }
      return { kedudukan: i + 1, rumah: s[0], nama: peserta, catatan: s[1] };
    });
    if (+no === 7) a.dihantar = new Date(Date.now() - 6 * 60000).toISOString();
  });
  var perb = cariAcara(0);
  perb.status_keputusan = 'RASMI';
  perb.keputusan = [['BIRU', 182], ['HIJAU', 178], ['MERAH', 171], ['KUNING', 169]].map(function (s, i) {
    return { kedudukan: i + 1, rumah: s[0], nama: '', catatan: s[1] + '/200', markah: s[1] };
  });

  window.SUKAN_DEMO = {
    info: {
      tarikh: null, tarikhISO: null, masa: null, lokasi: null, petaUrl: null, tema: null,
      pakaian: { BIRU: null, KUNING: null, MERAH: null, HIJAU: null },
      ketua: { BIRU: null, KUNING: null, MERAH: null, HIJAU: null },
      // Nama guru REKAAN (sebenar: master list, tab "RUMAH SUKAN 2027")
      guru: {
        BIRU: [{ nama: 'CIKGU CONTOH BIRU', jawatan: 'KETUA/LOGISTIK' }, { nama: 'GURU REKAAN A', jawatan: 'Hadiah & baju' }, { nama: 'GURU REKAAN B', jawatan: '' }],
        KUNING: [{ nama: 'CIKGU CONTOH KUNING', jawatan: 'KETUA' }, { nama: 'GURU REKAAN C', jawatan: '' }],
        MERAH: [{ nama: 'CIKGU CONTOH MERAH', jawatan: 'KETUA' }, { nama: 'GURU REKAAN D', jawatan: '' }, { nama: 'GURU REKAAN E / F', jawatan: '' }],
        HIJAU: [{ nama: 'CIKGU CONTOH HIJAU', jawatan: 'KETUA' }, { nama: 'GURU REKAAN G', jawatan: '' }]
      },
      // Jawatankuasa REKAAN (sebenar: master list, blok "COMMITTEE 2027")
      ajk: [
        { nama: 'Sir Contoh A', jawatan: 'Ketua Penyelaras' },
        { nama: 'Tc Contoh B', jawatan: 'Penolong Ketua 1/Hadiah & baju/Jemputan' },
        { nama: 'Sir Contoh C', jawatan: 'Penolong Ketua 2/Hakim olahraga' },
        { nama: 'Utzh Contoh D', jawatan: 'Setiausaha/Hakim olahraga' },
        { nama: 'Ust Contoh E', jawatan: 'Perbarisan/Logistik' },
        { nama: 'Tc Contoh F', jawatan: 'Teknikal/Statistik' },
        { nama: 'Hal Ehwal Murid', jawatan: 'Makanan & Minuman' }
      ],
      nota: [], penaja: [], sosial: {}, infopack: null, galeri: null, jawatankuasa: null
    },
    tetapanMata: tetapanMata,
    acara: acara,
    peraturan: [
      { tajuk: 'Larian pecut (50M, 80M, 100M, 200M)', isi: ['Contoh: peserta mesti kekal di lorong sendiri hingga tamat.', 'Contoh: dua kali mula salah, peserta dibatalkan.'] },
      { tajuk: 'Lari berganti-ganti (4 x 50M, 4 x 100M)', isi: ['Contoh: baton mesti bertukar dalam zon pertukaran.', 'Contoh: baton yang jatuh mesti dikutip oleh pelari yang menjatuhkannya.'] }
    ],
    // Rekod sekolah contoh (nama rekaan; data sebenar dalam tab REKOD Sheet Admin). arah: RENDAH = masa, TINGGI = jarak/tinggi
    rekod: [
      { no: 3, acara: '80M Lelaki · Kategori A', catatan: '13.4', nama: 'ADAM REKAAN', rumah: 'VOLTRA', tahun: '2026', arah: 'RENDAH' },
      { no: 5, acara: '80M Lelaki · Kategori B', catatan: '12.5', nama: 'IMRAN CONTOH', rumah: 'MECHA', tahun: '2026', arah: 'RENDAH' },
      { no: 1, acara: '50M Lelaki · Kategori A', catatan: '8.7', nama: 'FARIS REKAAN', rumah: 'TECHNO', tahun: '2026', arah: 'RENDAH' },
      { no: null, acara: 'Lompat Jauh Lelaki · Kategori D', catatan: '4.876 m', nama: 'HAKIM CONTOH', rumah: 'CYBORG', tahun: '2026', arah: 'TINGGI' }
    ],
    // Bracket contoh (mentah, seperti tab BRACKET): Futsal sedang berlangsung, Bola Jaring belum mula
    bracket: {
      31: { SF1: { a: 'BIRU', b: 'MERAH', skorA: 3, skorB: 1, status: 'tamat', pemenang: '', catatan: '' },
            SF2: { a: 'KUNING', b: 'HIJAU', skorA: 1, skorB: 1, status: 'live', pemenang: '', catatan: '' } },
      32: { SF1: { a: 'HIJAU', b: 'BIRU', skorA: '', skorB: '', status: 'akan', pemenang: '', catatan: '' },
            SF2: { a: 'MERAH', b: 'KUNING', skorA: '', skorB: '', status: 'akan', pemenang: '', catatan: '' } }
    },
    // Liga contoh (mentah, seperti tab LIGA)
    liga: { 37: { G1: { set: [[21, 15], [21, 18]], status: 'tamat' }, G2: { set: [[18, 21], [21, 12], [16, 21]], status: 'tamat' }, G3: { set: [[21, 17], [12, 9]], status: 'live' } } },
    murid: murid,
    kodGuru: { 'DEMO-BIRU': 'BIRU', 'DEMO-KUNING': 'KUNING', 'DEMO-MERAH': 'MERAH', 'DEMO-HIJAU': 'HIJAU' }
  };
})();
