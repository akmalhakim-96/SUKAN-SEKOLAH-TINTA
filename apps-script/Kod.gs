/**
 * HARI SUKAN 2027 · SEKOLAH TINTA (THE 4 JEWELS)
 * Apps Script untuk Sheet Admin.
 *
 * Tampal fail ini dalam: Sheet Admin > Sambungan (Extensions) > Apps Script.
 * Langkah pemasangan penuh: apps-script/README.md
 *
 * TIADA rahsia dalam fail ini. Password rumah, kod admin, God Master, token Telegram
 * dan ID Sheet disimpan dalam Tetapan projek > Script Properties.
 *
 * Kandungan:
 *   1. Tetapan & pembantu
 *   2. Bacaan data (tetapan, senarai acara, master list, keputusan)
 *   3. Padanan nama
 *   4. Semakan penyertaan (Sheet rumah → SEMUA PESERTA, SEMAKAN PENYERTAAN)
 *   5. Selaras SENARAI ACARA → Sheet rumah
 *   6. API web (doGet / doPost)
 *   7. Keputusan, kelulusan & auto RASMI
 *   8. Telegram
 *   9. Pemasangan, menu & trigger
 *  10. Amaran ibu bapa (pilihan, Web Push)
 *  11. Sijil pencapaian (kelulusan Penyelaras Sukan & Principal)
 *  12. Olahragawan & Olahragawati
 */

// =====================================================================
// 1. TETAPAN & PEMBANTU
// =====================================================================
const TZ = 'Asia/Kuala_Lumpur';
const RUMAH = ['BIRU', 'KUNING', 'MERAH', 'HIJAU'];
const PERMATA = { BIRU: 'SAPPHIRE', KUNING: 'TOPAZ', MERAH: 'RUBY', HIJAU: 'EMERALD' };
const TAB = {
  MARKAH: 'MARKAH', SENARAI: 'SENARAI ACARA', TETAPAN: 'TETAPAN', INFO: 'INFO',
  PERATURAN: 'PERATURAN', REKOD: 'REKOD', KEPUTUSAN: 'KEPUTUSAN', PESERTA: 'SEMUA PESERTA',
  CETAK: 'CETAK BORANG', SEMAKAN: 'SEMAKAN PENYERTAAN', LOG_TUKAR: 'LOG PERTUKARAN', LOG: 'LOG'
};
const TAB_RUMAH_TETAP = ['PANDUAN', 'ACARA'];      // tab dalam Sheet rumah yang bukan tab acara
const BARIS_MULA = 8, BARIS_AKHIR = 27;            // baris peserta dalam tab acara rumah
const PANDUAN_MULA = 15;                           // baris pertama jadual acara dalam PANDUAN rumah
const WARNA_SESI = { 'Hari Sukan': '#546E7A', 'Acara padang': '#8D6E63', 'Pra-acara': '#7E57C2' };
const JAN_PENUH = { L: 'LELAKI', P: 'PEREMPUAN', C: 'CAMPURAN' };
const JAN_AWAM = { L: 'Lelaki', P: 'Perempuan', C: 'Campuran' };
// Status yang bermaksud murid sudah dikenal pasti dan dikira sebagai peserta
// ("Melebihi had" TIDAK dikira: nama itu ditolak)
const DIKIRA = /^(Sah|Dibetulkan)/;
const SAH = DIKIRA;
const MERAH_RE = /^(Tiada|Tidak|Melebihi|Rumah)/;

function prop_(k) { return String(PropertiesService.getScriptProperties().getProperty(k) || '').trim(); }
function setProp_(k, v) { PropertiesService.getScriptProperties().setProperty(k, String(v)); }
function buangProp_(k) { PropertiesService.getScriptProperties().deleteProperty(k); }

/** Ralat yang mesejnya boleh ditunjuk kepada pengguna web. */
function ralat_(m) { const e = new Error(m); e.pengguna = true; return e; }

function bersih_(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().toUpperCase(); }
function sama_(a, b) {
  const x = String(a == null ? '' : a).trim(), y = String(b == null ? '' : b).trim();
  return x !== '' && x.toUpperCase() === y.toUpperCase();
}
function esc_(s) { return String(s == null ? '' : s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }
function jam_(d) { return Utilities.formatDate(d, TZ, 'HH:mm'); }
function dua_(n) { return ('0' + n).slice(-2); }

let _admin = null, _master = null;
const _rumahSS = {};

function admin_() {
  if (_admin) return _admin;
  const id = prop_('ADMIN_ID');
  _admin = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  if (!_admin) throw new Error('ADMIN_ID belum ditetapkan. Jalankan pasang() daripada editor Apps Script Sheet Admin.');
  return _admin;
}
function tab_(nama) {
  const sh = admin_().getSheetByName(nama);
  if (!sh) throw new Error('Tab "' + nama + '" tiada dalam Sheet Admin.');
  return sh;
}
function rumahSS_(r) {
  if (_rumahSS[r]) return _rumahSS[r];
  const id = prop_('SHEET_' + r);
  if (!id) throw ralat_('SHEET_' + r + ' belum ditetapkan dalam Script Properties.');
  _rumahSS[r] = SpreadsheetApp.openById(id);
  return _rumahSS[r];
}
/** Kunci untuk keputusan & Telegram (berasingan daripada kunci semakan nama). */
function kunciKeputusan_() {
  let l = null;
  try { l = LockService.getDocumentLock(); } catch (e) { l = null; }
  return l || LockService.getScriptLock();
}
function log_(siapa, tindakan, butiran) {
  try { tab_(TAB.LOG).appendRow([new Date(), siapa, tindakan, butiran || '']); } catch (e) { console.error(e); }
}
function buangCache_() { CacheService.getScriptCache().removeAll(['awam', 'penuh', 'indeks']); }

// =====================================================================
// 2. BACAAN DATA
// =====================================================================
function tetapan_() {
  const sh = tab_(TAB.TETAPAN);
  const v = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues() : [];
  const m = {};
  v.forEach(r => { if (r[0] !== '') m[bersih_(r[0])] = r[1]; });
  const n = (k, d) => (m[k] === '' || m[k] == null || isNaN(Number(m[k]))) ? d : Number(m[k]);
  return {
    individu: [1, 2, 3, 4].map(i => n('MATA INDIVIDU ' + i, 0)),
    berpasukan: [1, 2, 3, 4].map(i => n('MATA BERPASUKAN ' + i, 0)),
    perbarisanPenuh: n('PERBARISAN MARKAH PENUH', 200),
    hadAcara: n('HAD ACARA SETIAP MURID', 0),
    bonusRekod: Math.max(0, n('BONUS PECAH REKOD', 0)),   // mata tambahan rumah yang pecah rekod sekolah (0 = tiada)
    mataTokoh: Math.max(0, n('MATA OLAHRAGAWAN', 10)),   // mata rumah bagi setiap Olahragawan / Olahragawati yang disahkan
    tokohPeringkat: /^(YA|YES|1|ON)$/i.test(String(m['OLAHRAGAWAN IKUT PERINGKAT'] == null ? '' : m['OLAHRAGAWAN IKUT PERINGKAT']).trim()),   // YA = rendah & menengah berasingan
    autoMinit: n('AUTO RASMI (MINIT)', 30),
    autoSedia: Math.max(0, Math.min(5, n('AUTO SEDIA (ACARA)', 1))),
    padanan: n('PADANAN NAMA AUTO (%)', 90) / 100,
    // Sijil dirilis → rekod kokurikulum.sekolahtinta.my. Tulis TIDAK untuk tutup.
    rekodPajsk: !/^(TIDAK|NO|0|TUTUP|OFF)$/i.test(String(m['REKOD KOKURIKULUM'] == null ? '' : m['REKOD KOKURIKULUM']).trim()),
    // Ibu bapa boleh hantar gambar ke galeri (disemak dahulu di Telegram). Tulis TIDAK untuk tutup.
    kongsiGambar: !/^(TIDAK|NO|0|TUTUP|OFF)$/i.test(String(m['KONGSI GAMBAR IBU BAPA'] == null ? '' : m['KONGSI GAMBAR IBU BAPA']).trim()),
    // Lalai (keputusan Sir Akmal): gambar ibu bapa TERUS masuk galeri; Telegram ada butang Buang.
    // Tulis YA untuk semak dahulu (Papar / Buang) sebelum keluar.
    semakGambar: /^(YA|YES|1|ON)$/i.test(String(m['SEMAK GAMBAR IBU BAPA'] == null ? '' : m['SEMAK GAMBAR IBU BAPA']).trim())
  };
}

/** Masa daripada nilai paparan sel, cth. "08:00", "8:00 PG", "2:30 PTG", "2:30 PM" → "HH:mm". */
function masaDari_(s) {
  const t = String(s || '').trim().toUpperCase();
  const m = t.match(/(\d{1,2})[:.](\d{2})/);
  if (!m) return '';
  let h = Number(m[1]);
  if (/(PM|PTG|PETANG|MALAM)/.test(t) && h < 12) h += 12;
  if (/(AM|PG|PAGI)/.test(t) && h === 12) h = 0;
  return dua_(h) + ':' + m[2];
}

/** Tarikh acara (lajur TARIKH) → 'yyyy-MM-dd'. Terima sel tarikh, 13/3/2027, 2027-03-13 atau "13 Mac 2027". */
const BULAN_MS = { JAN: 1, FEB: 2, MAC: 3, MAR: 3, APR: 4, MEI: 5, MAY: 5, JUN: 6, JUL: 7, OGO: 8, AUG: 8, SEP: 9, OKT: 10, OCT: 10, NOV: 11, DIS: 12, DEC: 12 };
function tarikhDari_(raw, papar) {
  // Sheet berlokasi US menukar "04/02/2027" kepada 2 April. Ikut apa yang tertulis pada sel (hari/bulan/tahun).
  const dmy = String(papar || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmy && Number(dmy[1]) <= 31 && Number(dmy[2]) <= 12) return dmy[3] + '-' + dua_(Number(dmy[2])) + '-' + dua_(Number(dmy[1]));
  if (raw instanceof Date && !isNaN(raw)) return Utilities.formatDate(raw, admin_().getSpreadsheetTimeZone(), 'yyyy-MM-dd');
  const t = String(papar || raw || '').trim().toUpperCase();
  let m = t.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return m[1] + '-' + dua_(Number(m[2])) + '-' + dua_(Number(m[3]));
  m = t.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/);
  if (m) return (m[3].length === 2 ? '20' + m[3] : m[3]) + '-' + dua_(Number(m[2])) + '-' + dua_(Number(m[1]));
  m = t.match(/(\d{1,2})\s+([A-Z]{3})[A-Z]*\s+(\d{4})/);
  if (m && BULAN_MS[m[2]]) return m[3] + '-' + dua_(BULAN_MS[m[2]]) + '-' + dua_(Number(m[1]));
  return '';
}

function senaraiAcara_() {
  const sh = tab_(TAB.SENARAI);
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  const lebar = Math.max(11, sh.getLastColumn());
  const rg = sh.getRange(2, 1, n, lebar);
  const v = rg.getValues(), d = rg.getDisplayValues();
  // Lajur TEMPAT / LOKASI (pilihan, cari ikut tajuk): tempat acara dipapar di web
  const tajuk = sh.getRange(1, 1, 1, lebar).getValues()[0].map(x => String(x).trim().toUpperCase());
  const cTempat = tajuk.findIndex(x => /^(TEMPAT|LOKASI)/.test(x));
  const out = [];
  v.forEach((r, i) => {
    if (r[0] === '' || r[1] === '' || isNaN(Number(r[0]))) return;
    // JENIS "tanpa mata" (cth. 8 x 50M ibu bapa & guru): dikendalikan seperti berpasukan, tidak dikira mata rumah,
    // nama peserta tidak disemak dengan master list murid.
    const jenis = String(r[4]).trim().toLowerCase(), tanpaMata = jenis === 'tanpa mata';
    out.push({
      no: Number(r[0]), nama: String(r[1]).replace(/\s+/g, ' ').trim(), jantina: bersih_(r[2]),   // nama acara: ejaan asal (cth. "4 x 100M")
      kategori: bersih_(r[3]).replace(/\s+/g, ''), jenis: tanpaMata ? 'berpasukan' : jenis, tanpaMata: tanpaMata,
      kuota: Number(r[5]) || 0, sesi: String(r[6]).trim(), tarikh: String(d[i][7]).trim(),
      tarikhISO: tarikhDari_(r[7], d[i][7]), masa: masaDari_(d[i][8]), status: String(r[9]).trim().toLowerCase() || 'akan',
      catatan: String(r[10]).trim(), tempat: cTempat >= 0 ? String(d[i][cTempat]).trim() : '', baris: i + 2
    });
  });
  return out;
}
function petaAcara_(acara) { const p = {}; acara.forEach(a => { p[a.no] = a; }); return p; }
function katSenarai_(k) { return String(k || '').split(',').map(x => x.trim()).filter(Boolean); }
/** Label pendek untuk Sheet: "50M LELAKI (A)". */
function tajuk_(a) { return (a.nama + ' ' + (JAN_PENUH[a.jantina] || '')).trim() + (a.kategori && a.kategori !== 'TERBUKA' ? ' (' + a.kategori + ')' : ''); }
/** Label untuk ibu bapa: "80M Perempuan · Kategori B". */
function tajukAwam_(a) {
  const k = katSenarai_(a.kategori).filter(x => x !== 'TERBUKA').map(x => x === 'LT' ? 'LT' : 'Kategori ' + x).join(' & ');
  return (a.nama + ' ' + (JAN_AWAM[a.jantina] || '')).trim() + (k ? ' · ' + k : '');
}
function namaTab_(a) { return dua_(a.no) + ' ' + a.nama + ' ' + a.jantina + ' ' + a.kategori; }

function kategoriDari_(s) {
  s = bersih_(s);
  const m = s.match(/KATEGORI\s*([A-D])\b/);
  if (m) return m[1];
  if (/^LT\b/.test(s)) return 'LT';
  if (/^[A-D]$/.test(s)) return s;
  if (/Y\s*1\s*-\s*2/.test(s)) return 'A';
  if (/Y\s*3\s*-\s*4/.test(s)) return 'B';
  if (/Y\s*5\s*-\s*6/.test(s)) return 'C';   // keputusan Sir Akmal: Y5-6 = Kategori C
  if (/SECONDARY|MENENGAH/.test(s)) return 'D';
  return '';
}
function jantinaDari_(s) {
  s = bersih_(s);
  if (/^L/.test(s)) return 'L';
  if (/^P/.test(s)) return 'P';
  return '';
}

/**
 * Master list "RUMAH SUKAN 2027" (baca sahaja). Lajur dicari ikut tajuk, bukan kedudukan.
 * KELAS: lajur bertajuk "KELAS…" yang mengandungi 2027 jika ada, jika tidak yang pertama.
 */
function master_(segar) {
  if (_master && !segar) return _master;
  const cache = CacheService.getScriptCache();
  let data = null;
  if (!segar) { const c = cache.get('master_v1'); if (c) data = JSON.parse(c); }
  if (!data) {
    const id = prop_('MASTER_ID');
    if (!id) throw ralat_('MASTER_ID belum ditetapkan dalam Script Properties.');
    const ss = SpreadsheetApp.openById(id);
    const sh = ss.getSheetByName('SEMUA MURID');
    if (!sh) throw new Error('Tab SEMUA MURID tiada dalam master list.');
    const v = sh.getDataRange().getDisplayValues();
    let hr = 0;
    while (hr < Math.min(5, v.length - 1) && !v[hr].some(x => bersih_(x) === 'NAMA')) hr++;
    const h = v[hr].map(bersih_);
    const iNama = h.findIndex(x => x === 'NAMA' || x === 'NAMA MURID');
    const kelas = []; h.forEach((x, i) => { if (x.indexOf('KELAS') === 0) kelas.push(i); });
    const k27 = kelas.filter(i => h[i].indexOf('2027') >= 0);
    const iKelas = k27.length ? k27[0] : (kelas.length ? kelas[0] : -1);
    const iKat = h.findIndex(x => x.indexOf('KATEGORI') === 0);
    const iJan = h.findIndex(x => x.indexOf('JANTINA') === 0);
    const iRumah = h.findIndex(x => x.indexOf('RUMAH 2027') === 0);
    if (iNama < 0 || iKelas < 0 || iRumah < 0) throw new Error('Master list: lajur NAMA, KELAS atau RUMAH 2027 tidak dijumpai.');
    const murid = [];
    for (let r = hr + 1; r < v.length; r++) {
      const nama = bersih_(v[r][iNama]);
      if (!nama) continue;
      const rumah = bersih_(v[r][iRumah]);
      murid.push([nama, bersih_(v[r][iKelas]), iKat >= 0 ? kategoriDari_(v[r][iKat]) : '',
        iJan >= 0 ? jantinaDari_(v[r][iJan]) : '', RUMAH.indexOf(rumah) >= 0 ? rumah : '']);
    }
    const keluarga = {};
    const sa = ss.getSheetByName('ADIK-BERADIK');
    if (sa) {
      const a = sa.getDataRange().getDisplayValues();
      const ha = (a[0] || []).map(bersih_);
      const iId = ha.indexOf('ID'), iN = ha.indexOf('NAMA');
      if (iId >= 0 && iN >= 0) a.slice(1).forEach(x => { const n = bersih_(x[iN]), f = bersih_(x[iId]); if (n && f) keluarga[n] = f; });
    }
    data = { murid: murid, keluarga: keluarga };
    try { cache.put('master_v1', JSON.stringify(data), 600); } catch (e) { console.warn('Cache master: ' + e); }
  }
  _master = {
    murid: data.murid.map(x => {
      const tok = token_(x[0]);
      return { nama: x[0], kelas: x[1], kategori: x[2], jantina: x[3], rumah: x[4], tok: tok.join(' '), tokArr: tok, kk: kelasKunci_(x[1]), key: x[0] + '|' + x[1] };
    }),
    keluarga: data.keluarga
  };
  return _master;
}

/** Semua baris KEPUTUSAN. Lajur B, H, I ialah ARRAYFORMULA dan tidak ditulis oleh skrip. */
function bacaKeputusan_() {
  const sh = tab_(TAB.KEPUTUSAN);
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, 14).getValues().filter(r => r[0] !== '').map(r => ({
    no: Number(r[0]), kedudukan: Number(r[2]), rumah: bersih_(r[3]), nama: String(r[4]), catatan: String(r[5]),
    markah: r[6], status: bersih_(r[9]), dikunci: r[10] === true, dihantar: r[11], disahkan: r[12], oleh: String(r[13])
  }));
}
function tulisKeputusan_(list) {
  setProp_('SIJIL_SEMAK', '1');   // sijil disemak semula oleh tiapMinit
  setProp_('REKOD_SEMAK', '1');   // bonus rekod & ucapan tahniah: semakRekod_
  const sh = tab_(TAB.KEPUTUSAN);
  list.sort((a, b) => a.no - b.no || a.kedudukan - b.kedudukan);
  const lama = sh.getLastRow() - 1;
  if (lama > 0) {
    sh.getRange(2, 1, lama, 1).clearContent();
    sh.getRange(2, 3, lama, 5).clearContent();
    sh.getRange(2, 10, lama, 5).clearContent();
  }
  if (!list.length) return;
  const n = list.length;
  if (n + 1 > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), n + 1 - sh.getMaxRows());
  sh.getRange(2, 1, n, 1).setValues(list.map(k => [k.no]));
  sh.getRange(2, 5, n, 2).setNumberFormat('@');   // teks biasa: "4-3" atau "1:11" tidak ditukar Sheet menjadi tarikh/masa
  sh.getRange(2, 3, n, 5).setValues(list.map(k => [k.kedudukan, k.rumah, k.nama || '', k.catatan || '',
    (k.markah === '' || k.markah == null) ? '' : k.markah]));
  sh.getRange(2, 10, n, 5).setValues(list.map(k => [k.status, k.dikunci ? true : '', k.dihantar || '', k.disahkan || '', k.oleh || '']));
}
function mataUntuk_(a, k, t) {
  if (a.tanpaMata) return 0;
  if (a.jenis === 'perbarisan') return Number(k.markah) || 0;
  const j = a.jenis === 'berpasukan' ? t.berpasukan : t.individu;
  return Number(j[k.kedudukan - 1]) || 0;
}

/** Baris SEMUA PESERTA. */
function bacaPeserta_() {
  const sh = tab_(TAB.PESERTA);
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, 7).getValues().filter(r => r[0] !== '').map(r => ({
    rumah: bersih_(r[0]), no: Number(r[1]), tajuk: r[2], nama: bersih_(r[3]), kelas: bersih_(r[4]), status: String(r[5]), masa: r[6]
  }));
}
/** { "NAMA|KELAS": [no acara…] } untuk murid yang sudah dikenal pasti. Disimpan 60 saat dalam cache. */
function indeksPeserta_() {
  const cache = CacheService.getScriptCache();
  const c = cache.get('indeks');
  if (c) return JSON.parse(c);
  const idx = {};
  bacaPeserta_().forEach(p => {
    if (!DIKIRA.test(p.status)) return;
    const k = p.nama + '|' + p.kelas;
    if (!idx[k]) idx[k] = [];
    if (idx[k].indexOf(p.no) < 0) idx[k].push(p.no);
  });
  Object.keys(idx).forEach(k => idx[k].sort((a, b) => a - b));
  try { cache.put('indeks', JSON.stringify(idx), 60); } catch (e) { console.warn('Cache indeks: ' + e); }
  return idx;
}

// =====================================================================
// 3. PADANAN NAMA
// =====================================================================
const SINONIM = {
  MOHD: 'MUHAMMAD', MUHD: 'MUHAMMAD', MOHAMAD: 'MUHAMMAD', MOHAMMAD: 'MUHAMMAD', MUHAMAD: 'MUHAMMAD',
  MOHAMED: 'MUHAMMAD', MOHAMMED: 'MUHAMMAD', MUHAMMED: 'MUHAMMAD', MUHAMED: 'MUHAMMAD', MHD: 'MUHAMMAD',
  MUHAMMAD: 'MUHAMMAD', MD: 'MUHAMMAD', NOR: 'NUR', NOOR: 'NUR', NOUR: 'NUR', ABD: 'ABDUL', ABDOL: 'ABDUL',
  BT: 'BINTI', BTE: 'BINTI', BINTE: 'BINTI', BN: 'BIN', B: 'BIN'
};
/** Token nama untuk padanan: huruf besar, tanpa tanda baca, sinonim disatukan, BIN/BINTI dibuang. */
function token_(s) {
  return String(s || '').toUpperCase().replace(/\bA\s*\/\s*[LP]\b/g, ' ').replace(/[^A-Z0-9]+/g, ' ').trim().split(' ')
    .filter(Boolean).map(t => SINONIM[t] || t).filter(t => t !== 'BIN' && t !== 'BINTI');
}
function kelasKunci_(s) {
  return String(s || '').toUpperCase().replace(/^\s*(TAHUN|TINGKATAN|TING|YEAR|FORM|T|Y|F)\s*\.?\s*(?=\d)/, '').replace(/[^A-Z0-9]/g, '');
}
function kelasPadan_(k, mk) {
  if (!k || !mk) return false;
  if (k === mk) return true;
  if (k.length >= 2 && mk.indexOf(k) === 0) return true;   // "1EXP", "1E"
  if (k.length >= 4 && mk.indexOf(k) >= 0) return true;    // "EXPLORER"
  return false;
}
function lev_(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = new Array(n + 1), cur = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    cur[0] = i;
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1));
    }
    const t = prev; prev = cur; cur = t;
  }
  return prev[n];
}
function simToken_(t, c) {
  if (t === c) return 1;
  if (t.length >= 3 && c.indexOf(t) === 0) return t.length >= 5 ? 0.9 : 0.85;   // singkatan, cth. "ALIY" → "ALIYA"
  return Math.max(0, 1 - lev_(t, c) / Math.max(t.length, c.length));
}
/**
 * Keyakinan (0–1) bahawa nama yang ditaip (tt) ialah murid dengan token ct.
 * Guru boleh taip sebahagian nama sahaja (cth. tanpa nama bapa) — setiap token yang ditaip
 * dipadankan dengan token terbaik dalam nama penuh. Satu perkataan sahaja tidak melebihi 85%.
 */
function skor_(tt, ct) {
  if (!tt.length || !ct.length) return 0;
  if (tt.join(' ') === ct.join(' ')) return 1;
  if (tt.join('') === ct.join('')) return 0.99;
  const pool = ct.map((t, i) => ({ t: t, i: [i] }));
  for (let i = 0; i + 1 < ct.length; i++) pool.push({ t: ct[i] + ct[i + 1], i: [i, i + 1] });
  const guna = {};
  let jum = 0, berat = 0;
  tt.forEach(t => {
    let best = 0, pilih = null;
    pool.forEach(p => {
      if (p.i.some(i => guna[i])) return;
      const s = simToken_(t, p.t);
      if (s > best) { best = s; pilih = p; }
    });
    if (pilih && best >= 0.6) pilih.i.forEach(i => { guna[i] = 1; });
    jum += best * t.length;
    berat += t.length;
  });
  let s = berat ? jum / berat : 0;
  if (tt.length === 1) s = Math.min(s, 0.85);
  return s;
}
function terbaik_(tt, senarai) {
  const s = senarai.map(m => ({ m: m, skor: skor_(tt, m.tokArr) })).sort((a, b) => b.skor - a.skor);
  return { best: s[0] || null, dua: s[1] || null };
}
function hampir_(r) { return !!(r.best && r.dua && r.best.skor - r.dua.skor < 0.06); }

/**
 * Kenal pasti murid daripada nama & kelas yang ditaip guru dalam Sheet rumah r.
 * jenis: tepat | auto | cadangan | rumahLain | tiada
 */
function kenalPasti_(nama, kelas, r, M, ambang) {
  const tt = token_(nama);
  if (!tt.length) return { jenis: 'tiada' };
  const tj = tt.join(' ');
  const kk = kelasKunci_(kelas);
  const ahli = M.murid.filter(m => m.rumah === r);

  // 1. Nama penuh tepat dalam rumah ini (kelas dibetulkan jika berbeza)
  const tepat = ahli.filter(m => m.tok === tj);
  if (tepat.length === 1) return { jenis: 'tepat', murid: tepat[0], skor: 1 };
  if (tepat.length > 1) {
    const k = tepat.filter(m => kelasPadan_(kk, m.kk));
    if (k.length === 1) return { jenis: 'tepat', murid: k[0], skor: 1 };
    return { jenis: 'cadangan', murid: k[0] || tepat[0], skor: 0.95, lain: k[1] || tepat[1] };
  }

  // 2. Dalam kelas yang sama sahaja: betulkan terus jika yakin
  const sekelas = kk ? ahli.filter(m => kelasPadan_(kk, m.kk)) : [];
  const a = terbaik_(tt, sekelas);
  if (a.best && a.best.skor >= ambang && !hampir_(a)) return { jenis: 'auto', murid: a.best.m, skor: a.best.skor };

  // 3. Murid rumah lain (nama penuh tepat, atau sangat hampir dalam kelas sama)
  const b = terbaik_(tt, ahli);
  const terbaikRumah = Math.max(a.best ? a.best.skor : 0, b.best ? b.best.skor : 0);
  const luar = M.murid.filter(m => m.rumah && m.rumah !== r);
  const lt = luar.filter(m => m.tok === tj);
  if (lt.length === 1 && terbaikRumah < 0.95) return { jenis: 'rumahLain', murid: lt[0] };
  if (kk && tt.length >= 2) {
    const c = terbaik_(tt, luar.filter(m => kelasPadan_(kk, m.kk)));
    if (c.best && c.best.skor >= ambang && !hampir_(c) && c.best.skor > terbaikRumah + 0.05) return { jenis: 'rumahLain', murid: c.best.m };
  }

  // 4. Cadangan untuk guru semak (kelas sama, atau seluruh rumah jika kelas kosong/salah)
  let pilih = null;
  if (a.best && a.best.skor >= 0.6) pilih = { m: a.best.m, skor: a.best.skor, lain: hampir_(a) ? a.dua.m : null };
  if (b.best && b.best.skor >= 0.7 && (!pilih || b.best.skor > pilih.skor + 0.05)) {
    pilih = { m: b.best.m, skor: Math.min(b.best.skor, 0.89), lain: hampir_(b) ? b.dua.m : null };
  }
  if (pilih) return { jenis: 'cadangan', murid: pilih.m, skor: pilih.skor, lain: pilih.lain };
  return { jenis: 'tiada' };
}

/** Semak kelayakan murid untuk acara. Pulangkan mesej, atau '' jika layak. */
function layak_(a, m) {
  const kat = katSenarai_(a.kategori);
  if (kat.length && kat.indexOf('TERBUKA') < 0 && m.kategori && kat.indexOf(m.kategori) < 0) {
    return 'Tidak layak: acara ' + kat.join('/') + ', murid Kategori ' + m.kategori + '.';
  }
  if (a.jantina === 'L' && m.jantina === 'P') return 'Tidak layak: acara lelaki.';
  if (a.jantina === 'P' && m.jantina === 'L') return 'Tidak layak: acara perempuan.';
  return '';
}

// =====================================================================
// 4. SEMAKAN PENYERTAAN
// =====================================================================

/**
 * Trigger 15 minit: semak semua Sheet rumah dan kemas kini tab Admin.
 * Dilangkau jika master list dan Sheet rumah tidak berubah sejak semakan lepas (jimat kuota
 * masa trigger harian), tetapi semakan penuh tetap berjalan sekurang-kurangnya setiap 3 jam.
 * prosesPenyertaan(true) = paksa (menu / pasang).
 */
function prosesPenyertaan(paksa) {
  const baharu = pintu_('prosesPenyertaan'); if (baharu) return baharu(paksa);
  paksa = paksa === true;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(60000)) { console.warn('prosesPenyertaan: sedang berjalan, langkau.'); return; }
  try {
    const t = tetapan_();
    if (!paksa && prop_('SEMAK_HAD') === String(t.hadAcara) && !perluSemak_()) return;   // had acara diubah → semak semula
    const mula = Date.now();
    const M = master_(true);
    const acara = senaraiAcara_();
    const peta = petaAcara_(acara);
    selaraskanAcara_(acara, false);
    // Penyertaan yang sudah diterima didahulukan, supaya acara yang ditambah kemudian yang ditolak
    const diterima = {};
    bacaPeserta_().forEach(p => { if (SAH.test(p.status)) diterima[p.no + '|' + p.nama + '|' + p.kelas] = 1; });
    let semua = [], tukar = [];
    RUMAH.forEach(r => {
      const h = prosesRumah_(r, rumahSS_(r), M, peta, t, null, null, diterima);
      semua = semua.concat(h.baris);
      tukar = tukar.concat(h.log);
    });
    tulisPeserta_(semua, new Date());
    tulisBelumRumah_(tulisSemakan_(semua, M, t), t.hadAcara);
    tulisLogTukar_(tukar);
    buangCache_();
    try { semakLengkap_(semua, acara); } catch (e) { console.error('semakLengkap_: ' + e); }
    setProp_('SEMAK_MULA', mula);
    setProp_('SEMAK_HAD', t.hadAcara);
    setProp_('TERAKHIR_SEMAK', new Date().toISOString());
  } finally {
    lock.releaseLock();
  }
}
/** Ada perubahan dalam master list atau mana-mana Sheet rumah sejak semakan lepas bermula? */
function perluSemak_() {
  const lalu = Number(prop_('SEMAK_MULA')) || 0;
  if (Date.now() - lalu > 3 * 3600000) return true;
  return ['MASTER_ID'].concat(RUMAH.map(r => 'SHEET_' + r)).some(k => {
    try { return DriveApp.getFileById(prop_(k)).getLastUpdated().getTime() > lalu; } catch (e) { return true; }
  });
}

/** Trigger onEdit untuk Sheet rumah: semak tab yang diedit sahaja supaya guru nampak STATUS serta-merta. */
function bilaRumahDiedit(e) {
  const baharu = pintu_('bilaRumahDiedit'); if (baharu) return baharu(e);
  if (!e || !e.range || !e.source) return;
  const sh = e.range.getSheet();
  if (TAB_RUMAH_TETAP.indexOf(sh.getName()) >= 0) return;
  const r1 = e.range.getRow(), r2 = e.range.getLastRow(), c1 = e.range.getColumn(), c2 = e.range.getLastColumn();
  if (r2 < BARIS_MULA || r1 > BARIS_AKHIR || c2 < 2 || c1 > 6) return;
  const id = e.source.getId();
  const r = RUMAH.filter(x => prop_('SHEET_' + x) === id)[0];
  if (!r) return;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return;   // trigger 15 minit akan menyemak nanti
  try {
    _rumahSS[r] = e.source;
    const M = master_();
    const t = tetapan_();
    const peta = petaAcara_(senaraiAcara_());
    const a2 = sh.getRange('A2').getValue();
    if (a2 === '' || isNaN(Number(a2))) return;
    const no = Number(a2);
    const semuaP = bacaPeserta_();
    const lain = semuaP.filter(p => p.rumah === r && p.no !== no);
    const acaraLain = {};
    lain.forEach(p => { if (DIKIRA.test(p.status)) { const k = p.nama + '|' + p.kelas; (acaraLain[k] = acaraLain[k] || []).push(p.no); } });
    const h = prosesRumah_(r, e.source, M, peta, t, sh, acaraLain);
    const kini = new Date();
    const kekal = semuaP.filter(p => !(p.rumah === r && p.no === no));
    tulisPeserta_(kekal.concat(h.baris), kini);
    tulisLogTukar_(h.log);
    buangCache_();
  } catch (err) {
    console.error('bilaRumahDiedit: ' + err.stack);
  } finally {
    lock.releaseLock();
  }
}

/**
 * Semak tab acara dalam satu Sheet rumah. hanya = satu tab sahaja (onEdit).
 * acaraLain = { "NAMA|KELAS": [no acara…] } yang sudah diterima dalam tab lain (had acara semasa onEdit).
 * diterima = { "no|NAMA|KELAS": 1 } penyertaan yang sah pada semakan lepas (semakan penuh).
 */
function prosesRumah_(r, ss, M, peta, t, hanya, acaraLain, diterima) {
  const ahli = M.murid.filter(m => m.rumah === r);
  const sheets = hanya ? [hanya] : ss.getSheets().filter(sh => TAB_RUMAH_TETAP.indexOf(sh.getName()) < 0);
  const tabs = [];
  sheets.forEach(sh => {
    const v = sh.getRange(1, 1, BARIS_AKHIR, 6).getValues();
    const no = v[1][0];
    if (no === '' || isNaN(Number(no))) return;
    tabs.push({ sh: sh, no: Number(no), a: peta[Number(no)] || null, v: v });
  });

  const semua = [], log = [], kini = new Date();
  tabs.forEach(tb => {
    const dalamTab = {};
    for (let i = BARIS_MULA - 1; i < BARIS_AKHIR; i++) {
      const row = tb.v[i];
      const x = {
        tb: tb, i: i, pos: Number(row[0]) || (i - BARIS_MULA + 2),
        asalNama: String(row[1]).trim(), asalKelas: String(row[2]).trim(),
        lamaStatus: String(row[3]), lamaCad: String(row[4]), lulus: row[5] === true,
        status: '', cadangan: '', murid: null
      };
      x.nama = x.asalNama; x.kelas = x.asalKelas;
      semua.push(x);
      if (!x.asalNama) continue;
      if (!tb.a) { x.status = 'Tiada acara ini dalam SENARAI ACARA. Hubungi Sir Akmal.'; continue; }
      if (tb.a.tanpaMata) {   // ibu bapa & guru: bukan murid, tiada semakan master list
        const kunci = bersih_(x.asalNama);
        x.status = dalamTab[kunci] ? 'Tidak sah: nama berulang dalam acara ini.' : 'Sah (ibu bapa / guru)';
        dalamTab[kunci] = 1;
        continue;
      }

      let k = null;
      if (x.lulus && x.lamaCad) {
        const calon = ahli.filter(m => m.nama === bersih_(x.lamaCad));
        if (calon.length) {
          const kk = kelasKunci_(x.asalKelas);
          k = { jenis: 'lulus', murid: calon.filter(m => kelasPadan_(kk, m.kk))[0] || calon[0], skor: 1 };
        }
      }
      if (!k) k = kenalPasti_(x.asalNama, x.asalKelas, r, M, t.padanan);

      if (k.jenis === 'tepat' || k.jenis === 'auto' || k.jenis === 'lulus') {
        const m = k.murid;
        x.murid = m; x.nama = m.nama; x.kelas = m.kelas;
        const namaBerubah = bersih_(x.asalNama) !== m.nama;
        if (!namaBerubah) {
          x.status = kelasKunci_(x.asalKelas) === m.kk ? 'Sah' : 'Sah (kelas dikemas kini)';
        } else {
          x.status = 'Dibetulkan daripada "' + x.asalNama + '"' + (k.jenis === 'lulus' ? ' (LULUS)' : '');
          log.push([kini, r, tb.sh.getName(), x.asalNama, m.nama, m.kelas, Math.round(k.skor * 100) + '%', k.jenis === 'lulus' ? 'LULUS' : 'AUTO']);
        }
        const tak = layak_(tb.a, m);
        if (tak) x.status = tak;
        else if (dalamTab[m.key]) x.status = 'Tidak sah: nama berulang dalam acara ini.';
        else dalamTab[m.key] = 1;
      } else if (k.jenis === 'cadangan') {
        const m = k.murid;
        x.cadangan = m.nama;
        x.status = k.lain
          ? 'Semak: lebih daripada seorang murid sepadan (' + m.nama + ', ' + m.kelas + ' / ' + k.lain.nama + ', ' + k.lain.kelas +
            '). Tanda LULUS jika cadangan betul, atau taip nama penuh.'
          : 'Semak cadangan (' + Math.round(k.skor * 100) + '%' + (kelasKunci_(x.asalKelas) !== m.kk ? ', kelas ' + m.kelas : '') +
            '). Tanda LULUS jika betul.';
      } else if (k.jenis === 'rumahLain') {
        x.status = 'Rumah lain: ' + k.murid.nama + ' ialah ahli rumah ' + k.murid.rumah + '.';
      } else {
        x.status = 'Tiada dalam senarai murid. Semak ejaan nama dan kelas.';
      }
    }
  });

  hadkanAcara_(semua, t.hadAcara, acaraLain, diterima);

  // Tulis hanya sel yang berubah
  tabs.forEach(tb => {
    const rows = semua.filter(x => x.tb === tb);
    const lama = rows.map(x => [x.lamaStatus, x.lamaCad]);
    const baru = rows.map(x => [x.status, x.cadangan]);
    if (JSON.stringify(lama) !== JSON.stringify(baru)) tb.sh.getRange(BARIS_MULA, 4, rows.length, 2).setValues(baru);
    rows.forEach(x => {
      const row = x.i + 1;
      if (x.nama !== x.asalNama) tb.sh.getRange(row, 2).setValue(x.nama);
      if (x.kelas !== x.asalKelas) tb.sh.getRange(row, 3).setValue(x.kelas);
      if (x.lulus) tb.sh.getRange(row, 6).setValue(false);
    });
  });

  const baris = semua.filter(x => x.asalNama).map(x => ({
    rumah: r, no: x.tb.no, tajuk: x.tb.a ? tajuk_(x.tb.a) : x.tb.sh.getName(), nama: x.nama, kelas: x.kelas,
    status: x.status + (x.tb.a && x.tb.a.kuota && x.pos > x.tb.a.kuota ? ' · lebih kuota' : ''),
    key: x.murid ? x.murid.key : ''
  }));
  return { baris: baris, log: log };
}

/**
 * Had maksimum acara setiap murid (individu & berpasukan; 0 = tiada had). Penyertaan melebihi had
 * DITOLAK (STATUS merah, tidak dikira), nama yang ditaip guru tidak dipadam. Yang sudah diterima
 * didahulukan, kemudian ikut nombor acara.
 */
function hadkanAcara_(semua, had, acaraLain, diterima) {
  if (!(had > 0)) return;
  const ada = {};
  Object.keys(acaraLain || {}).forEach(k => { ada[k] = acaraLain[k].slice(); });
  const baharu = x => (diterima && diterima[x.tb.no + '|' + x.murid.key]) ? 0 : 1;
  semua.filter(x => x.murid && SAH.test(x.status))
    .sort((a, b) => baharu(a) - baharu(b) || a.tb.no - b.tb.no)
    .forEach(x => {
      const senarai = ada[x.murid.key] = ada[x.murid.key] || [];
      if (senarai.length < had) { senarai.push(x.tb.no); return; }
      x.status = 'Melebihi had ' + had + ' acara. Ditolak: murid sudah dalam acara ' + senarai.slice().sort((a, b) => a - b).join(', ') + '.';
    });
}

function tulisPeserta_(baris, kini) {
  const sh = tab_(TAB.PESERTA);
  baris.sort((a, b) => a.no - b.no || RUMAH.indexOf(a.rumah) - RUMAH.indexOf(b.rumah));
  const v = baris.map(b => [b.rumah, b.no, b.tajuk, b.nama, b.kelas, b.status, b.masa || kini]);
  const lama = sh.getLastRow() - 1;
  if (lama > 0) sh.getRange(2, 1, lama, 7).clearContent();
  if (!v.length) return;
  if (v.length + 1 > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), v.length + 1 - sh.getMaxRows());
  sh.getRange(2, 1, v.length, 7).setValues(v);
}

/** Murid yang belum ada acara, dan yang ada nama ditolak kerana melebihi had. */
function tulisSemakan_(semua, M, t) {
  const kira = {}, tolak = {};
  semua.forEach(p => { if (p.key && /^Melebihi/.test(p.status)) (tolak[p.key] = tolak[p.key] || []).push(p.no); });
  semua.forEach(p => { if (p.key && DIKIRA.test(p.status)) { (kira[p.key] = kira[p.key] || []); if (kira[p.key].indexOf(p.no) < 0) kira[p.key].push(p.no); } });
  const rows = [], belum = {};
  RUMAH.forEach(r => { belum[r] = 0; });
  M.murid.forEach(m => {
    if (!m.rumah) return;
    const ev = (kira[m.key] || []).sort((a, b) => a - b);
    let st = '';
    if (!ev.length) { st = 'Belum ada acara'; belum[m.rumah]++; }
    else if (tolak[m.key]) st = 'Melebihi had ' + t.hadAcara + ' acara (ditolak: acara ' + tolak[m.key].sort((a, b) => a - b).join(', ') + ')';
    if (st) rows.push([m.rumah, m.nama, m.kelas, m.kategori, m.jantina, ev.length, ev.join(', '), st]);
  });
  rows.sort((a, b) => RUMAH.indexOf(a[0]) - RUMAH.indexOf(b[0]) || String(a[2]).localeCompare(String(b[2])) || String(a[1]).localeCompare(String(b[1])));
  const sh = tab_(TAB.SEMAKAN);
  const lama = sh.getLastRow() - 1;
  if (lama > 0) sh.getRange(2, 1, lama, 8).clearContent();
  if (rows.length) {
    if (rows.length + 1 > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), rows.length + 1 - sh.getMaxRows());
    sh.getRange(2, 1, rows.length, 8).setValues(rows);
  }
  return belum;
}
/** PANDUAN setiap Sheet rumah: baris 13 bilangan murid yang belum ada acara (wajib minimum 1); baris 2 had acara semasa. */
function tulisBelumRumah_(belum, had) {
  RUMAH.forEach(r => {
    try {
      const sh = rumahSS_(r).getSheetByName('PANDUAN');
      if (!sh) return;
      const rg = sh.getRange('A13:D13');
      const lama = rg.getValues()[0];
      const label = 'Murid belum ada acara (wajib minimum 1 acara)';
      if (lama[0] !== label) sh.getRange('A13').setValue(label);
      if (lama[3] !== belum[r]) sh.getRange('D13').setValue(belum[r]);
      const nota = String(sh.getRange('A2').getValue());
      const notaBaru = nota.replace(/Setiap murid wajib masuk sekurang-kurangnya 1 acara.*$/,
        () => 'Setiap murid wajib masuk sekurang-kurangnya 1 acara' + (had > 0 ? ', paling banyak ' + had + ' acara.' : '.'));
      if (notaBaru !== nota) sh.getRange('A2').setValue(notaBaru);
    } catch (e) { console.warn('PANDUAN ' + r + ': ' + e); }
  });
}
function tulisLogTukar_(rows) {
  if (!rows.length) return;
  const sh = tab_(TAB.LOG_TUKAR);
  const akhir = sh.getLastRow();
  if (akhir + rows.length > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), akhir + rows.length - sh.getMaxRows());
  sh.getRange(akhir + 1, 1, rows.length, 8).setValues(rows);
}

/**
 * Acara yang cukup kuota (4 rumah) → backup PDF ke Telegram (sekali).
 * Jika acara lengkap kemudian diubah atau dipadam → amaran segera.
 */
function semakLengkap_(semua, acara) {
  if (!prop_('TELEGRAM_TOKEN') || !prop_('TELEGRAM_CHAT_ID')) return;
  let hantar = 0;
  acara.filter(a => a.kuota > 0).forEach(a => {
    const p = semua.filter(x => x.no === a.no && DIKIRA.test(x.status));
    const lengkap = RUMAH.every(r => p.filter(x => x.rumah === r).length >= a.kuota);
    const tanda = lengkap ? Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5,
      p.map(x => x.rumah + '|' + x.nama).sort().join(';'))).slice(0, 12) : '';
    const kunci = 'LENGKAP_' + a.no, lama = prop_(kunci);
    if (lengkap && lama === tanda) return;
    if (!lengkap) {
      if (lama) {
        tgHantar_('<b>Amaran</b> · Acara ' + a.no + ' ' + esc_(tajuk_(a)) + ' tidak lengkap lagi. Nama peserta telah diubah atau dipadam.');
        buangProp_(kunci);
      }
      return;
    }
    if (hantar >= 4) return;   // selebihnya pada pusingan seterusnya
    hantar++;
    const kapsyen = lama
      ? 'Amaran: Acara ' + a.no + ' ' + tajuk_(a) + ' diubah selepas lengkap. Borang terkini dilampirkan.'
      : 'Backup: Acara ' + a.no + ' ' + tajuk_(a) + ' cukup kuota untuk 4 rumah.';
    if (hantarBorangPdf_(a, kapsyen)) setProp_(kunci, tanda);
  });
}

// =====================================================================
// 5. SELARAS SENARAI ACARA → SHEET RUMAH
// =====================================================================
function tabAcaraRumah_(ss) {
  const peta = {};
  ss.getSheets().forEach(sh => {
    if (TAB_RUMAH_TETAP.indexOf(sh.getName()) >= 0) return;
    const no = sh.getRange('A2').getValue();
    if (no !== '' && !isNaN(Number(no)) && !peta[Number(no)]) peta[Number(no)] = sh;
  });
  return peta;
}

/**
 * Salin SENARAI ACARA (Admin) ke tab ACARA setiap Sheet rumah, namakan semula tab acara,
 * cipta tab untuk acara baharu dan bina semula jadual PANDUAN. Tab acara yang dibuang
 * TIDAK dipadam (data guru kekal); STATUS akan menunjukkan acara tiada dalam senarai.
 */
function selaraskanAcara_(acara, paksa) {
  const senarai = acara.filter(a => a.jenis !== 'perbarisan' && a.no > 0).sort((x, y) => x.no - y.no);
  const baris = senarai.map(a => [a.no, a.nama, a.jantina, a.kategori, a.tanpaMata ? 'tanpa mata' : a.jenis, a.kuota, a.sesi, a.catatan]);
  const teks = rows => JSON.stringify(rows.map(r => r.map(c => String(c).trim())));
  const laporan = [];
  RUMAH.forEach(r => {
    const ss = rumahSS_(r);
    const shA = ss.getSheetByName('ACARA');
    if (!shA) { laporan.push(r + ': tab ACARA tiada'); return; }
    const akhir = shA.getLastRow();
    const lama = akhir > 1 ? shA.getRange(2, 1, akhir - 1, 8).getValues().filter(x => x[0] !== '') : [];
    const tabs = tabAcaraRumah_(ss);
    const perluTab = senarai.some(a => !tabs[a.no] || tabs[a.no].getName() !== namaTab_(a));
    const samaData = teks(lama) === teks(baris);
    if (samaData && !perluTab && !paksa) return;

    if (!samaData || paksa) {
      if (akhir > 1) shA.getRange(2, 1, akhir - 1, 8).clearContent();
      if (baris.length) {
        if (baris.length + 1 > shA.getMaxRows()) shA.insertRowsAfter(shA.getMaxRows(), baris.length + 1 - shA.getMaxRows());
        shA.getRange(2, 1, baris.length, 8).setValues(baris);
        const f = shA.getRange(2, 9, 1, 3).getFormulasR1C1()[0];
        const ada = shA.getRange(2, 9, shA.getMaxRows() - 1, 1).getFormulas().filter(x => x[0]).length;
        if (f[0] && baris.length > ada) {
          shA.getRange(2, 9, baris.length, 3).setFormulasR1C1(baris.map(() => f.slice()));
        }
      }
    }
    let dicipta = 0;
    senarai.forEach(a => {
      let sh = tabs[a.no];
      if (!sh) { sh = buatTabAcara_(ss, tabs, a); tabs[a.no] = sh; dicipta++; return; }
      if (sh.getName() !== namaTab_(a)) {
        try { sh.setName(namaTab_(a)); } catch (e) { console.warn('Nama tab ' + namaTab_(a) + ': ' + e); }
      }
      if ((!samaData || paksa) && WARNA_SESI[a.sesi]) sh.setTabColor(WARNA_SESI[a.sesi]);
      if (!samaData || paksa) nomborBorang_(sh, a);   // kuota mungkin berubah
    });
    binaPanduan_(ss, senarai, tabs);
    laporan.push(r + ': dikemas kini' + (dicipta ? ', ' + dicipta + ' tab baharu' : ''));
  });
  return laporan;
}

/** Lajur NO 1..kuota (sekurang-kurangnya) dan kiraan DIISI (E2) merangkumi semua baris peserta. */
function nomborBorang_(sh, a) {
  const n = BARIS_AKHIR - BARIS_MULA + 1, k = Math.min(Math.max(a.kuota || 0, 1), n);
  sh.getRange(BARIS_MULA, 1, k, 1).setValues(Array.from({ length: k }, (_, i) => [i + 1]));
  if (k < n) {   // baris selepas kuota: NO dikosongkan, kecuali nama sudah diisi (nama tidak dipadam)
    const r = sh.getRange(BARIS_MULA + k, 1, n - k, 2).getValues();
    if (r.some(x => x[0] !== '' && x[1] === '')) sh.getRange(BARIS_MULA + k, 1, n - k, 1).setValues(r.map(x => [x[1] === '' ? '' : x[0]]));
  }
  sh.getRange('E2').setFormula('=COUNTA(B' + BARIS_MULA + ':B' + BARIS_AKHIR + ')');
}
function buatTabAcara_(ss, tabs, a) {
  const contoh = Object.keys(tabs).map(k => tabs[k])[0];
  if (!contoh) throw new Error('Tiada tab acara untuk dijadikan contoh dalam ' + ss.getName());
  const sh = contoh.copyTo(ss);
  sh.setName(namaTab_(a));
  sh.getRange('A2').setValue(a.no);
  sh.getRange(BARIS_MULA, 2, BARIS_AKHIR - BARIS_MULA + 1, 4).clearContent();
  sh.getRange(BARIS_MULA, 6, BARIS_AKHIR - BARIS_MULA + 1, 1).setValue(false);
  nomborBorang_(sh, a);   // tab contoh mungkin kuota lain (cth. 2)
  if (WARNA_SESI[a.sesi]) sh.setTabColor(WARNA_SESI[a.sesi]);
  // Letak selepas tab acara bernombor lebih kecil
  const semua = ss.getSheets();
  let pos = semua.length;
  for (let i = 0; i < semua.length; i++) {
    const nm = semua[i].getName();
    if (nm === 'ACARA') { pos = i + 1; break; }
    const n = Number(semua[i].getRange('A2').getValue());
    if (TAB_RUMAH_TETAP.indexOf(nm) < 0 && semua[i].getSheetId() !== sh.getSheetId() && n > a.no) { pos = i + 1; break; }
  }
  ss.setActiveSheet(sh);
  ss.moveActiveSheet(pos);
  const p = sh.protect().setDescription('Guru isi NAMA, KELAS dan LULUS sahaja.');
  p.setUnprotectedRanges([sh.getRange(BARIS_MULA, 2, BARIS_AKHIR - BARIS_MULA + 1, 2), sh.getRange(BARIS_MULA, 6, BARIS_AKHIR - BARIS_MULA + 1, 1)]);
  const saya = Session.getEffectiveUser().getEmail();
  p.removeEditors(p.getEditors().filter(u => u.getEmail() !== saya));
  if (p.canDomainEdit()) p.setDomainEdit(false);
  return sh;
}

/** PANDUAN baris 3: tarikh tutup pendaftaran setiap peringkat, dari tab INFO Sheet Admin. */
function tutupPanduan_(sh) {
  let l = [];
  try { l = info_().tutupSenarai || []; } catch (e) { console.warn('Tarikh tutup: ' + e); }
  const tk = iso => { const p = iso.split('-'); return Number(p[2]) + '/' + Number(p[1]) + '/' + p[0]; };
  const teks = l.length ? '⏳ Tarikh tutup pendaftaran: ' + l.map(x => (x.label || 'Semua acara') + (x.acara ? ' (' + x.acara + ')' : '') + ' ' + tk(x.tarikh)).join(' · ') : '';
  const c = sh.getRange('A3');
  if (String(c.getValue()) !== teks) c.setValue(teks).setFontWeight('bold');
}
function binaPanduan_(ss, senarai, tabs) {
  const sh = ss.getSheetByName('PANDUAN');
  if (!sh) return;
  tutupPanduan_(sh);
  const n = senarai.length, mula = PANDUAN_MULA, akhir = mula + n - 1;
  const f = senarai.map((a, i) => {
    const ar = i + 2, pr = mula + i, t = tabs[a.no];
    return ['=ACARA!A' + ar, '=HYPERLINK("#gid=' + t.getSheetId() + '",ACARA!I' + ar + ')', '=ACARA!D' + ar, '=ACARA!F' + ar,
      "='" + t.getName().replace(/'/g, "''") + "'!E2", '=MAX(0,D' + pr + '-E' + pr + ')', '=ACARA!G' + ar];
  });
  const akhirLama = Math.max(sh.getLastRow(), mula);
  const lama = sh.getRange(mula, 1, akhirLama - mula + 1, 7).getFormulas();
  if (JSON.stringify(lama.slice(0, n)) === JSON.stringify(f) && lama.slice(n).every(r => r.every(c => !c))) return;
  if (akhir > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), akhir - sh.getMaxRows());
  sh.getRange(mula, 1, akhirLama - mula + 1, 7).clearContent();
  if (n) sh.getRange(mula, 1, n, 7).setFormulas(f);
  const rg = (c) => c + mula + ':' + c + Math.max(akhir, mula);
  sh.getRange('D12').setFormula('=SUMPRODUCT((' + rg('A') + '<>"")*(' + rg('E') + '>=' + rg('D') + '))&" / "&COUNTA(' + rg('A') + ')');
}

/** Menu: paksa selaras senarai acara ke semua Sheet rumah. */
function menuSelaras() {
  const baharu = pintu_('menuSelaras'); if (baharu) return baharu();
  const l = selaraskanAcara_(senaraiAcara_(), true);
  log_('ADMIN (menu)', 'Selaras senarai acara', l.join('; '));
  maklum_('Senarai acara diselaraskan.\n' + l.join('\n'));
}

// =====================================================================
// 6. API WEB
// =====================================================================
function json_(o) { return ContentService.createTextOutput(typeof o === 'string' ? o : JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function jawapanRalat_(err) {
  if (!err.pengguna) console.error(err && err.stack ? err.stack : err);
  return json_({ ralat: err.pengguna ? err.message : 'Ralat sistem: ' + err.message });
}

function doGet(e) {
  const baharu = pintu_('doGet'); if (baharu) return baharu(e);
  const p = (e && e.parameter) || {};
  try {
    if (p.action === 'awam') return json_(awamWeb_(p));
    if (p.action === 'cari') { if (!bolehPenuh_(p.pas)) throw ralat_('Laman belum dibuka.'); return json_(cari_(p.q)); }
    if (p.action === 'notis') return json_(notis_(p.e));
    if (p.action === 'galeri') return json_(galeri_());
    if (p.action === 'tv') return json_(bolehPenuh_(p.pas) ? tvJSON_() : { ok: false, tutup: true });
    if (p.action === 'sijil') return json_(sijilAwam_(p.s));
    return json_({ ok: true, nama: 'Hari Sukan 2027 · Sekolah Tinta' });
  } catch (err) {
    return jawapanRalat_(err);
  }
}

function doPost(e) {
  const baharu = pintu_('doPost'); if (baharu) return baharu(e);
  let b;
  try { b = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (x) { return json_({ ralat: 'Permintaan tidak sah.' }); }
  try {
    switch (b.action) {
      case 'guru': return json_(guru_(b));
      case 'ucap': return json_(ucap_(b));
      case 'masukAwam': semakAdmin_(b); return json_({ ok: true, pas: pasAwam_() });
      case 'tirai': semakAdmin_(b); return json_(tiraiAdmin_(b));
      case 'langgan': return json_(langgan_(b));
      case 'hentiLanggan': return json_(hentiLanggan_(b));
      case 'ujiAmaran': return json_(ujiAmaran_(b));
      case 'kongsiGambar': return json_(kongsiGambar_(b));
      case 'buangGambar': semakAdmin_(b); return json_(buangGambar_(b));
      case 'bracket': semakAdmin_(b); return json_(bracket_(b));
      case 'liga': semakAdmin_(b); return json_(liga_(b));
      case 'pengadil': return json_(pengadil_(b));
      case 'pengadilAdmin': semakAdmin_(b); return json_(pengadilAdmin_(b));
      case 'undian': semakAdmin_(b); semakUndian_(b.kodUndian); return json_(undian_(b));
      case 'admin': semakAdmin_(b); return json_(adminMurid_());
      case 'statusAcara': semakAdmin_(b); return json_(statusAcara_(b));
      case 'keputusan': semakAdmin_(b); return json_(hantarKeputusan_(b));
      case 'padamKeputusan': semakAdmin_(b); return json_(padamKeputusan_(b));
      case 'perbarisan': semakAdmin_(b); return json_(perbarisan_(b));
      case 'tetapanMata': semakAdmin_(b); return json_(ubahTetapan_(b));
      case 'infoGuru': semakAdmin_(b); return json_(ubahInfoGuru_(b));
      case 'kodStatus': semakAdmin_(b); return json_(kodStatus_());
      case 'kodLihat': semakAdmin_(b); return json_(kodLihat_());
      case 'kodEmel': semakAdmin_(b); return json_(kodEmel_(b));
      case 'tetapKod': semakAdmin_(b); return json_(tetapKod_(b));
      case 'lulusMasuk': return json_(lulusMasuk_(b));
      case 'lulusAktif': return json_(lulusAktif_(b));
      case 'lulusData': return json_(lulusData_(b));
      case 'lulusTtd': return json_(lulusTtd_(b));
      case 'lulusPutus': return json_(lulusPutus_(b));
      case 'lulusKeputusan': return json_(lulusKeputusan_(b));
      case 'sijilFail': return json_(sijilFail_(b));
      case 'sijilAdmin': semakAdmin_(b); return json_(sijilAdmin_());
      case 'sijilJana': semakAdmin_(b); return json_(sijilJana_(b));
      case 'sijilKoko': semakAdmin_(b); return json_(sijilKoko_(b));
      case 'sijilTetap': semakAdmin_(b); return json_(sijilTetapkan_(b));
      case 'tokohAdmin': semakAdmin_(b); return json_(tokohAdmin_());
      case 'tokohPilih': semakAdmin_(b); return json_(tokohPilih_(b));
      case 'tokohBatal': semakAdmin_(b); return json_(tokohBatal_(b));
      case 'tokohNotis': semakAdmin_(b); return json_(tokohNotis_(b));
      case 'tokohPutus': return json_(tokohPutus_(b));
      case 'lulusKod': semakAdmin_(b); return json_(lulusKod_(b));
      case 'lulusEmel': semakAdmin_(b); return json_(lulusEmel_(b));
      default: return json_({ ralat: 'Tindakan tidak dikenali.' });
    }
  } catch (err) {
    return jawapanRalat_(err);
  }
}

function semakAdmin_(b) {
  if (!sama_(b.kod, prop_('KOD_ADMIN'))) { Utilities.sleep(1200); throw ralat_('Kod admin tidak sah.'); }
}
function semakGod_(p) {
  const g = prop_('GOD_MASTER');
  if (!g || String(p || '').trim() !== g) { Utilities.sleep(1200); throw ralat_('Password God Master salah.'); }
}
function rumahDariKod_(kod) { return RUMAH.filter(r => sama_(kod, prop_('KOD_' + r)))[0] || ''; }

/**
 * Data penuh (semua keputusan termasuk SEMENTARA & DITOLAK) untuk admin. Jumlah mata hanya
 * daripada keputusan RASMI (keputusan Sir Akmal: hanya keputusan rasmi dipaparkan).
 * Disimpan 30 saat dalam cache.
 */
function dataPenuh_() {
  const cache = CacheService.getScriptCache();
  const c = cache.get('penuh');
  if (c) return JSON.parse(c);
  const t = tetapan_();
  const acara = senaraiAcara_();
  const kumpul = {};
  bacaKeputusan_().forEach(k => { (kumpul[k.no] = kumpul[k.no] || []).push(k); });
  let senaraiRekod = [];
  try { senaraiRekod = bacaRekod_(acara); } catch (e) { console.error('Rekod: ' + e.message); }
  const rekodNo = rekodIkutAcara_(senaraiRekod);
  const props = PropertiesService.getScriptProperties().getProperties();
  const jumlah = {};
  RUMAH.forEach(r => { jumlah[r] = 0; });
  let sementara = 0;
  const senarai = acara.map(a => {
    const o = { no: a.no, nama: a.nama, jantina: a.jantina, kategori: a.kategori, jenis: a.jenis, masa: a.masa, tanpaMata: !!a.tanpaMata,
      tarikh: a.tarikh, tarikhISO: a.tarikhISO, sesi: a.sesi, kuota: a.kuota, status: a.status, catatan: a.catatan, tempat: a.tempat || '', keputusan: null };
    if (a.status === 'berlangsung' && props['MULA_' + a.no]) o.mulaPada = props['MULA_' + a.no];
    if (rekodNo[a.no]) { const x = rekodNo[a.no]; o.rekod = { catatan: x.catatan, nama: x.nama, rumah: x.rumah, tahun: x.tahun }; }
    const ks = (kumpul[a.no] || []).sort((x, y) => x.kedudukan - y.kedudukan);
    if (ks.length) {
      const ditolak = ks.some(k => k.status === 'DITOLAK' || k.dikunci);
      const rasmi = !ditolak && ks.every(k => k.status === 'RASMI');
      const pecah = pemecahRekod_(rekodNo[a.no], ks);
      o.keputusan = ks.map(k => {
        const bonus = k === pecah ? bonusRekod_(a, t) : 0;
        const mata = mataUntuk_(a, k, t) + bonus;
        if (rasmi && jumlah[k.rumah] != null) jumlah[k.rumah] += mata;   // SEMENTARA & DITOLAK tidak dikira
        const r = { kedudukan: k.kedudukan, rumah: k.rumah, nama: a.jenis === 'individu' ? k.nama : '', catatan: k.catatan, mata: mata };
        if (a.jenis === 'perbarisan') r.markah = Number(k.markah) || 0;
        if (k === pecah) r.rekodBaru = true;   // dipapar sebagai "Rekod baharu sekolah"
        if (bonus) r.bonus = bonus;            // sudah termasuk dalam mata
        return r;
      });
      if (pecah && rekodNo[a.no].tahun === TAHUN_SUKAN) delete o.rekod;   // tab REKOD sudah dikemas kini: tiada "rekod lama"
      o.status_keputusan = rasmi ? 'RASMI' : 'SEMENTARA';
      o.dikunci = ditolak;
      o.dihantar = (!rasmi && !ditolak && ks[0].dihantar instanceof Date) ? ks[0].dihantar.toISOString() : null;
      if (!rasmi && !ditolak) sementara++;
    }
    return o;
  });
  const tokoh = tokohMata_(t);   // nama & sebab tidak dimasukkan dalam data (sulit)
  RUMAH.forEach(r => { jumlah[r] += tokoh[r]; });
  const rumah = RUMAH.map(r => ({ id: r, mata: jumlah[r] })).sort((a, b) => b.mata - a.mata);
  rumah.forEach((r, i) => { r.kedudukan = (i > 0 && r.mata === rumah[i - 1].mata) ? rumah[i - 1].kedudukan : i + 1; });
  let br = {};
  try { br = bacaBracket_(); } catch (e) { console.error('Bracket: ' + e.message); }
  senarai.forEach(o => { if (br[o.no]) o.bracket = br[o.no]; });
  try {
    const lg = bacaLigaMentah_();
    senarai.forEach(o => { if (acaraLiga_(o)) o.liga = susunLiga_(lg[o.no], sistemLiga_(o), pasanganLiga_(o)); });
  } catch (e) { console.error('Liga: ' + e.message); }
  try { tampalPg_(senarai, k => props[k]); } catch (e) { console.error('Pengadil: ' + e.message); }
  const info = info_();
  try { info.guru = guruRumah_(); info.ajk = jawatankuasa_(); } catch (e) { console.error('Guru rumah / AJK: ' + e.message); }
  try { info.undian = undianInfo_(); } catch (e) { console.error('Undian khas: ' + e.message); }
  const d = {
    dikemaskini: new Date().toISOString(),
    info: info,
    kodVersi: KOD_VERSI,
    tetapanMata: { individu: t.individu, berpasukan: t.berpasukan, perbarisanPenuh: t.perbarisanPenuh, hadAcara: t.hadAcara, bonusRekod: t.bonusRekod },
    rumah: rumah, sementara: sementara, acara: senarai,
    peraturan: peraturan_(), rekod: rekod_(acara, kumpul, senaraiRekod)
  };
  try { cache.put('penuh', JSON.stringify(d), 30); } catch (e) { console.warn('Cache penuh: ' + e); }
  return d;
}

/**
 * Data awam untuk ibu bapa & guru (tanpa senarai murid): hanya keputusan RASMI.
 * Keputusan SEMENTARA atau DITOLAK tidak dihantar langsung. Disimpan 30 saat dalam cache.
 */
function awamJSON_() {
  const cache = CacheService.getScriptCache();
  const c = cache.get('awam');
  if (c) return segarPg_(c);
  const d = JSON.parse(JSON.stringify(dataPenuh_()));
  d.sementara = 0;
  d.amaran = prop_('VAPID_PUBLIC') ? { kunci: prop_('VAPID_PUBLIC') } : null;
  d.acara.forEach(a => {
    if (a.keputusan && a.status_keputusan !== 'RASMI') a.keputusan = null;
    if (!a.keputusan) { delete a.status_keputusan; delete a.dikunci; delete a.dihantar; }
    else { a.dikunci = false; a.dihantar = null; }
  });
  const s = JSON.stringify(d);
  try { cache.put('awam', s, 30); } catch (e) { console.warn('Cache awam: ' + e); }
  return s;
}

// =====================================================================
// HALAMAN "COMING SOON" (permintaan Sir Akmal, 27 Dis 2026): web ibu bapa ditutup sehingga Sir membukanya di
// web admin › Coming soon. Semasa ditutup, jadual / carian / undian TIDAK dihantar kepada sesiapa tanpa pas.
// =====================================================================
/** Tetapan (Script Properties TIRAI): { buka, tajuk, sub, ayat, tarikh, muzik, ucapan, tapis }. Kosong = ditutup dengan teks lalai. */
function tirai_() { try { return JSON.parse(prop_('TIRAI') || '{}') || {}; } catch (e) { return {}; } }
/** Pas baca sahaja (rawak): diberi kepada telefon yang sudah memasukkan kod admin atau password rumah. */
function pasAwam_() {
  let p = prop_('PAS_AWAM');
  if (!p) { p = Utilities.getUuid().replace(/-/g, ''); setProp_('PAS_AWAM', p); }
  return p;
}
function bolehPenuh_(pas) { return tirai_().buka === true || (!!pas && String(pas) === prop_('PAS_AWAM')); }
function laman_(t) {
  return { tajuk: t.tajuk || '', sub: t.sub || '', ayat: t.ayat || '', muzik: t.muzik || '', ucapan: t.ucapan !== false };
}
function awamWeb_(p) {
  const t = tirai_(), contoh = p.tirai === '1';
  if (!contoh && bolehPenuh_(p.pas)) return awamJSON_().replace(/^\{/, '{"tutup":' + (t.buka !== true) + ',"penuh":true,');
  const cache = CacheService.getScriptCache();
  let tarikh = t.tarikh || cache.get('tiraiTarikh');
  if (!tarikh) { tarikh = info_().tarikhISO || ''; cache.put('tiraiTarikh', tarikh || '-', 300); }
  // Bentuk data dikekalkan (acara kosong) supaya web versi lama tidak rosak
  return { tutup: true, kodVersi: KOD_VERSI, info: { tarikhISO: tarikh === '-' ? null : tarikh }, acara: [], amaran: null,
    rumah: RUMAH.map((r, i) => ({ id: r, mata: 0, kedudukan: i + 1 })), laman: laman_(t), ucapan: t.ucapan === false ? [] : ucapan_() };
}

/** Ucapan pelawat: senarai terkini sahaja (Script Properties UCAPAN, had 9 KB). */
const HAD_UCAPAN = 40, HURUF_UCAPAN = 40;
function ucapan_() {
  const cache = CacheService.getScriptCache(), c = cache.get('ucapan');
  const s = c || prop_('UCAPAN') || '[]';
  if (!c) cache.put('ucapan', s, 600);
  try { return JSON.parse(s); } catch (e) { return []; }
}
function simpanUcapan_(l) {
  l = l.slice(-HAD_UCAPAN);
  while (l.length && Utilities.newBlob(JSON.stringify(l)).getBytes().length > 8500) l.shift();
  setProp_('UCAPAN', JSON.stringify(l));
  CacheService.getScriptCache().put('ucapan', JSON.stringify(l), 600);
  return l;
}
// Kata kesat BM / English. PENUH = padan satu perkataan; MANA = padan di mana-mana walaupun huruf dijarak atau diganti nombor.
const KESAT_PENUH = ['babi', 'anjing', 'sial', 'sialan', 'bodo', 'bodoh', 'bangang', 'bengap', 'bahlul', 'celaka', 'haram', 'tahi', 'taik', 'barua', 'jubo', 'jubur', 'burit', 'konek', 'kote', 'tetek', 'pantat', 'keling', 'gampang',
  'lancau', 'cibai', 'setan', 'syaitan', 'iblis', 'mati', 'bunuh', 'sex', 'seks', 'ass', 'arse', 'cock', 'dick', 'cunt', 'crap', 'damn', 'hell', 'gay', 'fag', 'slut', 'kill', 'die', 'stupid', 'idiot', 'dumb', 'loser', 'hodoh', 'gemuk', 'wtf', 'stfu', 'kms', 'kys', 'rape', 'tits', 'boob', 'boobs', 'anal', 'cum', 'nude', 'hitler', 'nazi', 'puki', 'pukimak', 'pundek', 'lahanat'];
const KESAT_MANA = ['bodoh', 'pukimak', 'kimak', 'butoh', 'lancau', 'cibai', 'bangsat', 'jahanam', 'pelacur', 'fuck', 'fuk', 'shit', 'bitch', 'bastard', 'asshole', 'nigger', 'nigga', 'porn', 'penis', 'vagina', 'whore', 'motherf', 'bodohbabi', 'pantatmak', 'kepalabapak'];
function rataKata_(s) {
  const g = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '@': 'a', '$': 's', '!': 'i' };
  return String(s).normalize('NFKD').toLowerCase().replace(/[0134578@$!]/g, c => g[c]).replace(/[\u0300-\u036f]/g, '');
}
function kesat_(teks, tambahan) {
  const r = rataKata_(teks), senarai = KESAT_PENUH.concat(String(tambahan || '').split(/[,\n]/).map(x => rataKata_(x).trim()).filter(x => x.length > 1));
  const kata = r.split(/[^a-z\u0600-\u06ff]+/).filter(String);
  // Huruf dijarakkan satu-satu: "b a b i" → "babi"
  (r.match(/(?:^|[^a-z])(?:[a-z][^a-z]+){2,}[a-z](?![a-z])/g) || []).forEach(x => kata.push(x.replace(/[^a-z]/g, '')));
  // Huruf diulang: "babiii", "booodoh". Setiap perkataan diperiksa sendiri supaya "push it" tidak tersangkut.
  return kata.some(k => {
    const b = [k, k.replace(/(.)\1{2,}/g, '$1'), k.replace(/(.)\1{2,}/g, '$1$1'), k.replace(/(.)\1+/g, '$1')];
    return b.some(x => senarai.indexOf(x) >= 0 || KESAT_MANA.some(m => x.indexOf(m) >= 0));
  });
}
function ucap_(b) {
  const t = tirai_();
  if (t.buka === true || t.ucapan === false) throw ralat_('Ruang ucapan ditutup.');
  const teks = Array.from(String(b.teks || '').replace(/[\u0000-\u001f\u007f<>\u200b-\u200f\u202a-\u202e\u2060-\u2069]/g, ' ').replace(/\s+/g, ' ').trim()).slice(0, HURUF_UCAPAN).join('');
  if (!teks) throw ralat_('Taip ucapan dahulu.');
  if (/https?:|www\.|\.(com|my|net|org|me|link)\b|@\w/i.test(teks) || teks.replace(/\D/g, '').length > 5) throw ralat_('Pautan dan nombor telefon tidak dibenarkan.');
  if (kesat_(teks, t.tapis)) throw ralat_('Mari guna ayat yang baik dan bersemangat.');
  // Had: 1 setiap 4 saat dan 15 setiap 10 minit bagi satu telefon; 60 seminit untuk semua
  const cache = CacheService.getScriptCache(), al = String(b.alat || '-').replace(/[^\w-]/g, '').slice(0, 40), minit = Math.floor(Date.now() / 60000);
  const kt = 'uc1_' + al, kh = 'ucn_' + al, ks = 'ucs_' + minit;
  if (cache.get(kt)) throw ralat_('Tunggu sebentar sebelum hantar lagi.');
  const n = Number(cache.get(kh)) || 0, m = Number(cache.get(ks)) || 0;
  if (n >= 15 || m >= 60) throw ralat_('Terlalu banyak ucapan. Cuba lagi sebentar.');
  cache.put(kt, '1', 4); cache.put(kh, String(n + 1), 600); cache.put(ks, String(m + 1), 120);
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) throw ralat_('Sistem sibuk. Cuba lagi.');
  try {
    const u = { id: Utilities.getUuid().slice(0, 8), t: Date.now(), s: teks };
    simpanUcapan_(ucapan_().concat([u]));
    return { ok: true, ucapan: u };
  } finally { lock.releaseLock(); }
}

/** Web admin › Coming soon (kod admin): baca / simpan tetapan, buka atau tutup web, padam ucapan. */
function tiraiAdmin_(b) {
  const tindakan = String(b.tindakan || 'baca');
  let mesej = '';
  if (tindakan !== 'baca') {
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(8000)) throw ralat_('Sistem sibuk. Cuba lagi.');
    try {
      const t = tirai_(), x = b.tetapan || {}, teks = (v, n) => String(v == null ? '' : v).replace(/[<>]/g, '').trim().slice(0, n);
      if (tindakan === 'simpan') {
        const tarikh = teks(x.tarikh, 10), muzik = teks(x.muzik, 400);
        if (tarikh && !/^\d{4}-\d{2}-\d{2}$/.test(tarikh)) throw ralat_('Tarikh tidak sah.');
        if (muzik && !/^https:\/\/\S+$/i.test(muzik)) throw ralat_('Pautan muzik mesti bermula dengan https://');
        Object.assign(t, { tajuk: teks(x.tajuk, 40), sub: teks(x.sub, 40), ayat: teks(x.ayat, 80), tarikh: tarikh, muzik: muzik, ucapan: x.ucapan !== false, tapis: teks(x.tapis, 600) });
        mesej = 'Halaman coming soon disimpan.';
      } else if (tindakan === 'web') {
        t.buka = b.buka === true;
        mesej = t.buka ? 'Web kini DIBUKA kepada awam.' : 'Web kini DITUTUP. Orang awam nampak halaman coming soon.';
      } else if (tindakan === 'padamUcapan') { simpanUcapan_(ucapan_().filter(u => u.id !== b.id)); mesej = 'Ucapan dipadam.'; }
      else if (tindakan === 'kosongUcapan') { simpanUcapan_([]); mesej = 'Semua ucapan dipadam.'; }
      else throw ralat_('Tindakan tidak dikenali.');
      if (tindakan === 'simpan' || tindakan === 'web') setProp_('TIRAI', JSON.stringify(t));
      CacheService.getScriptCache().remove('tiraiTarikh');
    } finally { lock.releaseLock(); }
    log_('ADMIN (web)', 'Coming soon', mesej);
  }
  const k = tirai_();
  return { ok: true, mesej: mesej, pas: pasAwam_(), tetapan: Object.assign(laman_(k), { buka: k.buka === true, tarikh: k.tarikh || '', tapis: k.tapis || '' }), tarikhInfo: info_().tarikhISO || '', ucapan: ucapan_() };
}

// =====================================================================
// GURU RUMAH SUKAN (master list, tab "RUMAH SUKAN 2027") — awam, atas permintaan Sir Akmal
// =====================================================================
/**
 * Blok setiap rumah: sel bertulis BIRU/KUNING/MERAH/HIJAU (boleh diikuti "(SAPPHIRE)" dll.), baris bawahnya tajuk NO | NAMA | JAWATAN,
 * kemudian senarai guru (berhenti pada baris kosong). Cari ikut tajuk, bukan kedudukan tetap.
 * Disimpan 10 minit dalam cache.
 */
const TAB_GURU_MASTER = 'RUMAH SUKAN 2027';
/** Tab "RUMAH SUKAN 2027" dibaca sekali: guru setiap rumah + jawatankuasa. Cache 10 minit. */
function masterGuru_() {
  const cache = CacheService.getScriptCache();
  const c = cache.get('guru_v3');
  if (c) return JSON.parse(c);
  const kosong = {}; RUMAH.forEach(h => { kosong[h] = []; });
  const id = prop_('MASTER_ID');
  if (!id) return { guru: kosong, ajk: [] };
  const ss = SpreadsheetApp.openById(id);
  // Nama tab boleh berubah sedikit (cth. "GURU RUMAH SUKAN 2027"): cari yang mengandungi nama ini
  const sh = ss.getSheetByName(TAB_GURU_MASTER) || ss.getSheets().find(x => bersih_(x.getName()).indexOf(TAB_GURU_MASTER) >= 0);
  const v = sh ? sh.getDataRange().getDisplayValues() : [];
  const o = { guru: guruDariGrid_(v), ajk: ajkDariGrid_(v) };
  cache.put('guru_v3', JSON.stringify(o), 600);
  return o;
}
function guruRumah_() { return masterGuru_().guru; }
function jawatankuasa_() { return masterGuru_().ajk; }
/**
 * Jawatankuasa Hari Sukan (permintaan Sir Akmal: papar di semua web): sel bertulis "COMMITTEE …" atau
 * "JAWATANKUASA …", baris bawahnya tajuk NO | NAMA | JAWATAN, kemudian senarai (berhenti pada baris kosong).
 */
function ajkDariGrid_(v) {
  for (let i = 0; i < v.length - 1; i++) {
    for (let j = 0; j < v[i].length; j++) {
      if (!/^(COMMITTEE|JAWATANKUASA|AJK HARI SUKAN)\b/.test(bersih_(v[i][j]))) continue;
      const tajuk = (v[i + 1] || []).map(bersih_);
      const jN = tajuk.indexOf('NAMA', Math.max(0, j - 2));
      if (jN < 0 || jN > j + 2) continue;
      const jJ = tajuk.findIndex((t, k) => k > jN && t.indexOf('JAWATAN') === 0);
      const out = [];
      for (let k = i + 2; k < v.length && out.length < 60; k++) {
        const nama = String(v[k][jN] || '').replace(/\s+/g, ' ').trim();
        const no = String(v[k][jN - 1] || '').trim();
        if (!nama && !no) break;
        if (!nama) continue;
        out.push({ nama: nama.slice(0, 60), jawatan: jJ > jN ? String(v[k][jJ] || '').replace(/\s+/g, ' ').trim().slice(0, 120) : '' });
      }
      if (out.length) return out;
    }
  }
  return [];
}
/** Sel nama rumah: "BIRU" atau "BIRU (SAPPHIRE)" → 'BIRU'; selainnya ''. */
function rumahDariSel_(x) {
  const m = bersih_(x).match(/^([A-Z]+)(?: ?\(.*\))?$/);
  return m && RUMAH.indexOf(m[1]) >= 0 ? m[1] : '';
}
/** Sel tugas (boleh beberapa baris, bernombor "1. …") → satu baris dipisah " / ". */
function kemasTugas_(x) {
  return String(x || '').split(/\n+/).map(t => t.replace(/^\s*\d+[.)]\s*/, '').replace(/\s+/g, ' ').trim()).filter(Boolean).join(' / ').slice(0, 200);
}
function guruDariGrid_(v) {
  const o = {}, ketua = {}; RUMAH.forEach(h => { o[h] = []; });
  for (let i = 0; i < v.length - 1; i++) {
    for (let j = 0; j < v[i].length; j++) {
      // Blok "KETUA RUMAH": tajuk RUMAH | KETUA, satu baris setiap rumah
      if (bersih_(v[i][j]) === 'RUMAH' && bersih_(v[i][j + 1]) === 'KETUA') {
        for (let k = i + 1; k < v.length && rumahDariSel_(v[k][j]); k++) {
          ketua[rumahDariSel_(v[k][j])] = String(v[k][j + 1] || '').replace(/\s+/g, ' ').trim().slice(0, 60);
        }
        continue;
      }
      const h = rumahDariSel_(v[i][j]);
      if (!h || o[h].length) continue;
      const tajuk = (v[i + 1] || []).map(bersih_);
      if (tajuk[j] !== 'NAMA') continue;
      const jJ = tajuk.findIndex((t, k) => k > j && k <= j + 2 && t.indexOf('JAWATAN') === 0);
      for (let k = i + 2; k < v.length; k++) {
        const nama = String(v[k][j] || '').replace(/\s+/g, ' ').trim();
        const no = String(v[k][j - 1] || '').trim();
        if (!nama && !no) break;
        if (!nama) continue;
        if (rumahDariSel_(nama) || bersih_(nama) === 'NAMA' || /^JUMLAH\b/.test(bersih_(nama))) break;
        o[h].push({ nama: nama.slice(0, 60), jawatan: jJ > j ? kemasTugas_(v[k][jJ]) : '' });
        if (o[h].length >= 30) break;
      }
    }
  }
  // Ketua rumah sentiasa di atas dan bertanda KETUA (daripada blok KETUA RUMAH; jika tiada, lajur JAWATAN)
  RUMAH.forEach(h => {
    const adalahKetua = g => /^KETUA(\s*\/|$)/i.test(g.jawatan);
    if (ketua[h]) {
      let g = o[h].find(x => sama_(x.nama, ketua[h]));
      if (!g) { g = { nama: ketua[h], jawatan: '' }; o[h].push(g); }
      o[h].forEach(x => { if (x !== g) x.jawatan = x.jawatan.replace(/^KETUA(\s*\/\s*|$)/i, ''); });
      if (!adalahKetua(g)) g.jawatan = 'KETUA' + (g.jawatan ? ' / ' + g.jawatan : '');
    }
    o[h] = o[h].filter(adalahKetua).concat(o[h].filter(g => !adalahKetua(g)));
  });
  return o;
}

// =====================================================================
// BRACKET KALAH MATI (pra-acara): Separuh akhir 1 & 2 → Tempat ketiga + Akhir
// Tab BRACKET dalam Sheet Admin (dicipta sendiri). Skor dikemas kini live oleh admin;
// bila Akhir & Tempat ketiga tamat → keputusan Tempat 1–4 terus dihantar (SEMENTARA → Telegram Sir).
// =====================================================================
const TAB_BRACKET = 'BRACKET';
const PERLAWANAN = ['SF1', 'SF2', 'T3', 'AKHIR'];
const NAMA_PERLAWANAN = { SF1: 'Separuh akhir 1', SF2: 'Separuh akhir 2', T3: 'Penentuan tempat ketiga', AKHIR: 'Akhir' };
function tabBracket_() {
  const ss = admin_();
  let sh = ss.getSheetByName(TAB_BRACKET);
  if (!sh) {
    sh = ss.insertSheet(TAB_BRACKET);
    sh.getRange(1, 1, 1, 10).setValues([['NO ACARA', 'PERLAWANAN', 'RUMAH A', 'RUMAH B', 'SKOR A', 'SKOR B', 'STATUS', 'PEMENANG', 'CATATAN', 'DIKEMASKINI']])
      .setFontWeight('bold').setBackground('#4A148C').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
  }
  return sh;
}
/** Pemenang / yang kalah satu perlawanan (hanya bila tamat). Seri → ikut lajur PEMENANG (penalti dsb.). */
function menangBr_(m) {
  if (!m || m.status !== 'tamat' || !m.a || !m.b) return '';
  if (m.pemenang === m.a || m.pemenang === m.b) return m.pemenang;
  const x = Number(m.skorA), y = Number(m.skorB);
  return x > y ? m.a : y > x ? m.b : '';
}
function kalahBr_(m) { const w = menangBr_(m); return !w ? '' : (w === m.a ? m.b : m.a); }
/** Lengkapkan bracket: peserta T3/AKHIR datang daripada keputusan separuh akhir. */
function susunBracket_(br) {
  PERLAWANAN.forEach(k => {
    br[k] = br[k] || { a: '', b: '', skorA: '', skorB: '', status: 'akan', pemenang: '', catatan: '' };
    br[k].kod = k; br[k].nama = NAMA_PERLAWANAN[k];
  });
  br.T3.a = kalahBr_(br.SF1); br.T3.b = kalahBr_(br.SF2);
  br.AKHIR.a = menangBr_(br.SF1); br.AKHIR.b = menangBr_(br.SF2);
  const tamat = menangBr_(br.AKHIR) && menangBr_(br.T3);
  return {
    perlawanan: PERLAWANAN.map(k => br[k]),
    kedudukan: tamat ? [menangBr_(br.AKHIR), kalahBr_(br.AKHIR), menangBr_(br.T3), kalahBr_(br.T3)] : null,
    live: PERLAWANAN.some(k => br[k].status === 'live')
  };
}
function bacaBracketMentah_() {
  const sh = admin_().getSheetByName(TAB_BRACKET);
  const out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, 9).getValues().forEach((r, i) => {
    const no = Number(r[0]), k = bersih_(r[1]);
    if (!r[0] || isNaN(no) || PERLAWANAN.indexOf(k) < 0) return;
    const st = String(r[6]).trim().toLowerCase();
    (out[no] = out[no] || {})[k] = {
      a: bersih_(r[2]), b: bersih_(r[3]), skorA: r[4] === '' ? '' : Number(r[4]), skorB: r[5] === '' ? '' : Number(r[5]),
      status: ['akan', 'live', 'tamat'].indexOf(st) >= 0 ? st : 'akan', pemenang: bersih_(r[7]), catatan: String(r[8]).trim(), baris: i + 2
    };
  });
  return out;
}
function bacaBracket_() {
  const m = bacaBracketMentah_(), out = {};
  Object.keys(m).forEach(no => {
    const o = susunBracket_(m[no]);
    o.perlawanan.forEach(x => { delete x.baris; });
    out[no] = o;
  });
  return out;
}
function tulisBaris_(sh, no, k, m) {
  const nilai = [[no, k, m.a || '', m.b || '', m.skorA === '' ? '' : m.skorA, m.skorB === '' ? '' : m.skorB, m.status || 'akan', m.pemenang || '', m.catatan || '', new Date()]];
  sh.getRange(2, 9, sh.getMaxRows() - 1, 1).setNumberFormat('@');   // catatan "4-3" kekal teks, bukan tarikh
  if (m.baris) sh.getRange(m.baris, 1, 1, 10).setValues(nilai);
  else sh.appendRow(nilai[0]);
}
function skorNombor_(x) {
  if (x === '' || x == null) return '';
  const n = Number(x);
  if (isNaN(n) || n < 0 || n > 999) throw ralat_('Skor tidak sah.');
  return Math.round(n);
}

/**
 * POST bracket (kod admin). tindakan:
 *  cipta  {no, sf1:[A,B], sf2:[C,D]}               — 4 rumah berbeza
 *  skor   {no, perlawanan, skorA, skorB, status, pemenang, catatan}  — status akan|live|tamat
 *  padam  {no, godMaster}
 * God Master diperlukan bila keputusan acara sudah dihantar, atau mengubah separuh akhir selepas
 * perlawanan seterusnya bermula (perlawanan selepasnya diset semula).
 */
function bracket_(b) {
  const no = Number(b.no), tindakan = String(b.tindakan || '');
  const a = senaraiAcara_().filter(x => x.no === no)[0];
  if (!a) throw ralat_('Acara tiada.');
  if (a.jenis === 'perbarisan') throw ralat_('Perbarisan tidak menggunakan bracket.');
  // Keputusan DITOLAK (Sir tekan Gagal): admin betulkan bracket TANPA God Master, keputusan dihantar semula
  const kep = bacaKeputusan_().filter(k => k.no === no);
  const ditolak = kep.some(k => k.status === 'DITOLAK' || k.dikunci);
  const adaKeputusan = kep.length > 0 && !ditolak;
  const susunLama = kep.slice().sort((x, y) => x.kedudukan - y.kedudukan).map(k => k.rumah).join(',');
  const god = () => {
    if (!String(b.godMaster || '').trim()) throw ralat_('Perlu password God Master.');
    semakGod_(b.godMaster);
  };
  let hantar = null, mesejTg = '';
  const lock = kunciKeputusan_();
  if (!lock.tryLock(20000)) throw ralat_('Sistem sibuk. Cuba lagi.');
  try {
    const sh = tabBracket_();
    const lama = bacaBracketMentah_()[no] || {};
    if (tindakan === 'padam') {
      god();
      PERLAWANAN.forEach(k => jagaPengadil_(no, k));
      const brs = PERLAWANAN.map(k => lama[k] && lama[k].baris).filter(Boolean).sort((x, y) => y - x);
      brs.forEach(x => sh.deleteRow(x)); PERLAWANAN.forEach(k => buangPg_(no, k));
      log_('ADMIN (web)', 'Padam bracket (God Master)', 'Acara ' + no);
    } else if (tindakan === 'cipta') {
      const p = [].concat(b.sf1 || [], b.sf2 || []).map(bersih_);
      if (p.length !== 4 || new Set(p).size !== 4 || p.some(x => RUMAH.indexOf(x) < 0)) throw ralat_('Pilih 4 rumah berbeza untuk separuh akhir.');
      const mula = PERLAWANAN.some(k => lama[k] && lama[k].status !== 'akan');
      if (mula || adaKeputusan) god();
      PERLAWANAN.forEach(k => jagaPengadil_(no, k));
      const kosong = { skorA: '', skorB: '', status: 'akan', pemenang: '', catatan: '' };
      tulisBaris_(sh, no, 'SF1', Object.assign({}, kosong, { a: p[0], b: p[1], baris: lama.SF1 && lama.SF1.baris }));
      tulisBaris_(sh, no, 'SF2', Object.assign({}, kosong, { a: p[2], b: p[3], baris: lama.SF2 && lama.SF2.baris }));
      tulisBaris_(sh, no, 'T3', Object.assign({}, kosong, { baris: lama.T3 && lama.T3.baris }));
      tulisBaris_(sh, no, 'AKHIR', Object.assign({}, kosong, { baris: lama.AKHIR && lama.AKHIR.baris }));
      PERLAWANAN.forEach(k => buangPg_(no, k));
      log_('ADMIN (web)', 'Cipta bracket', 'Acara ' + no + ': ' + p[0] + ' v ' + p[1] + ', ' + p[2] + ' v ' + p[3]);
    } else if (tindakan === 'skor') {
      const k = bersih_(b.perlawanan);
      if (PERLAWANAN.indexOf(k) < 0) throw ralat_('Perlawanan tidak sah.');
      if (!lama.SF1) throw ralat_('Bracket belum dicipta.');
      if (adaKeputusan) god();
      jagaPengadil_(no, k);
      const susun = susunBracket_(JSON.parse(JSON.stringify(lama)));
      const m = susun.perlawanan.filter(x => x.kod === k)[0];
      m.baris = lama[k] && lama[k].baris;
      if (!m.a || !m.b) throw ralat_('Peserta ' + NAMA_PERLAWANAN[k] + ' belum diketahui. Tamatkan separuh akhir dahulu.');
      const st = String(b.status || m.status).toLowerCase();
      if (['akan', 'live', 'tamat'].indexOf(st) < 0) throw ralat_('Status tidak sah.');
      const sebelum = menangBr_(m);
      m.skorA = skorNombor_(b.skorA); m.skorB = skorNombor_(b.skorB);
      m.status = st;
      m.catatan = String(b.catatan == null ? m.catatan : b.catatan).replace(/[<>]/g, '').trim().slice(0, 40);
      m.pemenang = bersih_(b.pemenang);
      if (m.pemenang && m.pemenang !== m.a && m.pemenang !== m.b) m.pemenang = '';
      if (st === 'tamat') {
        if (m.skorA === '' || m.skorB === '') throw ralat_('Masukkan skor kedua-dua rumah.');
        if (m.skorA !== m.skorB) m.pemenang = '';
        else if (!m.pemenang) throw ralat_('Skor seri: pilih pemenang (cth. penalti) sebelum tamat.');
      }
      // Ubah keputusan separuh akhir selepas perlawanan seterusnya bermula → God Master, set semula
      if ((k === 'SF1' || k === 'SF2') && sebelum && menangBr_(m) !== sebelum) {
        const terjejas = ['T3', 'AKHIR'].filter(x => lama[x] && lama[x].status !== 'akan');
        if (terjejas.length) {
          if (!adaKeputusan) god();
          terjejas.forEach(x => tulisBaris_(sh, no, x, { skorA: '', skorB: '', status: 'akan', pemenang: '', catatan: '', baris: lama[x].baris }));
        }
      }
      tulisBaris_(sh, no, k, m); buangPg_(no, k);
      if (st === 'live' && (a.status === 'akan' || a.status === 'bersedia')) tukarStatus_(no, 'berlangsung', 'ADMIN (web · bracket)');
      if (st === 'tamat' && (!lama[k] || lama[k].status !== 'tamat' || sebelum !== menangBr_(m))) {
        const w = menangBr_(m);
        mesejTg = '🏆 <b>' + esc_(tajuk_(a)) + '</b> · ' + NAMA_PERLAWANAN[k] + '\n' +
          PERMATA[m.a] + ' ' + m.skorA + ' – ' + m.skorB + ' ' + PERMATA[m.b] + (m.catatan ? ' (' + esc_(m.catatan) + ')' : '') +
          '\nMenang: ' + PERMATA[w];
      }
      log_('ADMIN (web)', 'Skor bracket', 'Acara ' + no + ' ' + k + ': ' + m.a + ' ' + m.skorA + '-' + m.skorB + ' ' + m.b + ' (' + st + ')');
      const akhir = susunBracket_(bacaBracketMentah_()[no]);
      if (akhir.kedudukan && (!adaKeputusan || akhir.kedudukan.join(',') !== susunLama)) hantar = akhir.kedudukan;
    } else throw ralat_('Tindakan tidak dikenali.');
    buangCache_();
  } finally {
    lock.releaseLock();
  }
  if (mesejTg) tgHantar_(mesejTg);
  let mesej = 'Disimpan.';
  if (hantar) {
    const r = hantarKeputusan_({ no: no, godMaster: adaKeputusan ? b.godMaster : '', keputusan: barisBracket_(susunBracket_(bacaBracketMentah_()[no])) });
    mesej = 'Bracket tamat. ' + r.mesej;
  }
  return { ok: true, mesej: mesej, keputusanDihantar: !!hantar };
}

// =====================================================================
// LIGA (pra-sukan: Futsal, Bola Jaring, Badminton, Catur): semua rumah jumpa semua rumah = 6 perlawanan
// setiap acara, susunan ikut Atur Cara. Tab LIGA dalam Sheet Admin (lajur sama seperti BRACKET, dicipta sendiri).
// Bila semua perlawanan tamat → keputusan Tempat 1–4 terus dihantar (SEMENTARA → Telegram Sir).
// Baris 'SERI' (lajur CATATAN = susunan rumah) hanya wujud bila Penyelaras memutuskan kedudukan yang masih seri.
// =====================================================================
const TAB_LIGA = 'LIGA';
const SUSUNAN_LIGA = [['BIRU', 'KUNING'], ['MERAH', 'HIJAU'], ['BIRU', 'MERAH'], ['KUNING', 'HIJAU'], ['BIRU', 'HIJAU'], ['KUNING', 'MERAH']];
/** Mata liga satu perlawanan (bukan mata rumah). Catur: skor ialah mata itu sendiri (1, ½, 0). */
const MATA_LIGA = { menang: 3, seri: 1, kalah: 0 };
function acaraLiga_(a) { return !!a && a.jenis !== 'perbarisan' && /\bLIGA\b/i.test(a.catatan || ''); }
function sistemLiga_(a) { return /CATUR/i.test(a.nama) ? 'catur' : /BADMINTON/i.test(a.nama) ? 'set' : 'gol'; }
/** Badminton: terbaik 3 set, 21 mata tanpa deuce (keputusan Sir Akmal, 25 Dis 2026). Skor perlawanan = bilangan set dimenangi; mata setiap set disimpan dalam CATATAN "21-15, 18-21, 21-19". */
const MATA_SET = 21;
function pemenangSet_(s) { return Math.max(s[0], s[1]) < MATA_SET || s[0] === s[1] ? -1 : s[0] > s[1] ? 0 : 1; }
function kiraSet_(set) { const n = [0, 0]; set.forEach(s => { const w = pemenangSet_(s); if (w >= 0) n[w]++; }); return n; }
function bacaSet_(teks) { return (String(teks || '').match(/\d+-\d+/g) || []).slice(0, 3).map(x => x.split('-').map(Number)); }
/** Set yang dihantar admin. Tamat hanya bila satu rumah menang 2 set (1-1 = wajib Set 3); set selepas itu dibuang. */
function semakSet_(set, tamat) {
  const s = (Array.isArray(set) ? set : []).map(x => [Number(x && x[0]), Number(x && x[1])]);
  if (s.length > 3 || s.some(x => x.some(n => !Number.isInteger(n) || n < 0 || n > MATA_SET) || (x[0] === MATA_SET && x[1] === MATA_SET))) throw ralat_('Skor set tidak sah.');
  if (!tamat) return s.length ? s : [[0, 0]];
  const n = [0, 0], guna = [];
  for (let i = 0; n[0] < 2 && n[1] < 2; i++) {
    const w = s[i] ? pemenangSet_(s[i]) : -1;
    if (w < 0) throw ralat_('Habiskan Set ' + (i + 1) + ' dahulu.');
    n[w]++; guna.push(s[i]);
  }
  return guna;
}
function tabLiga_() {
  const ss = admin_();
  let sh = ss.getSheetByName(TAB_LIGA);
  if (!sh) {
    sh = ss.insertSheet(TAB_LIGA);
    sh.getRange(1, 1, 1, 10).setValues([['NO ACARA', 'PERLAWANAN', 'RUMAH A', 'RUMAH B', 'SKOR A', 'SKOR B', 'STATUS', 'PEMENANG', 'CATATAN', 'DIKEMASKINI']])
      .setFontWeight('bold').setBackground('#4A148C').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
  }
  return sh;
}
/** { no: { G1: {…, baris}, SERI: {catatan, baris} } } */
function bacaLigaMentah_() {
  const sh = admin_().getSheetByName(TAB_LIGA), out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, 9).getValues().forEach((r, i) => {
    const no = Number(r[0]), k = bersih_(r[1]);
    if (!r[0] || isNaN(no) || !/^(G[1-6]|SERI)$/.test(k)) return;
    const st = String(r[6]).trim().toLowerCase();
    (out[no] = out[no] || {})[k] = { skorA: r[4] === '' ? '' : Number(r[4]), skorB: r[5] === '' ? '' : Number(r[5]),
      status: ['akan', 'live', 'tamat'].indexOf(st) >= 0 ? st : 'akan', catatan: String(r[8]).trim(), baris: i + 2 };
  });
  return out;
}
/**
 * Perlawanan + jadual kedudukan satu liga. Susunan: mata liga → beza skor → jumlah skor (Badminton: beza set → beza mata) → keputusan sesama rumah yang seri →
 * keputusan Penyelaras (SERI). kedudukan = null selagi belum tamat; seri = kumpulan rumah yang perlu diputuskan.
 */
function susunLiga_(mentah, sistem, pasangan) {
  const m = mentah || {};
  const perlawanan = (pasangan || SUSUNAN_LIGA).map((p, i) => {
    const x = m['G' + (i + 1)] || {};
    const o = { kod: 'G' + (i + 1), a: p[0], b: p[1], skorA: x.skorA == null ? '' : x.skorA, skorB: x.skorB == null ? '' : x.skorB, status: x.status || 'akan' };
    if (sistem === 'set' && o.status !== 'akan') { o.set = bacaSet_(x.catatan); const n = kiraSet_(o.set); o.skorA = n[0]; o.skorB = n[1]; }
    return o;
  });
  const tamat = perlawanan.filter(x => x.status === 'tamat');
  const kira = (senarai, rumah) => {
    const o = {};
    rumah.forEach(r => { o[r] = { rumah: r, main: 0, menang: 0, seri: 0, kalah: 0, dapat: 0, lepas: 0, kedua: 0, mata: 0 }; });
    senarai.forEach(x => {
      if (!o[x.a] || !o[x.b]) return;
      const poin = (x.set || []).reduce((n, s) => n + s[0] - s[1], 0);
      [[x.a, x.skorA, x.skorB, poin], [x.b, x.skorB, x.skorA, -poin]].forEach(y => {
        const q = o[y[0]], hasil = y[1] > y[2] ? 'menang' : y[1] < y[2] ? 'kalah' : 'seri';
        q.main++; q[hasil]++; q.dapat += y[1]; q.lepas += y[2]; q.kedua += sistem === 'set' ? y[3] : y[1];
        q.mata += sistem === 'catur' ? y[1] : MATA_LIGA[hasil];
      });
    });
    return o;
  };
  const semua = kira(tamat, RUMAH), kunci = r => { const q = semua[r]; return [q.mata, q.dapat - q.lepas, q.kedua].join('|'); };
  const kumpul = {};
  RUMAH.forEach(r => { (kumpul[kunci(r)] = kumpul[kunci(r)] || []).push(r); });
  const sesama = {};
  Object.keys(kumpul).forEach(k => { const o = kira(tamat, kumpul[k]); kumpul[k].forEach(r => { sesama[r] = o[r].mata; }); });
  const putus = m.SERI ? m.SERI.catatan.split(',').map(bersih_) : [];
  const beza = (x, y) => semua[y].mata - semua[x].mata || (semua[y].dapat - semua[y].lepas) - (semua[x].dapat - semua[x].lepas) ||
    semua[y].kedua - semua[x].kedua || sesama[y] - sesama[x];
  const susun = RUMAH.slice().sort((x, y) => beza(x, y) || putus.indexOf(x) - putus.indexOf(y) || RUMAH.indexOf(x) - RUMAH.indexOf(y));
  const habis = tamat.length === perlawanan.length, seri = [];
  if (habis && putus.length !== RUMAH.length) susun.forEach((r, i) => {
    if (i && beza(susun[i - 1], r) === 0) { const k = seri[seri.length - 1]; if (k && k.indexOf(susun[i - 1]) >= 0) k.push(r); else seri.push([susun[i - 1], r]); }
  });
  return { sistem: sistem, perlawanan: perlawanan, jadual: susun.map(r => semua[r]), live: perlawanan.some(x => x.status === 'live'),
    kedudukan: habis && !seri.length ? susun : null, seri: seri };
}
/** 2.5 → "2½" (Catur). */
function teksSetengah_(n) { return n % 1 ? (Math.floor(n) || '') + '½' : String(n); }
/** Nama wakil rumah dalam acara liga individu (Catur) daripada pendaftaran yang Sah. */
function wakilLiga_(no) {
  const o = {};
  bacaPeserta_().forEach(p => { if (p.no === no && /^Sah/.test(p.status) && !o[p.rumah]) o[p.rumah] = p.nama; });
  return o;
}

/**
 * POST liga (kod admin). tindakan:
 *  skor {no, perlawanan: G1–G6, skorA, skorB, status: akan|live|tamat}  — "akan" = set semula perlawanan; Badminton: set [[21,15],…] ganti skorA/skorB
 *  seri {no, susunan: [4 rumah]}                                       — putuskan kedudukan yang masih seri
 * God Master diperlukan bila keputusan acara sudah dihantar (kecuali DITOLAK), sama seperti bracket.
 */
function liga_(b) {
  const no = Number(b.no), tindakan = String(b.tindakan || '');
  const a = senaraiAcara_().filter(x => x.no === no)[0];
  if (!a) throw ralat_('Acara tiada.');
  if (!acaraLiga_(a)) throw ralat_('Acara ini bukan liga.');
  const sistem = sistemLiga_(a);
  const kep = bacaKeputusan_().filter(k => k.no === no);
  const ditolak = kep.some(k => k.status === 'DITOLAK' || k.dikunci);
  const adaKeputusan = kep.length > 0 && !ditolak;
  const susunLama = kep.slice().sort((x, y) => x.kedudukan - y.kedudukan).map(k => k.rumah).join(',');
  if (adaKeputusan) {
    if (!String(b.godMaster || '').trim()) throw ralat_('Perlu password God Master.');
    semakGod_(b.godMaster);
  }
  let akhir;
  const lock = kunciKeputusan_();
  if (!lock.tryLock(20000)) throw ralat_('Sistem sibuk. Cuba lagi.');
  try {
    const sh = tabLiga_(), lama = bacaLigaMentah_()[no] || {}, kini = susunLiga_(lama, sistem, pasanganLiga_(a));
    if (tindakan === 'skor') {
      const k = bersih_(b.perlawanan), m = kini.perlawanan.filter(x => x.kod === k)[0];
      if (!m) throw ralat_('Perlawanan tidak sah.');
      jagaPengadil_(no, k);
      const st = String(b.status || m.status).toLowerCase();
      if (['akan', 'live', 'tamat'].indexOf(st) < 0) throw ralat_('Status tidak sah.');
      if (st === 'akan') { m.skorA = m.skorB = ''; delete m.set; }
      else if (sistem === 'set') {
        m.set = semakSet_(b.set, st === 'tamat');
        const n = kiraSet_(m.set); m.skorA = n[0]; m.skorB = n[1];
        m.catatan = m.set.map(s => s.join('-')).join(', ');
      }
      else if (sistem === 'catur') {
        const x = Number(b.skorA), y = Number(b.skorB), sah = (b.skorA !== '' && b.skorA != null) && [0, 0.5, 1].indexOf(x) >= 0 && x + y === 1;
        if (st === 'tamat' && !sah) throw ralat_('Pilih menang atau seri.');
        m.skorA = st === 'tamat' ? x : ''; m.skorB = st === 'tamat' ? y : '';
      } else { m.skorA = skorNombor_(b.skorA); m.skorB = skorNombor_(b.skorB); }
      if (st === 'tamat' && (m.skorA === '' || m.skorB === '')) throw ralat_('Masukkan skor kedua-dua rumah.');
      m.status = st; m.baris = lama[k] && lama[k].baris;
      tulisBaris_(sh, no, k, m); buangPg_(no, k);
      // Skor berubah: keputusan seri yang lama tidak sah lagi
      if (lama.SERI && lama.SERI.catatan) tulisBaris_(sh, no, 'SERI', { skorA: '', skorB: '', baris: lama.SERI.baris });
      if (st === 'live' && (a.status === 'akan' || a.status === 'bersedia')) tukarStatus_(no, 'berlangsung', 'ADMIN (web · liga)');
      log_('ADMIN (web)', 'Skor liga', 'Acara ' + no + ' ' + k + ': ' + m.a + ' ' + m.skorA + '-' + m.skorB + ' ' + m.b + (m.catatan ? ' [' + m.catatan + ']' : '') + ' (' + st + ')');
    } else if (tindakan === 'seri') {
      const p = (b.susunan || []).map(bersih_);
      if (!kini.seri.length) throw ralat_('Tiada kedudukan seri untuk diputuskan.');
      if (p.length !== RUMAH.length || RUMAH.some(r => p.indexOf(r) < 0)) throw ralat_('Susunan rumah tidak lengkap.');
      tulisBaris_(sh, no, 'SERI', { skorA: '', skorB: '', catatan: p.join(','), baris: lama.SERI && lama.SERI.baris });
      log_('ADMIN (web)', 'Putuskan seri liga', 'Acara ' + no + ': ' + p.join(', '));
    } else throw ralat_('Tindakan tidak dikenali.');
    akhir = susunLiga_(bacaLigaMentah_()[no], sistem, pasanganLiga_(a));
    buangCache_();
  } finally {
    lock.releaseLock();
  }
  if (!akhir.kedudukan || (adaKeputusan && akhir.kedudukan.join(',') === susunLama)) return { ok: true, mesej: 'Disimpan.', keputusanDihantar: false };
  const r = hantarKeputusan_({ no: no, godMaster: adaKeputusan ? b.godMaster : '', keputusan: barisLiga_(a, akhir) });
  return { ok: true, mesej: 'Liga tamat. ' + r.mesej, keputusanDihantar: true };
}

// =====================================================================
// RUANG PENGADIL (/pengadil, permintaan Sir Akmal 25 Dis 2026): pengadil buat skor LIVE sendiri, ganti kertas skor.
// Satu kod untuk semua pengadil (Script Properties KOD_PENGADIL, ditaip sendiri oleh Sir di web admin › Pengadil).
// Yang tekan Mula sahaja boleh ubah skor perlawanan itu; pengadil lain lihat sahaja. Semua set / separuh masa tamat →
// tandatangan → perlawanan itu TERUS dihantar ke Telegram (setiap perlawanan, tidak dikumpul) → Sir tekan Lulus / Gagal.
// Semua perlawanan satu acara lulus → keputusan Tempat 1–4 terus RASMI (Sir tidak perlu luluskan dua kali).
// Skor semasa: Script Properties PG_<no>_<perlawanan> (cepat, tanpa kunci; hanya pemegang yang menulis) + cache untuk web awam.
// Tab LIGA / BRACKET ditulis semasa Mula dan selepas tandatangan. Tab PENGADIL = rekod setiap tandatangan (ganti kertas).
// =====================================================================
const TAB_PENGADIL = 'PENGADIL';
const LAJUR_PENGADIL = ['NO ACARA', 'PERLAWANAN', 'ACARA', 'RUMAH A', 'SKOR', 'RUMAH B', 'BUTIRAN', 'PENGADIL', 'MULA', 'TAMAT', 'STATUS', 'TANDATANGAN'];
/**
 * Cara kiraan setiap sukan (Atur Cara & Peraturan). j: gol = 2 separuh masa, set = terbaik 3, catur = menang / seri.
 * had = mata penamat setiap set; masa = set boleh ditamatkan bila masa habis; jumlah = 1-1 dikira jumlah mata dahulu;
 * pemain = skor ialah pemain yang masih tinggal, bermula daripada nombor ini.
 */
function formatPengadil_(a) {
  const n = bersih_(a.nama), f = /CATUR/.test(n) ? { j: 'catur', n: 'Perlawanan' }
    : /BADMINTON/.test(n) ? { j: 'set', n: 'Set', had: [MATA_SET, MATA_SET, MATA_SET] }
    : /PING ?PONG/.test(n) ? { j: 'set', n: 'Set', had: [11, 11, 1], jumlah: true }
    : /BOLA TAMPAR/.test(n) ? { j: 'set', n: 'Set', had: [11, 11, 7], masa: true }
    : /DODGEBALL/.test(n) ? { j: 'set', n: 'Pusingan', pemain: 6, masa: true }
    : { j: 'gol', n: 'Separuh masa' };
  f.liga = acaraLiga_(a);
  return f;
}
// ---------- Jadual perlawanan (tab JADUAL PERLAWANAN, Sheet Admin) ----------
// Satu baris setiap perlawanan: NO ACARA | ACARA | PERLAWANAN (G1–G6 / SF1, SF2, T3, AKHIR) | MASA | TEMPAT | RUMAH A | RUMAH B | CATATAN.
// MASA dan TEMPAT mengatasi nilai lalai di bawah. RUMAH A/B (liga sahaja) menetapkan pasangan G1–G6; jika tidak lengkap, SUSUNAN_LIGA dipakai.
// Ubah Atur Cara → ubah tab ini sahaja, web ikut. Jangan tukar pasangan selepas liga acara itu bermula (skor disimpan ikut G1–G6).
const TAB_JADUAL = 'JADUAL PERLAWANAN';
let _jadual = null;
/** { no: { kod: { masa: 'HH:MM', tempat, a, b } } }. Tiada tab = {}. */
function bacaJadual_() {
  if (_jadual) return _jadual;
  const out = {};
  try {
    const sh = admin_().getSheetByName(TAB_JADUAL);
    if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 7).getDisplayValues().forEach(r => {
      const no = Number(r[0]), kod = bersih_(r[2]);
      if (!String(r[0]).trim() || isNaN(no) || !/^(G[1-6]|SF1|SF2|T3|AKHIR)$/.test(kod)) return;
      (out[no] = out[no] || {})[kod] = { masa: masaDari_(r[3]), tempat: String(r[4]).trim(), a: bersih_(r[5]), b: bersih_(r[6]) };
    });
  } catch (e) { console.error('Jadual perlawanan: ' + e.message); }
  return (_jadual = out);
}
/** Pasangan G1–G6 satu liga: daripada JADUAL PERLAWANAN jika lengkap (6 pasangan berbeza, setiap rumah lawan semua), jika tidak SUSUNAN_LIGA. */
function pasanganLiga_(a) {
  const j = bacaJadual_()[a.no] || {}, ada = {};
  const p = SUSUNAN_LIGA.map((x, i) => { const s = j['G' + (i + 1)]; return s && s.a && s.b ? [s.a, s.b] : null; });
  const sah = p.every(x => {
    if (!x || RUMAH.indexOf(x[0]) < 0 || RUMAH.indexOf(x[1]) < 0 || x[0] === x[1]) return false;
    const k = x.slice().sort().join();
    return ada[k] ? false : (ada[k] = true);
  });
  return sah ? p : SUSUNAN_LIGA;
}
/** Masa & gelanggang lalai setiap perlawanan ikut Atur Cara Pra-Sukan 2027 (minit selepas masa mula acara dalam SENARAI ACARA). Tab JADUAL PERLAWANAN mengatasi. */
const SLOT_DODGEBALL = {
  PB: { SF1: [0, 1], SF2: [0, 2], T3: [24, 3], AKHIR: [48, 1] }, LB: { SF1: [0, 3], SF2: [12, 1], T3: [36, 1], AKHIR: [48, 2] },
  PC: { SF1: [12, 2], SF2: [12, 3], T3: [36, 2], AKHIR: [48, 3] }, LC: { SF1: [24, 1], SF2: [24, 2], T3: [36, 3], AKHIR: [60, 1] }
};
const SLOT_PINGPONG = { C: { SF1: [0, 1], SF2: [0, 2], T3: [20, 1], AKHIR: [30, 1] }, D: { SF1: [0, 1], SF2: [0, 2], T3: [10, 2], AKHIR: [20, 2] } };
function slotPerlawanan_(a, kod) {
  const n = bersih_(a.nama), g = Number(kod.slice(1)) - 1, i = PERLAWANAN.indexOf(kod);
  let s = null;   // [minit, tempat]
  if (acaraLiga_(a)) {
    const dua = Math.floor(g / 2);
    s = /JARING/.test(n) ? [13 * g, 'Court Bola Jaring'] : /FUTSAL/.test(n) ? [26 * dua, 'Futsal Court ' + (g % 2 + 1)]
      : /BADMINTON/.test(n) ? [30 * dua, 'Badminton Court ' + (g % 2 + 1)] : /CATUR/.test(n) ? [25 * dua, 'Maker Lab'] : null;
  } else if (i >= 0) {
    const d = (SLOT_DODGEBALL[a.jantina + a.kategori] || {})[kod], p = (SLOT_PINGPONG[a.kategori] || {})[kod];
    s = /DODGEBALL/.test(n) ? d && [d[0], 'Dodgeball Court ' + d[1]] : /PING ?PONG/.test(n) ? p && [p[0], 'Ping Pong Meja ' + p[1]]
      : /FIFA/.test(n) ? [15 * i, 'FIFA Stesen ' + a.kategori] : /BOLA TAMPAR/.test(n) ? [18 * i, 'Gelanggang Bola Tampar'] : null;
  }
  const j = /^(\d+):(\d+)$/.exec(a.masa || ''), m = j && Number(j[1]) * 60 + Number(j[2]) + (s ? s[0] : 0), x = (bacaJadual_()[a.no] || {})[kod] || {};
  return { masa: x.masa || (j ? dua_(Math.floor(m / 60)) + ':' + dua_(m % 60) : ''), tempat: x.tempat || (s ? s[1] : (a.tempat || '')) };
}

// ---------- Kiraan skor (sama seperti assets/js/pengadil.js) ----------
/** Set ke-i sudah tamat? */
function setTamat_(f, p, ct, i) {
  const s = p[i];
  if (!s || s[0] === s[1]) return false;
  return !!ct[i] || (f.pemain ? Math.min(s[0], s[1]) === 0 : Math.max(s[0], s[1]) >= f.had[i]);
}
/** Skor yang dihantar telefon pengadil: bentuk dan had disemak. */
function semakBahagian_(f, p) {
  const maks = f.j === 'catur' ? 1 : f.j === 'gol' ? 2 + (f.liga ? 0 : 1) : 3;
  const s = (Array.isArray(p) ? p : []).map(x => [Number(x && x[0]), Number(x && x[1])]);
  const sah = s.length && s.length <= maks && s.every((x, i) => f.j === 'catur'
    ? x.every(n => [0, 0.5, 1].indexOf(n) >= 0) && (x[0] + x[1] === 1 || x[0] + x[1] === 0)
    : x.every(n => Number.isInteger(n) && n >= 0 && n <= (f.pemain || (f.had && f.had[i]) || 99)) && !(f.had && x[0] === f.had[i] && x[1] === f.had[i]));
  if (!sah) throw ralat_('Skor tidak sah.');
  return s;
}
/** Keputusan penuh perlawanan. Ralat jika belum habis: { a, b, menang: 'a'|'b'|'' (seri), catatan, p }. */
function kiraPengadil_(f, p, ct) {
  const teks = list => list.map(x => x.join('-')).join(', '), siapa = (x, y) => x > y ? 'a' : y > x ? 'b' : '';
  if (f.j === 'catur') {
    if (p[0][0] + p[0][1] !== 1) throw ralat_('Pilih menang atau seri.');
    return { a: p[0][0], b: p[0][1], menang: siapa(p[0][0], p[0][1]), catatan: '', p: p };
  }
  if (f.j === 'gol') {
    if (p.length < 2) throw ralat_('Habiskan separuh masa kedua dahulu.');
    const a = p[0][0] + p[1][0], b = p[0][1] + p[1][1];
    if (a !== b || f.liga) return { a: a, b: b, menang: siapa(a, b), catatan: teks(p.slice(0, 2)), p: p.slice(0, 2) };
    if (!p[2] || p[2][0] === p[2][1]) throw ralat_('Seri. Buat penalti untuk tentukan pemenang.');
    return { a: a, b: b, menang: siapa(p[2][0], p[2][1]), catatan: 'Penalti ' + p[2].join('-'), p: p };
  }
  const n = [0, 0], guna = [];
  for (let i = 0; n[0] < 2 && n[1] < 2; i++) {
    if (i === 2 && f.jumlah) {   // Ping Pong 1-1: jumlah mata dua set, kemudian satu mata penentu
      const a = p[0][0] + p[1][0], b = p[0][1] + p[1][1];
      if (a !== b) return { a: 1, b: 1, menang: siapa(a, b), catatan: teks(guna) + ' · Jumlah ' + a + '-' + b, p: guna };
    }
    if (!setTamat_(f, p, ct, i)) throw ralat_('Habiskan ' + f.n + ' ' + (i + 1) + ' dahulu.');
    n[p[i][0] > p[i][1] ? 0 : 1]++; guna.push(p[i]);
  }
  return { a: n[0], b: n[1], menang: siapa(n[0], n[1]), catatan: teks(guna), p: guna };
}

/** Data awam dalam cache (30 saat) + skor terkini pengadil. */
function segarPg_(teks) {
  if (teks.indexOf('"pengadil":1') < 0) return teks;
  const d = JSON.parse(teks), kunci = [];
  d.acara.forEach(a => ((a.liga || a.bracket || {}).perlawanan || []).forEach(m => { if (m.pengadil) kunci.push(kunciPg_(a.no, m.kod)); }));
  const x = CacheService.getScriptCache().getAll(kunci);
  tampalPg_(d.acara, k => x[k]);
  return JSON.stringify(d);
}
// ---------- Rekod semasa setiap perlawanan ----------
/** { o: nama pengadil, al: telefon, p: skor setiap bahagian, ct: set ditamatkan masa, st: live|gagal|semak|sah, m: mula, h: tamat, cap, msg } */
function kunciPg_(no, kod) { return 'PG_' + no + '_' + kod; }
function bacaPg_(no, kod) { try { return JSON.parse(prop_(kunciPg_(no, kod)) || 'null'); } catch (e) { return null; } }
function tulisPg_(no, kod, r) {
  const s = JSON.stringify(r);
  setProp_(kunciPg_(no, kod), s);
  CacheService.getScriptCache().put(kunciPg_(no, kod), s, 21600);
}
function buangPg_(no, kod) {
  const r = bacaPg_(no, kod);
  if (!r) return;
  if (r.st === 'semak' && r.msg) tg_('editMessageReplyMarkup', { chat_id: prop_('TELEGRAM_CHAT_ID'), message_id: Number(r.msg), reply_markup: { inline_keyboard: [[{ text: 'Skor diubah oleh admin', callback_data: 'X' }]] } });
  buangProp_(kunciPg_(no, kod)); CacheService.getScriptCache().remove(kunciPg_(no, kod));
}
/** Admin mengubah skor di tab Bracket & liga: tidak boleh semasa pengadil sedang buat scoring. */
function jagaPengadil_(no, kod) {
  const r = bacaPg_(no, kod);
  if (r && r.o && (r.st === 'live' || r.st === 'gagal')) throw ralat_('Pengadil ' + r.o + ' sedang buat scoring perlawanan ini. Tekan Lepaskan scoring di tab Pengadil dahulu.');
}
function perlawananPg_(a) { return acaraLiga_(a) ? SUSUNAN_LIGA.map((x, i) => 'G' + (i + 1)) : PERLAWANAN; }
/** Letak skor semasa pengadil ke dalam data web. ambil(kunci) = teks JSON rekod atau null. */
function tampalPg_(acara, ambil) {
  acara.forEach(a => {
    const x = a.liga || a.bracket;
    if (!x || !x.live) return;
    x.perlawanan.forEach(m => {
      if (m.status !== 'live') return;
      let r = null;
      try { r = JSON.parse(ambil(kunciPg_(a.no, m.kod)) || 'null'); } catch (e) { r = null; }
      if (!r || (r.st !== 'live' && r.st !== 'gagal')) return;
      if (r.o) m.pengadil = 1;   // admin: skor dikawal pengadil (nama pengadil tidak dihantar ke web awam)
      const f = formatPengadil_(a), n = r.p.length, kini = r.p[n - 1];
      if (f.j === 'catur') return;
      if (f.j === 'gol') {
        const main = r.p.slice(0, 2);
        m.skorA = main.reduce((t, s) => t + s[0], 0); m.skorB = main.reduce((t, s) => t + s[1], 0);
        m[a.liga ? 'bahagian' : 'catatan'] = n > 2 ? 'Penalti ' + kini.join('-') : 'Separuh masa ' + n;
      } else if (a.liga) m.set = r.p;
      else { m.skorA = kini[0]; m.skorB = kini[1]; m.catatan = f.n + ' ' + n + (n > 1 ? ' · ' + r.p.slice(0, -1).map(s => s.join('-')).join(', ') : ''); }
    });
  });
}
function tabPengadil_() {
  const ss = admin_();
  let sh = ss.getSheetByName(TAB_PENGADIL);
  if (!sh) {
    sh = ss.insertSheet(TAB_PENGADIL);
    sh.getRange(1, 1, sh.getMaxRows(), LAJUR_PENGADIL.length).setNumberFormat('@');   // "2-1" kekal teks, bukan tarikh
    sh.getRange(1, 1, 1, LAJUR_PENGADIL.length).setValues([LAJUR_PENGADIL]).setFontWeight('bold').setBackground('#4A148C').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
  }
  return sh;
}
/** Baris terakhir perlawanan ini dalam tab PENGADIL (0 = tiada). */
function barisPengadil_(sh, no, kod) {
  const n = sh.getLastRow() - 1, v = n > 0 ? sh.getRange(2, 1, n, 2).getValues() : [];
  for (let i = v.length - 1; i >= 0; i--) if (Number(v[i][0]) === no && String(v[i][1]) === kod) return i + 2;
  return 0;
}
function statusRekodPg_(no, kod, status) {
  const sh = tabPengadil_(), b = barisPengadil_(sh, no, kod);
  if (b) sh.getRange(b, 11).setValue(status);
}
/** Keadaan sebenar satu perlawanan daripada Sheet. */
function keadaanPg_(a, kod) {
  const liga = acaraLiga_(a), mentah = (liga ? bacaLigaMentah_() : bacaBracketMentah_())[a.no] || {};
  if (perlawananPg_(a).indexOf(kod) < 0) throw ralat_('Perlawanan tidak sah.');
  if (!liga && !mentah.SF1) throw ralat_('Undian acara ini belum dibuat.');
  const susun = liga ? susunLiga_(mentah, sistemLiga_(a), pasanganLiga_(a)) : susunBracket_(JSON.parse(JSON.stringify(mentah)));
  const m = susun.perlawanan.filter(x => x.kod === kod)[0];
  if (!m.a || !m.b) throw ralat_('Menunggu keputusan separuh akhir.');
  m.baris = mentah[kod] && mentah[kod].baris;
  return { liga: liga, m: m, mentah: mentah, susun: susun };
}
function tulisPerlawananPg_(a, kod, k, isi) {
  const x = Object.assign({ skorA: '', skorB: '', pemenang: '', catatan: '' }, isi, { a: k.m.a, b: k.m.b, baris: k.m.baris });
  tulisBaris_(k.liga ? tabLiga_() : tabBracket_(), a.no, kod, x);
  if (k.liga && k.mentah.SERI && k.mentah.SERI.catatan) tulisBaris_(tabLiga_(), a.no, 'SERI', { skorA: '', skorB: '', baris: k.mentah.SERI.baris });
}
function statusSenaraiPg_(a, status) { tab_(TAB.SENARAI).getRange(a.baris, 10).setValue(status); }
function adaKeputusanPg_(no) { return bacaKeputusan_().some(k => k.no === no && k.status !== 'DITOLAK' && !k.dikunci); }

// ---------- POST pengadil ----------
/**
 * {kodP, nama, alat, tindakan, no, perlawanan}. alat = ID rawak telefon (pemegang scoring). tindakan:
 *  senarai | mula | ambil (sambung yang dilepaskan) | skor {p, ct} | lepas | batal (salah tekan Mula) | hantar {p, ct, gambar, ttd}
 */
function pengadil_(b) {
  const k = prop_('KOD_PENGADIL');
  if (!k) throw ralat_('Kod pengadil belum ditetapkan. Tetapkan di web admin › Pengadil dahulu.');
  if (!sama_(b.kodP, k)) { Utilities.sleep(1200); throw ralat_('Kod pengadil salah.'); }
  const nama = teksPendek_(b.nama, 40), alat = String(b.alat || '').replace(/[^a-z0-9]/gi, '').slice(0, 24);
  if (!nama || !alat) throw ralat_('Taip nama anda.');
  if (b.tindakan === 'senarai') return { ok: true, perlawanan: senaraiPengadil_(alat) };
  const no = Number(b.no), kod = bersih_(b.perlawanan);
  if (!no || !/^(G[1-6]|SF1|SF2|T3|AKHIR)$/.test(kod)) throw ralat_('Perlawanan tidak sah.');
  const milik = r => {
    if (!r || r.al !== alat) throw ralat_(r && r.o ? r.o + ' sedang buat scoring perlawanan ini. Anda boleh lihat sahaja.' : 'Scoring perlawanan ini sudah dilepaskan. Buka semula perlawanan ini.');
    if (r.st !== 'live' && r.st !== 'gagal') throw ralat_('Perlawanan ini sudah ditandatangani.');
    return r;
  };
  if (b.tindakan === 'skor') {   // laluan cepat: beberapa pengadil menekan serentak, tanpa Sheet dan tanpa kunci
    const r = milik(bacaPg_(no, kod));
    r.p = semakBahagian_(r.f, b.p); r.ct = (Array.isArray(b.ct) ? b.ct : []).slice(0, 3).map(Boolean); r.o = nama;
    tulisPg_(no, kod, r);
    return { ok: true };
  }
  const a = senaraiAcara_().filter(x => x.no === no)[0];
  if (!a) throw ralat_('Acara tiada.');
  const siapa = 'PENGADIL ' + nama, lock = kunciKeputusan_();
  let gambar = null, r = null;
  if (b.tindakan === 'hantar') {
    const data = String(b.gambar || '').replace(/^data:image\/png;base64,/, '');
    if (data.length < 200 || data.length > 700000) throw ralat_('Tandatangan tiada. Cuba tandatangan sekali lagi.');
    gambar = Utilities.newBlob(Utilities.base64Decode(data), 'image/png', 'tandatangan.png');
  }
  if (!lock.tryLock(25000)) throw ralat_('Sistem sibuk. Cuba lagi.');
  try {
    r = bacaPg_(no, kod);
    if (b.tindakan === 'mula' || b.tindakan === 'ambil') {
      if (r && r.o && r.al !== alat) throw ralat_(r.o + ' sedang buat scoring perlawanan ini. Anda boleh lihat sahaja.');
      if (r && (r.st === 'semak' || r.st === 'sah')) throw ralat_('Perlawanan ini sudah ditandatangani.');
      if (adaKeputusanPg_(no)) throw ralat_('Keputusan acara ini sudah dihantar.');
      const x = keadaanPg_(a, kod), f = formatPengadil_(a);
      if (!r) {
        if (x.m.status === 'tamat') throw ralat_('Perlawanan ini sudah tamat.');
        const ada = x.m.status === 'live';   // dimulakan oleh admin: sambung skornya
        const mula = ada && x.m.set && x.m.set.length ? x.m.set : ada && f.j === 'gol' && x.m.skorA !== '' ? [[x.m.skorA, x.m.skorB]] : [[f.pemain || 0, f.pemain || 0]];
        r = { p: mula, ct: [], st: 'live', m: Date.now(), f: f };
      }
      r.o = nama; r.al = alat;
      tulisPg_(no, kod, r);
      if (x.m.status !== 'live') tulisPerlawananPg_(a, kod, x, { skorA: f.j === 'catur' ? '' : 0, skorB: f.j === 'catur' ? '' : 0, status: 'live', catatan: f.j === 'set' && x.liga ? '0-0' : '' });
      if (a.status !== 'berlangsung') tukarStatus_(no, 'berlangsung', siapa);
      buangCache_();
      log_(siapa, b.tindakan === 'mula' ? 'Mula perlawanan' : 'Sambung scoring', 'Acara ' + no + ' ' + kod);
    } else if (b.tindakan === 'lepas') {
      r = milik(r); r.o = ''; r.al = '';
      tulisPg_(no, kod, r); buangCache_();
      log_(siapa, 'Lepaskan scoring', 'Acara ' + no + ' ' + kod);
    } else if (b.tindakan === 'batal') {
      r = milik(r);
      if (r.p.length > 1 || r.p[0].some(n => n !== (r.f.pemain || 0))) throw ralat_('Skor sudah bermula. Kosongkan skor dahulu.');
      const x = keadaanPg_(a, kod);
      tulisPerlawananPg_(a, kod, x, { status: 'akan' });
      buangPg_(no, kod);
      if (x.susun.perlawanan.every(m => m.kod === kod || m.status === 'akan')) statusSenaraiPg_(a, 'akan');
      buangCache_(); r = null;
      log_(siapa, 'Batal mula perlawanan', 'Acara ' + no + ' ' + kod);
    } else if (b.tindakan === 'hantar') {
      if (r && r.al === alat && r.st === 'semak') return { ok: true, rekod: paparPg_(r, alat) };   // rangkaian terputus, dihantar semula
      r = milik(r);
      const p = semakBahagian_(r.f, b.p), h = kiraPengadil_(r.f, p, (Array.isArray(b.ct) ? b.ct : []).map(Boolean)), x = keadaanPg_(a, kod);
      tulisPerlawananPg_(a, kod, x, { skorA: h.a, skorB: h.b, status: 'tamat', catatan: h.catatan, pemenang: !x.liga && h.a === h.b ? x.m[h.menang] : '' });
      const kini = new Date();
      Object.assign(r, { p: h.p, ct: (b.ct || []).slice(0, h.p.length).map(Boolean), o: nama, st: 'semak', h: kini.getTime(), cap: Math.floor(kini.getTime() / 1000), msg: '' });
      tulisPg_(no, kod, r); setProp_('PG_SEMAK', '1');
      tabPengadil_().appendRow([no, kod, tajuk_(a), x.m.a, teksSetengah_(h.a) + '-' + teksSetengah_(h.b), x.m.b, h.catatan, nama,
        Utilities.formatDate(new Date(r.m), TZ, 'dd/MM/yyyy HH:mm'), Utilities.formatDate(kini, TZ, 'dd/MM/yyyy HH:mm'), 'MENUNGGU SIR',
        String(b.ttd || '').replace(/[^ML0-9 .]/g, '').slice(0, 20000)]);
      if (susunPg_(a).habis) statusSenaraiPg_(a, 'selesai');
      buangCache_();
      log_(siapa, 'Tandatangan keputusan perlawanan', 'Acara ' + no + ' ' + kod + ': ' + x.m.a + ' ' + h.a + '-' + h.b + ' ' + x.m.b + (h.catatan ? ' [' + h.catatan + ']' : ''));
    } else throw ralat_('Tindakan tidak dikenali.');
  } finally { lock.releaseLock(); }
  if (b.tindakan === 'hantar') {
    try { hantarPg_(a, kod, r, gambar); } catch (e) { console.error('hantarPg_: ' + (e.stack || e)); }
  }
  return { ok: true, rekod: r ? paparPg_(r, alat) : null };
}
function paparPg_(r, alat) {
  return { o: r.o, saya: !!r.o && r.al === alat, p: r.p, ct: r.ct || [], st: r.st, m: r.m, h: r.h || 0 };
}
/** Semua perlawanan (liga & kalah mati) untuk halaman pengadil dan tab Pengadil admin. */
function senaraiPengadil_(alat) {
  const semua = PropertiesService.getScriptProperties().getProperties(), out = [];
  dataPenuh_().acara.forEach(a => {
    const x = a.liga || a.bracket;
    if (!x) return;
    const f = formatPengadil_(a), sudah = !!(a.keputusan && a.keputusan.length && !a.dikunci);
    x.perlawanan.forEach(m => {
      const s = slotPerlawanan_(a, m.kod);
      let r = null;
      try { r = JSON.parse(semua[kunciPg_(a.no, m.kod)] || 'null'); } catch (e) { r = null; }
      const o = { no: a.no, kod: m.kod, nama: a.nama, jantina: a.jantina, kategori: a.kategori, tarikhISO: a.tarikhISO, masa: s.masa, tempat: s.tempat,
        a: m.a, b: m.b, f: f, st: m.status, o: '', saya: false, p: m.set || [], ct: [], skor: m.status === 'akan' ? null : [m.skorA, m.skorB], catatan: m.catatan || '', tutup: sudah };
      if (r) Object.assign(o, paparPg_(r, alat));
      out.push(o);
    });
  });
  return out;
}

// ---------- Telegram: setiap perlawanan ----------
const NAMA_G = kod => NAMA_PERLAWANAN[kod] || 'Perlawanan ' + kod.slice(1);
/** Kedudukan acara jika semua perlawanan sudah tamat. */
function susunPg_(a) {
  const liga = acaraLiga_(a), m = (liga ? bacaLigaMentah_() : bacaBracketMentah_())[a.no] || {};
  const s = liga ? susunLiga_(m, sistemLiga_(a), pasanganLiga_(a)) : susunBracket_(m);
  return { liga: liga, s: s, habis: s.perlawanan.every(x => x.status === 'tamat'), kedudukan: s.kedudukan };
}
/** Baris keputusan Tempat 1–4 daripada liga / bracket yang sudah tamat. */
function barisLiga_(a, s) {
  const wakil = a.jenis === 'individu' ? wakilLiga_(a.no) : {};
  return s.jadual.map(q => ({ rumah: q.rumah, nama: wakil[q.rumah] || '', catatan: teksSetengah_(q.mata) + ' mata liga' }));
}
function barisBracket_(s) {
  const skor = kod => { const m = s.perlawanan.filter(x => x.kod === kod)[0]; return m.skorA + '-' + m.skorB + (m.catatan ? ' ' + m.catatan : ''); };
  return s.kedudukan.map((r, i) => ({ rumah: r, nama: '', catatan: (i < 2 ? 'Akhir ' + skor('AKHIR') : 'T3 ' + skor('T3')).slice(0, 40) }));
}
function kapsyenPg_(a, kod, r, akhir) {
  const x = susunPg_(a), m = x.s.perlawanan.filter(y => y.kod === kod)[0], f = r.f, s = slotPerlawanan_(a, kod);
  const h = kiraPengadil_(f, r.p, r.ct || []), menang = h.menang ? PERMATA[m[h.menang]] : '';
  let t = '<b>Keputusan perlawanan</b> · Acara ' + a.no + '\n' + esc_(tajuk_(a)) + ' · ' + NAMA_G(kod) + (s.tempat ? '\n' + esc_(s.tempat) : '') +
    '\n\n<b>' + PERMATA[m.a] + '  ' + teksSetengah_(h.a) + ' : ' + teksSetengah_(h.b) + '  ' + PERMATA[m.b] + '</b>';
  if (f.j !== 'catur') t += '\n' + r.p.map((q, i) => (f.j === 'gol' && i === 2 ? 'Penalti' : f.jumlah && i === 2 ? 'Mata penentu' : f.n + ' ' + (i + 1)) + ': ' + q.join('-')).join('\n');
  t += '\n' + (menang ? 'Menang: <b>' + menang + '</b>' : 'Keputusan: <b>Seri</b>') + (f.jumlah && h.a === h.b ? ' (jumlah mata)' : '') +
    '\nPengadil: ' + esc_(r.o) + ' · ' + jam_(new Date(r.m)) + '–' + jam_(new Date(r.h));
  if (x.habis && !akhir) t += x.kedudukan ? '\n\n<b>Semua perlawanan tamat. Kedudukan acara:</b>\n' + x.kedudukan.map((q, i) => (i + 1) + '. ' + PERMATA[q]).join('\n')
    : '\n\nSemua perlawanan tamat, tetapi kedudukan masih seri. Penyelaras putuskan di web admin › Bracket & liga.';
  return t;
}
function butangPg_(no, kod, cap) { return { inline_keyboard: [[{ text: 'Lulus', callback_data: 'PL|' + no + '|' + kod + '|' + cap }, { text: 'Gagal', callback_data: 'PG|' + no + '|' + kod + '|' + cap }]] }; }
function hantarPg_(a, kod, r, gambar) {
  const chat = prop_('TELEGRAM_CHAT_ID');
  if (!chat) return;
  const teks = kapsyenPg_(a, kod, r) + '\n\nAuto lulus ' + jam_(new Date(r.h + tetapan_().autoMinit * 60000)) + ' jika tiada tindakan.', butang = butangPg_(a.no, kod, r.cap);
  const j = tg_('sendPhoto', { chat_id: String(chat), photo: gambar, parse_mode: 'HTML', caption: teks, reply_markup: JSON.stringify(butang) });
  const id = j && j.ok ? j.result.message_id : tgHantar_(teks, butang.inline_keyboard);   // gambar gagal: hantar teks sahaja
  if (!id) return;
  const kini = bacaPg_(a.no, kod);
  if (kini && kini.st === 'semak' && kini.cap === r.cap) { kini.msg = id; kini.foto = !!(j && j.ok); tulisPg_(a.no, kod, kini); }
}
/** Lulus / Gagal satu perlawanan. Dipanggil dalam kunci (Telegram & auto). Pulangkan { pendek, teks (HTML) }. */
function putusPg_(no, kod, lulus, cap, siapa) {
  const a = senaraiAcara_().filter(x => x.no === no)[0], r = bacaPg_(no, kod);
  if (!a || !r) return { pendek: 'Perlawanan ini sudah diubah oleh admin.', teks: '' };
  if (cap && r.cap !== cap) return { pendek: 'Mesej lama. Rujuk mesej terbaharu.', teks: '' };
  if (r.st !== 'semak') return { pendek: r.st === 'sah' ? 'Sudah diluluskan.' : 'Sudah dipulangkan kepada pengadil.', teks: '' };
  const asal = kapsyenPg_(a, kod, r, true), nama = 'Acara ' + no + ' ' + tajuk_(a) + ' · ' + NAMA_G(kod);
  if (lulus) {
    r.st = 'sah'; tulisPg_(no, kod, r);
    statusRekodPg_(no, kod, 'LULUS · ' + siapa);
    log_(siapa, 'Lulus keputusan perlawanan', nama);
    return { pendek: 'Lulus.', teks: asal + '\n\n✅ <b>LULUS</b> · ' + esc_(siapa) + ' ' + jam_(new Date()) + rasmikanPg_(a, siapa) };
  }
  const x = keadaanPg_(a, kod), kep = bacaKeputusan_();
  if (kep.some(k => k.no === no && k.status === 'RASMI')) return { pendek: 'Keputusan acara sudah RASMI. Pinda di web admin.', teks: '' };
  if (/^SF/.test(kod) && ['T3', 'AKHIR'].some(k => x.mentah[k] && x.mentah[k].status !== 'akan')) return { pendek: 'Perlawanan akhir / tempat ketiga sudah bermula. Betulkan di web admin.', teks: '' };
  r.st = 'gagal'; r.h = 0; tulisPg_(no, kod, r);
  tulisPerlawananPg_(a, kod, x, { skorA: x.m.skorA, skorB: x.m.skorB, status: 'live', catatan: x.liga ? x.m.set ? x.m.set.map(s => s.join('-')).join(', ') : '' : '' });
  if (kep.some(k => k.no === no && k.status === 'SEMENTARA')) {   // seri yang sudah diputuskan Penyelaras: keputusan acara ditarik balik
    tulisKeputusan_(kep.filter(k => k.no !== no)); tutupMesejTelegram_(no, 'Ditarik balik: satu perlawanan ditolak.');
  }
  statusSenaraiPg_(a, 'berlangsung');
  statusRekodPg_(no, kod, 'GAGAL · ' + siapa);
  buangCache_();
  log_(siapa, 'Gagal keputusan perlawanan', nama);
  return { pendek: 'Gagal. Dipulangkan kepada pengadil.', teks: asal + '\n\n❌ <b>GAGAL</b> ' + jam_(new Date()) + '\nDipulangkan kepada pengadil ' + esc_(r.o) + ' untuk dibetulkan dan ditandatangan semula.' };
}
/** Semua perlawanan acara ini tamat dan lulus → keputusan Tempat 1–4 terus RASMI. Pulangkan teks tambahan Telegram. */
function rasmikanPg_(a, siapa) {
  const x = susunPg_(a), semua = bacaKeputusan_();
  if (!x.kedudukan || adaKeputusanPg_(a.no)) return '';
  const tunggu = x.s.perlawanan.filter(m => { const r = bacaPg_(a.no, m.kod); return r && r.st !== 'sah'; }).length;
  if (tunggu) return '\nAcara ini RASMI selepas ' + tunggu + ' perlawanan lagi diluluskan.';
  const kini = new Date(), t = tetapan_();
  const baru = (x.liga ? barisLiga_(a, x.s) : barisBracket_(x.s)).map((k, i) => ({ no: a.no, kedudukan: i + 1, rumah: k.rumah, nama: k.nama, catatan: k.catatan, markah: '',
    status: 'RASMI', dikunci: false, dihantar: kini, disahkan: kini, oleh: siapa }));
  tulisKeputusan_(semua.filter(k => k.no !== a.no).concat(baru));
  statusSenaraiPg_(a, 'selesai');
  buangCache_();
  log_(siapa, 'Keputusan acara RASMI (semua perlawanan lulus)', 'Acara ' + a.no + ': ' + baru.map(k => k.kedudukan + '. ' + k.rumah).join('; '));
  return '\n\n🏆 <b>Keputusan acara kini RASMI</b>\n' + senaraiTg_(a, baru, t);
}
/** Butang Lulus / Gagal perlawanan (Sir sahaja; disemak oleh prosesUpdate_). */
function telegramPg_(q, p) {
  const h = putusPg_(Number(p[1]), String(p[2]), p[0] === 'PL', Number(p[3]) || 0, 'SIR AKMAL (Telegram)');
  tg_('answerCallbackQuery', { callback_query_id: q.id, text: h.pendek, show_alert: !h.teks });
  if (h.teks && q.message) ubahMesejPg_(q.message.chat.id, q.message.message_id, !!q.message.photo, h.teks);
}
function ubahMesejPg_(chat, id, foto, teks) {
  const p = { chat_id: chat, message_id: Number(id), parse_mode: 'HTML', reply_markup: { inline_keyboard: [] } };
  p[foto ? 'caption' : 'text'] = teks;
  tg_(foto ? 'editMessageCaption' : 'editMessageText', p);
}
/** Tiada tindakan Sir dalam AUTO RASMI (MINIT) → perlawanan lulus sendiri, sama seperti keputusan lain. Dipanggil oleh tiapMinit. */
function autoPg_() {
  if (!prop_('PG_SEMAK')) return;
  const semua = PropertiesService.getScriptProperties().getProperties(), had = tetapan_().autoMinit;
  let baki = 0;
  Object.keys(semua).forEach(k => {
    const m = /^PG_(\d+)_(\w+)$/.exec(k);
    if (!m) return;
    let r = null; try { r = JSON.parse(semua[k]); } catch (e) { return; }
    if (!r || r.st !== 'semak') return;
    if (Date.now() - r.h < had * 60000) { baki++; return; }
    const h = putusPg_(Number(m[1]), m[2], true, 0, 'AUTO (' + had + ' minit)');
    if (h.teks && r.msg) ubahMesejPg_(prop_('TELEGRAM_CHAT_ID'), r.msg, r.foto, h.teks);
  });
  if (!baki) buangProp_('PG_SEMAK');
}

// ---------- Web admin › Pengadil (kod admin) ----------
function pengadilAdmin_(b) {
  let mesej = '';
  // Kod ditaip sendiri oleh Sir (bukan dijana). Kod admin tidak dibenarkan: pengadil akan boleh masuk web admin.
  if (b.tindakan === 'kod') {
    const k = String(b.kodBaru == null ? '' : b.kodBaru).trim();
    if (k.length < 4) throw ralat_('Kod pengadil terlalu pendek (minimum 4 aksara).');
    if (k.length > 30) throw ralat_('Kod pengadil terlalu panjang (maksimum 30 aksara).');
    if (sama_(k, prop_('KOD_ADMIN'))) throw ralat_('Kod pengadil tidak boleh sama dengan kod admin, kerana pengadil akan boleh masuk web admin.');
    if (['GOD_MASTER', 'KOD_UNDIAN'].concat(RUMAH.map(r => 'KOD_' + r)).some(x => sama_(k, prop_(x)))) { Utilities.sleep(1200); throw ralat_('Kod ini sudah digunakan di tempat lain. Pilih kod lain.'); }
    setProp_('KOD_PENGADIL', k);
    log_('ADMIN (web)', 'Tetapkan kod pengadil', '');
    mesej = 'Kod pengadil disimpan. Beri kod ini kepada semua pengadil.';
  }
  if (b.tindakan === 'lepas') {
    const no = Number(b.no), kod = bersih_(b.perlawanan), r = bacaPg_(no, kod);
    if (!r || !r.o || (r.st !== 'live' && r.st !== 'gagal')) throw ralat_('Tiada pengadil yang memegang perlawanan ini.');
    log_('ADMIN (web)', 'Lepaskan scoring', 'Acara ' + no + ' ' + kod + ': ' + r.o);
    r.o = ''; r.al = ''; tulisPg_(no, kod, r); buangCache_();
    mesej = 'Scoring dilepaskan. Pengadil lain boleh sambung dengan skor yang sama.';
  }
  if (b.tindakan === 'ttd') {
    const sh = tabPengadil_(), i = barisPengadil_(sh, Number(b.no), bersih_(b.perlawanan));
    return { ok: true, ttd: i ? String(sh.getRange(i, 12).getValue()) : '' };
  }
  return { ok: true, mesej: mesej, kod: prop_('KOD_PENGADIL') || '', perlawanan: senaraiPengadil_('') };
}

// =====================================================================
// UNDIAN BRACKET MESYUARAT (permintaan Sir Akmal) — Penyelaras Sukan sahaja.
// Password dalam Script Properties KOD_UNDIAN (menu Sheet › Tetapkan password undian bracket).
// Keadaan dalam Script Properties UNDIAN (JSON): mod TV (papan|undian), senarai acara, acara aktif,
// slot setiap acara [SA1 A, SA1 B, SA2 A, SA2 B]. Slot ke-3 diisi → slot ke-4 terisi sendiri →
// bracket terus dicipta (sama seperti "Simpan bracket").
// =====================================================================
function semakUndian_(p) {
  const k = prop_('KOD_UNDIAN');
  if (!k) throw ralat_('Password undian belum ditetapkan. Sheet Admin › menu Hari Sukan › Tetapkan password undian bracket.');
  if (String(p || '').trim() !== k) { Utilities.sleep(1200); throw ralat_('Password undian salah.'); }
}
function tetapkanKodUndian() {
  const baharu = pintu_('tetapkanKodUndian'); if (baharu) return baharu();
  const ui = SpreadsheetApp.getUi();
  const j = ui.prompt('Password undian bracket', 'Password untuk Penyelaras Sukan membuka Mod Undian Mesyuarat di web admin:', ui.ButtonSet.OK_CANCEL);
  if (j.getSelectedButton() !== ui.Button.OK) return;
  const v = String(j.getResponseText() || '').trim();
  if (v.length < 6) { ui.alert('Password terlalu pendek (minimum 6 aksara).'); return; }
  setProp_('KOD_UNDIAN', v);
  log_('SHEET', 'Tetapkan password undian', '');
  ui.alert('Password undian disimpan.');
}
function bacaUndian_() {
  let s = {};
  try { s = JSON.parse(prop_('UNDIAN') || '{}') || {}; } catch (e) { s = {}; }
  s.mod = s.mod === 'undian' ? 'undian' : 'papan';
  s.slot = s.slot || {};
  s.senarai = Array.isArray(s.senarai) ? s.senarai : null;
  s.aktif = s.aktif == null ? null : (KHAS_UNDIAN[s.aktif] ? s.aktif : Number(s.aktif));
  s.khas = s.khas || {};
  s.v = Number(s.v) || 0;
  return s;
}
/** Cabutan khas (bukan bracket): tapak khemah rumah 1–4, lorong balapan 1–4 (lorong 5–8 ikut susunan sama). */
const KHAS_UNDIAN = { KHEMAH: 'Tapak khemah rumah', LORONG: 'Lorong balapan' };
function undianInfo_() {
  const k = bacaUndian_().khas;
  return { khemah: k.KHEMAH && k.KHEMAH.length === 4 ? k.KHEMAH : null, lorong: k.LORONG && k.LORONG.length === 4 ? k.LORONG : null };
}
function simpanUndian_(s) { s.v = (Number(s.v) || 0) + 1; setProp_('UNDIAN', JSON.stringify(s)); }
/** Acara yang perlu undian: berpasukan, pra-acara, bukan LIGA (sama seperti S.undiLalai dalam common.js). */
function undiLalai_() {
  return senaraiAcara_().filter(a => a.jenis === 'berpasukan' && /pra/i.test(a.sesi || '') && !acaraLiga_(a)).map(a => a.no);
}
/**
 * Sekali sahaja (29 Dis 2026): senarai undian yang disimpan sebelum jadual rasmi disemak dengan SENARAI ACARA.
 * Tidak sama → kembali ikut jadual; senarai lama dicatat dalam LOG. Hasil undian (slot & khas) tidak disentuh. Dipanggil oleh tiapMinit (sudah berkunci).
 */
function selarasUndian_() {
  if (prop_('UNDIAN_SELARAS')) return;
  const s = bacaUndian_(), jadual = undiLalai_(), urut = l => l.slice().sort((x, y) => x - y).join(', ');
  if (!jadual.length) return;
  let hasil = 'Tiada senarai tersimpan; ikut jadual';
  if (s.senarai) {
    hasil = 'Senarai tersimpan sama dengan jadual';
    if (urut(s.senarai) !== urut(jadual)) { hasil = 'Diselaraskan ikut jadual (lama: ' + urut(s.senarai) + ')'; s.senarai = null; simpanUndian_(s); }
  }
  const sudah = Object.keys(s.slot).filter(n => (s.slot[n] || []).length).concat(Object.keys(s.khas));
  setProp_('UNDIAN_SELARAS', '1');
  log_('AUTOMATIK', 'Semak senarai undian', hasil + '. ' + jadual.length + ' acara: ' + urut(jadual) + '. Sudah dicabut: ' + (sudah.join(', ') || 'tiada'));
}
/** GET awam ?action=tv — ringan, dipanggil TV setiap beberapa saat. */
function tvJSON_() {
  const s = bacaUndian_();
  return { ok: true, mod: s.mod, senarai: s.senarai, aktif: s.aktif, slot: s.slot, khas: s.khas, akhir: s.akhir || null, v: s.v };
}
function bracketBermula_(no) {
  const m = bacaBracketMentah_()[no] || {};
  return PERLAWANAN.some(k => m[k] && m[k].status && m[k].status !== 'akan') || bacaKeputusan_().some(k => k.no === no && k.status !== 'DITOLAK' && !k.dikunci);
}
function undian_(b) {
  const tindakan = String(b.tindakan || '');
  const lock = kunciKeputusan_();
  if (!lock.tryLock(20000)) throw ralat_('Sistem sibuk. Cuba lagi.');
  let cipta = null, padam = null;
  const s = bacaUndian_();
  try {
    if (tindakan === 'masuk') return Object.assign(tvJSON_(), { mesej: 'Selamat datang, Penyelaras.' });
    const acaraNo = no => {
      const a = senaraiAcara_().filter(x => x.no === Number(no))[0];
      if (!a) throw ralat_('Acara tiada.');
      if (a.jenis === 'perbarisan') throw ralat_('Perbarisan tidak menggunakan bracket.');
      return a;
    };
    if (tindakan === 'mod') {
      s.mod = b.mod === 'undian' ? 'undian' : 'papan';
      log_('PENYELARAS (web)', 'Paparan TV', s.mod === 'undian' ? 'Mod undian' : 'Papan markah');
    } else if (tindakan === 'senarai') {
      const ada = {};
      senaraiAcara_().forEach(a => { if (a.jenis !== 'perbarisan') ada[a.no] = 1; });
      s.senarai = (b.senarai || []).map(Number).filter((n, i, x) => ada[n] && x.indexOf(n) === i).slice(0, 24);
      log_('PENYELARAS (web)', 'Ubah senarai undian', s.senarai.join(', '));
    } else if (tindakan === 'aktif') {
      s.aktif = b.no == null || b.no === '' ? null : KHAS_UNDIAN[b.no] ? String(b.no) : acaraNo(b.no).no;
    } else if (tindakan === 'khas') {
      const j = String(b.jenis || '');
      if (!KHAS_UNDIAN[j]) throw ralat_('Jenis cabutan tidak sah.');
      const p = (b.rumah || []).map(bersih_).filter(Boolean);
      if (p.length === 3) p.push(RUMAH.filter(x => p.indexOf(x) < 0)[0]);
      if (p.length !== 4 || new Set(p).size !== 4 || p.some(x => RUMAH.indexOf(x) < 0)) throw ralat_('Masukkan 4 rumah berbeza.');
      s.khas[j] = p;
      s.aktif = j;
      s.akhir = { khas: j, serentak: true, rumah: p, masa: new Date().toISOString() };
      buangCache_();
      log_('PENYELARAS (web)', 'Cabutan ' + KHAS_UNDIAN[j], p.map((x, i) => (i + 1) + ':' + x).join(', '));
    } else if (tindakan === 'slot') {
      const a = acaraNo(b.no), r = bersih_(b.rumah);
      if (RUMAH.indexOf(r) < 0) throw ralat_('Rumah tidak sah.');
      const cur = (s.slot[a.no] || []).slice();
      if (cur.length >= 4) throw ralat_('Undian acara ini sudah lengkap.');
      if (cur.indexOf(r) >= 0) throw ralat_('Rumah ini sudah dicabut untuk acara ini.');
      if (bracketBermula_(a.no)) throw ralat_('Bracket acara ini sudah bermula. Ubah di tab Bracket (God Master).');
      cur.push(r);
      let auto = '';
      if (cur.length === 3) { auto = RUMAH.filter(x => cur.indexOf(x) < 0)[0]; cur.push(auto); }
      s.slot[a.no] = cur;
      s.aktif = a.no;
      s.akhir = { no: a.no, i: cur.length - (auto ? 2 : 1), rumah: r, auto: auto, masa: new Date().toISOString() };
      if (cur.length === 4) cipta = { no: a.no, sf1: cur.slice(0, 2), sf2: cur.slice(2) };
      log_('PENYELARAS (web)', 'Undian bracket', 'Acara ' + a.no + ': ' + r + (auto ? ' (+ ' + auto + ' automatik)' : ''));
    } else if (tindakan === 'serentak') {
      // Semua rumah cabut serentak: penyelaras masukkan 4 slot sekali gus [SA1 A, SA1 B, SA2 A, SA2 B]
      const a = acaraNo(b.no);
      const p = (b.rumah || []).map(bersih_).filter(Boolean);
      if (p.length === 3) p.push(RUMAH.filter(x => p.indexOf(x) < 0)[0]);
      if (p.length !== 4 || new Set(p).size !== 4 || p.some(x => RUMAH.indexOf(x) < 0)) throw ralat_('Masukkan 4 rumah berbeza.');
      if (bracketBermula_(a.no)) throw ralat_('Bracket acara ini sudah bermula. Ubah di tab Bracket (God Master).');
      s.slot[a.no] = p;
      s.aktif = a.no;
      s.akhir = { no: a.no, serentak: true, rumah: p, masa: new Date().toISOString() };
      cipta = { no: a.no, sf1: p.slice(0, 2), sf2: p.slice(2) };
      log_('PENYELARAS (web)', 'Undian bracket (serentak)', 'Acara ' + a.no + ': ' + p[0] + ' v ' + p[1] + ', ' + p[2] + ' v ' + p[3]);
    } else if (tindakan === 'batal' && KHAS_UNDIAN[b.no]) {
      if (!s.khas[b.no]) throw ralat_('Tiada cabutan untuk dibatalkan.');
      delete s.khas[b.no];
      s.akhir = null;
      buangCache_();
      log_('PENYELARAS (web)', 'Batal cabutan', KHAS_UNDIAN[b.no]);
    } else if (tindakan === 'batal') {
      const no = Number(b.no), cur = (s.slot[no] || []).slice();
      if (!cur.length) throw ralat_('Tiada undian untuk dibatalkan.');
      if (cur.length === 4) {
        if (bracketBermula_(no)) throw ralat_('Bracket acara ini sudah bermula. Ubah di tab Bracket (God Master).');
        cur.splice(b.semua ? 0 : 2);   // semua: kosongkan acara; jika tidak: buang slot ke-3 dan slot automatik
        padam = no;
      } else if (b.semua) cur.length = 0;
      else cur.pop();
      s.slot[no] = cur;
      s.akhir = null;
      log_('PENYELARAS (web)', 'Batal undian', 'Acara ' + no);
    } else throw ralat_('Tindakan tidak dikenali.');
    if (padam != null) {
      const sh = tabBracket_(), lama = bacaBracketMentah_()[padam] || {};
      PERLAWANAN.map(k => lama[k] && lama[k].baris).filter(Boolean).sort((x, y) => y - x).forEach(x => sh.deleteRow(x));
      buangCache_();
    }
    simpanUndian_(s);
  } finally {
    lock.releaseLock();
  }
  if (cipta) bracket_({ no: cipta.no, tindakan: 'cipta', sf1: cipta.sf1, sf2: cipta.sf2 });
  return Object.assign(tvJSON_(), { mesej: cipta ? 'Undian lengkap. Bracket disimpan.' : 'Disimpan.' });
}

function tarikhMelayu_(d) {
  const hari = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
  const bulan = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
  const tz = admin_().getSpreadsheetTimeZone();
  const u = Number(Utilities.formatDate(d, tz, 'u')) % 7;   // 1 = Isnin … 7 = Ahad
  return hari[u] + ', ' + Number(Utilities.formatDate(d, tz, 'd')) + ' ' + bulan[Number(Utilities.formatDate(d, tz, 'M')) - 1] + ' ' + Utilities.formatDate(d, tz, 'yyyy');
}
/** Tab INFO: lajur A = perkara, lajur B = nilai. Baris kosong diabaikan; semua pilihan. */
function infoKosong_() {
  return { tarikh: null, tarikhISO: null, masa: null, lokasi: null, petaUrl: null, tema: null,
    pakaian: { BIRU: null, KUNING: null, MERAH: null, HIJAU: null }, ketua: { BIRU: null, KUNING: null, MERAH: null, HIJAU: null },
    nota: [], penaja: [], sosial: {}, infopack: null, galeri: null, jawatankuasa: null,
    tutupDaftar: null, tutupSenarai: [], masaKumpul: null };
}
function info_() {
  const sh = tab_(TAB.INFO);
  if (sh.getLastRow() < 2) return infoKosong_();
  const rg = sh.getRange(2, 1, sh.getLastRow() - 1, Math.max(2, Math.min(3, sh.getLastColumn())));
  const v = rg.getValues(), d = rg.getDisplayValues();
  const info = infoKosong_();
  v.forEach((r, i) => {
    const k = bersih_(r[0]);
    const val = r[1] instanceof Date && k === 'TARIKH' ? tarikhMelayu_(r[1]) : String(d[i][1]).trim();
    if (!k || !val) return;
    const pautan = /^https:\/\//i.test(val) ? val : null;
    if (k === 'TARIKH') {
      info.tarikh = val;
      info.tarikhISO = tarikhDari_(r[1], d[i][1]) || null;   // teks "27 Mac 2027" pun dibaca (kiraan hari di web)
    }
    else if (k === 'INFOPACK') info.infopack = pautan;
    else if (k === 'GALERI') info.galeri = pautan;
    else if (k === 'JAWATANKUASA') info.jawatankuasa = pautan;
    else if (k === 'TEMA') info.tema = val;
    else if (k.indexOf('PENAJA') === 0) info.penaja.push(val);
    else if (['FACEBOOK', 'INSTAGRAM', 'TIKTOK', 'YOUTUBE'].indexOf(k) >= 0) { if (pautan) info.sosial[k.toLowerCase()] = pautan; }
    else if (k.indexOf('KETUA ') === 0) { const h = k.slice(6).trim(); if (RUMAH.indexOf(h) >= 0) info.ketua[h] = val; }
    else if (k.indexOf('TUTUP PENDAFTARAN') === 0) {
      // Satu baris setiap peringkat: "TUTUP PENDAFTARAN PRE EVENT 1" | tarikh | acara (lajur C, pilihan).
      // "TUTUP PENDAFTARAN" sahaja = tarikh umum (web admin › Tetapan › Info untuk guru).
      const iso = r[1] instanceof Date ? Utilities.formatDate(r[1], admin_().getSpreadsheetTimeZone(), 'yyyy-MM-dd') : tarikhDari_(r[1], d[i][1]);
      if (iso) info.tutupSenarai.push({ label: k.slice(17).trim(), tarikh: iso, acara: String((d[i][2] || '')).trim() });
    }
    else if (k === 'MASA BERKUMPUL') info.masaKumpul = val;
    else if (k === 'MASA') info.masa = val;
    else if (k === 'LOKASI') info.lokasi = val;
    else if (k.indexOf('PETA') === 0) info.petaUrl = val;
    else if (k.indexOf('PAKAIAN ') === 0) { const h = k.slice(8).trim(); if (RUMAH.indexOf(h) >= 0) info.pakaian[h] = val; }
    else if (k.indexOf('NOTA') === 0) info.nota.push(val);
  });
  // Tarikh tutup paling dekat yang belum lepas (jika semua sudah lepas: yang terakhir)
  info.tutupSenarai.sort((a, b) => a.tarikh < b.tarikh ? -1 : a.tarikh > b.tarikh ? 1 : 0);
  const kini = Utilities.formatDate(new Date(), admin_().getSpreadsheetTimeZone(), 'yyyy-MM-dd');
  const dekat = info.tutupSenarai.filter(x => x.tarikh >= kini)[0] || info.tutupSenarai[info.tutupSenarai.length - 1];
  if (dekat) { info.tutupDaftar = dekat.tarikh; info.tutupLabel = dekat.label; info.tutupAcara = dekat.acara; }
  return info;
}
function peraturan_() {
  const sh = tab_(TAB.PERATURAN);
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  const out = [], idx = {};
  sh.getRange(2, 1, n, 2).getDisplayValues().forEach(r => {
    const tajuk = String(r[0]).trim(), isi = String(r[1]).trim();
    if (!tajuk || !isi) return;
    if (idx[tajuk] == null) { idx[tajuk] = out.length; out.push({ tajuk: tajuk, isi: [] }); }
    out[idx[tajuk]].isi.push(isi);
  });
  return out;
}
/** Nilai ukuran daripada teks: "12.4s" → 12.4, "1:05.3" → 65.3, "3.45m" → 3.45. */
function ukuran_(s) {
  s = String(s == null ? '' : s).trim().replace(',', '.');
  if (!s) return NaN;
  let m = s.match(/^(\d+)[:.](\d{1,2})[:.](\d+)/);   // 1:11.12, juga taipan 1.11.12 / 1:11:12
  if (m) return Number(m[1]) * 60 + Number(m[2]) + Number('0.' + m[3]);
  m = s.match(/^(\d+):(\d+(?:\.\d+)?)/);
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  m = s.match(/\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : NaN;
}
// =====================================================================
// REKOD SEKOLAH (tab REKOD) — keputusan Sir Akmal: rekod dari keputusan 2026; tanda keputusan yang pecah rekod
// =====================================================================
/**
 * Tab REKOD dibaca ikut TAJUK lajur (bukan kedudukan): NO ACARA (pilihan), ACARA, JANTINA, KATEGORI,
 * REKOD, NAMA, RUMAH, TAHUN, LEBIH BAIK (RENDAH/TINGGI). NO ACARA kosong → dipadankan ikut
 * nama acara + jantina + kategori dalam SENARAI ACARA (nombor acara 2027 boleh berubah).
 */
function namaAcaraKunci_(s) {
  return bersih_(s).replace(/^BALAPAN\s+/, '').replace(/\bMETERS?\b/g, 'M').replace(/STANDING BROAD JUMP/, 'LOMPAT JAUH BERDIRI')
    .replace(/[^A-Z0-9]/g, '');
}
function jantinaKunci_(s) { s = bersih_(s); return /^L/.test(s) ? 'L' : (/^P/.test(s) ? 'P' : s); }
function arahRekod_(nama, arah) {
  arah = bersih_(arah);
  if (/TINGGI|JAUH|BESAR|HIGH/.test(arah)) return 'TINGGI';
  if (/RENDAH|CEPAT|KECIL|LOW/.test(arah)) return 'RENDAH';
  return /LOMPAT|LONTAR|LEMPAR|REJAM|JUMP|THROW/.test(bersih_(nama)) ? 'TINGGI' : 'RENDAH';
}
const TAHUN_SUKAN = '2027';
/**
 * Banding catatan dengan rekod: 'PECAH', 'SAMA', 'TIDAK' atau 'JANGGAL' (lebih baik dua kali ganda: hampir pasti
 * salah taip, cth. 1.55 untuk 15.5, jadi tiada bonus). Lompat tinggi: 1.25 (m) dan 120 (cm) dibanding betul.
 */
function bandingRekod_(baru, lama, arah) {
  let b = ukuran_(baru), l = ukuran_(lama);
  if (isNaN(b) || isNaN(l) || b <= 0 || l <= 0) return 'TIDAK';
  if (arah === 'TINGGI') {
    if (b < 10 && l >= 50) b *= 100;
    else if (l < 10 && b >= 50) l *= 100;
  }
  if (Math.abs(b - l) < 1e-6) return 'SAMA';
  const nisbah = arah === 'TINGGI' ? b / l : l / b;
  return nisbah < 1 ? 'TIDAK' : (nisbah > 2 ? 'JANGGAL' : 'PECAH');
}
function bacaRekod_(acara) {
  const sh = tab_(TAB.REKOD);
  const v = sh.getDataRange().getDisplayValues();
  if (v.length < 2) return [];
  const tajuk = v[0].map(bersih_);
  const lajur = (awal, ganti) => { const i = tajuk.findIndex(t => t.indexOf(awal) === 0); return i >= 0 ? i : (ganti == null ? -1 : ganti); };
  const c = { no: lajur('NO'), acara: lajur('ACARA'), jan: lajur('JANTINA'), kat: lajur('KATEGORI'), rekod: lajur('REKOD'),
    nama: lajur('NAMA'), rumah: lajur('RUMAH'), tahun: lajur('TAHUN'), arah: lajur('LEBIH') };
  const ambil = (r, i) => (i >= 0 ? String(r[i] == null ? '' : r[i]).trim() : '');
  const peta = petaAcara_(acara);
  const out = [];
  v.slice(1).forEach(r => {
    const catatan = ambil(r, c.rekod);
    if (!catatan) return;
    const namaAcara = ambil(r, c.acara), jan = jantinaKunci_(ambil(r, c.jan)), kat = kategoriDari_(ambil(r, c.kat)) || bersih_(ambil(r, c.kat));
    let a = ambil(r, c.no) !== '' ? peta[Number(ambil(r, c.no))] : null;
    if (!a && namaAcara) {
      const k = namaAcaraKunci_(namaAcara);
      a = acara.filter(x => namaAcaraKunci_(x.nama) === k && (!jan || x.jantina === jan) &&
        (!kat || katSenarai_(x.kategori).indexOf(kat) >= 0))[0] || null;
    }
    const label = a ? tajukAwam_(a)
      : (namaAcara + (JAN_AWAM[jan] ? ' ' + JAN_AWAM[jan] : '')).trim() + (kat ? ' · ' + (kat === 'LT' ? 'LT' : 'Kategori ' + kat) : '');
    out.push({ no: a ? a.no : null, acara: label, catatan: catatan, nama: ambil(r, c.nama), rumah: bersih_(ambil(r, c.rumah)),
      tahun: ambil(r, c.tahun), arah: arahRekod_(a ? a.nama : namaAcara, ambil(r, c.arah)) });
  });
  return out;
}
/** Rekod mengikut nombor acara (yang dipadankan sahaja). */
function rekodIkutAcara_(senarai) { const p = {}; senarai.forEach(x => { if (x.no != null && !p[x.no]) p[x.no] = x; }); return p; }
/**
 * Baris keputusan terbaik yang memecahkan rekod (atau null): satu pemecah rekod bagi setiap acara. Menyamai rekod tidak dikira,
 * kecuali tab REKOD sudah dikemas kini dengan rekod tahun ini (pemecahnya kekal, bonus tidak hilang).
 */
function pemecahRekod_(rek, baris) {
  if (!rek) return null;
  const pecah = (baris || []).filter(k => {
    const h = k.catatan ? bandingRekod_(k.catatan, rek.catatan, rek.arah) : '';
    return h === 'PECAH' || (h === 'SAMA' && rek.tahun === TAHUN_SUKAN);
  }).sort((x, y) => x.kedudukan - y.kedudukan);
  return pecah[0] || null;
}
/** Mata bonus rumah bila rekod sekolah dipecahkan (TETAPAN "BONUS PECAH REKOD"). Acara tanpa mata & perbarisan: tiada. */
function bonusRekod_(a, t) { return a.tanpaMata || a.jenis === 'perbarisan' ? 0 : t.bonusRekod; }
/** Senarai Info "Rekod sekolah": rekod sahaja; "baru" bila juara RASMI memecahkannya. */
function rekod_(acara, kumpul, senarai) {
  senarai = senarai || bacaRekod_(acara);
  const peta = petaAcara_(acara);
  return senarai.map(x => {
    const a = x.no != null ? peta[x.no] : null;
    const o = { acara: x.acara, catatan: x.catatan, nama: x.nama, rumah: x.rumah, tahun: x.tahun, baru: null };
    const rasmi = (kumpul[x.no] || []).filter(k => k.status === 'RASMI');
    const p = a && rasmi.length === (kumpul[x.no] || []).length ? pemecahRekod_(x, rasmi) : null;
    if (p && x.tahun !== TAHUN_SUKAN) o.baru = { catatan: p.catatan, nama: a.jenis === 'individu' ? p.nama : 'Pasukan ' + PERMATA[p.rumah], rumah: p.rumah };
    return o;
  });
}
/** Baris Telegram bila keputusan memecahkan rekod sekolah. */
function notaRekodTg_(a, baris, t) {
  let rek = null;
  try { rek = rekodIkutAcara_(bacaRekod_(senaraiAcara_()))[a.no]; } catch (e) { console.warn('Rekod: ' + e.message); }
  const p = pemecahRekod_(rek, baris);
  const janggal = rek && !p ? baris.filter(k => k.catatan && bandingRekod_(k.catatan, rek.catatan, rek.arah) === 'JANGGAL')[0] : null;
  if (janggal) return '\n\n⚠️ Catatan ' + esc_(janggal.catatan) + ' nampak tersalah taip (rekod sekolah ' + esc_(rek.catatan) + '). Tidak dikira sebagai pecah rekod.';
  const bonus = p ? bonusRekod_(a, t) : 0;
  return p ? '\n\n🏅 <b>PECAH REKOD SEKOLAH</b>: ' + esc_(p.catatan) + ' (' + PERMATA[p.rumah] + (p.nama ? ' · ' + esc_(p.nama) : '') +
    ')' + (rek.tahun === TAHUN_SUKAN ? '' : '\nRekod lama: ' + esc_(rek.catatan) + (rek.tahun ? ' (' + esc_(rek.tahun) + ')' : '')) +
    (bonus ? '\nBonus rumah: +' + bonus + ' mata' : '') : '';
}

/**
 * Setiap minit selepas keputusan ditulis (dan setiap 10 minit, jika tab REKOD/TETAPAN diubah terus dalam Sheet):
 * salin bonus ke lajur O tab KEPUTUSAN supaya tab MARKAH sama dengan web, dan ucap tahniah kepada ibu bapa pemecah rekod.
 * Bonus sentiasa dikira semula daripada keputusan RASMI, jadi pinda/padam menariknya balik sendiri. Dipanggil dalam kunci.
 */
function semakRekod_() {
  const cache = CacheService.getScriptCache();
  if (prop_('REKOD_SEMAK') === '0' && cache.get('rekod_semak')) return;
  const acara = senaraiAcara_(), peta = petaAcara_(acara), t = tetapan_(), rekodNo = rekodIkutAcara_(bacaRekod_(acara));
  const semua = bacaKeputusan_(), kumpul = {};
  semua.forEach(k => { (kumpul[k.no] = kumpul[k.no] || []).push(k); });
  const pecah = [];
  Object.keys(rekodNo).forEach(no => {
    const k = peta[no] ? pemecahRekod_(rekodNo[no], kumpul[no]) : null;
    if (k) pecah.push({ a: peta[no], k: k, rek: rekodNo[no], bonus: bonusRekod_(peta[no], t) });
  });
  tulisBonus_(semua, pecah);

  // Setiap pemecah rekod diucap SEKALI sahaja (walaupun keputusan dipinda kemudian disahkan semula)
  let tanda = {};
  try { tanda = JSON.parse(prop_('REKOD_NOTIS') || '{}') || {}; } catch (e) { tanda = {}; }
  const baru = pecah.filter(x => {
    if (kumpul[x.a.no].some(k => k.status !== 'RASMI' || k.dikunci)) return false;
    const cap = b64u_(sha256_(baitTeks_([x.k.rumah, bersih_(x.k.nama), x.k.catatan].join('|')))).slice(0, 8);
    if ((tanda[x.a.no] || []).indexOf(cap) >= 0) return false;
    tanda[x.a.no] = (tanda[x.a.no] || []).concat([cap]).slice(-5);
    return x.k.disahkan instanceof Date && Date.now() - x.k.disahkan.getTime() < 6 * 3600000;   // bukan keputusan lama
  });
  setProp_('REKOD_NOTIS', JSON.stringify(tanda));
  setProp_('REKOD_SEMAK', '0');
  cache.put('rekod_semak', '1', 600);
  if (baru.length) notisRekod_(baru);
}
/** Lajur O (BONUS REKOD) tab KEPUTUSAN + formula MARKAH. Ditulis hanya bila berubah. */
function tulisBonus_(semua, pecah) {
  const sh = tab_(TAB.KEPUTUSAN), n = sh.getLastRow() - 1;
  if (sh.getMaxColumns() < 15) sh.insertColumnsAfter(sh.getMaxColumns(), 15 - sh.getMaxColumns());
  if (sh.getRange(1, 15).getValue() !== 'BONUS REKOD') sh.getRange(1, 15).setValue('BONUS REKOD').setFontWeight('bold');
  if (n > 0) {
    const ikut = {};
    pecah.forEach(x => { if (x.bonus) ikut[x.a.no + '|' + x.k.kedudukan + '|' + x.k.rumah + '|' + x.k.nama] = x.bonus; });
    const julat = sh.getRange(2, 15, n, 1), lama = julat.getValues();
    const nilai = sh.getRange(2, 1, n, 5).getValues().map(r => [r[0] === '' ? '' : ikut[Number(r[0]) + '|' + Number(r[2]) + '|' + bersih_(r[3]) + '|' + String(r[4])] || '']);
    if (nilai.some((r, i) => r[0] !== lama[i][0])) julat.setValues(nilai);
  }
  const m = tab_(TAB.MARKAH).getRange('C5:D8'), f = m.getFormulas();
  const lajurO = s => s + '+' + s.slice(1).replace('KEPUTUSAN!$I:$I', 'KEPUTUSAN!$O:$O');
  if (f.every(r => r.every(s => /^=SUMIFS\(KEPUTUSAN!\$I:\$I[,;][^()]*\)$/.test(s)))) m.setFormulas(f.map(r => r.map(lajurO)));
}
/** Tahniah kepada telefon yang mengikuti nama murid pemecah rekod (berpasukan: setiap ahli yang Sah). */
function notisRekod_(senarai) {
  if (!prop_('VAPID_PRIVATE') || !prop_('VAPID_PUBLIC')) return;
  const peserta = bacaPeserta_(), M = master_(), ikut = {};
  senarai.forEach(x => penerimaSijil_(x.a, [x.k], peserta, M).forEach(p => {
    const k = p.nama + '|' + p.kelas;
    (ikut[k] = ikut[k] || []).push(x);
  }));
  const bil = tolakNotis_(ikut, anak => senarai.map(x => {
    const nama = anak.filter(k => ikut[k].indexOf(x) >= 0).map(k => namaPendek_(k.split('|')[0]));
    return !nama.length ? null : {
      tajuk: 'Tahniah! Rekod baharu sekolah 🏅',
      isi: nama.join(' & ') + ' memecahkan rekod sekolah ' + tajukAwam_(x.a) + ' dengan catatan ' + x.k.catatan + '.' +
        (x.bonus ? ' Rumah ' + PERMATA[x.k.rumah] + ' dapat bonus ' + x.bonus + ' mata.' : ''),
      tag: 'rekod-' + x.a.no, url: './index.html#rekod-' + x.a.no, t: Date.now()
    };
  }).filter(Boolean));
  log_('SISTEM', 'Tahniah pecah rekod', senarai.map(x => 'Acara ' + x.a.no).join(', ') + ': ' + bil + ' telefon');
}

/** Carian ibu bapa: sekurang-kurangnya 3 huruf, paling banyak 5 murid. */
function cari_(q) {
  q = String(q || '').trim();
  if (q.replace(/[^A-Za-z]/g, '').length < 3) throw ralat_('Taip sekurang-kurangnya 3 huruf.');
  const M = master_(), idx = indeksPeserta_();
  let sj = {};
  try { sj = indeksSijil_(); } catch (e) { console.error('Sijil: ' + e.message); }
  const qt = token_(q);
  if (!qt.length) return { hasil: [] };
  const padan = m => qt.every(t => (' ' + m.tok).indexOf(' ' + t) >= 0);
  const keluar = m => ({ nama: m.nama, kelas: m.kelas, kategori: m.kategori, jantina: m.jantina, rumah: m.rumah, acara: idx[m.key] || [], sijil: sijilMurid_(m, sj) });
  const hasil = M.murid.filter(m => m.rumah && padan(m))
    .sort((a, b) => Number(qt.every(t => b.tokArr.indexOf(t) >= 0)) - Number(qt.every(t => a.tokArr.indexOf(t) >= 0)) || a.nama.localeCompare(b.nama))
    .slice(0, 5).map(m => {
      const o = keluar(m);
      const f = M.keluarga[m.nama];
      o.adikBeradik = f ? M.murid.filter(x => x !== m && x.rumah && M.keluarga[x.nama] === f).map(keluar) : [];
      return o;
    });
  return { hasil: hasil };
}

/** Guru: password menentukan rumah. Pulangkan ahli rumah itu sahaja. */
function guru_(b) {
  const r = rumahDariKod_(b.kod);
  const minta = bersih_(b.rumah);
  if (!r || (minta && minta !== r)) { Utilities.sleep(1200); throw ralat_('Password salah. Semak semula atau hubungi Sir Akmal.'); }
  const M = master_(), idx = indeksPeserta_();
  const ahli = M.murid.filter(m => m.rumah === r)
    .map(m => ({ nama: m.nama, kelas: m.kelas, kategori: m.kategori, jantina: m.jantina, acara: idx[m.key] || [] }))
    .sort((a, b) => a.nama.localeCompare(b.nama));
  const semak = bacaPeserta_().filter(p => p.rumah === r && !SAH.test(p.status)).length;
  return { rumah: r, pas: pasAwam_(), ahli: ahli, semak: semak, sheetUrl: 'https://docs.google.com/spreadsheets/d/' + prop_('SHEET_' + r) + '/edit' };
}

/** Admin: semua murid + data penuh (termasuk keputusan SEMENTARA dan DITOLAK). */
function adminMurid_() {
  const M = master_(), idx = indeksPeserta_();
  return {
    murid: M.murid.filter(m => m.rumah).map(m => ({ nama: m.nama, kelas: m.kelas, kategori: m.kategori, jantina: m.jantina, rumah: m.rumah, acara: idx[m.key] || [] })),
    data: dataPenuh_(),
    pas: pasAwam_()
  };
}

function statusAcara_(b) {
  const status = String(b.status || '').toLowerCase();
  if (['akan', 'bersedia', 'berlangsung', 'selesai'].indexOf(status) < 0) throw ralat_('Status tidak sah.');
  const lock = kunciKeputusan_();
  if (!lock.tryLock(20000)) throw ralat_('Sistem sibuk. Cuba lagi.');
  let r, auto = [];
  try {
    r = tukarStatus_(b.no, status, 'ADMIN (web)');
    if (status === 'berlangsung' && r.baru) auto = autoSedia_(r.a, 'ADMIN (web)');
  } finally { lock.releaseLock(); }
  let amaran = 0;
  const panggil = (status === 'bersedia' && r.baru ? [r.a] : []).concat(auto);
  panggil.forEach(a => {
    try { amaran += hantarAmaran_(a); } catch (e) { console.error('hantarAmaran_: ' + (e.stack || e)); }
  });
  if (auto.length) tgHantar_('📣 Auto bersedia (selepas Acara ' + r.a.no + ' bermula):\n' + auto.map(a => 'Acara ' + a.no + ' · ' + esc_(tajuk_(a))).join('\n'));
  return { ok: true, amaran: amaran, autoSedia: auto.map(a => ({ no: a.no, tajuk: tajuk_(a) })) };
}
/**
 * Bila acara bermula, acara SETERUSNYA dalam jadual (ikut masa, kemudian nombor; hari yang sama)
 * terus ditanda "bersedia" supaya ibu bapa & guru dimaklumkan tanpa admin tekan Sedia.
 * Bilangan: TETAPAN "AUTO SEDIA (ACARA)" (lalai 1, 0 = tutup). Acara yang sudah ada keputusan,
 * sudah selesai atau sudah bersedia tidak dihantar semula. Pemanggil MESTI memegang kunciKeputusan_.
 */
function autoSedia_(mula, siapa) {
  const n = tetapan_().autoSedia;
  if (!n) return [];
  const ada = {};
  bacaKeputusan_().forEach(k => { ada[k.no] = 1; });
  const hari = x => x.tarikhISO || String(x.tarikh || '');
  const susun = senaraiAcara_().filter(x => hari(x) === hari(mula))
    .sort((x, y) => String(x.masa || '99').localeCompare(String(y.masa || '99')) || x.no - y.no);
  const i = susun.map(x => x.no).indexOf(mula.no);
  if (i < 0) return [];
  const seterusnya = susun.slice(i + 1).filter(x => !ada[x.no] && (x.status === 'akan' || x.status === 'bersedia')).slice(0, n);
  const sh = tab_(TAB.SENARAI), baru = [];
  seterusnya.forEach(x => {
    if (x.status === 'bersedia') return;
    sh.getRange(x.baris, 10).setValue('bersedia');
    x.status = 'bersedia';
    baru.push(x);
    log_(siapa, 'Status acara', 'Acara ' + x.no + ' → bersedia (auto selepas Acara ' + mula.no + ' bermula)');
  });
  if (baru.length) buangCache_();
  return baru;
}
/** Tukar status satu acara (web admin & Telegram). Pemanggil MESTI memegang kunciKeputusan_. */
function tukarStatus_(no, status, siapa) {
  const acara = senaraiAcara_();
  const a = acara.filter(x => x.no === Number(no))[0];
  if (!a) throw ralat_('Acara tiada.');
  const baru = a.status !== status;
  const sh = tab_(TAB.SENARAI);
  if (status === 'berlangsung') {
    const ada = {};
    bacaKeputusan_().forEach(k => { ada[k.no] = 1; });
    // Acara bracket yang masih LIVE di gelanggang lain kekal berlangsung (29 Jan: 3 gelanggang serentak)
    const br = bacaBracket_(), lg = bacaLigaMentah_(),
      live = no => (!!br[no] && br[no].perlawanan.some(m => m.status === 'live')) || Object.keys(lg[no] || {}).some(k => lg[no][k].status === 'live');
    // Acara LIGA berjalan berjam-jam serentak (Futsal, Bola Jaring, Badminton; Catur 4 kategori): kekal berlangsung pada hari yang sama,
    // kecuali sukan yang sama pada masa lain (Futsal C bermula = Futsal B sudah habis)
    const hari = x => x.tarikhISO || String(x.tarikh || ''),
      liga = x => /\bLIGA\b/i.test(x.catatan || '') && hari(x) === hari(a) && !(x.nama === a.nama && x.masa !== a.masa);
    acara.forEach(x => { if (x.status === 'berlangsung' && x.no !== a.no && !live(x.no) && !liga(x)) sh.getRange(x.baris, 10).setValue(ada[x.no] ? 'selesai' : 'akan'); });
  }
  sh.getRange(a.baris, 10).setValue(status);
  // Masa mula sebenar acara (jam detik di paparan TV): disimpan bila acara mula berlangsung
  if (status === 'berlangsung' && baru) PropertiesService.getScriptProperties().setProperty('MULA_' + a.no, new Date().toISOString());
  buangCache_();
  log_(siapa, 'Status acara', 'Acara ' + a.no + ' → ' + status);
  return { a: a, baru: baru };
}

// =====================================================================
// 7. KEPUTUSAN, KELULUSAN & AUTO RASMI
// =====================================================================
function hantarKeputusan_(b) {
  const no = Number(b.no);
  const a = senaraiAcara_().filter(x => x.no === no)[0];
  if (!a) throw ralat_('Acara tiada.');
  if (a.jenis === 'perbarisan') throw ralat_('Guna tab Perbarisan untuk markah perbarisan.');
  const baris = (b.keputusan || []).map((k, i) => ({
    kedudukan: i + 1, rumah: bersih_(k.rumah), nama: a.jenis === 'individu' ? bersih_(k.nama).slice(0, 120) : '',
    catatan: String(k.catatan || '').trim().slice(0, 40)
  }));
  if (!baris.length || baris.length > 4) throw ralat_('Masukkan keputusan Tempat 1 hingga 4.');
  if (baris.some(k => RUMAH.indexOf(k.rumah) < 0)) throw ralat_('Rumah tidak sah.');
  if (a.jenis === 'berpasukan' && new Set(baris.map(k => k.rumah)).size !== baris.length) throw ralat_('Acara berpasukan: setiap rumah hanya satu tempat.');

  const lock = kunciKeputusan_();
  if (!lock.tryLock(20000)) throw ralat_('Sistem sibuk. Cuba lagi.');
  try {
    const t = tetapan_();
    const semua = bacaKeputusan_();
    const lama = semua.filter(k => k.no === no);
    // Keputusan DITOLAK (Sir tekan Gagal): admin betulkan dan hantar semula TANPA God Master →
    // kembali SEMENTARA dan dihantar semula kepada Sir di Telegram untuk Lulus/Gagal.
    const semula = lama.length > 0 && lama.some(k => k.status === 'DITOLAK' || k.dikunci);
    const pinda = lama.length > 0 && !semula;
    if (pinda) {
      if (!String(b.godMaster || '').trim()) throw ralat_('Keputusan acara ini sudah dihantar. Perlu password God Master untuk pinda.');
      semakGod_(b.godMaster);
    }
    const kini = new Date();
    const baru = baris.map(k => ({
      no: no, kedudukan: k.kedudukan, rumah: k.rumah, nama: k.nama, catatan: k.catatan, markah: '',
      status: pinda ? 'RASMI' : 'SEMENTARA', dikunci: false, dihantar: pinda ? '' : kini,
      disahkan: pinda ? kini : '', oleh: pinda ? 'GOD MASTER (pindaan admin)' : ''
    }));
    tulisKeputusan_(semua.filter(k => k.no !== no).concat(baru));
    if (!pinda) setProp_('ADA_SEMENTARA', '1');
    const shS = tab_(TAB.SENARAI);
    if (a.status !== 'selesai') shS.getRange(a.baris, 10).setValue('selesai');
    buangCache_();
    const ringkas = baru.map(k => k.kedudukan + '. ' + k.rumah + (k.nama ? ' ' + k.nama : '') + (k.catatan ? ' (' + k.catatan + ')' : '')).join('; ');
    log_('ADMIN (web)', pinda ? 'Pinda keputusan (God Master)' : (semula ? 'Hantar semula keputusan (selepas ditolak)' : 'Hantar keputusan'), 'Acara ' + no + ': ' + ringkas);

    if (pinda) {
      tutupMesejTelegram_(no, 'Keputusan ini telah dipinda oleh admin dengan God Master.');
      const nota = notaRekodTg_(a, baru, t);
      const tarik = !nota && /PECAH REKOD/.test(notaRekodTg_(a, lama, t)) ? '\n\nRekod baharu dan bonus rumah <b>ditarik balik</b>.' : '';
      tgHantar_('<b>Keputusan dipinda</b> (God Master) · Acara ' + no + ' ' + esc_(tajuk_(a)) + '\n' + senaraiTg_(a, baru, t) + nota + tarik + '\nTerus RASMI.');
      return { ok: true, mesej: 'Keputusan dipinda dan terus RASMI (God Master).' };
    }
    const tamat = new Date(kini.getTime() + t.autoMinit * 60000);
    const cap = Math.floor(kini.getTime() / 1000);
    if (semula) tutupMesejTelegram_(no, 'Keputusan ini telah dibetulkan dan dihantar semula.');
    const id = tgHantar_('<b>Keputusan SEMENTARA' + (semula ? ' · DIHANTAR SEMULA</b> (selepas ditolak)' : '</b>') + ' · Acara ' + no + '\n' + esc_(tajuk_(a)) + '\n' + senaraiTg_(a, baru, t) + notaRekodTg_(a, baru, t) +
      '\n\nDihantar ' + jam_(kini) + '. Auto RASMI ' + jam_(tamat) + ' jika tiada tindakan.',
      [[{ text: 'Lulus', callback_data: 'L|' + no + '|' + cap }, { text: 'Gagal', callback_data: 'G|' + no + '|' + cap }]]);
    if (id) setProp_('TG_MSG_' + no, id);
    return {
      ok: true, mesej: id
        ? (semula ? 'Keputusan yang dibetulkan dihantar semula kepada Sir Akmal di Telegram (SEMENTARA). ' : 'Keputusan SEMENTARA dihantar kepada Sir Akmal di Telegram. ') +
          'Auto RASMI selepas ' + t.autoMinit + ' minit jika tiada tindakan.'
        : 'Keputusan SEMENTARA disimpan. Telegram belum disambung; keputusan auto RASMI selepas ' + t.autoMinit + ' minit.'
    };
  } finally {
    lock.releaseLock();
  }
}
function senaraiTg_(a, baris, t) {
  return baris.map(k => k.kedudukan + '. ' + PERMATA[k.rumah] + ' (' + k.rumah + ')' + (k.nama ? ' · ' + esc_(k.nama) : '') +
    (k.catatan ? ' · ' + esc_(k.catatan) : '') + ' · +' + mataUntuk_(a, k, t)).join('\n');
}

/** Padam keputusan satu acara (cth. keputusan ujian). Perlu God Master. Acara kembali "akan". */
function padamKeputusan_(b) {
  semakGod_(b.godMaster);
  const no = Number(b.no);
  const lock = kunciKeputusan_();
  if (!lock.tryLock(20000)) throw ralat_('Sistem sibuk. Cuba lagi.');
  try {
    const a = senaraiAcara_().filter(x => x.no === no)[0];
    if (!a) throw ralat_('Acara tiada.');
    const semua = bacaKeputusan_();
    const ada = semua.filter(k => k.no === no);
    if (!ada.length) throw ralat_('Acara ini belum ada keputusan.');
    tulisKeputusan_(semua.filter(k => k.no !== no));
    tab_(TAB.SENARAI).getRange(a.baris, 10).setValue('akan');
    tutupMesejTelegram_(no, 'Keputusan ini telah dipadam oleh admin.');
    buangCache_();
    log_('ADMIN (web)', 'Padam keputusan (God Master)', 'Acara ' + no + ': ' + ada.length + ' baris dipadam');
    tgHantar_('🗑️ Keputusan Acara ' + no + ' · ' + esc_(tajuk_(a)) + ' telah <b>dipadam</b> oleh admin (God Master). Markah dikira semula.');
    return { ok: true, mesej: 'Keputusan Acara ' + no + ' dipadam. Markah dikira semula dan acara kembali "akan datang".' };
  } finally {
    lock.releaseLock();
  }
}

function perbarisan_(b) {
  semakGod_(b.godMaster);
  const a = senaraiAcara_().filter(x => x.jenis === 'perbarisan')[0];
  if (!a) throw ralat_('Acara perbarisan tiada dalam SENARAI ACARA.');
  const t = tetapan_();
  const penuh = t.perbarisanPenuh || 200;
  const m = b.markah || {};
  const nilai = RUMAH.map(r => {
    const x = Number(m[r]);
    if (m[r] === '' || m[r] == null || isNaN(x)) throw ralat_('Markah rumah ' + r + ' tidak sah.');
    return { rumah: r, markah: Math.max(0, Math.min(penuh, Math.round(x * 100) / 100)) };
  }).sort((x, y) => y.markah - x.markah);
  nilai.forEach((v, i) => { v.kedudukan = (i > 0 && v.markah === nilai[i - 1].markah) ? nilai[i - 1].kedudukan : i + 1; });
  const lock = kunciKeputusan_();
  if (!lock.tryLock(20000)) throw ralat_('Sistem sibuk. Cuba lagi.');
  try {
    const kini = new Date();
    const semua = bacaKeputusan_().filter(k => k.no !== a.no);
    nilai.forEach(v => semua.push({ no: a.no, kedudukan: v.kedudukan, rumah: v.rumah, nama: '', catatan: v.markah + '/' + penuh,
      markah: v.markah, status: 'RASMI', dikunci: false, dihantar: '', disahkan: kini, oleh: 'GOD MASTER (perbarisan)' }));
    tulisKeputusan_(semua);
    tab_(TAB.SENARAI).getRange(a.baris, 10).setValue('selesai');
    buangCache_();
    const ringkas = nilai.map(v => v.rumah + ' ' + v.markah).join(', ');
    log_('ADMIN (web)', 'Markah perbarisan (God Master)', ringkas);
    tgHantar_('<b>Markah perbarisan disimpan</b> (God Master)\n' + nilai.map(v => v.kedudukan + '. ' + PERMATA[v.rumah] + ' · ' + v.markah + '/' + penuh).join('\n'));
    return { ok: true, mesej: 'Markah perbarisan disimpan dan masuk ke jumlah mata.' };
  } finally {
    lock.releaseLock();
  }
}

// Password rumah (guru) & password undian: ditetapkan dari web admin › Tetapan (perlu kod admin + God Master).
// Disimpan HANYA dalam Script Properties. Password 4 rumah boleh dilihat oleh admin (kodLihat_, kod admin sahaja);
// password undian, kod admin dan God Master tidak pernah dihantar ke web.
function kodStatus_() {
  const o = { ok: true, kod: {} };
  RUMAH.forEach(r => { o.kod[r] = !!prop_('KOD_' + r); });
  o.kod.UNDIAN = !!prop_('KOD_UNDIAN');
  return o;
}
function kodLihat_() {
  const o = { ok: true, password: {} };
  RUMAH.forEach(r => { o.password[r] = prop_('KOD_' + r) || ''; });
  log_('ADMIN (web)', 'Lihat password rumah', '');
  return o;
}
/** Admin: hantar password satu rumah ke emel guru. Password dibaca di pelayan, bukan daripada web. */
function kodEmel_(b) {
  const r = bersih_(b.rumah), kepada = emelSah_(b.emel);
  if (RUMAH.indexOf(r) < 0) throw ralat_('Rumah tidak sah.');
  const kata = prop_('KOD_' + r);
  if (!kata) throw ralat_('Password rumah ini belum ditetapkan.');
  const cache = CacheService.getScriptCache(), n = Number(cache.get('kod_emel') || 0);
  if (n >= 30) throw ralat_('Terlalu banyak emel dihantar. Cuba lagi selepas 10 minit.');
  cache.put('kod_emel', String(n + 1), 600);
  try { emelRumah_(kepada, r, kata); } catch (e) { throw ralatEmel_(e, 'Emel password rumah: '); }
  log_('ADMIN (web)', 'Password rumah dihantar melalui emel', r + ' → ' + kepada);
  return { ok: true, emel: kepada };
}
function emelRumah_(kepada, r, kata) {
  const web = 'https://sport.sekolahtinta.my/guru', rumah = 'Rumah ' + r.charAt(0) + r.slice(1).toLowerCase() + ' (' + PERMATA[r] + ')';
  const warna = { BIRU: '#0a3fd0', KUNING: '#8a6100', MERAH: '#b3122a', HIJAU: '#0b7a43' }[r];
  const salam = 'Assalamualaikum dan salam sejahtera Tuan/Puan,';
  const langkah = ['Layari ' + web, 'Masukkan password di atas, kemudian tekan Masuk.', 'Laman ' + rumah + ' akan terus dibuka.'];
  const sulit = 'Password ini sulit dan untuk guru ' + rumah + ' sahaja. Jangan kongsi dengan orang lain.';
  const teks = salam + '\n\nBerikut ialah password guru ' + rumah + ' untuk web Hari Sukan 2027.\n\nPassword: ' + kata + '\n\nCara log masuk:\n' +
    langkah.map((l, i) => (i + 1) + '. ' + l).join('\n') + '\n\n' + sulit + '\n\nTerima kasih.\n\nUnit Kokurikulum\nSekolah Tinta';
  const html = '<div style="background:#f3f6fc;padding:24px 12px;font-family:Arial,Helvetica,sans-serif"><div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e3e9f6">' +
    '<div style="background:' + warna + ';padding:18px 22px;color:#ffffff"><img src="https://sport.sekolahtinta.my/assets/img/ikon-192.png" width="44" height="44" alt="" style="vertical-align:middle;border-radius:50%;background:#fff;margin-right:12px"><span style="font-size:18px;font-weight:bold;vertical-align:middle">Hari Sukan 2027 · ' + esc_(rumah) + '</span></div>' +
    '<div style="padding:22px;font-size:15px;line-height:1.6;color:#14203f">' + esc_(salam) + '<br><br>Berikut ialah password guru <b>' + esc_(rumah) + '</b> untuk web Hari Sukan 2027.</div>' +
    '<div style="margin:0 22px 22px;padding:18px;border-radius:14px;background:#eef2fa;text-align:center"><div style="font-size:12px;letter-spacing:2px;color:#4a5679;font-weight:bold">PASSWORD</div>' +
    '<div style="font-size:28px;font-weight:bold;color:' + warna + ';margin:6px 0 14px;font-family:Consolas,Menlo,monospace;word-break:break-all">' + esc_(kata) + '</div>' +
    '<a href="' + web + '" style="display:inline-block;background:' + warna + ';color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 26px;border-radius:12px">Buka laman guru</a></div>' +
    '<div style="padding:0 22px 22px;font-size:15px;line-height:1.6;color:#14203f">Cara log masuk:<br>' + langkah.map((l, i) => (i + 1) + '. ' + esc_(l)).join('<br>') + '<br><br>Terima kasih.<br><br><b>Unit Kokurikulum</b><br>Sekolah Tinta</div>' +
    '<div style="padding:14px 22px;background:#fff6dc;font-size:12.5px;color:#6b5200">🔒 ' + esc_(sulit) + '</div></div></div>';
  MailApp.sendEmail({ to: kepada, subject: 'Password guru ' + rumah + ' – Hari Sukan 2027 Sekolah Tinta', body: teks, htmlBody: html, name: 'Sekolah Tinta' });
}
function emelSah_(v) {
  const e = String(v || '').trim();
  if (e.length > 120 || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(e)) throw ralat_('Alamat emel tidak sah.');
  return e;
}
function ralatEmel_(e, awalan) {
  console.warn(awalan + e);
  return ralat_(/permission|authori[sz]|kebenaran/i.test(String(e)) ? 'Kebenaran emel belum diberi. Dalam Apps Script, pilih fungsi ujiEmel › Run › Allow.' : 'Emel gagal dihantar. Semak alamat dan cuba lagi.');
}
function tetapKod_(b) {
  semakGod_(b.godMaster);
  const x = b.kodBaru || {};
  const baru = {};
  RUMAH.forEach(r => { const v = String(x[r] == null ? '' : x[r]).trim(); if (v) baru[r] = v; });
  const undi = String(x.UNDIAN == null ? '' : x.UNDIAN).trim();
  if (!Object.keys(baru).length && !undi) throw ralat_('Tiada password baharu diisi.');
  Object.keys(baru).forEach(r => { if (baru[r].length < 4) throw ralat_('Password rumah ' + r + ' terlalu pendek (minimum 4 aksara).'); });
  if (undi && undi.length < 6) throw ralat_('Password undian terlalu pendek (minimum 6 aksara).');
  // Selepas perubahan, setiap rumah mesti ada password berlainan (password menentukan rumah) dan bukan kod admin/God Master
  const akhir = {};
  RUMAH.forEach(r => { akhir[r] = baru[r] || prop_('KOD_' + r); });
  const senarai = RUMAH.filter(r => akhir[r]).map(r => String(akhir[r]).toUpperCase());
  if (new Set(senarai).size !== senarai.length) throw ralat_('Setiap rumah mesti ada password yang berlainan.');
  const terlarang = [prop_('KOD_ADMIN'), prop_('GOD_MASTER'), prop_('KOD_PENGADIL')].filter(Boolean).map(v => String(v).toUpperCase());
  if (senarai.some(v => terlarang.indexOf(v) >= 0) || (undi && terlarang.indexOf(undi.toUpperCase()) >= 0)) throw ralat_('Password tidak boleh sama dengan kod admin, God Master atau kod pengadil.');
  Object.keys(baru).forEach(r => setProp_('KOD_' + r, baru[r]));
  if (undi) setProp_('KOD_UNDIAN', undi);
  log_('ADMIN (web)', 'Tetapkan password (God Master)', Object.keys(baru).concat(undi ? ['UNDIAN'] : []).join(', '));
  const o = kodStatus_(); o.mesej = 'Password disimpan. Guru perlu log masuk semula dengan password baharu.';
  return o;
}

/**
 * Web admin › Tetapan › "Info untuk guru": tarikh tutup pendaftaran, masa berkumpul dan pakaian
 * setiap rumah. Disimpan dalam tab INFO (baris dicipta jika tiada). Kod admin sahaja (bukan God Master).
 */
function ubahInfoGuru_(b) {
  const x = b.info || {};
  const tarikh = String(x.tutupDaftar || '').trim();
  if (tarikh && !/^\d{4}-\d{2}-\d{2}$/.test(tarikh)) throw ralat_('Tarikh tutup pendaftaran tidak sah.');
  const teks = v => String(v == null ? '' : v).trim().slice(0, 200);
  const nilai = { 'TUTUP PENDAFTARAN': tarikh, 'MASA BERKUMPUL': teks(x.masaKumpul) };
  RUMAH.forEach(r => { nilai['PAKAIAN ' + r] = teks((x.pakaian || {})[r]); });
  const lock = kunciKeputusan_();
  if (!lock.tryLock(20000)) throw ralat_('Sistem sibuk. Cuba lagi.');
  try {
    const sh = tab_(TAB.INFO);
    const v = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues() : [];
    const baris = {};
    v.forEach((r, i) => { if (r[0] !== '') baris[bersih_(r[0])] = i + 2; });
    Object.keys(nilai).forEach(k => {
      let val = nilai[k];
      if (k === 'TUTUP PENDAFTARAN' && val) { const p = val.split('-').map(Number); val = new Date(p[0], p[1] - 1, p[2]); }
      if (baris[k]) sh.getRange(baris[k], 2).setValue(val);
      else if (val !== '') sh.appendRow([k, val]);
    });
    buangCache_();
    log_('ADMIN (web)', 'Info untuk guru', 'Tutup pendaftaran ' + (tarikh || '-') + '; berkumpul ' + (nilai['MASA BERKUMPUL'] || '-'));
    return { ok: true, mesej: 'Info untuk guru disimpan.' };
  } finally {
    lock.releaseLock();
  }
}

function ubahTetapan_(b) {
  semakGod_(b.godMaster);
  const x = b.tetapan || {};
  const empat = (arr, nama) => {
    if (!Array.isArray(arr) || arr.length !== 4 || arr.some(v => v === '' || v == null || isNaN(Number(v)) || Number(v) < 0)) throw ralat_('Nilai mata ' + nama + ' tidak sah.');
    return arr.map(Number);
  };
  const ind = empat(x.individu, 'individu'), ber = empat(x.berpasukan, 'berpasukan');
  const penuh = Number(x.perbarisanPenuh), had = Number(x.hadAcara);
  const bonus = x.bonusRekod == null ? null : Number(x.bonusRekod);   // null: web versi lama, jangan ubah
  if (!(penuh >= 1)) throw ralat_('Markah penuh perbarisan tidak sah.');
  if (!(had >= 0) || had % 1) throw ralat_('Had acara tidak sah.');
  if (bonus !== null && !(bonus >= 0)) throw ralat_('Bonus pecah rekod tidak sah.');
  const lock = kunciKeputusan_();
  if (!lock.tryLock(20000)) throw ralat_('Sistem sibuk. Cuba lagi.');
  try {
    const sebelum = tetapan_();
    const sh = tab_(TAB.TETAPAN);
    const v = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues() : [];
    const baris = {};
    v.forEach((r, i) => { if (r[0] !== '') baris[bersih_(r[0])] = i + 2; });
    const tulis = (k, val) => { if (baris[k]) sh.getRange(baris[k], 2).setValue(val); };
    ind.forEach((n, i) => tulis('MATA INDIVIDU ' + (i + 1), n));
    ber.forEach((n, i) => tulis('MATA BERPASUKAN ' + (i + 1), n));
    tulis('PERBARISAN MARKAH PENUH', penuh);
    tulis('HAD ACARA SETIAP MURID', had);
    if (bonus !== null) {
      if (baris['BONUS PECAH REKOD']) tulis('BONUS PECAH REKOD', bonus);
      else sh.appendRow(['BONUS PECAH REKOD', bonus, 'Mata tambahan kepada rumah yang memecahkan rekod sekolah (tab REKOD). 0 = tiada bonus.']);
      setProp_('REKOD_SEMAK', '1');
    }
    buangCache_();
    log_('ADMIN (web)', 'Ubah nilai mata (God Master)',
      'Individu ' + sebelum.individu.join('/') + ' → ' + ind.join('/') + '; berpasukan ' + sebelum.berpasukan.join('/') + ' → ' + ber.join('/') +
      '; perbarisan ' + sebelum.perbarisanPenuh + ' → ' + penuh + '; had ' + sebelum.hadAcara + ' → ' + had + (bonus === null ? '' : '; bonus rekod ' + sebelum.bonusRekod + ' → ' + bonus));
    return { ok: true, mesej: 'Nilai mata dikemas kini. Semua markah dikira semula.' +
      (had !== sebelum.hadAcara ? ' Had acara baharu disemak dalam Sheet rumah dalam 15 minit.' : '') };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Lulus / Gagal daripada Telegram. cap = masa hantar (saat) dalam butang, supaya butang
 * daripada mesej lama tidak terpakai selepas keputusan dipinda. Dipanggil dalam kunci.
 */
function putuskan_(no, tindakan, cap, siapa) {
  siapa = siapa || 'SIR AKMAL (Telegram)';
  const semua = bacaKeputusan_();
  const ks = semua.filter(k => k.no === no);
  const a = senaraiAcara_().filter(x => x.no === no)[0];
  const nama = 'Acara ' + no + (a ? ' ' + tajuk_(a) : '');
  if (!ks.length) return { pendek: 'Keputusan tiada.', teks: nama + ': keputusan tiada (mungkin telah dipadam).' };
  const h = ks[0];
  if (cap && !(h.dihantar instanceof Date && Math.abs(Math.floor(h.dihantar.getTime() / 1000) - cap) <= 2)) {
    return { pendek: 'Mesej lama.', teks: nama + ': mesej ini sudah lama. Keputusan telah dipinda; rujuk mesej terbaharu.' };
  }
  if (h.status === 'DITOLAK' || h.dikunci) return { pendek: 'Sudah ditolak.', teks: nama + ': keputusan sudah ditolak dan dikunci.' };
  if (h.status !== 'SEMENTARA') return { pendek: 'Sudah RASMI.', teks: nama + ': keputusan sudah RASMI.' };
  const kini = new Date();
  if (tindakan === 'LULUS') ks.forEach(k => { k.status = 'RASMI'; k.disahkan = kini; k.oleh = siapa; });
  else ks.forEach(k => { k.status = 'DITOLAK'; k.dikunci = true; k.oleh = siapa; });
  tulisKeputusan_(semua);
  buangCache_();
  buangProp_('TG_MSG_' + no);
  log_(siapa, tindakan === 'LULUS' ? 'Lulus keputusan' : 'Gagal keputusan', nama);
  return tindakan === 'LULUS'
    ? { siap: true, pendek: 'Lulus. Keputusan RASMI.', teks: '<b>LULUS</b> · ' + esc_(nama) + '\nKeputusan kini RASMI (' + jam_(kini) + ').' }
    : { siap: true, pendek: 'Gagal. Keputusan ditolak.', teks: '<b>GAGAL</b> · ' + esc_(nama) + '\nKeputusan tidak dikira. Admin boleh betulkan dan hantar semula di web admin (tanpa God Master).' };
}

/** Keputusan SEMENTARA yang tidak ditolak menjadi RASMI selepas AUTO RASMI (MINIT). Dipanggil dalam kunci. */
function autoRasmi_() {
  if (!prop_('ADA_SEMENTARA')) return;   // tiada keputusan menunggu: tidak perlu baca Sheet setiap minit
  const semua = bacaKeputusan_();
  if (!semua.some(k => k.status === 'SEMENTARA' && !k.dikunci)) { buangProp_('ADA_SEMENTARA'); return; }
  const t = tetapan_();
  const kini = new Date();
  const sedia = {};
  semua.forEach(k => {
    if (k.status === 'SEMENTARA' && !k.dikunci && k.dihantar instanceof Date && kini.getTime() - k.dihantar.getTime() >= t.autoMinit * 60000) sedia[k.no] = 1;
  });
  const nos = Object.keys(sedia).map(Number);
  if (!nos.length) return;
  semua.forEach(k => { if (sedia[k.no]) { k.status = 'RASMI'; k.disahkan = kini; k.oleh = 'AUTO (' + t.autoMinit + ' minit)'; } });
  tulisKeputusan_(semua);
  buangCache_();
  const peta = petaAcara_(senaraiAcara_());
  nos.forEach(no => {
    const nama = 'Acara ' + no + (peta[no] ? ' ' + tajuk_(peta[no]) : '');
    tutupMesejTelegram_(no, 'Auto RASMI ' + jam_(kini) + ' (tiada tindakan dalam ' + t.autoMinit + ' minit).');
    tgHantar_('<b>Auto RASMI</b> · ' + esc_(nama) + '\nTiada tindakan dalam ' + t.autoMinit + ' minit.');
    log_('SISTEM', 'Auto RASMI', nama);
  });
}

// =====================================================================
// 8. TELEGRAM (group urus setia atau chat peribadi Sir Akmal)
//    TELEGRAM_CHAT_ID = tempat mesej dihantar (group atau chat peribadi).
//    TELEGRAM_SIR_ID  = akaun Sir Akmal: satu-satunya yang boleh tekan Lulus/Gagal.
//    TELEGRAM_AJK     = ID akaun AJK (dipisah koma) yang boleh guna /sedia dan /mula.
// =====================================================================
function tg_(method, payload) {
  const token = prop_('TELEGRAM_TOKEN');
  if (!token) return null;
  const opt = { method: 'post', muteHttpExceptions: true };
  const adaFail = payload && Object.keys(payload).some(k => payload[k] && typeof payload[k].getBytes === 'function');
  if (adaFail) opt.payload = payload;
  else { opt.contentType = 'application/json'; opt.payload = JSON.stringify(payload || {}); }
  try {
    const res = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/' + method, opt);
    const j = JSON.parse(res.getContentText() || '{}');
    if (!j.ok) console.warn('Telegram ' + method + ': ' + res.getContentText().slice(0, 300));
    return j;
  } catch (e) {
    console.warn('Telegram ' + method + ': ' + e);
    return null;
  }
}
/** ID akaun Sir Akmal. Chat peribadi: sama dengan TELEGRAM_CHAT_ID. */
function sirTg_() {
  const s = String(prop_('TELEGRAM_SIR_ID') || '').trim();
  if (s) return s;
  const c = String(prop_('TELEGRAM_CHAT_ID') || '').trim();
  return c && c.charAt(0) !== '-' ? c : '';
}
function ajkTg_() { return String(prop_('TELEGRAM_AJK') || '').split(/[\s,;]+/).filter(Boolean); }
function tgHantar_(teks, butang, keChat) {
  const chat = keChat || prop_('TELEGRAM_CHAT_ID');
  if (!chat) return null;
  const p = { chat_id: chat, text: teks, parse_mode: 'HTML', disable_web_page_preview: true };
  if (butang) p.reply_markup = { inline_keyboard: butang };
  const j = tg_('sendMessage', p);
  return j && j.ok ? j.result.message_id : null;
}
function tutupMesejTelegram_(no, nota) {
  const id = prop_('TG_MSG_' + no), chat = prop_('TELEGRAM_CHAT_ID');
  if (!id || !chat) return;
  tg_('editMessageReplyMarkup', { chat_id: chat, message_id: Number(id), reply_markup: { inline_keyboard: [[{ text: nota.slice(0, 60), callback_data: 'X' }]] } });
  buangProp_('TG_MSG_' + no);
}

/** Ambil butang & mesej daripada Telegram (polling; tiada webhook). Dipanggil dalam kunci. */
function semakTelegram_() {
  if (!prop_('TELEGRAM_TOKEN') || !prop_('TELEGRAM_CHAT_ID')) return;
  const offset = Number(prop_('TG_OFFSET')) || 0;
  const j = tg_('getUpdates', { offset: offset, timeout: 0, allowed_updates: ['message', 'callback_query'] });
  if (!j || !j.ok || !j.result || !j.result.length) return;
  let max = offset;
  j.result.forEach(u => { max = Math.max(max, u.update_id + 1); });
  setProp_('TG_OFFSET', max);
  j.result.forEach(u => {
    try { prosesUpdate_(u); } catch (e) { console.error('Telegram update: ' + e.stack); }
  });
}
function prosesUpdate_(u) {
  const chat = String(prop_('TELEGRAM_CHAT_ID') || ''), sir = sirTg_();
  if (u.callback_query) {
    const q = u.callback_query;
    const pg = String(q.data || '').split('|');
    if (pg[0] === 'GP' || pg[0] === 'GB') {   // gambar ibu bapa: Sir atau AJK
      const oid = String((q.from && q.from.id) || '');
      if (!oid || (oid !== sir && ajkTg_().indexOf(oid) < 0)) { tg_('answerCallbackQuery', { callback_query_id: q.id, text: 'Hanya Sir Akmal dan AJK.' }); return; }
      const h = putusGambar_(pg[0], pg[1], oid === sir ? 'Sir Akmal' : String((q.from.first_name || q.from.username || 'AJK')).slice(0, 40));
      tg_('answerCallbackQuery', { callback_query_id: q.id, text: h.pendek });
      if (q.message) tg_('editMessageCaption', { chat_id: q.message.chat.id, message_id: q.message.message_id, parse_mode: 'HTML',
        caption: esc_(String(q.message.caption || '').replace(/\s*(Papar dalam galeri web\?|Tidak sesuai\? Tekan Buang\.)\s*$/, '')) + '\n\n<b>' + esc_(h.teks) + '</b>', reply_markup: { inline_keyboard: [] } });
      return;
    }
    if (!sir || String(q.from && q.from.id) !== sir) { tg_('answerCallbackQuery', { callback_query_id: q.id, text: 'Tiada kebenaran.' }); return; }
    const p = String(q.data || '').split('|');
    if (p[0] === 'KK') {
      tg_('answerCallbackQuery', { callback_query_id: q.id, text: 'Sedang dikemas kini…' });
      const h = kemasKiniKod_('Sir Akmal (Telegram)');
      if (q.message) tg_('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text: h, parse_mode: 'HTML', disable_web_page_preview: true });
      return;
    }
    if (p[0] === 'PL' || p[0] === 'PG') { telegramPg_(q, p); return; }
    if (p[0] !== 'L' && p[0] !== 'G') { tg_('answerCallbackQuery', { callback_query_id: q.id }); return; }
    const h = putuskan_(Number(p[1]), p[0] === 'L' ? 'LULUS' : 'GAGAL', Number(p[2]) || 0);
    tg_('answerCallbackQuery', { callback_query_id: q.id, text: h.pendek });
    if (q.message) tg_('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text: h.teks, parse_mode: 'HTML' });
    return;
  }
  const m = u.message;
  if (!m || !m.chat) return;
  const dari = String(m.chat.id);
  // Group dinaik taraf kepada supergroup: ID group bertukar
  if (m.migrate_to_chat_id && dari === chat) { setProp_('TELEGRAM_CHAT_ID', m.migrate_to_chat_id); return; }
  const peribadi = m.chat.type === 'private';
  if (dari !== chat && !(peribadi && sir && dari === sir)) return;   // chat lain diabaikan
  const t = String(m.text || '').trim().toLowerCase();
  const pa = t.match(/^\/([a-z]+)(@\w+)?/);
  if (!pa) return;                                                   // bukan arahan (perbualan group)
  const arahan = pa[1], baki = t.slice(pa[0].length), orang = String((m.from && m.from.id) || '');
  const namaOrang = String((m.from && (m.from.first_name || m.from.username)) || orang).slice(0, 40);
  const balas = teks => tgHantar_(teks, null, dari);
  if (arahan === 'markah') balas(teksMarkah_());
  else if (arahan === 'status') balas(laporan_());
  else if (arahan === 'saya') balas('Nama: ' + esc_(namaOrang) + '\nID Telegram: <code>' + esc_(orang) + '</code>\n' +
    (orang === sir ? '(Akaun Sir Akmal)' : ajkTg_().indexOf(orang) >= 0 ? '(AJK: boleh guna /sedia dan /mula)' : 'AJK? Beri ID ini kepada Sir Akmal.'));
  else if (arahan === 'kemaskini') {
    if (!orang || orang !== sir) { balas('Hanya Sir Akmal boleh guna /kemaskini.'); return; }
    balas(kemasKiniKod_('Sir Akmal (Telegram)'));
  }
  else if (arahan === 'sedia' || arahan === 'mula') {
    if (!orang || (orang !== sir && ajkTg_().indexOf(orang) < 0)) { balas('Hanya Sir Akmal dan AJK yang didaftarkan boleh guna /' + arahan + '. Taip /saya untuk dapatkan ID anda.'); return; }
    balas(tgStatus_(arahan, baki, orang === sir ? 'SIR AKMAL (Telegram)' : 'AJK ' + namaOrang + ' (Telegram)'));
  } else if (peribadi || pa[2]) balas(BANTUAN_TG);
}
const BANTUAN_TG = 'Arahan:\n/sedia 12 · panggil peserta acara 12 (boleh lebih: /sedia 12 13)\n/mula 12 · acara 12 sedang berlangsung\n/sedia · senarai acara seterusnya\n/markah · papan markah semasa\n/status · kemajuan penyertaan\n/saya · ID Telegram anda (untuk daftar AJK)\n/kemaskini · pasang kod terkini dari GitHub (Sir sahaja)';
/** /sedia & /mula daripada Telegram. Dipanggil dalam kunci (tiapMinit). */
function tgStatus_(arahan, teks, siapa) {
  const status = arahan === 'sedia' ? 'bersedia' : 'berlangsung';
  const nos = (String(teks).match(/\d+/g) || []).map(Number).filter((n, i, arr) => arr.indexOf(n) === i);
  if (!nos.length) {
    const lagi = senaraiAcara_().filter(a => a.status !== 'selesai' && a.status !== 'berlangsung').slice(0, 8);
    return '<b>Acara seterusnya</b>\n' + (lagi.length ? lagi.map(a => a.no + ' · ' + esc_(tajuk_(a)) + (a.masa ? ' · ' + a.masa : '') + (a.status === 'bersedia' ? ' (bersedia)' : '')).join('\n') : 'Tiada.') +
      '\n\nContoh: /' + arahan + ' ' + (lagi[0] ? lagi[0].no : 12);
  }
  if (status === 'berlangsung' && nos.length > 1) return 'Hanya satu acara boleh berlangsung pada satu masa. Contoh: /mula ' + nos[0];
  if (nos.length > 6) return 'Maksimum 6 acara sekali gus.';
  const peta = petaAcara_(senaraiAcara_());
  return nos.map(no => {
    const a = peta[no];
    if (!a) return '❌ Acara ' + no + ' tiada dalam senarai acara.';
    const nama = 'Acara ' + no + ' · ' + esc_(tajuk_(a));
    if (a.status === 'selesai') return '⚠️ ' + nama + ' sudah selesai. Tukar di laman admin jika perlu.';
    if (a.status === status) return 'ℹ️ ' + nama + ' sudah ' + (status === 'bersedia' ? 'bersedia. Amaran tidak dihantar semula.' : 'berlangsung.');
    const r = tukarStatus_(no, status, siapa || 'SIR AKMAL (Telegram)');
    if (status === 'berlangsung') {
      const auto = autoSedia_(r.a, siapa || 'SIR AKMAL (Telegram)');
      let m = 0;
      auto.forEach(x => { try { m += hantarAmaran_(x, true); } catch (e) { console.error('hantarAmaran_: ' + (e.stack || e)); } });
      return '▶️ ' + nama + '\nKini SEDANG BERLANGSUNG di semua paparan.' +
        (auto.length ? '\n\n📣 Auto bersedia:\n' + auto.map(x => 'Acara ' + x.no + ' · ' + esc_(tajuk_(x))).join('\n') +
          (prop_('VAPID_PUBLIC') ? '\nAmaran ke ' + m + ' telefon.' : '') : '');
    }
    let n = 0;
    try { n = hantarAmaran_(r.a, true); } catch (e) { console.error('hantarAmaran_: ' + (e.stack || e)); }
    return '📣 ' + nama + '\n"Sila bersedia" dipaparkan di semua paparan.' + (prop_('VAPID_PUBLIC') ? ' Amaran ke ' + n + ' telefon ibu bapa.' : '');
  }).join('\n\n');
}
function teksMarkah_() {
  const d = dataPenuh_();
  const ditolak = d.acara.filter(a => a.dikunci).length;
  return '<b>Papan markah (RASMI)</b>\n' + d.rumah.map(r => r.kedudukan + '. ' + PERMATA[r.id] + ' (' + r.id + ') · ' + r.mata).join('\n') +
    (d.sementara ? '\n' + d.sementara + ' keputusan menunggu kelulusan (belum dikira).' : '') +
    (ditolak ? '\n' + ditolak + ' keputusan ditolak, perlu dipinda.' : '');
}
/** Laporan kemajuan penyertaan (harian & /status). */
function laporan_() {
  const acara = senaraiAcara_().filter(a => a.kuota > 0);
  const p = bacaPeserta_();
  const lengkap = acara.filter(a => RUMAH.every(r => p.filter(x => x.no === a.no && x.rumah === r && DIKIRA.test(x.status)).length >= a.kuota)).length;
  const sh = tab_(TAB.SEMAKAN);
  const n = sh.getLastRow() - 1;
  const s = n > 0 ? sh.getRange(2, 1, n, 8).getValues() : [];
  const belum = {}; RUMAH.forEach(r => { belum[r] = 0; });
  let lebih = 0;
  s.forEach(r => { if (r[7] === 'Belum ada acara') belum[r[0]] = (belum[r[0]] || 0) + 1; else if (String(r[7]).indexOf('Melebihi') === 0) lebih++; });
  const jumBelum = RUMAH.reduce((x, r) => x + belum[r], 0);
  const kuning = p.filter(x => /^Semak/.test(x.status)).length;
  const merah = p.filter(x => MERAH_RE.test(x.status)).length;
  return '<b>Hari Sukan 2027 · Kemajuan penyertaan</b>\n' +
    'Acara cukup kuota (4 rumah): ' + lengkap + '/' + acara.length + '\n' +
    'Murid belum ada acara (wajib minimum 1): ' + jumBelum + ' (' + RUMAH.map(r => r.charAt(0) + r.slice(1).toLowerCase() + ' ' + belum[r]).join(', ') + ')\n' +
    (tetapan_().hadAcara > 0 ? 'Murid ada nama ditolak (melebihi had ' + tetapan_().hadAcara + ' acara): ' + lebih + '\n' : '') +
    'Nama perlu disemak (kuning): ' + kuning + '\n' +
    'Nama bermasalah (merah): ' + merah;
}
/** Trigger harian. */
function laporanHarian() {
  const baharu = pintu_('laporanHarian'); if (baharu) return baharu();
  tgHantar_(laporan_());
}

/** Eksport CETAK BORANG untuk satu acara sebagai PDF dan hantar ke Telegram. */
function hantarBorangPdf_(a, kapsyen) {
  const chat = prop_('TELEGRAM_CHAT_ID');
  if (!chat) return false;
  const sh = tab_(TAB.CETAK);
  const sel = sh.getRange('B2');
  const asal = sel.getValue();
  try {
    sel.setValue(a.no);
    SpreadsheetApp.flush();
    const url = 'https://docs.google.com/spreadsheets/d/' + admin_().getId() + '/export?format=pdf&gid=' + sh.getSheetId() +
      '&size=A4&portrait=true&fitw=true&gridlines=false&printtitle=false&sheetnames=false&pagenum=UNDEFINED&fzr=false' +
      '&top_margin=0.5&bottom_margin=0.5&left_margin=0.5&right_margin=0.5';
    const res = UrlFetchApp.fetch(url, { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) { console.warn('Eksport PDF ' + res.getResponseCode()); return false; }
    const blob = res.getBlob().setName('Acara ' + dua_(a.no) + ' ' + tajuk_(a).replace(/[^A-Za-z0-9 ,()]/g, '') + '.pdf');
    const j = tg_('sendDocument', { chat_id: chat, document: blob, caption: kapsyen.slice(0, 1000) });
    return !!(j && j.ok);
  } finally {
    sel.setValue(asal);
  }
}

// =====================================================================
// 9. PEMASANGAN, MENU & TRIGGER
// =====================================================================

/** Trigger setiap minit: butang Telegram & auto RASMI. */
function tiapMinit() {
  if (!dalamKod_()) {
    const k = kunciKeputusan_();
    if (k.tryLock(10000)) {
      try { semakKodBaharu_(); } catch (e) { console.error('semakKodBaharu_: ' + e.stack); } finally { k.releaseLock(); }
    }
    _kodLive = undefined;   // kod yang baru dipasang terus digunakan
    const baharu = pintu_('tiapMinit'); if (baharu) return baharu();
  }
  const lock = kunciKeputusan_();
  if (!lock.tryLock(10000)) return;
  try {
    try { semakTelegram_(); } catch (e) { console.error('semakTelegram_: ' + e.stack); }
    try { ringkasanGaleri_(); } catch (e) { console.error('ringkasanGaleri_: ' + e.stack); }
    try { autoRasmi_(); } catch (e) { console.error('autoRasmi_: ' + e.stack); }
    try { autoPg_(); } catch (e) { console.error('autoPg_: ' + e.stack); }
    try { selarasUndian_(); } catch (e) { console.error('selarasUndian_: ' + e.stack); }
    try { semakRekod_(); } catch (e) { console.error('semakRekod_: ' + e.stack); }
    try { semakSijil_(); } catch (e) { console.error('semakSijil_: ' + e.stack); }
    try { if (kokoAktif_()) hantarKoko_(); else rekodPajsk_(); } catch (e) { console.error('rekod kokurikulum: ' + e.stack); }
    try { buangFailSijil_(); } catch (e) { console.error('buangFailSijil_: ' + e.stack); }
  } finally {
    lock.releaseLock();
  }
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Hari Sukan')
    .addItem('Semak nama sekarang', 'menuSemak')
    .addItem('Selaraskan senarai acara ke Sheet rumah', 'menuSelaras')
    .addSeparator()
    .addItem('Sambung / uji Telegram', 'ujiTelegram')
    .addItem('Pasang (atau pasang semula)', 'pasang')
    .addItem('Galeri foto: cipta / buka folder', 'pasangGaleri')
    .addSeparator()
    .addItem('Tetapkan password undian bracket (Penyelaras)…', 'tetapkanKodUndian')
    .addItem('Reset data ujian (God Master)…', 'resetUjian')
    .addSeparator()
    .addItem('Kemas kini kod dari GitHub', 'menuKemasKini')
    .addToUi();
}
/**
 * Menu Sheet: kosongkan data UJIAN sebelum hari sebenar. Perlu password God Master.
 * Dikosongkan: semua keputusan & markah perbarisan, status acara (kembali "akan"),
 * mesej Telegram yang menunggu Lulus/Gagal, cache web. Pilihan: gambar ibu bapa ("Kongsi · …") dalam galeri.
 * TIDAK disentuh: senarai acara, penyertaan murid (Sheet rumah), tetapan, langganan amaran, LOG.
 */
function resetUjian() {
  const baharu = pintu_('resetUjian'); if (baharu) return baharu();
  let ui;
  try { ui = SpreadsheetApp.getUi(); } catch (e) { throw new Error('Jalankan dari Sheet Admin: menu Hari Sukan › Reset data ujian.'); }
  const jwp = ui.prompt('Reset data ujian',
    'Semua KEPUTUSAN, SIJIL (termasuk folder kelas dalam Drive), markah perbarisan, skor bracket dan status acara akan dikosongkan (mata semua rumah kembali 0).\n' +
    'Senarai acara, penyertaan murid, hasil undian dan tetapan TIDAK disentuh.\n\nMasukkan password God Master:', ui.ButtonSet.OK_CANCEL);
  if (jwp.getSelectedButton() !== ui.Button.OK) return;
  try { semakGod_(jwp.getResponseText()); } catch (e) { ui.alert(e.message); return; }
  const buangGambar = prop_('GALERI_FOLDER') && ui.alert('Gambar ibu bapa',
    'Buang juga semua gambar yang dihantar ibu bapa melalui web (nama fail bermula "Kongsi · ") dari galeri?\n' +
    'Gambar yang Sir muat naik sendiri ke folder tidak disentuh.', ui.ButtonSet.YES_NO) === ui.Button.YES;

  const lock = kunciKeputusan_();
  if (!lock.tryLock(20000)) { ui.alert('Sistem sibuk. Cuba lagi sebentar.'); return; }
  let bilK = 0, bilS = 0, bilG = 0;
  try {
    bilK = bacaKeputusan_().length;
    tulisKeputusan_([]);
    const sh = tab_(TAB.SENARAI);
    senaraiAcara_().forEach(a => { if (a.status !== 'akan') { sh.getRange(a.baris, 10).setValue('akan'); bilS++; } });
    const pr = PropertiesService.getScriptProperties();
    Object.keys(pr.getProperties()).forEach(k => {
      if (/^(CAP|PG)_/.test(k)) pr.deleteProperty(k);   // cap pelulus pada sijil ujian, skor semasa pengadil
      if (/^TG_MSG_/.test(k)) {
        try { tg_('editMessageReplyMarkup', { chat_id: prop_('TELEGRAM_CHAT_ID'), message_id: Number(pr.getProperty(k)), reply_markup: { inline_keyboard: [] } }); } catch (e) { /* abaikan */ }
        pr.deleteProperty(k);
      }
    });
    // Bracket: skor ujian dikosongkan, hasil undian (rumah di separuh akhir) kekal
    const kosong = { skorA: '', skorB: '', status: 'akan', pemenang: '', catatan: '' }, br = bacaBracketMentah_(), shB = admin_().getSheetByName(TAB_BRACKET);
    Object.keys(br).forEach(no => Object.keys(br[no]).forEach(k => {
      const m = br[no][k];
      if (m.status !== 'akan' || m.catatan) tulisBaris_(shB, Number(no), k, Object.assign({}, m, kosong));
    }));
    const shL = admin_().getSheetByName(TAB_LIGA);   // skor liga ujian (susunan perlawanan tetap, jadi baris boleh dikosongkan)
    if (shL && shL.getLastRow() > 1) shL.getRange(2, 1, shL.getLastRow() - 1, 10).clearContent();
    const shP = admin_().getSheetByName(TAB_PENGADIL);
    if (shP && shP.getLastRow() > 1) shP.getRange(2, 1, shP.getLastRow() - 1, LAJUR_PENGADIL.length).clearContent();
    buangProp_('ADA_SEMENTARA'); buangProp_('REKOD_NOTIS');
    const shJ = admin_().getSheetByName(TAB_SIJIL);   // sijil ujian (nombor kembali HS27/01)
    if (shJ && shJ.getLastRow() > 1) shJ.getRange(2, 1, shJ.getLastRow() - 1, LAJUR_SIJIL.length).clearContent();
    const shK = admin_().getSheetByName(TAB_BUKTI);
    if (shK && shK.getLastRow() > 1) shK.getRange(2, 1, shK.getLastRow() - 1, LAJUR_BUKTI.length).clearContent();
    buangProp_('TOKOH'); segarMataTokoh_();   // Olahragawan/Olahragawati ujian
    buangProp_('SIJIL_TANDA'); buangProp_('SIJIL_BUANG'); setProp_('PAJSK_SEMAK', '1');   // rekod kokurikulum ujian turut dibatalkan
    CacheService.getScriptCache().remove('sijil_idx');
  } finally { lock.releaseLock(); }

  try {   // folder kelas dalam "Sijil Sukan 2027" (boleh dipulihkan dari Trash 30 hari)
    if (prop_('SIJIL_FOLDER')) { const it = DriveApp.getFolderById(prop_('SIJIL_FOLDER')).getFolders(); while (it.hasNext()) it.next().setTrashed(true); }
  } catch (e) { console.warn('Reset folder sijil: ' + e.message); }
  if (buangGambar) {
    const folder = [prop_('GALERI_FOLDER'), prop_('GALERI_MENUNGGU')];
    folder.forEach(id => {
      if (!id) return;
      try {
        const it = DriveApp.getFolderById(id).getFiles();
        while (it.hasNext()) { const f = it.next(); if (/^Kongsi · /.test(f.getName()) && !f.isTrashed()) { f.setTrashed(true); bilG++; } }
      } catch (e) { console.warn('Reset galeri: ' + e.message); }
    });
    setProp_('GALERI_TG_MASA', String(Date.now()));
  }
  buangCache_();
  CacheService.getScriptCache().remove('galeri');
  const ringkas = bilK + ' baris keputusan, ' + bilS + ' status acara' + (buangGambar ? ', ' + bilG + ' gambar ibu bapa' : '');
  log_('SIR AKMAL (Sheet)', 'Reset data ujian (God Master)', ringkas);
  tgHantar_('🧹 <b>Data ujian direset</b> oleh Sir Akmal: ' + esc_(ringkas) + '. Mata semua rumah kini 0.');
  ui.alert('Reset selesai',
    'Dikosongkan: ' + ringkas + '.\nWeb ibu bapa, guru dan admin dikemas kini dalam masa 1 minit.\n\n' +
    'Langganan amaran telefon (tab LANGGANAN AMARAN) dan LOG tidak dibuang. Telefon ujian boleh tekan "Matikan amaran" di web.',
    ui.ButtonSet.OK);
}

// =====================================================================
// KEMAS KINI KOD SENDIRI (tanpa salin-tampal). Google tidak benarkan Apps Script API dalam projek biasa, jadi:
// kod yang ditampal dalam editor ialah KOD ASAS. Kod baharu dibaca dari GitHub, diuji dengan data sebenar, kemudian
// disimpan (dimampatkan) dalam Script Properties KOD_ISI_*. Setiap pintu masuk (doGet, doPost, trigger, menu) menyerahkan
// kerja kepada kod tersimpan jika versinya lebih baharu. Kod tersimpan rosak atau tiada → kod asas terus digunakan.
// Dikesan setiap 10 minit dan DIPASANG SENDIRI (permintaan Sir Akmal, 25 Dis 2026), kemudian Telegram dimaklumkan.
// Ditangguh semasa ada acara berlangsung. semakKodBaharu_ sentiasa dijalankan oleh kod asas supaya kod baharu
// yang rosak masih boleh dibaiki dari GitHub.
// =====================================================================
const GITHUB_REPO = 'akmalhakim-96/SUKAN-SEKOLAH-TINTA';
const GITHUB_CABANG = 'claude/new-session-n5uesf';
// WAJIB dinaikkan setiap kali fail ini diubah (tahun bulan hari + dua digit): kod dipasang sendiri hanya jika nombor ini lebih besar.
const KOD_VERSI = 2026123003;
const KOD_NOTA = 'Sijil dirilis dihantar ke sistem Kokurikulum (MENUNGGU, coordinator kokurikulum lulus): tab HANTAR KOKURIKULUM, semak status, batal, hantar semula';
// Kod asas paling lama yang boleh menjalankan fail ini. Naikkan kepada KOD_VERSI HANYA jika Sir mesti menampal semula:
// kebenaran Google (oauthScopes) baharu, atau trigger / menu / pintu masuk baharu.
const KOD_ASAS_MIN = 2026122504;
const PINTU = ['doGet', 'doPost', 'tiapMinit', 'prosesPenyertaan', 'laporanHarian', 'bilaRumahDiedit', 'menuSelaras', 'menuSemak',
  'tetapkanKodUndian', 'resetUjian', 'pasang', 'ujiTelegram', 'sediaAmaran', 'pasangGaleri', 'ujiEmel', 'ujiKod_'];
const PERLU_TAMPAL = 'Kod ini perlu ditampal sekali dalam editor Apps Script (ada kebenaran atau trigger baharu).';
/** Kod ini sedang dijalankan oleh kod asas? (DALAM_KOD = versi kod asas, diberi oleh muatKod_) */
function dalamKod_() { return typeof DALAM_KOD !== 'undefined'; }
function kodAsas_() { return dalamKod_() ? DALAM_KOD : KOD_VERSI; }
/** Fail dari GitHub. API GitHub tidak digunakan: hadnya dikongsi semua pelayan Google dan sentiasa penuh. */
function githubFail_(nama) {
  const alamat = ['https://raw.githubusercontent.com/' + GITHUB_REPO + '/' + GITHUB_CABANG + '/apps-script/' + nama,
    'https://sport.sekolahtinta.my/apps-script/' + nama];   // GitHub Pages cabang yang sama
  let ralat = '';
  for (let i = 0; i < alamat.length; i++) {
    try {
      const res = UrlFetchApp.fetch(alamat[i], { muteHttpExceptions: true });
      if (res.getResponseCode() === 200) return res.getContentText();
      ralat = String(res.getResponseCode());
    } catch (e) { ralat = e.message; }
  }
  throw new Error('GitHub: ' + nama + ' tidak dapat dibaca (' + ralat + ').');
}
function kodTerkini_() {
  const kod = githubFail_('Kod.gs'), v = kod.match(/^const KOD_VERSI = (\d+);/m), n = kod.match(/^const KOD_NOTA = '([^'\n]*)';/m),
    min = kod.match(/^const KOD_ASAS_MIN = (\d+);/m);
  if (!v || !min || kod.length < 20000 || kod.indexOf('function doGet') < 0 || kod.indexOf('function kemasKiniKod_') < 0)
    throw ralat_('Kod dari GitHub nampak tidak lengkap. Tiada perubahan dibuat.');
  return { kod: kod, versi: Number(v[1]), min: Number(min[1]), mesej: n ? n[1].slice(0, 100) : '' };
}
/** Teks kod → pintu masuknya. Kod itu ada pemboleh ubah sendiri, tidak bercampur dengan kod asas. */
function muatKod_(teks) {
  return new Function('DALAM_KOD', teks + '\n;return {KOD_VERSI:KOD_VERSI,' +
    PINTU.map(n => n + ':typeof ' + n + '==="function"?' + n + ':null').join(',') + '};')(kodAsas_());
}
/** Penunjuk kod tersimpan: {slot, versi, n}. */
function kodSimpanan_() {
  try { const o = JSON.parse(prop_('KOD_ISI') || 'null'); return o && o.versi && o.n ? o : null; } catch (e) { return null; }
}
const KOD_POTONG = 8500, KOD_POTONG_CACHE = 80000;   // had Script Property 9 KB, cache 100 KB
function simpanKod_(teks, versi) {
  const isi = Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(teks, 'text/plain', 'kod')).getBytes());
  const lama = kodSimpanan_(), slot = lama && lama.slot === 'A' ? 'B' : 'A', n = Math.ceil(isi.length / KOD_POTONG);
  for (let i = 0; i < n; i++) setProp_('KOD_ISI_' + slot + i, isi.slice(i * KOD_POTONG, (i + 1) * KOD_POTONG));
  // Penunjuk ditukar paling akhir: permintaan yang sedang berjalan masih membaca slot lama
  setProp_('KOD_ISI', JSON.stringify({ slot: slot, versi: versi, n: n, p: isi.length }));
}
function bacaKod_(o) {
  const cache = CacheService.getScriptCache(), m = Math.ceil(o.p / KOD_POTONG_CACHE), kunci = i => 'kod_' + o.versi + '_' + o.slot + i;
  let isi = '';
  for (let i = 0; i < m; i++) isi += cache.get(kunci(i)) || '';
  if (isi.length !== o.p) {
    isi = '';
    for (let i = 0; i < o.n; i++) isi += prop_('KOD_ISI_' + o.slot + i);
    if (isi.length !== o.p) throw new Error('Kod tersimpan tidak lengkap.');
    try { for (let i = 0; i < m; i++) cache.put(kunci(i), isi.slice(i * KOD_POTONG_CACHE, (i + 1) * KOD_POTONG_CACHE), 21600); } catch (e) { /* tanpa cache */ }
  }
  return Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(isi), 'application/x-gzip', 'kod.gz')).getDataAsString();
}
let _kodLive;
/** Kod tersimpan yang lebih baharu, atau null (guna kod asas). */
function kodLive_() {
  if (dalamKod_()) return null;
  if (_kodLive !== undefined) return _kodLive;
  _kodLive = null;
  try {
    const o = kodSimpanan_();
    if (o && o.versi > KOD_VERSI) _kodLive = muatKod_(bacaKod_(o));
  } catch (e) { console.error('kodLive_: ' + (e.stack || e)); }
  return _kodLive;
}
/** Fungsi `nama` dalam kod terkini, atau null jika kod asas ini yang patut menjalankannya. */
function pintu_(nama) { const k = kodLive_(); return (k && k[nama]) || null; }
/** Kod baharu diuji dengan data sebenar (baca sahaja) sebelum digunakan. */
function ujiKod_() {
  buangCache_();   // data mesti dikira oleh kod ini, bukan salinan kod lama
  const d = JSON.parse(JSON.stringify(dataPenuh_()));
  buangCache_();
  return Array.isArray(d.acara) && !!d.rumah && d.kodVersi === KOD_VERSI;
}
/** Pasang kod terkini. Pulangkan teks ringkas (HTML Telegram). */
function kemasKiniKod_(siapa) {
  try {
    const c = kodTerkini_(), simpan = kodSimpanan_(), kini = Math.max(KOD_VERSI, simpan ? simpan.versi : 0);
    if (c.versi <= kini) return '✅ <b>Kod sudah terkini</b> (' + kini + ')\nKod baharu selepas ini dipasang sendiri.';
    if (c.min > kodAsas_()) throw ralat_(PERLU_TAMPAL);
    let ok = false;
    try { const k = muatKod_(c.kod); ok = k.KOD_VERSI === c.versi && !!k.doGet && !!k.doPost && !!k.tiapMinit && k.ujiKod_(); }
    catch (e) { throw ralat_('Kod baharu gagal ujian: ' + e.message); }
    if (!ok) throw ralat_('Kod baharu gagal ujian.');
    simpanKod_(c.kod, c.versi);
    buangProp_('KOD_DIMAKLUM'); buangProp_('KOD_CUBA');
    log_(siapa, 'Kemas kini kod dari GitHub', c.versi + ' · ' + c.mesej);
    return '✅ <b>Kod dikemas kini</b> (' + c.versi + ')\n' + esc_(c.mesej);
  } catch (e) {
    if (!e.pengguna) console.error('kemasKiniKod_: ' + (e.stack || e));
    return '❌ <b>Kemas kini gagal</b>\n' + esc_(e.message) + '\nKod lama masih berjalan.';
  }
}
/** Setiap 10 minit (tiapMinit): ada kod baharu → pasang sendiri dan maklum Telegram. */
function semakKodBaharu_() {
  const kini = Date.now();
  if (kini - Number(prop_('KOD_SEMAK_MASA') || 0) < 10 * 60000) return;
  setProp_('KOD_SEMAK_MASA', String(kini));
  const c = kodTerkini_(), simpan = kodSimpanan_();
  if (c.versi <= Math.max(KOD_VERSI, simpan ? simpan.versi : 0) || String(c.versi) === prop_('KOD_DIMAKLUM')) return;
  if (senaraiAcara_().some(a => a.status === 'berlangsung')) return;   // jangan ganggu acara yang sedang berlangsung
  const h = kemasKiniKod_('AUTOMATIK');
  if (h.indexOf('✅') === 0) { tgHantar_(h); return; }
  const cuba = String(prop_('KOD_CUBA') || '').split('|'), n = cuba[0] === String(c.versi) ? Number(cuba[1]) + 1 : 1;
  setProp_('KOD_CUBA', c.versi + '|' + n);
  if (n < 3 && h.indexOf(PERLU_TAMPAL) < 0) return;                     // cuba lagi 10 minit kemudian
  setProp_('KOD_DIMAKLUM', String(c.versi));
  tgHantar_('🆕 <b>Kod baharu belum dapat dipasang sendiri</b>\n' + esc_(c.mesej) + '\n\n' + h,
    [[{ text: '⬆️ Kemas kini sekarang', callback_data: 'KK|' + c.versi }]]);
}
/** Menu Sheet / editor: pasang kod terkini sekarang. */
function menuKemasKini() {
  maklum_(kemasKiniKod_('SIR AKMAL (Sheet)').replace(/<[^>]+>/g, ''));
}

function maklum_(m) {
  console.log(m);
  try { SpreadsheetApp.getUi().alert(m); } catch (e) { /* dijalankan dari editor */ }
}
function menuSemak() {
  const baharu = pintu_('menuSemak'); if (baharu) return baharu();
  const mula = Date.now();
  prosesPenyertaan(true);
  maklum_('Semakan nama selesai dalam ' + Math.round((Date.now() - mula) / 1000) + ' saat. Lihat SEMUA PESERTA dan SEMAKAN PENYERTAAN.');
}

/**
 * Jalankan sekali selepas Script Properties diisi (atau selepas kod dikemas kini).
 * Menyemak tetapan, mencipta semua trigger dan menjalankan semakan pertama.
 */
function pasang() {
  const baharu = pintu_('pasang'); if (baharu) return baharu();
  const aktif = SpreadsheetApp.getActiveSpreadsheet();
  if (aktif) setProp_('ADMIN_ID', aktif.getId());
  const perlu = ['KOD_BIRU', 'KOD_KUNING', 'KOD_MERAH', 'KOD_HIJAU', 'KOD_ADMIN', 'GOD_MASTER', 'MASTER_ID', 'SHEET_BIRU', 'SHEET_KUNING', 'SHEET_MERAH', 'SHEET_HIJAU'];
  const tiada = perlu.filter(k => !prop_(k));
  if (tiada.length) throw new Error('Script Properties belum lengkap: ' + tiada.join(', '));
  const kod = RUMAH.map(r => prop_('KOD_' + r).toUpperCase());
  if (new Set(kod).size !== kod.length) throw new Error('Password rumah mesti berbeza bagi setiap rumah.');

  master_(true);
  RUMAH.forEach(r => rumahSS_(r).getName());
  DriveApp.getFileById(admin_().getId()).getName();   // keizinan Drive untuk eksport PDF borang

  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('tiapMinit').timeBased().everyMinutes(1).create();
  ScriptApp.newTrigger('prosesPenyertaan').timeBased().everyMinutes(15).create();
  ScriptApp.newTrigger('laporanHarian').timeBased().everyDays(1).atHour(7).nearMinute(10).inTimezone(TZ).create();
  RUMAH.forEach(r => ScriptApp.newTrigger('bilaRumahDiedit').forSpreadsheet(prop_('SHEET_' + r)).onEdit().create());

  if (prop_('TELEGRAM_TOKEN')) tg_('deleteWebhook', {});
  sediaAmaran_();
  setProp_('ADA_SEMENTARA', '1');   // autoRasmi_ menyemak semula sekali
  prosesPenyertaan(true);
  log_('SIR AKMAL (editor)', 'Pasang', 'Trigger dicipta');
  maklum_('Pemasangan selesai.\n\n' +
    '• Semakan nama: serta-merta bila guru menaip, dan setiap 15 minit.\n' +
    '• Telegram: ' + (prop_('TELEGRAM_CHAT_ID') ? 'bersambung.' : 'belum. Isi TELEGRAM_TOKEN, hantar /start kepada bot, kemudian jalankan ujiTelegram.') + '\n' +
    '• Seterusnya: Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone), salin URL /exec ke config.js.');
}

/**
 * Sambung Telegram. Jika TELEGRAM_CHAT_ID kosong: hantar /start kepada bot dahulu,
 * kemudian jalankan fungsi ini — chat ID Sir Akmal disimpan secara automatik.
 */
function ujiTelegram() {
  const baharu = pintu_('ujiTelegram'); if (baharu) return baharu();
  if (!prop_('TELEGRAM_TOKEN')) { maklum_('Isi TELEGRAM_TOKEN dalam Script Properties dahulu.'); return; }
  tg_('deleteWebhook', {});
  if (!prop_('TELEGRAM_CHAT_ID')) {
    const j = tg_('getUpdates', { timeout: 0, allowed_updates: ['message'] });
    // Mesej terakhir menentukan tempat: chat peribadi dengan bot, atau group (Sir hantar /start di group)
    const msj = ((j && j.result) || []).filter(u => u.message && u.message.chat && u.message.from && !u.message.from.is_bot &&
      (u.message.chat.type === 'private' || u.message.chat.type === 'group' || u.message.chat.type === 'supergroup'));
    if (!msj.length) { maklum_('Tiada mesej ditemui. Hantar /start kepada bot (chat peribadi), atau masukkan bot ke dalam group dan hantar /start di group itu. Kemudian jalankan ujiTelegram sekali lagi.'); return; }
    const m = msj[msj.length - 1].message;
    setProp_('TELEGRAM_CHAT_ID', m.chat.id);
    setProp_('TELEGRAM_SIR_ID', m.from.id);
    setProp_('TG_OFFSET', msj[msj.length - 1].update_id + 1);
    log_('SIR AKMAL (editor)', 'Sambung Telegram', (m.chat.type === 'private' ? 'Chat peribadi' : 'Group: ' + (m.chat.title || '')) + ' · Sir: ' + (m.from.first_name || m.from.username || ''));
  }
  tg_('setMyCommands', { commands: [
    { command: 'sedia', description: 'Panggil peserta (cth. /sedia 12)' },
    { command: 'mula', description: 'Acara sedang berlangsung (cth. /mula 12)' },
    { command: 'markah', description: 'Papan markah semasa' },
    { command: 'status', description: 'Kemajuan penyertaan' },
    { command: 'saya', description: 'ID Telegram saya (daftar AJK)' },
    { command: 'kemaskini', description: 'Pasang kod terkini (Sir sahaja)' }
  ] });
  const id = tgHantar_('<b>Bot Hari Sukan 2027 bersambung.</b>\nAnda akan menerima keputusan untuk Lulus/Gagal, backup borang dan laporan harian.\n\n' + BANTUAN_TG);
  const grp = String(prop_('TELEGRAM_CHAT_ID')).charAt(0) === '-', ajk = ajkTg_().length;
  maklum_(id ? 'Telegram bersambung' + (grp ? ' ke GROUP. Hanya akaun Sir boleh tekan Lulus/Gagal. AJK berdaftar: ' + ajk + ' (isi TELEGRAM_AJK).' : ' (chat peribadi).') + ' Semak mesej daripada bot.'
    : 'Gagal menghantar mesej. Semak TELEGRAM_TOKEN dan TELEGRAM_CHAT_ID.');
}

// =====================================================================
// 10. AMARAN IBU BAPA (pilihan, Web Push)
// =====================================================================
/*
 * Ibu bapa yang mahu boleh hidupkan amaran dalam web dan pilih nama anak. Bila admin
 * menanda acara "bersedia", telefon ibu bapa yang mengikut murid dalam acara itu berbunyi.
 * Yang tidak hidupkan amaran tetap nampak kad "Sila bersedia" di web seperti biasa.
 *
 * - Push tanpa kandungan: telefon bertanya mesejnya kepada Web App (?action=notis).
 * - Kunci VAPID dijana sekali (pasang() atau sediaAmaran()) dan disimpan dalam Script
 *   Properties (VAPID_PRIVATE, VAPID_PUBLIC). Kunci awam dihantar kepada web melalui data awam.
 * - Langganan disimpan dalam tab LANGGANAN AMARAN (Sheet Admin).
 */
const TAB_LANGGAN = 'LANGGANAN AMARAN';
// Nombor besar ditulis dengan BigInt(...): editor Apps Script belum menerima tulisan nombor berakhiran "n".
const B0_ = BigInt(0), B1_ = BigInt(1), B2_ = BigInt(2), B3_ = BigInt(3), B8_ = BigInt(8), B255_ = BigInt(255);
const EC = {
  p: BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff'),
  n: BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551'),
  G: [BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'),
      BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')]
};

// ---------- bait & pengekodan ----------
function u8_(b) { return Array.prototype.map.call(b, x => x & 255); }
function s8_(b) { return b.map(x => (x & 255) > 127 ? (x & 255) - 256 : (x & 255)); }
function baitTeks_(s) { return u8_(Utilities.newBlob(String(s)).getBytes()); }
function b64u_(b) { return Utilities.base64EncodeWebSafe(s8_(b)).replace(/=+$/, ''); }
function b64uDec_(s) { s = String(s); while (s.length % 4) s += '='; return u8_(Utilities.base64DecodeWebSafe(s)); }
function sha256_(b) { return u8_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s8_(b))); }
function hmac_(kunci, mesej) { return u8_(Utilities.computeHmacSha256Signature(s8_(mesej), s8_(kunci))); }
function bigDari_(b) { let x = B0_; b.forEach(v => { x = (x << B8_) + BigInt(v); }); return x; }
function baitDari_(x, n) { const o = []; for (let i = 0; i < n; i++) { o.unshift(Number(x & B255_)); x >>= B8_; } return o; }

// ---------- lengkung P-256 (ECDSA ES256) ----------
function modp_(a, m) { const r = a % m; return r < B0_ ? r + m : r; }
function songsang_(a, m) {
  let [r0, r1] = [modp_(a, m), m], [s0, s1] = [B1_, B0_];
  while (r1) { const q = r0 / r1; [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; }
  return modp_(s0, m);
}
function tambahTitik_(P, Q) {
  if (!P) return Q; if (!Q) return P;
  const p = EC.p;
  let l;
  if (P[0] === Q[0]) {
    if (modp_(P[1] + Q[1], p) === B0_) return null;
    l = modp_(B3_ * P[0] * P[0] - B3_, p) * songsang_(B2_ * P[1], p) % p;
  } else {
    l = modp_(Q[1] - P[1], p) * songsang_(Q[0] - P[0], p) % p;
  }
  const x = modp_(l * l - P[0] - Q[0], p);
  return [x, modp_(l * (P[0] - x) - P[1], p)];
}
function darabTitik_(k, P) {
  let R = null, A = P;
  while (k > B0_) { if (k & B1_) R = tambahTitik_(R, A); A = tambahTitik_(A, A); k >>= B1_; }
  return R;
}
/** k berketentuan (RFC 6979, HMAC-SHA256): tiada pergantungan pada nombor rawak. */
function kRfc6979_(d, h) {
  const n = EC.n, x = baitDari_(d, 32), hb = baitDari_(bigDari_(h) % n, 32);
  let V = new Array(32).fill(1), K = new Array(32).fill(0);
  K = hmac_(K, V.concat([0], x, hb)); V = hmac_(K, V);
  K = hmac_(K, V.concat([1], x, hb)); V = hmac_(K, V);
  for (;;) {
    V = hmac_(K, V);
    const k = bigDari_(V);
    if (k > B0_ && k < n) return k;
    K = hmac_(K, V.concat([0])); V = hmac_(K, V);
  }
}
function es256_(mesej, d) {
  const n = EC.n, h = sha256_(mesej), z = bigDari_(h) % n;
  for (;;) {
    const k = kRfc6979_(d, h);
    const r = darabTitik_(k, EC.G)[0] % n;
    const s = songsang_(k, n) * (z + r * d) % n;
    if (r && s) return baitDari_(r, 32).concat(baitDari_(s, 32));
  }
}

// ---------- kunci & JWT VAPID ----------
/** Jana kunci amaran sekali sahaja (pasang() memanggilnya secara automatik). */
function sediaAmaran() {
  const baharu = pintu_('sediaAmaran'); if (baharu) return baharu();
  sediaAmaran_(); maklum_('Amaran ibu bapa sudah sedia. Ibu bapa kini boleh hidupkan amaran dalam web (pilihan).');
}
function sediaAmaran_() {
  tabLanggan_();
  if (prop_('VAPID_PRIVATE') && prop_('VAPID_PUBLIC')) return;
  const benih = sha256_(baitTeks_([Utilities.getUuid(), Utilities.getUuid(), Utilities.getUuid(), Date.now(), Math.random()].join('|')));
  const d = bigDari_(benih) % (EC.n - B1_) + B1_;
  const Q = darabTitik_(d, EC.G);
  setProp_('VAPID_PRIVATE', b64u_(baitDari_(d, 32)));
  setProp_('VAPID_PUBLIC', b64u_([4].concat(baitDari_(Q[0], 32), baitDari_(Q[1], 32))));
  buangCache_();
}
function subjekVapid_() {
  const s = prop_('VAPID_SUBJEK');
  if (s) return s;
  try { const u = ScriptApp.getService().getUrl(); if (u) return u; } catch (e) { /* abaikan */ }
  return 'https://script.google.com';
}
function jwtVapid_(aud) {
  const cache = CacheService.getScriptCache(), kunci = 'vapid_' + b64u_(sha256_(baitTeks_(aud))).slice(0, 16);
  const c = cache.get(kunci);
  if (c) return c;
  const kepala = b64u_(baitTeks_(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const isi = b64u_(baitTeks_(JSON.stringify({ aud: aud, exp: Math.floor(Date.now() / 1000) + 4 * 3600, sub: subjekVapid_() })));
  const tanda = es256_(baitTeks_(kepala + '.' + isi), bigDari_(b64uDec_(prop_('VAPID_PRIVATE'))));
  const jwt = kepala + '.' + isi + '.' + b64u_(tanda);
  try { cache.put(kunci, jwt, 2 * 3600); } catch (e) { /* abaikan */ }
  return jwt;
}

// ---------- langganan ----------
function tabLanggan_() {
  const ss = admin_();
  let sh = ss.getSheetByName(TAB_LANGGAN);
  if (!sh) {
    sh = ss.insertSheet(TAB_LANGGAN);
    sh.getRange(1, 1, 1, 5).setValues([['ID', 'ENDPOINT', 'ANAK (NAMA|KELAS)', 'DIDAFTAR', 'DIKEMASKINI']]);
    sh.setFrozenRows(1);
  }
  return sh;
}
function bacaLanggan_() {
  const sh = tabLanggan_();
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, 3).getValues().map((r, i) => ({
    baris: i + 2, id: String(r[0]), endpoint: String(r[1]),
    anak: String(r[2]).split(';').map(s => s.trim()).filter(Boolean)
  })).filter(x => x.endpoint);
}
function idLanggan_(ep) { return b64u_(sha256_(baitTeks_(ep))).slice(0, 22); }
// Hanya pelayan push pelayar yang dikenali (Chrome/Android, Safari/iPhone, Firefox, Edge).
const HOS_PUSH = /^https:\/\/(fcm\.googleapis\.com|[a-z0-9-]+\.push\.apple\.com|[a-z0-9.-]*push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)\//;
function endpointSah_(ep) { return /^https:\/\/[^\s"<>]{10,900}$/.test(ep) && HOS_PUSH.test(ep) ? ep : ''; }

function langgan_(b) {
  if (!prop_('VAPID_PUBLIC')) throw ralat_('Amaran belum disediakan oleh sekolah.');
  const ep = endpointSah_(String((b.sub && b.sub.endpoint) || ''));
  if (!ep) throw ralat_('Langganan tidak sah. Cuba hidupkan amaran semula.');
  // jenis "guru": telefon guru menerima amaran untuk peserta rumahnya (password rumah menentukan rumah)
  const guru = b.jenis === 'guru';
  let entri, anak = [], rumahGuru = '';
  if (guru) {
    rumahGuru = rumahDariKod_(b.kod);
    if (!rumahGuru) { Utilities.sleep(1200); throw ralat_('Password guru tidak sah. Log masuk semula.'); }
    entri = ['GURU|' + rumahGuru];
  } else {
    const M = master_();
    anak = (Array.isArray(b.anak) ? b.anak : []).slice(0, 6)
      .map(a => M.murid.filter(m => m.rumah && m.nama === bersih_(a && a.nama) && m.kelas === bersih_(a && a.kelas))[0])
      .filter(Boolean);
    if (!anak.length) throw ralat_('Pilih sekurang-kurangnya seorang anak.');
    entri = anak.map(m => m.key);
  }
  const id = idLanggan_(ep), kini = new Date();
  const jenisLain = k => guru ? !/^GURU\|/.test(k) : /^GURU\|/.test(k);
  const lock = kunciKeputusan_();
  if (!lock.tryLock(15000)) throw ralat_('Sistem sibuk. Cuba lagi sebentar.');
  try {
    const sh = tabLanggan_();
    const ada = bacaLanggan_().filter(x => x.id === id)[0];
    const nilai = (ada ? ada.anak.filter(jenisLain) : []).concat(entri).join(' ; ');
    if (ada) {
      sh.getRange(ada.baris, 3).setValue(nilai);
      sh.getRange(ada.baris, 5).setValue(kini);
    } else {
      if (sh.getLastRow() > 5000) throw ralat_('Had langganan dicapai. Hubungi pihak sekolah.');
      sh.appendRow([id, ep, nilai, kini, kini]);
    }
  } finally {
    lock.releaseLock();
  }
  return guru ? { ok: true, rumah: rumahGuru } : { ok: true, anak: anak.map(m => m.nama) };
}
function hentiLanggan_(b) {
  const ep = endpointSah_(String(b.endpoint || ''));
  if (!ep) return { ok: true };
  const lock = kunciKeputusan_();
  if (!lock.tryLock(15000)) throw ralat_('Sistem sibuk. Cuba lagi sebentar.');
  try {
    const s = bacaLanggan_().filter(x => x.id === idLanggan_(ep))[0];
    if (s) {
      // jenis "anak" / "guru": buang bahagian itu sahaja; baris dipadam jika tiada lagi
      const baki = b.jenis === 'guru' ? s.anak.filter(k => !/^GURU\|/.test(k))
        : b.jenis === 'anak' ? s.anak.filter(k => /^GURU\|/.test(k)) : [];
      if (baki.length) tabLanggan_().getRange(s.baris, 3).setValue(baki.join(' ; '));
      else padamLanggan_([s]);
    }
  } finally { lock.releaseLock(); }
  return { ok: true };
}
function padamLanggan_(senarai) {
  const sh = tabLanggan_();
  senarai.map(x => x.baris).sort((a, b) => b - a).forEach(r => sh.deleteRow(r));
}
/** Telefon bertanya: "apa mesej untuk saya?" Mesej disediakan oleh hantarAmaran_. */
function notis_(ep) {
  ep = endpointSah_(String(ep || ''));
  if (!ep) return { notis: [] };
  const c = CacheService.getScriptCache().get('notis_' + idLanggan_(ep));
  let semua = [];
  try { semua = c ? JSON.parse(c) : []; } catch (e) { semua = []; }
  // Hanya mesej baharu (3 minit terakhir); jika tiada, mesej terakhir sahaja.
  // Mesej lama (cth. ujian bunyi) tidak dipaparkan semula bila acara dipanggil.
  const kini = Date.now();
  semua.sort((a, b) => (a.t || 0) - (b.t || 0));
  const baru = semua.filter(n => kini - (n.t || 0) < 180000);
  return { notis: baru.length ? baru : semua.slice(-1) };
}

/** Ibu bapa tekan "Uji bunyi": hantar satu amaran ujian ke telefon itu sahaja (had 5 setiap 10 minit). */
function ujiAmaran_(b) {
  if (!prop_('VAPID_PRIVATE')) throw ralat_('Amaran belum disediakan oleh sekolah.');
  const ep = endpointSah_(String(b.endpoint || ''));
  const s = ep ? bacaLanggan_().filter(x => x.id === idLanggan_(ep))[0] : null;
  if (!s) throw ralat_('Amaran belum hidup di telefon ini. Hidupkan amaran dahulu.');
  const cache = CacheService.getScriptCache(), kHad = 'uji_' + s.id;
  const kali = Number(cache.get(kHad) || 0);
  if (kali >= 5) throw ralat_('Terlalu banyak ujian. Cuba lagi selepas 10 minit.');
  cache.put(kHad, String(kali + 1), 600);
  const nama = s.anak.map(k => namaPendek_(k.split('|')[0])).join(' & ');
  const k = 'notis_' + s.id;
  let lama = [];
  try { lama = JSON.parse(cache.get(k) || '[]'); } catch (e) { lama = []; }
  lama = lama.filter(n => n.tag !== 'uji').concat([{ tajuk: 'Ujian amaran Hari Sukan', isi: 'Jika telefon berbunyi, amaran sudah sedia untuk ' + nama + '. Tiada tindakan lain diperlukan.', tag: 'uji', t: Date.now() }]).slice(-5);
  cache.put(k, JSON.stringify(lama), 1200);
  const r = UrlFetchApp.fetchAll([mintaPush_(s.endpoint)])[0], c = r.getResponseCode();
  if (c === 404 || c === 410) {
    const lock = kunciKeputusan_();
    if (lock.tryLock(10000)) { try { padamLanggan_([s]); } finally { lock.releaseLock(); } }
    throw ralat_('Langganan telefon ini sudah tamat. Tekan Matikan amaran, kemudian hidupkan semula.');
  }
  if (c < 200 || c >= 300) { console.warn('Uji push ' + c + ': ' + String(r.getContentText()).slice(0, 200)); throw ralat_('Amaran ujian gagal dihantar (' + c + '). Cuba lagi sebentar.'); }
  return { ok: true };
}
function mintaPush_(ep) {
  return {
    url: ep, method: 'post', payload: '', muteHttpExceptions: true,
    headers: { TTL: '900', Urgency: 'high', Authorization: 'vapid t=' + jwtVapid_(ep.match(/^https:\/\/[^/]+/)[0]) + ', k=' + prop_('VAPID_PUBLIC') }
  };
}

// ---------- hantar amaran ----------
function namaPendek_(nama) { return String(nama).split(/\s+(?:BIN|BINTI|BT\.?|B\.|A\/L|A\/P)\s+/)[0]; }
/** Dipanggil bila acara ditanda "bersedia". Pulangkan bilangan telefon yang menerima amaran. */
function hantarAmaran_(a, dalamKunci) {
  if (!prop_('VAPID_PRIVATE') || !prop_('VAPID_PUBLIC')) return 0;
  const ikut = {}, ikutRumah = {};
  bacaPeserta_().forEach(p => {
    if (p.no !== a.no || !DIKIRA.test(p.status)) return;
    ikut[p.nama + '|' + p.kelas] = p;
    (ikutRumah[p.rumah] = ikutRumah[p.rumah] || []).push(p);
  });
  if (!Object.keys(ikut).length) return 0;
  const sasaran = bacaLanggan_().map(s => ({
    s: s, anak: s.anak.map(k => ikut[k]).filter(Boolean),
    guru: s.anak.filter(k => /^GURU\|/.test(k)).map(k => k.split('|')[1]).filter(r => ikutRumah[r])
  })).filter(x => x.anak.length || x.guru.length);
  if (!sasaran.length) return 0;

  const cache = CacheService.getScriptCache();
  const tajuk = 'Sila bersedia: ' + (a.nama + ' ' + (JAN_AWAM[a.jantina] || '')).trim();
  const warna = r => 'Rumah ' + r.charAt(0) + r.slice(1).toLowerCase();
  const sub = tajukAwam_(a).split(' · ').slice(1).join(' · ');
  sasaran.forEach(x => {
    const baru = [];
    if (x.anak.length) {
      const rumah = x.anak.map(p => p.rumah).filter((r, i, arr) => arr.indexOf(r) === i);
      const isi = x.anak.map(p => namaPendek_(p.nama)).join(' & ') + ', sila lapor di khemah ' +
        (rumah.length === 1 ? PERMATA[rumah[0]] + ' (' + warna(rumah[0]) + ')' : 'rumah masing-masing') +
        ' sekarang. ' + sub + ' · Acara ' + a.no;
      baru.push({ tajuk: tajuk, isi: isi.trim(), tag: 'sedia-' + a.no, no: a.no, url: './index.html#sedia-' + a.no, t: Date.now() });
    }
    x.guru.forEach(r => {
      const p = ikutRumah[r];
      baru.push({
        tajuk: 'Kumpul peserta: ' + (a.nama + ' ' + (JAN_AWAM[a.jantina] || '')).trim(),
        isi: warna(r) + ' · ' + p.length + ' peserta: ' + p.map(q => namaPendek_(q.nama)).join(', ') + '. Hantar ke khemah ' + PERMATA[r] + ' sekarang. Acara ' + a.no,
        tag: 'guru-' + a.no, no: a.no, url: './guru.html#sedia-' + a.no, t: Date.now()
      });
    });
    const k = 'notis_' + x.s.id;
    let lama = [];
    try { lama = JSON.parse(cache.get(k) || '[]'); } catch (e) { lama = []; }
    const tag = baru.map(n => n.tag);
    lama = lama.filter(n => tag.indexOf(n.tag) < 0 && n.tag !== 'uji').concat(baru).slice(-5);
    cache.put(k, JSON.stringify(lama), 1200);
  });

  const minta = sasaran.map(x => mintaPush_(x.s.endpoint));
  let berjaya = 0;
  const buang = [];
  for (let i = 0; i < minta.length; i += 50) {
    UrlFetchApp.fetchAll(minta.slice(i, i + 50)).forEach((r, j) => {
      const c = r.getResponseCode();
      if (c >= 200 && c < 300) berjaya++;
      else if (c === 404 || c === 410) buang.push(sasaran[i + j].s);
      else console.warn('Push ' + c + ': ' + String(r.getContentText()).slice(0, 200));
    });
  }
  if (buang.length) {
    if (dalamKunci) padamLanggan_(buang);
    else {
      const lock = kunciKeputusan_();
      if (lock.tryLock(10000)) { try { padamLanggan_(buang); } finally { lock.releaseLock(); } }
    }
  }
  log_('SISTEM', 'Amaran bersedia', 'Acara ' + a.no + ': ' + berjaya + ' telefon' + (buang.length ? ', ' + buang.length + ' langganan lama dibuang' : ''));
  return berjaya;
}


// =====================================================================
// GALERI: folder Google Drive "Galeri Sukan 2027"
// Gambar yang dimuat naik ke folder itu terus keluar di web (slaid & grid).
// ID folder disimpan dalam Script Properties GALERI_FOLDER (dicipta oleh pasangGaleri).
// Sembunyi gambar: buang ke Trash, atau mulakan nama fail dengan _ (garis bawah).
// Tajuk gambar: Description fail di Drive, atau nama fail (nama kamera seperti IMG_1234 diabaikan).
// =====================================================================
const GALERI_NAMA = 'Galeri Sukan 2027';

function galeri_() {
  const cache = CacheService.getScriptCache();
  const c = cache.get('galeri');
  if (c) return c;
  let o = { ada: false, gambar: [] };
  const id = prop_('GALERI_FOLDER');
  if (id) {
    try {
      const it = DriveApp.getFolderById(id).getFiles(), g = [];
      while (it.hasNext() && g.length < 800) {
        const x = it.next();
        if (!/^image\//.test(x.getMimeType()) || /^_/.test(x.getName()) || x.isTrashed()) continue;
        const oleh = (x.getName().match(/^Kongsi · (.+?) · \d{8}/) || [])[1];
        const item = { id: x.getId(), tajuk: tajukGambar_(x), t: x.getDateCreated().getTime() };
        if (oleh && oleh !== 'Ibu bapa') item.oleh = oleh;
        g.push(item);
      }
      g.sort((a, b) => b.t - a.t);
      let kongsi = false, semak = false;
      try { const t = tetapan_(); kongsi = t.kongsiGambar; semak = t.semakGambar; } catch (e) { /* tiada tab TETAPAN */ }
      o = { ada: true, kongsi: kongsi, semak: semak, gambar: g.slice(0, 600) };
    } catch (e) {
      console.error('Galeri: ' + e.message);
    }
  }
  const s = JSON.stringify(o);
  cache.put('galeri', s, 120);   // gambar baharu keluar dalam masa 2 minit
  return s;
}

function tajukGambar_(x) {
  const d = String(x.getDescription() || '').trim();
  if (d) return d.slice(0, 120);
  if (/^Kongsi · /.test(x.getName())) return '';
  const n = x.getName().replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();
  // Nama automatik kamera/telefon → tiada tajuk
  if (/^(img|pxl|dsc|dcim|mvimg|photo|image|screenshot|whatsapp|signal|telegram|\d)/i.test(n)) return '';
  return n.slice(0, 120);
}

/**
 * Jalankan SEKALI dari editor: cipta (atau cari) folder "Galeri Sukan 2027" di Drive,
 * kongsi "sesiapa yang ada pautan boleh lihat" (perlu supaya gambar keluar di web),
 * dan simpan ID folder dalam Script Properties GALERI_FOLDER.
 */
function pasangGaleri() {
  const baharu = pintu_('pasangGaleri'); if (baharu) return baharu();
  let f = null;
  const id = prop_('GALERI_FOLDER');
  if (id) { try { f = DriveApp.getFolderById(id); if (f.isTrashed()) f = null; } catch (e) { f = null; } }
  if (!f) {
    const ada = DriveApp.getFoldersByName(GALERI_NAMA);
    while (ada.hasNext()) { const x = ada.next(); if (!x.isTrashed()) { f = x; break; } }
  }
  let baru = false;
  if (!f) {
    f = DriveApp.createFolder(GALERI_NAMA);
    baru = true;
    // letak dalam folder yang sama dengan Sheet Admin
    try { const p = DriveApp.getFileById(admin_().getId()).getParents(); if (p.hasNext()) f.moveTo(p.next()); } catch (e) { /* kekal di My Drive */ }
  }
  setProp_('GALERI_FOLDER', f.getId());
  let kongsi = 'Folder dikongsi: sesiapa yang ada pautan boleh LIHAT (tidak boleh ubah). Ini perlu supaya gambar keluar di web.';
  try { f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); }
  catch (e) {
    kongsi = 'AMARAN: folder tidak dapat dikongsi secara awam (' + e.message + ').\n' +
      'Gambar tidak akan keluar di web. Buka folder > Share > General access > "Anyone with the link" (Viewer). ' +
      'Jika pilihan itu tiada, akaun sekolah menghalang perkongsian luar: cipta folder dengan akaun Gmail peribadi dan letak ID-nya dalam GALERI_FOLDER.';
  }
  CacheService.getScriptCache().remove('galeri');
  log_('SIR AKMAL (editor)', 'Pasang galeri', (baru ? 'Folder dicipta: ' : 'Folder sedia ada: ') + GALERI_NAMA);
  maklum_('Galeri sedia.\n\n' + f.getUrl() + '\n\n' + kongsi + '\n\n' +
    '• Muat naik gambar ke folder ini (telefon: app Google Drive > + > Upload). Web memaparkannya dalam masa 2 minit.\n' +
    '• Guru lain boleh tolong: Share folder kepada mereka sebagai Editor.\n' +
    '• Sembunyi gambar: buang ke Trash, atau tukar nama fail supaya bermula dengan _ (garis bawah).\n' +
    '• Tajuk gambar: isi Description fail di Drive (contoh: Larian 100m Kat. C).');
}

// ---------- Gambar daripada ibu bapa: masuk folder "menunggu", disemak di Telegram ----------
function folderMenunggu_() {
  const id = prop_('GALERI_MENUNGGU');
  if (id) { try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) { /* cipta semula */ } }
  const galeri = DriveApp.getFolderById(prop_('GALERI_FOLDER'));
  // Di sebelah folder galeri (BUKAN di dalamnya) supaya tidak terdedah melalui pautan galeri
  const induk = galeri.getParents();
  const f = (induk.hasNext() ? induk.next() : DriveApp.getRootFolder()).createFolder(GALERI_NAMA + ' · Menunggu semakan');
  setProp_('GALERI_MENUNGGU', f.getId());
  return f;
}
function teksPendek_(s, n) { return String(s == null ? '' : s).replace(/<[^>]*>/g, '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n); }

function kongsiGambar_(b) {
  if (!prop_('GALERI_FOLDER')) throw ralat_('Galeri belum dibuka.');
  const tt = tetapan_();
  if (!tt.kongsiGambar) throw ralat_('Perkongsian gambar ditutup buat masa ini.');
  const semak = tt.semakGambar;
  const data = String(b.gambar || '').replace(/^data:image\/jpeg;base64,/, '');
  if (!data || data.length > 7000000) throw ralat_('Saiz gambar terlalu besar.');
  const bait = Utilities.base64Decode(data);
  if (bait.length < 1500 || (bait[0] & 255) !== 0xFF || (bait[1] & 255) !== 0xD8) throw ralat_('Fail ini bukan gambar.');
  // Had kasar supaya tidak dibanjiri: 600 gambar setiap 10 minit (semua), 60 setiap telefon, 150 menunggu
  const cache = CacheService.getScriptCache(), kBil = 'kongsi_bil', bil = Number(cache.get(kBil) || 0);
  if (bil >= 600) throw ralat_('Ramai sedang menghantar gambar. Cuba lagi selepas 10 minit.');
  const peranti = String(b.peranti || '').replace(/[^a-z0-9]/gi, '').slice(0, 24);
  const kP = peranti ? 'kongsi_p_' + peranti : '', bilP = kP ? Number(cache.get(kP) || 0) : 0;
  if (bilP >= 60) throw ralat_('Anda sudah menghantar banyak gambar. Cuba lagi selepas 10 minit.');
  const folder = semak ? folderMenunggu_() : DriveApp.getFolderById(prop_('GALERI_FOLDER'));
  if (semak) {
    let menunggu = 0; const it = folder.getFiles();
    while (it.hasNext() && menunggu < 151) { it.next(); menunggu++; }
    if (menunggu >= 150) throw ralat_('Banyak gambar sedang menunggu semakan. Cuba sebentar lagi.');
  }
  cache.put(kBil, String(bil + 1), 600);
  if (kP) cache.put(kP, String(bilP + 1), 600);

  const nama = teksPendek_(b.nama, 40), tajuk = teksPendek_(b.tajuk, 80);
  const masa = Utilities.formatDate(new Date(), TZ, 'yyyyMMdd-HHmmss');
  const blob = Utilities.newBlob(bait, 'image/jpeg', 'Kongsi · ' + (nama || 'Ibu bapa') + ' · ' + masa + '.jpg');
  const f = folder.createFile(blob);
  if (tajuk) f.setDescription(tajuk);
  log_('IBU BAPA (web)', 'Kongsi gambar' + (semak ? ' (menunggu semakan)' : ' (terus dipapar)'), f.getName());
  if (!semak) cache.remove('galeri');   // terus keluar di web

  // Mod terus (lalai): TIADA mesej Telegram setiap gambar (500 gambar = group tenggelam).
  // ringkasanGaleri_() hantar satu ringkasan setiap 15 minit. Buang gambar: web admin › Galeri.
  // Mod semak: setiap gambar perlu dilihat dahulu, jadi dihantar ke Telegram dengan butang.
  const chat = prop_('TELEGRAM_CHAT_ID');
  if (semak && chat && prop_('TELEGRAM_TOKEN')) {
    tg_('sendPhoto', {
      chat_id: String(chat), photo: blob, parse_mode: 'HTML',
      caption: '📷 <b>Gambar daripada ibu bapa</b>\n' + (tajuk ? esc_(tajuk) + '\n' : '') + 'Oleh: ' + esc_(nama || '(tidak dinyatakan)') +
        '\n\nPapar dalam galeri web?',
      reply_markup: JSON.stringify({ inline_keyboard: [[{ text: '✅ Papar', callback_data: 'GP|' + f.getId() }, { text: '🗑 Buang', callback_data: 'GB|' + f.getId() }]] })
    });
  }
  return { ok: true, menunggu: semak };
}

/**
 * Dipanggil oleh tiapMinit. Setiap 15 minit: kira gambar ibu bapa baharu dalam galeri
 * dan hantar SATU mesej ringkasan ke group (tiada mesej jika tiada gambar baharu).
 */
const GALERI_RINGKAS_MINIT = 15;
const WEB_ADMIN_GALERI = 'https://sport.sekolahtinta.my/admin#galeri';
function ringkasanGaleri_() {
  const id = prop_('GALERI_FOLDER');
  if (!id || !prop_('TELEGRAM_TOKEN') || !prop_('TELEGRAM_CHAT_ID')) return;
  const kini = Date.now(), lepas = Number(prop_('GALERI_TG_MASA') || 0);
  if (!lepas) { setProp_('GALERI_TG_MASA', String(kini)); return; }   // kali pertama: mula mengira dari sekarang
  if (kini - lepas < GALERI_RINGKAS_MINIT * 60000) return;
  let bil = 0; const nama = {};
  const it = DriveApp.getFolderById(id).getFiles();
  while (it.hasNext()) {
    const x = it.next();
    if (!/^Kongsi · /.test(x.getName())) continue;
    const t = x.getDateCreated().getTime();
    if (t <= lepas || t > kini) continue;
    bil++;
    const n = (x.getName().match(/^Kongsi · (.+?) · \d{8}/) || [])[1];
    if (n && n !== 'Ibu bapa') nama[n] = true;
  }
  setProp_('GALERI_TG_MASA', String(kini));
  if (!bil) return;
  const org = Object.keys(nama), minit = Math.round((kini - lepas) / 60000);
  tgHantar_('📷 <b>' + bil + ' gambar baharu</b> daripada ibu bapa dalam galeri' +
    (minit <= GALERI_RINGKAS_MINIT + 5 ? ' (' + minit + ' minit lepas)' : '') + '.' +
    (org.length ? '\nOleh: ' + esc_(org.slice(0, 8).join(', ')) + (org.length > 8 ? ' dan ' + (org.length - 8) + ' lagi' : '') : '') +
    '\n\nAda yang tidak sesuai? Buang di web admin › Galeri:\n' + WEB_ADMIN_GALERI);
}

/** Admin web: buang satu gambar dari galeri (ke Trash Drive; boleh dipulihkan dari Trash). */
function buangGambar_(b) {
  const id = String(b.id || '').replace(/[^\w-]/g, '');
  if (!id) throw ralat_('Gambar tidak dinyatakan.');
  let f;
  try { f = DriveApp.getFileById(id); } catch (e) { throw ralat_('Gambar ini sudah tiada.'); }
  const galeriId = prop_('GALERI_FOLDER');
  const p = f.getParents(); let diGaleri = false;
  while (p.hasNext()) if (p.next().getId() === galeriId) diGaleri = true;
  if (!diGaleri) throw ralat_('Gambar ini bukan dalam galeri.');
  if (!f.isTrashed()) {
    f.setTrashed(true);
    log_('ADMIN (web)', 'Buang gambar galeri', f.getName());
  }
  CacheService.getScriptCache().remove('galeri');
  return { ok: true };
}

/** Butang Telegram: GP = papar (pindah ke folder galeri), GB = buang (Trash). */
function putusGambar_(jenis, id, siapa) {
  let f;
  try { f = DriveApp.getFileById(id); } catch (e) { return { pendek: 'Gambar tiada', teks: 'Gambar ini sudah tiada.' }; }
  if (f.isTrashed()) return { pendek: 'Sudah dibuang', teks: '🗑 Sudah dibuang.' };
  const galeriId = prop_('GALERI_FOLDER');
  const diGaleri = (() => { const p = f.getParents(); while (p.hasNext()) if (p.next().getId() === galeriId) return true; return false; })();
  if (jenis === 'GP') {
    if (!diGaleri) f.moveTo(DriveApp.getFolderById(galeriId));
    CacheService.getScriptCache().remove('galeri');
    log_(siapa + ' (Telegram)', 'Papar gambar ibu bapa', f.getName());
    return { pendek: 'Dipapar dalam galeri', teks: '✅ Dipapar dalam galeri oleh ' + siapa };
  }
  f.setTrashed(true);
  if (diGaleri) CacheService.getScriptCache().remove('galeri');
  log_(siapa + ' (Telegram)', 'Buang gambar ibu bapa', f.getName());
  return { pendek: 'Dibuang', teks: '🗑 Dibuang' + (diGaleri ? ' dari galeri' : '') + ' oleh ' + siapa };
}


// =====================================================================
// 11. SIJIL PENCAPAIAN (Tempat 1–4)
//     Keputusan RASMI → sijil dijana (tab SIJIL) → Ketua Hakim lulus & tandatangan → Penyelaras Sukan dan Principal (mana-mana dahulu) → DIRILIS.
//     Tandatangan hanya keluar pada sijil yang DIRILIS. Halaman: /lulus (pelulus), /sijil?s=<token> (sijil & pengesahan QR).
//     Script Properties: LULUS_PENYELARAS / LULUS_PRINCIPAL (hash password & tandatangan; password tidak disimpan),
//     SIJIL_TETAP (tarikh & nama pelulus), SIJIL_TANDA (cap keputusan setiap acara), SIJIL_SEMAK,
//     SIJIL_FOLDER (folder Drive peribadi), SIJIL_BUANG, CAP_<id> (nama & tandatangan semasa lulus).
// =====================================================================
const TAB_SIJIL = 'SIJIL';
const LAJUR_SIJIL = ['KOD', 'TOKEN', 'NO ACARA', 'ACARA', 'JANTINA', 'KATEGORI', 'KEDUDUKAN', 'NAMA', 'KELAS', 'RUMAH', 'TARIKH',
  'STATUS', 'PENYELARAS PADA', 'PRINCIPAL PADA', 'SEBAB', 'DICIPTA', 'FAIL DRIVE', 'KOKURIKULUM PADA', 'MASUK KOKURIKULUM'];
const TAB_BUKTI = 'KELULUSAN KOKURIKULUM', LAJUR_BUKTI = ['MASA', 'NAMA', 'BILANGAN', 'ACARA', 'KOD SIJIL', 'TANDATANGAN'];   // rekod bukti setiap tandatangan
const FOLDER_SIJIL = 'Sijil Sukan 2027';
const PELULUS = { KOKURIKULUM: 'Ketua Hakim', PENYELARAS: 'Penyelaras Sukan', PRINCIPAL: 'Principal' };
const MEDAN_PELULUS = { KOKURIKULUM: 'koku', PENYELARAS: 'penyelaras', PRINCIPAL: 'principal' };
const ST_SIJIL = { KOKURIKULUM: 'MENUNGGU KOKURIKULUM', DUA: 'MENUNGGU PENYELARAS & PRINCIPAL', PENYELARAS: 'MENUNGGU PENYELARAS', PRINCIPAL: 'MENUNGGU PRINCIPAL', SIAP: 'DIRILIS', TOLAK: 'DITOLAK', BATAL: 'BATAL' };
/** Sijil ini menunggu pelulus p sekarang? */
function menungguP_(s, p) { return s.status === ST_SIJIL[p] || (p !== 'KOKURIKULUM' && s.status === ST_SIJIL.DUA); }
const WEB_LULUS = 'https://sport.sekolahtinta.my/lulus';

function tabSijil_() {
  const ss = admin_();
  let sh = ss.getSheetByName(TAB_SIJIL);
  if (!sh) {
    sh = ss.insertSheet(TAB_SIJIL);
    sh.getRange(1, 1, sh.getMaxRows(), LAJUR_SIJIL.length).setNumberFormat('@');   // teks: tiada formula / tarikh auto
    sh.getRange(1, 1, 1, LAJUR_SIJIL.length).setValues([LAJUR_SIJIL]);
    sh.setFrozenRows(1);
  }
  return sh;
}
function bacaSijil_() {
  const sh = tabSijil_(), n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, LAJUR_SIJIL.length).getValues().map((r, i) => ({
    baris: i + 2, kod: String(r[0]), t: String(r[1]), no: Number(r[2]), acara: String(r[3]), jantina: String(r[4]), kategori: String(r[5]),
    kedudukan: Number(r[6]), nama: String(r[7]), kelas: String(r[8]), rumah: String(r[9]), tarikh: String(r[10]),
    status: String(r[11]), penyelaras: String(r[12]), principal: String(r[13]), sebab: String(r[14]), dicipta: String(r[15]), fail: String(r[16]), koku: String(r[17]), masuk: String(r[18])
  })).filter(s => s.kod);
}
/** Tulis semula lajur KELAS dan STATUS…SEBAB untuk semua baris sedia ada (sekali tulis). */
function simpanSijil_(semua) {
  if (!semua.length) return;
  const sh = tabSijil_(), n = semua[semua.length - 1].baris - 1;
  const ikut = {}; semua.forEach(s => { ikut[s.baris] = s; });
  const barisan = Array.from({ length: n }, (_, i) => ikut[i + 2]);
  sh.getRange(2, 9, n, 1).setValues(barisan.map(s => [s ? s.kelas : '']));
  sh.getRange(2, 12, n, 4).setValues(barisan.map(s => s ? [s.status, s.penyelaras, s.principal, s.sebab] : ['', '', '', '']));
  if (sh.getRange(1, 19).getValue() !== LAJUR_SIJIL[18]) sh.getRange(1, 1, 1, LAJUR_SIJIL.length).setValues([LAJUR_SIJIL]);   // tab lama: 17 lajur
  sh.getRange(2, 18, n, 1).setNumberFormat('@').setValues(barisan.map(s => [s ? s.koku : '']));
  CacheService.getScriptCache().remove('sijil_idx');
}
function sijilTetap_() {
  let o = {};
  try { o = JSON.parse(prop_('SIJIL_TETAP') || '{}') || {}; } catch (e) { o = {}; }
  return { tarikh: o.tarikh || '', KOKURIKULUM: o.KOKURIKULUM || '', PENYELARAS: o.PENYELARAS || '', PRINCIPAL: o.PRINCIPAL || '' };
}
function tajukSijil_(s) { return 'Acara ' + s.no + ' ' + tajuk_({ nama: s.acara, jantina: s.jantina, kategori: s.kategori }); }
/** "• Acara 5 80M LELAKI (B): 4 sijil" bagi setiap acara, untuk satu mesej Telegram. */
function ringkasSijil_(senarai) {
  const n = {};
  senarai.forEach(s => { const k = tajukSijil_(s); n[k] = (n[k] || 0) + 1; });
  const k = Object.keys(n);
  return k.slice(0, 25).map(x => '• ' + esc_(x) + ': ' + n[x] + ' sijil').join('\n') + (k.length > 25 ? '\n• dan ' + (k.length - 25) + ' acara lagi' : '');
}

/** Murid yang patut dapat sijil bagi satu acara RASMI. Berpasukan: setiap ahli yang penyertaannya Sah. */
function penerimaSijil_(a, ks, peserta, M) {
  const out = [];
  ks.forEach(k => {
    const ahli = peserta.filter(p => p.no === a.no && p.rumah === k.rumah && SAH.test(p.status));
    if (a.jenis === 'berpasukan') { ahli.forEach(p => out.push({ kedudukan: k.kedudukan, rumah: k.rumah, nama: p.nama, kelas: p.kelas })); return; }
    const nama = bersih_(k.nama);
    if (!nama) return;
    const p = ahli.filter(x => x.nama === nama)[0];
    const m = p ? null : M.murid.filter(x => x.rumah === k.rumah && x.nama === nama);
    out.push({ kedudukan: k.kedudukan, rumah: k.rumah, nama: nama, kelas: p ? p.kelas : (m.length === 1 ? m[0].kelas : '') });
  });
  return out;
}

/**
 * Samakan tab SIJIL dengan keputusan RASMI. Hanya acara yang keputusannya berubah (atau paksa = no acara) disentuh,
 * supaya sijil yang sudah dirilis tidak terbatal kerana perubahan lain. Dipanggil dalam kunci keputusan.
 */
function selarasSijil_(paksa) {
  const peta = petaAcara_(senaraiAcara_());
  const kumpul = {};
  bacaKeputusan_().forEach(k => { (kumpul[k.no] = kumpul[k.no] || []).push(k); });
  let tanda = {};
  try { tanda = JSON.parse(prop_('SIJIL_TANDA') || '{}') || {}; } catch (e) { tanda = {}; }
  const nos = Object.keys(Object.assign({}, kumpul, tanda)).map(Number);
  const ubah = [];
  nos.forEach(no => {
    const a = peta[no], ks = (kumpul[no] || []).slice().sort((x, y) => x.kedudukan - y.kedudukan);
    const rasmi = !!a && a.jenis !== 'perbarisan' && ks.length > 0 && ks.every(k => k.status === 'RASMI' && !k.dikunci);
    const cap = rasmi ? b64u_(sha256_(baitTeks_(ks.map(k => [k.kedudukan, k.rumah, k.nama].join('|')).join(';')))).slice(0, 8) : '';
    if (no !== paksa && cap === (tanda[no] || '')) return;
    ubah.push({ no: no, a: a, ks: rasmi ? ks.filter(k => k.kedudukan >= 1 && k.kedudukan <= 4) : [], cap: cap });
  });
  const hasil = { baru: [], batal: [] };
  if (!ubah.length) return hasil;

  const semua = bacaSijil_(), peserta = bacaPeserta_(), M = master_();
  const kini = new Date().toISOString();
  let akhir = semua.reduce((m, s) => Math.max(m, Number(s.kod.split('/')[1]) || 0), 0);
  ubah.forEach(u => {
    const aktif = semua.filter(s => s.no === u.no && s.status !== ST_SIJIL.BATAL);
    const perlu = u.a && u.ks.length ? penerimaSijil_(u.a, u.ks, peserta, M) : [];
    perlu.forEach(p => {
      const sama = aktif.filter(s => !s.guna && s.kedudukan === p.kedudukan && s.rumah === p.rumah && s.nama === p.nama);
      const s = sama.filter(x => x.kelas === p.kelas)[0] || sama[0];
      if (s && (s.kelas === p.kelas || u.no !== paksa || s.status === ST_SIJIL.TOLAK || s.status === ST_SIJIL.KOKURIKULUM)) {
        s.guna = true;
        if (u.no === paksa) {   // Jana semula: sijil ditolak kembali menunggu kelulusan
          if (s.kelas !== p.kelas) s.kelas = p.kelas;
          if (s.status === ST_SIJIL.TOLAK) { s.status = ST_SIJIL.KOKURIKULUM; s.koku = s.penyelaras = s.principal = s.sebab = ''; hasil.baru.push(s); }
        }
        return;
      }
      akhir++;
      hasil.baru.push({ kod: 'HS27/' + String(akhir).padStart(2, '0'), t: Utilities.getUuid().replace(/-/g, ''), no: u.no, acara: u.a.nama, jantina: u.a.jantina,
        kategori: u.a.kategori, kedudukan: p.kedudukan, nama: p.nama, kelas: p.kelas, rumah: p.rumah, tarikh: u.a.tarikhISO || '', status: ST_SIJIL.KOKURIKULUM, dicipta: kini });
    });
    aktif.filter(s => !s.guna).forEach(s => { s.status = ST_SIJIL.BATAL; s.sebab = 'Keputusan atau nama dipinda'; hasil.batal.push(s); });
    if (u.cap) tanda[u.no] = u.cap; else delete tanda[u.no];
  });
  simpanSijil_(semua);
  const tambah = hasil.baru.filter(s => !s.baris);
  if (tambah.length) {
    const sh = tabSijil_(), mula = sh.getLastRow() + 1;
    if (mula + tambah.length - 1 > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), mula + tambah.length - 1 - sh.getMaxRows());
    sh.getRange(mula, 1, tambah.length, LAJUR_SIJIL.length).setNumberFormat('@').setValues(tambah.map(s =>
      [s.kod, s.t, String(s.no), s.acara, s.jantina, s.kategori, String(s.kedudukan), s.nama, s.kelas, s.rumah, s.tarikh, s.status, '', '', '', s.dicipta, '', '', '']));
  }
  setProp_('SIJIL_TANDA', JSON.stringify(tanda));
  if (hasil.batal.some(s => s.fail)) setProp_('SIJIL_BUANG', '1');
  if (hasil.batal.length) setProp_('PAJSK_SEMAK', '1');
  if (hasil.baru.length || hasil.batal.length) {
    log_('SISTEM', 'Sijil', hasil.baru.length + ' dijana, ' + hasil.batal.length + ' dibatalkan');
    tgHantar_((hasil.baru.length ? '📜 <b>Sijil dijana</b>\n' + ringkasSijil_(hasil.baru) + '\n⏳ Menunggu tandatangan Ketua Hakim: ' + WEB_LULUS : '') +
      (hasil.batal.length ? (hasil.baru.length ? '\n\n' : '') + '🚫 <b>Sijil dibatalkan</b> (keputusan atau nama dipinda)\n' + ringkasSijil_(hasil.batal) : ''));
  }
  return hasil;
}
/** Dipanggil setiap minit; hanya bekerja selepas keputusan ditulis (tulisKeputusan_ menetapkan SIJIL_SEMAK = 1). */
function semakSijil_() {
  if (prop_('SIJIL_SEMAK') === '0') return;
  selarasSijil_(null);
  setProp_('SIJIL_SEMAK', '0');
}

// ---------- Awam: sijil & pengesahan QR ----------
let TANPA_MATA_ = null;
/** { no: true } acara JENIS "tanpa mata" (ibu bapa & guru): sijil tanpa baris PAJSK. */
function noTanpaMata_() {
  if (!TANPA_MATA_) { TANPA_MATA_ = {}; senaraiAcara_().forEach(a => { if (a.tanpaMata) TANPA_MATA_[a.no] = true; }); }
  return TANPA_MATA_;
}
let PETA_PAJSK_ = null;
/**
 * PAJSK hanya untuk Tahun 4 hingga Tingkatan 4 (keputusan Sir Akmal, 29 & 30 Dis 2026). LT–Tahun 3 & acara ibu bapa/guru: sijil sahaja, tiada rekod.
 * Ikut KATEGORI murid dalam master list (bukan kategori acara), kerana "3 …" wujud di Tahun 3 dan di menengah: C, D = ya; B = kelas "4 …" sahaja.
 */
function layakPajsk_(s) {
  if (noTanpaMata_()[s.no]) return false;
  if (!PETA_PAJSK_) {
    PETA_PAJSK_ = { murid: {}, kelas: {} };
    master_().murid.forEach(m => { if (m.kategori) { PETA_PAJSK_.murid[m.nama + '|' + m.rumah] = m; PETA_PAJSK_.kelas[bersih_(m.kelas)] = m.kategori; } });
  }
  const m = PETA_PAJSK_.murid[bersih_(s.nama) + '|' + s.rumah], kelas = bersih_(m ? m.kelas : s.kelas);
  const kat = m ? m.kategori : PETA_PAJSK_.kelas[kelas] || kategoriDari_(s.kategori);
  // Sistem Kokurikulum: Tahun 4 hingga Tingkatan 4 sahaja (Sir Akmal, 30 Dis 2026). Menengah (D) "5 …" = Tingkatan 5.
  if (/^(FORM|F|TINGKATAN|TING)\s*\.?\s*[5-6]\b/.test(kelas) || (kat === 'D' && /^[5-6]\b/.test(kelas))) return false;
  return kat === 'C' || kat === 'D' || (kat === 'B' && /^(Y|YEAR|TAHUN|DARJAH)?\s*4\b/.test(kelas));
}
/** Untuk paparan: master list tidak dapat dibaca → jangan halang sijil daripada dibuka. */
function tiadaPajsk_(s) { try { return !layakPajsk_(s); } catch (e) { return true; } }
function sijilKeluar_(s, tetap, tarikhUtama) {
  return { kod: s.kod, t: s.t, no: s.no, acara: s.acara, jantina: s.jantina, kategori: s.kategori, kedudukan: s.kedudukan,
    nama: s.nama, kelas: s.kelas, rumah: s.rumah, tarikh: tetap.tarikh || s.tarikh || tarikhUtama || '',
    bukanMurid: !!noTanpaMata_()[s.no], tiadaPajsk: tiadaPajsk_(s), cap: capSijil_(s) };
}
function tarikhUtama_() { try { return info_().tarikhISO || ''; } catch (e) { return ''; } }
/**
 * Nama & tandatangan DIREKOD semasa pelulus menekan Lulus, supaya sijil yang sudah lulus tidak berubah apabila pelulus
 * direset atau bertukar. Disimpan sekali bagi setiap versi: Script Property CAP_<id>; lajur "… PADA" = "<masa>#<id>".
 */
function rekodCap_(p, tetap) {
  const o = { nama: tetap[p], ttd: bacaPelulus_(p).ttd || '' };
  const id = b64u_(sha256_(baitTeks_(o.nama + '|' + o.ttd))).slice(0, 10);
  if (!prop_('CAP_' + id)) setProp_('CAP_' + id, JSON.stringify(o));
  return id;
}
/** { PENYELARAS: id, PRINCIPAL: id }; belum lulus (atau rekod lama tanpa id) → "kini:<peranan>" = nama & tandatangan semasa. */
function capSijil_(s) {
  return { PENYELARAS: s.penyelaras.split('#')[1] || 'kini:PENYELARAS', PRINCIPAL: s.principal.split('#')[1] || 'kini:PRINCIPAL' };
}
/** { id: {nama, ttd} } bagi semua cap yang dirujuk oleh senarai sijil. */
function petaCap_(senarai, tetap) {
  const o = {};
  senarai.forEach(s => { const c = capSijil_(s); Object.keys(c).forEach(p => {
    if (o[c[p]]) return;
    if (/^kini:/.test(c[p])) o[c[p]] = { nama: tetap[p], ttd: bacaPelulus_(p).ttd || '' };
    else try { o[c[p]] = JSON.parse(prop_('CAP_' + c[p])) || { nama: '', ttd: '' }; } catch (e) { o[c[p]] = { nama: '', ttd: '' }; }
  }); });
  return o;
}
function sijilAwam_(t) {
  t = String(t || '');
  const s = /^[a-f0-9]{32}$/.test(t) ? bacaSijil_().filter(x => x.t === t)[0] : null;
  if (!s) return { sah: false, sebab: 'tiada' };
  if (s.status === ST_SIJIL.BATAL) return { sah: false, sebab: 'batal' };
  if (s.status !== ST_SIJIL.SIAP) return { sah: false, sebab: 'belum' };
  const tetap = sijilTetap_(), c = capSijil_(s), peta = petaCap_([s], tetap);
  return { sah: true, sijil: sijilKeluar_(s, tetap, tarikhUtama_()), pelulus: { PENYELARAS: peta[c.PENYELARAS], PRINCIPAL: peta[c.PRINCIPAL] }, dirilis: [s.penyelaras, s.principal].map(x => x.split('#')[0]).sort()[1] };
}
/** { "NAMA|RUMAH": [{t, no, kedudukan}] } sijil DIRILIS, untuk butang "Claim sijil" dalam carian. Cache 5 minit. */
function indeksSijil_() {
  const cache = CacheService.getScriptCache(), c = cache.get('sijil_idx');
  if (c) return JSON.parse(c);
  const idx = {};
  if (admin_().getSheetByName(TAB_SIJIL)) bacaSijil_().filter(s => s.status === ST_SIJIL.SIAP).forEach(s => {
    const k = s.nama + '|' + s.rumah;
    (idx[k] = idx[k] || []).push({ t: s.t, no: s.no, kedudukan: s.kedudukan, kelas: s.kelas });
  });
  try { cache.put('sijil_idx', JSON.stringify(idx), 300); } catch (e) { console.warn('Cache sijil: ' + e); }
  return idx;
}
function sijilMurid_(m, idx) {
  const l = idx[m.nama + '|' + m.rumah] || [];
  // Dua murid senama dalam rumah sama: bezakan ikut kelas; selainnya kelas boleh berubah tanpa menjejaskan sijil
  const senama = master_().murid.filter(x => x.nama === m.nama && x.rumah === m.rumah).length > 1;
  return l.filter(s => !senama || s.kelas === m.kelas).map(s => ({ t: s.t, no: s.no, kedudukan: s.kedudukan }));
}

// ---------- Pelulus: password sendiri, tandatangan, Lulus / Tolak ----------
function bacaPelulus_(p) {
  try { return JSON.parse(prop_('LULUS_' + p) || '{}') || {}; } catch (e) { return {}; }
}
function tulisPelulus_(p, o) { setProp_('LULUS_' + p, JSON.stringify(o)); }
function perananSah_(p) { p = bersih_(p); if (!Object.prototype.hasOwnProperty.call(PELULUS, p)) throw ralat_('Pelulus tidak sah.'); return p; }
/** Hash sehala (HMAC-SHA256 berulang + garam). Password asal tidak disimpan di mana-mana. */
function hashKata_(kata, garam) {
  const g = s8_(baitTeks_(garam));
  let h = s8_(baitTeks_(String(kata)));
  for (let i = 0; i < 501; i++) h = Utilities.computeHmacSha256Signature(h, g);
  return Utilities.base64Encode(h);
}
function hadCubaan_(p) {
  const cache = CacheService.getScriptCache(), k = 'cuba_' + p, n = Number(cache.get(k) || 0);
  if (n >= 15) throw ralat_('Terlalu banyak cubaan. Cuba lagi selepas 10 minit.');
  return () => { cache.put(k, String(n + 1), 600); Utilities.sleep(1200); };
}
function sesiBaru_(p, o) {
  const t = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  CacheService.getScriptCache().put('sesi_' + t, p + '|' + (o.v || 0), 21600);   // 6 jam
  return t;
}
function perananSesi_(sesi) {
  const c = /^[a-f0-9]{64}$/.test(String(sesi || '')) ? CacheService.getScriptCache().get('sesi_' + sesi) : null;
  const b = c ? c.split('|') : null;
  if (!b || String(bacaPelulus_(b[0]).v || 0) !== b[1]) throw ralat_('SESI_TAMAT');
  return b[0];
}
/** Sir (kod admin + God Master): kod sekali guna untuk pelulus. Password lama & sesi lama terus tidak sah. */
function lulusKod_(b) {
  semakGod_(b.godMaster);
  const p = perananSah_(b.peranan), lama = bacaPelulus_(p);
  const abjad = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const kod = sha256_(baitTeks_(Utilities.getUuid() + Utilities.getUuid())).slice(0, 10).map(x => abjad[x % 32]).join('');
  const garam = Utilities.getUuid();
  // Pelulus bermula dari kosong: password, nama dan tandatangan lama dipadam. Sijil yang sudah lulus kekal dengan cap asalnya.
  const lock = kunciKeputusan_();
  if (!lock.tryLock(20000)) throw ralat_('Sistem sibuk. Cuba lagi.');
  try {
    const tetap = sijilTetap_(), medan = MEDAN_PELULUS[p], semua = bacaSijil_();
    const tanpaCap = semua.filter(s => p !== 'KOKURIKULUM' && s[medan] && s[medan].indexOf('#') < 0);   // diluluskan sebelum cap direkod
    if (tanpaCap.length) { const id = rekodCap_(p, tetap); tanpaCap.forEach(s => { s[medan] += '#' + id; }); simpanSijil_(semua); }
    tetap[p] = '';
    setProp_('SIJIL_TETAP', JSON.stringify(tetap));
    tulisPelulus_(p, { v: (lama.v || 0) + 1, garam: garam, kod: hashKata_(kod, garam), tamat: Date.now() + 7 * 86400000, ttd: '' });
  } finally { lock.releaseLock(); }
  log_('ADMIN (web)', 'Kod sekali guna pelulus sijil (God Master)', PELULUS[p]);
  tgHantar_('🔑 Password kelulusan sijil <b>' + PELULUS[p] + '</b> direset (God Master); nama dan tandatangan lama dipadam. Kod sekali guna baharu dijana, sah 7 hari.');
  return { ok: true, kod: kod, mesej: 'Kod sekali guna untuk ' + PELULUS[p] + ' sudah dijana. Salin sekarang; ia tidak dipapar lagi.' };
}
function emelPelulus_() {
  try { return JSON.parse(prop_('SIJIL_EMEL') || '{}') || {}; } catch (e) { return {}; }
}
/** Emel kod sekali guna, rupa sama seperti emel "Kod Khas Dismissal Card" sekolah. */
function emelKod_(kepada, p, nama, kod, tamat, ujian) {
  const jawatan = PELULUS[p], pautan = WEB_LULUS.replace('https://', '');
  const sah = Utilities.formatDate(new Date(tamat), 'Asia/Kuala_Lumpur', 'd/M/yyyy, h:mm a');
  const salam = 'Assalamualaikum dan salam sejahtera ' + (nama || 'Tuan/Puan') + ',';
  const langkah = [
    'Tekan jawatan anda: ' + jawatan + ({ PENYELARAS: ' (Sports Coordinator).', KOKURIKULUM: ' (Chief Official).' }[p] || '.'),
    'Tekan "Kali pertama atau lupa password" (First time or forgot password).',
    'Masukkan Kod Khas, kemudian tetapkan password anda sendiri (minimum 8 aksara).',
    p === 'KOKURIKULUM' ? 'Isi nama dan tandatangan, kemudian luluskan keputusan sukan dan sijil.' : 'Tandatangan sekali sahaja, kemudian semak dan luluskan sijil.'];
  const sulit = 'Kod ini sulit dan untuk ' + jawatan + ' sahaja. Jangan kongsi dengan orang lain.';
  const teks = salam + '\n\nBerikut ialah Kod Khas untuk kelulusan Sijil Hari Sukan 2027 sebagai ' + jawatan + '.\n\nKod Khas anda: ' + kod +
    '\nSah sehingga ' + sah + ', sekali guna sahaja.\n\nCara meluluskan sijil:\n1. Layari ' + WEB_LULUS + '\n' +
    langkah.map((l, i) => (i + 2) + '. ' + l).join('\n') + '\n\n' + sulit + '\n\nTerima kasih.\n\nUnit Kokurikulum\nSekolah Tinta';
  const html = '<div style="background:#f3f6fc;padding:24px 12px;font-family:Arial,Helvetica,sans-serif"><div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e3e9f6">' +
    '<div style="background:#071a5c;padding:18px 22px;color:#ffffff"><img src="https://sport.sekolahtinta.my/assets/img/ikon-192.png" width="44" height="44" alt="" style="vertical-align:middle;border-radius:50%;background:#fff;margin-right:12px"><span style="font-size:18px;font-weight:bold;vertical-align:middle">Sijil Hari Sukan 2027</span></div>' +
    '<div style="padding:22px;font-size:15px;line-height:1.6;color:#14203f">' + esc_(salam) + '<br><br>Berikut ialah Kod Khas untuk kelulusan <b>Sijil Hari Sukan 2027</b> sebagai <b>' + jawatan + '</b>.<br><br>Cara meluluskan sijil:<br>1. Layari <a href="' + WEB_LULUS + '" style="color:#0a3fd0">' + pautan + '</a><br>' +
    langkah.map((l, i) => (i + 2) + '. ' + esc_(l)).join('<br>') + '<br><br>Terima kasih.<br><br><b>Unit Kokurikulum</b><br>Sekolah Tinta</div>' +
    '<div style="margin:0 22px 22px;padding:18px;border-radius:14px;background:#eaf1ff;text-align:center"><div style="font-size:12px;letter-spacing:2px;color:#4a5679;font-weight:bold">KOD KHAS</div>' +
    '<div style="font-size:30px;font-weight:bold;letter-spacing:4px;color:#071a5c;margin:6px 0;font-family:Consolas,Menlo,monospace">' + esc_(kod) + '</div><div style="font-size:12.5px;color:#4a5679;margin-bottom:14px">Sah sehingga ' + sah + ' · sekali guna</div>' +
    '<a href="' + WEB_LULUS + '" style="display:inline-block;background:#0a3fd0;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 26px;border-radius:12px">Buka halaman kelulusan</a></div>' +
    '<div style="padding:14px 22px;background:#fff6dc;font-size:12.5px;color:#6b5200">🔒 ' + sulit + '</div></div></div>';
  MailApp.sendEmail({ to: kepada, subject: (ujian ? '[UJIAN] ' : '') + 'Kod Khas Kelulusan Sijil Hari Sukan 2027 – Sekolah Tinta', body: teks, htmlBody: html, name: 'Sekolah Tinta' });
}
/** Admin: hantar kod yang baru dijana ke emel pelulus. Kod mesti masih sah, jadi hanya orang yang menjananya (God Master) boleh hantar. */
function lulusEmel_(b) {
  const p = perananSah_(b.peranan), o = bacaPelulus_(p), kepada = emelSah_(b.emel), kod = String(b.kodSekali || '');
  const gagal = hadCubaan_(p);
  if (!o.kod || Date.now() > o.tamat || hashKata_(kod, o.garam) !== o.kod) { gagal(); throw ralat_('Kod ini sudah digunakan atau tamat tempoh. Jana kod baharu.'); }
  try { emelKod_(kepada, p, sijilTetap_()[p], kod, o.tamat); } catch (e) { throw ralatEmel_(e, 'Emel kod pelulus: '); }
  const emel = emelPelulus_(); emel[p] = kepada;
  setProp_('SIJIL_EMEL', JSON.stringify(emel));
  log_('ADMIN (web)', 'Kod sekali guna pelulus sijil dihantar melalui emel', PELULUS[p]);
  tgHantar_('📧 Kod kelulusan sijil dihantar melalui emel kepada <b>' + PELULUS[p] + '</b>.');
  return { ok: true, emel: kepada };
}
/** Run sekali dalam editor Apps Script (sebelum deploy): beri kebenaran emel dan hantar contoh ke emel sendiri. */
function ujiEmel() {
  const baharu = pintu_('ujiEmel'); if (baharu) return baharu();
  emelKod_(Session.getEffectiveUser().getEmail(), 'PENYELARAS', '', 'CONTOH2345', Date.now() + 7 * 86400000, true);
}
function lulusAktif_(b) {
  const p = perananSah_(b.peranan), gagal = hadCubaan_(p), o = bacaPelulus_(p);
  const kod = String(b.kodSekali || '').replace(/[\s-]/g, '').toUpperCase(), kata = String(b.kata || '');
  if (!o.kod || Date.now() > o.tamat || hashKata_(kod, o.garam) !== o.kod) { gagal(); throw ralat_('Kod sekali guna salah, sudah digunakan atau tamat tempoh. Minta kod baharu daripada Sir Akmal.'); }
  if (kata.length < 8) throw ralat_('Password mesti sekurang-kurangnya 8 aksara.');
  if (kata.length > 200 || kata.toUpperCase() === kod) throw ralat_('Pilih password yang lain.');
  const garam = Utilities.getUuid(), baru = { v: (o.v || 0) + 1, garam: garam, hash: hashKata_(kata, garam), ttd: o.ttd || '' };
  tulisPelulus_(p, baru);
  log_(PELULUS[p] + ' (web)', 'Tetapkan password kelulusan sijil', '');
  tgHantar_('🔐 <b>' + PELULUS[p] + '</b> sudah menetapkan password kelulusan sijil. Jika bukan beliau, reset segera di web admin › Sijil.');
  return { ok: true, sesi: sesiBaru_(p, baru) };
}
function lulusMasuk_(b) {
  const p = perananSah_(b.peranan), gagal = hadCubaan_(p), o = bacaPelulus_(p);
  if (!o.hash) { gagal(); throw ralat_('Password belum ditetapkan. Guna kod sekali guna daripada Sir Akmal.'); }
  if (String(b.kata || '').length > 200 || hashKata_(b.kata, o.garam) !== o.hash) { gagal(); throw ralat_('Password salah.'); }
  return { ok: true, sesi: sesiBaru_(p, o) };
}
function lulusData_(b) {
  const p = perananSesi_(b.sesi), semua = bacaSijil_(), tetap = sijilTetap_(), tu = tarikhUtama_();
  const kira = st => semua.filter(s => s.status === st).length;
  // Sijil DIRILIS yang belum ada dalam Drive: pelayar pelulus melukis PDF dan menghantarnya (sijilFail_)
  const simpan = semua.filter(s => s.status === ST_SIJIL.SIAP && !s.fail), menunggu = semua.filter(s => menungguP_(s, p));
  const siap = {};   // DIRILIS ikut acara: berapa sudah masuk rekod kokurikulum
  if (p === 'KOKURIKULUM') semua.filter(s => s.status === ST_SIJIL.SIAP && !tiadaPajsk_(s)).forEach(s => {
    const o = siap[s.no] = siap[s.no] || { no: s.no, acara: s.acara, jantina: s.jantina, kategori: s.kategori, jumlah: 0, masuk: 0 };
    o.jumlah++; if (s.masuk) o.masuk++;
  });
  return { ok: true, tokoh: p === 'PENYELARAS' ? tokohMenunggu_() : [], keputusan: p === 'KOKURIKULUM' ? keputusanMenunggu_() : [], siap: Object.keys(siap).map(k => siap[k]), pajsk: p === 'KOKURIKULUM' ? statusPajsk_() : null,
    simpan: simpan.map(s => sijilKeluar_(s, tetap, tu)), cap: petaCap_(simpan.concat(menunggu), tetap), peranan: p, nama: tetap[p], ttd: bacaPelulus_(p).ttd || '',
    pelulus: { PENYELARAS: { nama: tetap.PENYELARAS }, PRINCIPAL: { nama: tetap.PRINCIPAL } },
    menunggu: menunggu.map(s => sijilKeluar_(s, tetap, tu)),
    kira: { koku: kira(ST_SIJIL.KOKURIKULUM), penyelaras: kira(ST_SIJIL.PENYELARAS) + kira(ST_SIJIL.DUA), principal: kira(ST_SIJIL.PRINCIPAL) + kira(ST_SIJIL.DUA), dirilis: kira(ST_SIJIL.SIAP), ditolak: kira(ST_SIJIL.TOLAK) } };
}
/** Keputusan yang menunggu Lulus / Gagal: keputusan acara SEMENTARA dan perlawanan yang ditandatangan pengadil. */
function keputusanMenunggu_() {
  const peta = petaAcara_(senaraiAcara_()), auto = tetapan_().autoMinit * 60000, out = [], ikut = {};
  const acara = a => ({ no: a.no, acara: a.nama, jantina: a.jantina, kategori: a.kategori });
  if (prop_('ADA_SEMENTARA')) bacaKeputusan_().filter(k => k.status === 'SEMENTARA' && !k.dikunci && peta[k.no]).forEach(k => {
    const t = k.dihantar instanceof Date ? k.dihantar.getTime() : 0;
    if (!ikut[k.no]) out.push(ikut[k.no] = Object.assign(acara(peta[k.no]), { perlawanan: '', cap: Math.floor(t / 1000), auto: t ? jam_(new Date(t + auto)) : '', baris: [] }));
    ikut[k.no].baris.push({ kedudukan: k.kedudukan, rumah: k.rumah, nama: k.nama, catatan: String(k.catatan || '') });
  });
  if (prop_('PG_SEMAK')) {
    const semua = PropertiesService.getScriptProperties().getProperties();
    Object.keys(semua).forEach(k => {
      const m = /^PG_(\d+)_(\w+)$/.exec(k), a = m && peta[Number(m[1])], r = a && bacaPg_(a.no, m[2]);
      if (!r || r.st !== 'semak') return;
      const x = susunPg_(a).s.perlawanan.filter(y => y.kod === m[2])[0], h = kiraPengadil_(r.f, r.p, r.ct || []);
      out.push(Object.assign(acara(a), { perlawanan: m[2], cap: r.cap, auto: jam_(new Date(r.h + auto)), a: x.a, b: x.b, skorA: h.a, skorB: h.b,
        set: r.f.j === 'catur' ? '' : r.p.map(q => q.join('-')).join(', '), oleh: r.o }));
    });
  }
  return out.sort((x, y) => x.no - y.no || (x.perlawanan < y.perlawanan ? -1 : 1));
}
/** Ketua Hakim: Lulus / Gagal keputusan di web; laluan sama seperti butang Telegram, dan mesej Telegram itu ditutup. */
function lulusKeputusan_(b) {
  if (perananSesi_(b.sesi) !== 'KOKURIKULUM') throw ralat_('Hanya Ketua Hakim boleh meluluskan keputusan.');
  const lulus = b.tindakan === 'LULUS', no = Number(b.no), kod = String(b.perlawanan || ''), cap = Number(b.cap) || 0, siapa = 'KETUA HAKIM (web)';
  if (!lulus && b.tindakan !== 'GAGAL') throw ralat_('Tindakan tidak sah.');
  if (!cap || (kod && !/^\w{2,6}$/.test(kod))) throw ralat_('Keputusan tidak sah. Muat semula halaman.');
  const lock = kunciKeputusan_(), chat = prop_('TELEGRAM_CHAT_ID');
  if (!lock.tryLock(20000)) throw ralat_('Sistem sibuk. Cuba lagi.');
  let h;
  try {
    if (kod) {
      const r = bacaPg_(no, kod);
      h = putusPg_(no, kod, lulus, cap, siapa);
      if (!h.teks) throw ralat_(h.pendek);
      if (r && r.msg && chat) ubahMesejPg_(chat, r.msg, r.foto, h.teks);
    } else {
      const msg = prop_('TG_MSG_' + no);
      h = putuskan_(no, b.tindakan, cap, siapa);
      if (!h.siap) throw ralat_(h.pendek);
      if (msg && chat) tg_('editMessageText', { chat_id: chat, message_id: Number(msg), text: h.teks + '\nOleh: ' + esc_(siapa), parse_mode: 'HTML' });
    }
    // Sijil dijana terus supaya boleh ditandatangan sekarang; gagal = tiapMinit menyambung
    if (lulus) try { semakSijil_(); } catch (e) { console.error('semakSijil_: ' + e.stack); }
  } finally { lock.releaseLock(); }
  return { ok: true, mesej: h.pendek };
}
function ttdSah_(x) {
  const d = String(x || '');
  if (d.length < 20 || d.length > 6000 || !/^(?:[ML]\d{1,3} \d{1,3})+$/.test(d)) throw ralat_('Tandatangan tidak sah atau terlalu panjang. Cuba tandatangan semula.');
  return d;
}
/** Tandatangan = laluan SVG ringkas (kotak 400 × 130), dilukis dengan jari. */
function lulusTtd_(b) {
  const p = perananSesi_(b.sesi), d = ttdSah_(b.ttd);
  // Pelulus isi nama sendiri; dicetak pada sijil bersama tandatangan
  const nama = String(b.nama || '').replace(/[<>\s]+/g, ' ').trim().toUpperCase();
  if (nama.length < 3 || nama.length > 60) throw ralat_('Isi nama penuh anda (3 hingga 60 aksara).');
  const o = bacaPelulus_(p); o.ttd = d; tulisPelulus_(p, o);
  const tetap = sijilTetap_(); tetap[p] = nama; setProp_('SIJIL_TETAP', JSON.stringify(tetap));
  log_(PELULUS[p] + ' (web)', 'Simpan nama & tandatangan sijil', nama);
  return { ok: true, nama: nama, mesej: 'Nama dan tandatangan disimpan.' };
}
function lulusPutus_(b) {
  const p = perananSesi_(b.sesi), lulus = b.tindakan === 'LULUS';
  if (!lulus && b.tindakan !== 'TOLAK') throw ralat_('Tindakan tidak sah.');
  const sebab = String(b.sebab || '').replace(/\s+/g, ' ').trim().slice(0, 200);
  if (!lulus && !sebab) throw ralat_('Tulis sebab ditolak.');
  if (lulus && !bacaPelulus_(p).ttd) throw ralat_('Simpan tandatangan anda dahulu.');
  if (lulus && !sijilTetap_()[p]) throw ralat_('Isi nama anda dahulu.');
  const koku = p === 'KOKURIKULUM', ttd = koku && lulus ? ttdSah_(b.ttd) : '';   // Ketua Hakim menandatangan setiap kelulusan
  const pilih = {}; (Array.isArray(b.t) ? b.t : []).forEach(t => { pilih[String(t)] = 1; });
  const lock = kunciKeputusan_();
  if (!lock.tryLock(20000)) throw ralat_('Sistem sibuk. Cuba lagi.');
  let kena;
  try {
    const semua = bacaSijil_(), kini = new Date().toISOString() + (lulus && !koku ? '#' + rekodCap_(p, sijilTetap_()) : '');
    kena = semua.filter(s => pilih[s.t] === 1 && menungguP_(s, p));
    if (!kena.length) throw ralat_('Tiada sijil yang menunggu kelulusan anda dalam pilihan ini. Muat semula halaman.');
    kena.forEach(s => {
      if (!lulus) { s.status = ST_SIJIL.TOLAK; s.sebab = PELULUS[p] + ': ' + sebab; s.koku = s.penyelaras = s.principal = ''; return; }
      s[MEDAN_PELULUS[p]] = kini;
      s.status = koku ? ST_SIJIL.DUA : !s.penyelaras ? ST_SIJIL.PENYELARAS : !s.principal ? ST_SIJIL.PRINCIPAL : ST_SIJIL.SIAP;
    });
    if (ttd) rekodBukti_(kena, sijilTetap_()[p], ttd);
    simpanSijil_(semua);
    if (kena.some(s => s.status === ST_SIJIL.SIAP)) setProp_('PAJSK_SEMAK', '1');
  } finally { lock.releaseLock(); }
  const rilis = kena.filter(s => s.status === ST_SIJIL.SIAP), baki = kena.filter(s => s.status !== ST_SIJIL.SIAP), lain = p === 'PRINCIPAL' ? 'PENYELARAS' : 'PRINCIPAL';
  const tunggu = koku ? 'Penyelaras Sukan dan Principal' : PELULUS[lain];
  log_(PELULUS[p] + ' (web)', lulus ? 'Lulus sijil' : 'Tolak sijil', kena.map(s => s.kod).join(', ').slice(0, 1000) + (lulus ? '' : ' · ' + sebab));
  const r = ringkasSijil_(kena);
  tgHantar_(!lulus ? '❌ <b>Sijil ditolak ' + PELULUS[p] + '</b>\n' + r + '\nSebab: ' + esc_(sebab) + '\nAdmin: betulkan, kemudian tekan Jana semula di web admin › Sijil.'
    : [baki.length ? '✅ <b>' + PELULUS[p] + ' lulus</b>\n' + ringkasSijil_(baki) + '\n⏳ Menunggu ' + tunggu + ': ' + WEB_LULUS : '',
      rilis.length ? '🎉 <b>Sijil dirilis</b>\n' + ringkasSijil_(rilis) + '\nIbu bapa boleh claim melalui carian nama anak.' : ''].filter(Boolean).join('\n\n'));
  if (rilis.length) { try { notisSijil_(rilis); } catch (e) { console.error('notisSijil_: ' + e.stack); } }
  return { ok: true, bil: kena.length, mesej: !lulus ? kena.length + ' sijil ditolak. Admin dimaklumkan.'
    : [rilis.length ? rilis.length + ' sijil diluluskan dan dirilis.' : '', baki.length ? baki.length + ' sijil diluluskan. Kini menunggu ' + tunggu + '.' : ''].filter(Boolean).join(' ') };
}
/** Bukti kelulusan Ketua Hakim: satu baris setiap kali menandatangan. Gagal menulis = kelulusan tidak diteruskan. */
function rekodBukti_(senarai, nama, ttd) {
  const ss = admin_();
  let sh = ss.getSheetByName(TAB_BUKTI);
  if (!sh) { sh = ss.insertSheet(TAB_BUKTI); sh.getRange(1, 1, 1, LAJUR_BUKTI.length).setValues([LAJUR_BUKTI]); sh.setFrozenRows(1); }
  const n = {}; senarai.forEach(s => { n[tajukSijil_(s)] = 1; });
  sh.appendRow([new Date(), nama, senarai.length, Object.keys(n).join('; '), senarai.map(s => s.kod).join(', '), ttd]);
}
/** Notifikasi "Sijil anak anda sudah sedia" kepada telefon yang mengikuti nama murid itu. */
function notisSijil_(senarai) {
  if (!prop_('VAPID_PRIVATE') || !prop_('VAPID_PUBLIC')) return;
  const ikut = {};
  senarai.forEach(s => { const k = s.nama + '|' + s.kelas; (ikut[k] = ikut[k] || []).push(s); });
  tolakNotis_(ikut, anak => {
    const semua = anak.reduce((l, k) => l.concat(ikut[k]), []);
    return [{ tajuk: 'Sijil anak anda sudah sedia', isi: anak.map(k => namaPendek_(k.split('|')[0])).join(' & ') + ' · ' + semua.length + ' sijil. Tekan untuk lihat dan muat turun.',
      tag: 'sijil', url: semua.length === 1 ? './sijil.html?s=' + semua[0].t : './index.html#cari', t: Date.now() }];
  });
}
/** Hantar mesej kepada telefon yang mengikuti mana-mana kunci "NAMA|KELAS" dalam ikut. bina(anak[]) → [mesej]. Pulangkan bilangan telefon. */
function tolakNotis_(ikut, bina) {
  const sasaran = bacaLanggan_().map(x => ({ s: x, anak: x.anak.filter(k => ikut[k]) })).filter(x => x.anak.length);
  const cache = CacheService.getScriptCache();
  sasaran.forEach(x => {
    const baru = bina(x.anak), tag = baru.map(n => n.tag), k = 'notis_' + x.s.id;
    let lama = [];
    try { lama = JSON.parse(cache.get(k) || '[]'); } catch (e) { lama = []; }
    cache.put(k, JSON.stringify(lama.filter(m => m.tag !== 'uji' && tag.indexOf(m.tag) < 0).concat(baru).slice(-5)), 1200);
  });
  const minta = sasaran.map(x => mintaPush_(x.s.endpoint));
  for (let i = 0; i < minta.length; i += 50) UrlFetchApp.fetchAll(minta.slice(i, i + 50));
  return sasaran.length;
}

// ---------- Admin: tab Sijil ----------
// ---------- Google Drive: "Sijil Sukan 2027" / <kelas> / <fail PDF> ----------
/**
 * Folder peribadi dalam My Drive Sir (TIDAK dikongsi, bukan dalam folder Sheet). Subfolder kelas dicipta hanya bila ada sijil.
 * Dipanggil dalam kunci supaya folder tidak berganda.
 */
function folderSijil_(s) {
  let induk = null;
  const id = prop_('SIJIL_FOLDER');
  if (id) { try { induk = DriveApp.getFolderById(id); if (induk.isTrashed()) induk = null; } catch (e) { induk = null; } }
  if (!induk) { induk = DriveApp.createFolder(FOLDER_SIJIL); setProp_('SIJIL_FOLDER', induk.getId()); }
  const nama = noTanpaMata_()[s.no] ? 'IBU BAPA & GURU' : (s.kelas.replace(/\s+/g, ' ').trim() || 'TANPA KELAS');
  const it = induk.getFoldersByName(nama);
  while (it.hasNext()) { const f = it.next(); if (!f.isTrashed()) return f; }
  return induk.createFolder(nama);
}
/**
 * Simpan PDF satu sijil DIRILIS. PDF dilukis oleh pelayar pelulus/admin (reka bentuk sama dengan sijil ibu bapa).
 * Selamat diulang: sijil yang sudah ada fail tidak disimpan dua kali.
 */
function sijilFail_(b) {
  if (b.sesi) perananSesi_(b.sesi); else semakAdmin_(b);
  const t = String(b.t || ''), data = String(b.pdf || '');
  if (data.length > 6e6 || data.slice(0, 5) !== 'JVBER') throw ralat_('Fail sijil tidak sah.');
  const cari = () => bacaSijil_().filter(s => s.t === t && s.status === ST_SIJIL.SIAP && !s.fail)[0];
  const kunci = kerja => {
    const lock = kunciKeputusan_();
    if (!lock.tryLock(20000)) throw ralat_('Sistem sibuk. Cuba lagi.');
    try { return kerja(); } finally { lock.releaseLock(); }
  };
  const asal = kunci(() => { const s = cari(); return s ? { s: s, folder: folderSijil_(s) } : null; });
  if (asal) {
    const s = asal.s, nama = [s.nama, s.acara, 'Tempat ' + s.kedudukan, s.kod.replace('/', '-')].join(' - ').replace(/[\\/:*?"<>|]+/g, ' ') + '.pdf';
    const f = asal.folder.createFile(Utilities.newBlob(Utilities.base64Decode(data), 'application/pdf', nama));
    const simpan = kunci(() => {   // dibatalkan atau disimpan oleh pelayar lain semasa memuat naik?
      const kini = cari();
      if (!kini) return false;
      const sh = tabSijil_();
      if (!sh.getRange(1, 17).getValue()) sh.getRange(1, 17).setValue(LAJUR_SIJIL[16]);
      sh.getRange(kini.baris, 17).setValue(f.getId());
      setProp_('PAJSK_SEMAK', '1');   // pautan PDF dimasukkan dalam rekod kokurikulum
      return true;
    });
    if (!simpan) f.setTrashed(true);
  }
  return { ok: true, folder: b.sesi ? '' : pautanFolderSijil_() };
}
function pautanFolderSijil_() { const id = prop_('SIJIL_FOLDER'); return id ? 'https://drive.google.com/drive/folders/' + id : ''; }
/** Setiap minit: fail sijil yang BATAL ke Trash; folder kelas yang jadi kosong turut dibuang. SIJIL_BUANG = bilangan cubaan. */
function buangFailSijil_() {
  const cubaan = Number(prop_('SIJIL_BUANG') || 0);
  if (!cubaan) return;
  const sh = tabSijil_();
  let gagal = 0;
  bacaSijil_().filter(s => s.status === ST_SIJIL.BATAL && s.fail).forEach(s => {
    try {
      const f = DriveApp.getFileById(s.fail), induk = f.getParents();
      f.setTrashed(true);
      while (induk.hasNext()) { const d = induk.next(); if (d.getId() !== prop_('SIJIL_FOLDER') && !adaFail_(d) && !d.getFolders().hasNext()) d.setTrashed(true); }
      sh.getRange(s.baris, 17).setValue('');
    } catch (e) { gagal++; console.warn('Buang fail sijil ' + s.kod + ': ' + e.message); }
  });
  if (gagal && cubaan < 5) setProp_('SIJIL_BUANG', String(cubaan + 1)); else buangProp_('SIJIL_BUANG');
}
function adaFail_(folder) { const it = folder.getFiles(); while (it.hasNext()) if (!it.next().isTrashed()) return true; return false; }

// ---------- Rekod kokurikulum (kokurikulum.sekolahtinta.my, repo PAJSK2027new) ----------
/**
 * Setiap sijil DIRILIS murid Tahun 4, 5, 6 & menengah (layakPajsk_) menjadi satu rekod LULUS dalam tab REKOD Sheet "PAJSK 2027 - DATABASE" (akaun Google yang sama);
 * sijil BATAL → rekodnya DITOLAK. Tidak lulus sekali lagi: Penyelaras Sukan & Principal sudah meluluskan sijil itu.
 * Selamat diulang: rekod dikenali melalui NOTA "Sijil HS27/01 · <8 aksara token>". Rekod lain dalam tab itu tidak disentuh.
 */
const FAIL_PAJSK = 'PAJSK 2027 - DATABASE', ID_PAJSK = 'HS27-A', HAD_PAJSK = 25;   // HAD = rekod baharu setiap minit
const CAPAIAN_PAJSK = ['', 'Juara 1', 'Juara 2', 'Juara 3', 'Tempat Keempat'];
// Garis panduan PAJSK, jadual Pencapaian peringkat sekolah: 8 / 7 / 6 (dikira oleh web kokurikulum sendiri); tempat keempat 5, untuk acara INDIVIDU sahaja.
const MARKAH_KEEMPAT = 5;
const WAJIB_PAJSK = ['ID HANTARAN', 'NO', 'STATUS', 'NAMA', 'KELAS', 'PROGRAM', 'PENCAPAIAN', 'SKOR', 'NOTA', 'DOKUMEN', 'SEBAB'];
function tabPajsk_() {
  let id = prop_('PAJSK_DB');
  if (!id) {
    const saya = Session.getEffectiveUser().getEmail(), it = DriveApp.getFilesByName(FAIL_PAJSK), jumpa = [];
    while (it.hasNext()) { const f = it.next(), o = f.getOwner(); if (!f.isTrashed() && o && o.getEmail() === saya) jumpa.push(f.getId()); }
    if (jumpa.length !== 1) throw new Error(jumpa.length ? 'Ada lebih daripada satu Sheet "' + FAIL_PAJSK + '".' : 'Sheet "' + FAIL_PAJSK + '" tidak dijumpai.');
    id = jumpa[0];
  }
  const sh = SpreadsheetApp.openById(id).getSheetByName('REKOD');
  if (!sh) throw new Error('Tab REKOD tiada dalam Sheet "' + FAIL_PAJSK + '".');
  const h = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0].map(bersih_), tiada = WAJIB_PAJSK.filter(x => h.indexOf(x) < 0);
  if (tiada.length) throw new Error('Lajur "' + tiada[0] + '" tiada dalam tab REKOD.');
  if (!prop_('PAJSK_DB')) setProp_('PAJSK_DB', id);
  return { sh: sh, h: h };
}
function dokumenPajsk_(s) {
  return s.fail ? 'Sijil pencapaian | ' + s.kod.replace('/', '-') + '.pdf | https://drive.google.com/file/d/' + s.fail + '/view' : '';
}
/** hanyaBatal (sistem Koko aktif, hantarKoko_): rekod lama yang masuk terus dibatalkan bila sijilnya BATAL; tiada rekod baharu, status & tanda tidak disentuh. */
function rekodPajsk_(hanyaBatal) {
  if (!hanyaBatal && (prop_('PAJSK_SEMAK') !== '1' || !tetapan_().rekodPajsk)) return;
  const cache = CacheService.getScriptCache();
  if (cache.get('pajsk_ralat')) return;   // gagal tadi: cuba semula selepas 10 minit
  if (hanyaBatal && !statusPajskLama_()) return;   // cara lama tidak pernah merekod apa-apa
  const semua = bacaSijil_(), perlu = semua.filter(s => s.status === ST_SIJIL.SIAP && layakPajsk_(s));
  if (!hanyaBatal && !perlu.length && !statusPajskLama_()) { setProp_('PAJSK_SEMAK', '0'); return; }
  try {
    const t = tabPajsk_(), sh = t.sh, c = x => t.h.indexOf(x), kunci = s => s.t.slice(0, 8), ada = {}, hidup = {};
    perlu.forEach(s => { hidup[kunci(s)] = 1; });
    const n = sh.getLastRow() - 1, kini = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm');
    let batal = 0;
    (n > 0 ? sh.getRange(2, 1, n, t.h.length).getDisplayValues() : []).forEach((r, i) => {
      const m = r[c('ID HANTARAN')].indexOf(ID_PAJSK) === 0 && r[c('NOTA')].match(/· ([a-f0-9]{8})$/);
      if (!m) return;
      ada[m[1]] = { baris: i + 2, dokumen: r[c('DOKUMEN')] };
      if (hidup[m[1]] || r[c('STATUS')] === 'DITOLAK') return;
      sh.getRange(i + 2, c('SEBAB') + 1).setValue('Sijil dibatalkan dalam sistem Hari Sukan, atau murid bukan Tahun 4 hingga Tingkatan 4.');
      sh.getRange(i + 2, c('STATUS') + 1).setValue('DITOLAK');
      batal++;
    });
    if (hanyaBatal) { if (batal) log_('SISTEM', 'Rekod kokurikulum lama', batal + ' dibatalkan'); return; }
    const baru = perlu.filter(s => !ada[kunci(s)]), tetap = sijilTetap_(), tu = tarikhUtama_(), peta = petaAcara_(senaraiAcara_());
    perlu.forEach(s => { const a = ada[kunci(s)]; if (a && s.fail && !a.dokumen) sh.getRange(a.baris, c('DOKUMEN') + 1).setValue(dokumenPajsk_(s)); });
    // appendRow dahulu (atomik: cikgu mungkin menghantar rekod pada saat yang sama), kemudian baris itu ditulis semula sebagai teks
    // seperti rekod lain, supaya "2027-03-27" tidak bertukar menjadi tarikh.
    const tulis = {};
    baru.slice(0, HAD_PAJSK).forEach(s => {
      const o = { 'ID HANTARAN': ID_PAJSK + s.no, 'NO': Number(s.kod.split('/')[1]), 'STATUS': 'LULUS', 'MASA HANTAR': kini, 'GURU': 'HARI SUKAN 2027',
        'KATEGORI': 'Sukan & Permainan', 'KUMPULAN': 'Hari Sukan', 'NAMA': s.nama, 'KELAS': s.kelas,
        'PROGRAM': 'Hari Sukan 2027: ' + tajuk_({ nama: s.acara, jantina: s.jantina, kategori: s.kategori }), 'TARIKH': tetap.tarikh || s.tarikh || tu,
        'TEMPAT': (peta[s.no] && peta[s.no].tempat) || 'Sekolah Tinta', 'PENGANJUR': 'Sekolah Tinta', 'PERINGKAT': 'Sekolah', 'PENCAPAIAN': CAPAIAN_PAJSK[s.kedudukan],
        'SKOR': s.kedudukan !== 4 ? '' : peta[s.no] && peta[s.no].jenis === 'individu' ? MARKAH_KEEMPAT : 0, 'NOTA': 'Sijil ' + s.kod + ' · ' + kunci(s), 'DOKUMEN': dokumenPajsk_(s),
        'DISEMAK OLEH': 'KETUA HAKIM, PENYELARAS SUKAN & PRINCIPAL', 'MASA SEMAK': kini };
      tulis[kunci(s)] = t.h.map(x => o[x] === undefined ? '' : String(o[x]));
      sh.appendRow(tulis[kunci(s)]);
    });
    if (Object.keys(tulis).length) {
      SpreadsheetApp.flush();
      sh.getRange(1, c('NOTA') + 1, sh.getLastRow(), 1).getDisplayValues().forEach((r, i) => {
        const m = r[0].match(/^Sijil HS\d+\/\d+ · ([a-f0-9]{8})$/);
        if (m && tulis[m[1]]) sh.getRange(i + 1, 1, 1, t.h.length).setNumberFormat('@').setValues([tulis[m[1]]]);
      });
    }
    tandaMasuk_(semua, s => !!hidup[kunci(s)] && !!(ada[kunci(s)] || tulis[kunci(s)]), kini);
    const baki = Math.max(0, baru.length - HAD_PAJSK), masuk = Math.min(baru.length, HAD_PAJSK);
    setProp_('PAJSK_STATUS', JSON.stringify({ masuk: perlu.length - baki, jumlah: perlu.length }));
    if (!baki) setProp_('PAJSK_SEMAK', '0');
    if (masuk || batal) log_('SISTEM', 'Rekod kokurikulum', masuk + ' dimasukkan, ' + batal + ' dibatalkan');
    if (masuk && !baki) tgHantar_('📚 <b>Rekod kokurikulum</b>: ' + perlu.length + ' pencapaian Hari Sukan sudah ada dalam kokurikulum.sekolahtinta.my.');
  } catch (e) {
    cache.put('pajsk_ralat', '1', 600);
    if (!hanyaBatal) setProp_('PAJSK_STATUS', JSON.stringify({ masuk: (statusPajskLama_() || {}).masuk || 0, jumlah: perlu.length, ralat: String(e.message).slice(0, 200) }));
    throw e;
  }
}
/** Lajur MASUK KOKURIKULUM tab SIJIL: masa rekod murid itu disahkan ada dalam tab REKOD. */
function tandaMasuk_(semua, ada, kini) {
  const ubah = semua.filter(s => ada(s) !== !!s.masuk);
  if (!ubah.length) return;
  ubah.forEach(s => { s.masuk = ada(s) ? kini : ''; });
  const n = semua[semua.length - 1].baris - 1, isi = Array.from({ length: n }, () => ['']);
  semua.forEach(s => { isi[s.baris - 2][0] = s.masuk; });
  tabSijil_().getRange(2, 19, n, 1).setNumberFormat('@').setValues(isi);
}
/** { masuk, jumlah, ralat } untuk web admin › Sijil & /lulus; null = belum ada rekod. Sistem Koko aktif: ringkasan hantarKoko_ (koko: true). */
function statusPajsk_() { try { return JSON.parse(prop_(kokoAktif_() ? 'KOKO_STATUS' : 'PAJSK_STATUS') || 'null'); } catch (e) { return null; } }
function statusPajskLama_() { try { return JSON.parse(prop_('PAJSK_STATUS') || 'null'); } catch (e) { return null; } }

// ---------- Sistem Kokurikulum (kokurikulum-sekolah-tinta, repo PAJSK2027new): coordinator kokurikulum meluluskan ----------
/**
 * Permintaan Sir Akmal (30 Dis 2026): sijil DIRILIS "terus masuk" ke sistem Kokurikulum, dan coordinator kokurikulum meluluskannya di sana.
 * Aktif bila Script Property SUKAN_RAHSIA ada (Sir jana dengan pasangSukan() dalam Apps Script Koko dan salin sendiri; JANGAN dalam repo, LOG, Telegram).
 * Setiap sijil DIRILIS murid Tahun 4 hingga Tingkatan 4 (layakPajsk_; murid lain tiada baris, bukan gagal) dihantar pelayan ke pelayan (UrlFetchApp, aksi sijilSukan) → rekod MENUNGGU di Koko.
 * Rekod terus ke tab REKOD (rekodPajsk_) berhenti; rekod lama yang sudah masuk terus (LAMA) tidak dihantar lagi, dan dibatalkan seperti dahulu bila sijil BATAL.
 * PDF sijil (Drive, lajur FAIL DRIVE) dihantar bersama; belum ada selepas KOKO_TUNGGU_PDF minit → dihantar tanpa PDF.
 * Tab HANTAR KOKURIKULUM (Sheet Admin, satu baris setiap sijil). STATUS: BELUM, HANTAR SEMULA, MENUNGGU, LULUS, DITOLAK, GAGAL (tidak disimpan di Koko; baca SEBAB),
 * BATAL, PERLU BATAL (sijil dibatalkan tetapi Koko sudah LULUS: coordinator perlu menolaknya sendiri), LAMA.
 * Sijil BATAL → rekod MENUNGGU dibatalkan di Koko. Status MENUNGGU disemak setiap KOKO_SEMAK minit. Admin › Sijil: Hantar semula (GAGAL; DITOLAK = rujukan baharu -v2, -v3…).
 * Rujukan = kod sijil + 6 aksara token (cth HS27/05-3fa2b1): unik walaupun nombor sijil bermula semula selepas Reset data ujian.
 */
const TAB_KOKO = 'HANTAR KOKURIKULUM';
const LAJUR_KOKO = ['KOD SIJIL', 'KUNCI', 'RUJUKAN', 'NAMA', 'KELAS', 'ACARA', 'KEDUDUKAN', 'STATUS', 'SEBAB', 'DIHANTAR', 'DISEMAK', 'PDF'];
// Web App Koko (sama dengan docs/config.js repo PAJSK2027new, bukan rahsia). Script Property KOKO_URL menggantikannya jika deployment bertukar.
const URL_KOKO = 'https://script.google.com/macros/s/AKfycbwv8Y7ss8ZAGtNlOgEUyFb29d4pB9cLPXdtE8Qf3ooFReKFl6lf7KUCZ4CXvzJB8Ww6WQ/exec';
const KOKO_HAD = 25, KOKO_HAD_PDF = 5, KOKO_PDF_MAKS = 5 * 1024 * 1024, KOKO_TUNGGU_PDF = 60, KOKO_SEMAK = 15;   // sijil / permintaan, bait, minit
const ST_KOKO = { BELUM: 'BELUM', SEMULA: 'HANTAR SEMULA', MENUNGGU: 'MENUNGGU', LULUS: 'LULUS', DITOLAK: 'DITOLAK', GAGAL: 'GAGAL', BATAL: 'BATAL', PERLU: 'PERLU BATAL', LAMA: 'LAMA' };
const SEBAB_PERLU_BATAL = 'Sijil dibatalkan di web Hari Sukan tetapi sudah diluluskan di sistem Kokurikulum. Minta coordinator kokurikulum menolak rekod ini.';

function kokoAktif_() { return !!prop_('SUKAN_RAHSIA'); }
function urlKoko_() {
  const u = prop_('KOKO_URL') || URL_KOKO;
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,}\/exec$/.test(u)) throw ralat_('KOKO_URL mesti URL Web App Apps Script yang berakhir dengan /exec.');
  return u;
}
function tabKoko_() {
  const ss = admin_();
  let sh = ss.getSheetByName(TAB_KOKO);
  if (!sh) {
    sh = ss.insertSheet(TAB_KOKO);
    sh.getRange(1, 1, sh.getMaxRows(), LAJUR_KOKO.length).setNumberFormat('@');
    sh.getRange(1, 1, 1, LAJUR_KOKO.length).setValues([LAJUR_KOKO]);
    sh.setFrozenRows(1);
  }
  return sh;
}
function bacaKoko_() {
  const sh = tabKoko_(), n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, LAJUR_KOKO.length).getDisplayValues().map(r => ({
    kod: r[0], kunci: r[1], rujukan: r[2], nama: r[3], kelas: r[4], acara: r[5], kedudukan: r[6], status: r[7], sebab: r[8], dihantar: r[9], disemak: r[10], pdf: r[11]
  })).filter(r => r.kunci);
}
/** Tulis semula semua baris (tab kecil: satu baris setiap sijil). Baris tidak pernah dipadam. */
function tulisKoko_(rows) {
  if (!rows.length) return;
  const sh = tabKoko_(), lebih = rows.length + 1 - sh.getMaxRows();
  if (lebih > 0) sh.insertRowsAfter(sh.getMaxRows(), lebih);
  sh.getRange(2, 1, rows.length, LAJUR_KOKO.length).setNumberFormat('@').setValues(rows.map(r =>
    [r.kod, r.kunci, r.rujukan, r.nama, r.kelas, r.acara, r.kedudukan, r.status, r.sebab, r.dihantar, r.disemak, r.pdf].map(x => String(x == null ? '' : x))));
}
function kunciKoko_(s) { return s.t.slice(0, 8); }
function rujukanKoko_(s) { return s.kod.replace(/[^\w.\/-]/g, '') + '-' + s.t.slice(0, 6); }
/** Masa sijil DIRILIS (lulus terakhir antara Penyelaras Sukan & Principal), ms. */
function dirilisPada_(s) { return Math.max(Date.parse(s.penyelaras.split('#')[0]) || 0, Date.parse(s.principal.split('#')[0]) || 0); }
/** Satu permintaan ke Web App Koko. Kunci tidak pernah masuk ke mesej ralat atau log. */
function panggilKoko_(data) {
  const r = UrlFetchApp.fetch(urlKoko_(), { method: 'post', contentType: 'text/plain', followRedirects: true, muteHttpExceptions: true,
    payload: JSON.stringify({ aksi: 'sijilSukan', data: Object.assign({ rahsia: prop_('SUKAN_RAHSIA') }, data) }) });
  const kod = r.getResponseCode();
  let o = null;
  try { o = JSON.parse(r.getContentText()); } catch (e) { o = null; }
  if (kod !== 200 || !o) throw ralat_('Sistem Kokurikulum tidak menjawab (HTTP ' + kod + '). Semak KOKO_URL dan deployment Web App Koko (Who has access: Anyone).');
  if (!o.ok) throw ralat_(/Tidak dibenarkan/.test(String(o.mesej)) ? 'Kunci SUKAN_RAHSIA tidak sepadan dengan sistem Kokurikulum. Salin semula nilainya dari Apps Script Koko.'
    : 'Sistem Kokurikulum: ' + String(o.mesej || 'ralat').slice(0, 200));
  if (!Array.isArray(o.data)) throw ralat_('Jawapan sistem Kokurikulum tidak dikenali.');
  const ikut = {}; o.data.forEach(x => { if (x && x.rujukan) ikut[x.rujukan] = x; });
  return ikut;
}
/** Medan untuk Koko (satu murid). null = tarikh tidak sah. */
function dataKoko_(r, tetap, tu, peta) {
  const s = r.s, tarikh = tetap.tarikh || s.tarikh || tu;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tarikh)) return null;
  return { rujukan: r.rujukan, nama: s.nama, kelas: s.kelas, rumah: s.rumah, kedudukan: s.kedudukan, program: 'Hari Sukan 2027',
    acara: tajuk_({ nama: s.acara, jantina: s.jantina, kategori: s.kategori }).slice(0, 80), tarikh: tarikh,
    tempat: ((peta[s.no] && peta[s.no].tempat) || 'Sekolah Tinta').slice(0, 80), penganjur: 'Sekolah Tinta' };
}
/** PDF sijil dari Drive sebagai base64 (tanpa awalan data:). null = tiada / terlalu besar / tidak dapat dibaca. */
function pdfKoko_(id) {
  try {
    const b = DriveApp.getFileById(id).getBlob(), bait = b.getBytes();
    return bait.length && bait.length <= KOKO_PDF_MAKS ? Utilities.base64Encode(bait) : null;
  } catch (e) { console.warn('PDF sijil untuk Koko: ' + e.message); return null; }
}
/** "• Acara 5 100M LELAKI (C): 2" ikut acara, tanpa nama murid (mesej Telegram group). */
function ringkasKoko_(rows) {
  const n = {}; rows.forEach(r => { n[r.acara] = (n[r.acara] || 0) + 1; });
  const k = Object.keys(n);
  return k.slice(0, 20).map(x => '• ' + esc_(x) + ': ' + n[x]).join('\n') + (k.length > 20 ? '\n• dan ' + (k.length - 20) + ' acara lagi' : '');
}

/** Setiap minit (tiapMinit, dalam kunci keputusan). Bekerja bila PAJSK_SEMAK = 1 (sijil dirilis / batal / PDF baharu) atau tiba masa semak status. */
function hantarKoko_() {
  if (!tetapan_().rekodPajsk) return;
  const cache = CacheService.getScriptCache();
  if (cache.get('koko_ralat')) return;   // gagal tadi: cuba semula selepas 10 minit
  const kerja = prop_('PAJSK_SEMAK') === '1', semak = prop_('KOKO_MENUNGGU') === '1' && !cache.get('koko_semak');
  if (!kerja && !semak) return;
  if (kerja && statusPajskLama_()) { try { rekodPajsk_(true); } catch (e) { console.error('rekodPajsk_ (lama): ' + e.stack); } }
  const kini = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm');
  let rows = null, semua = null, ikut = {}, hidup = [], hantar = 0, bakiBatal = false;
  const tg = { ditolak: [], perlu: [], gagal: [] };
  try {
    semua = bacaSijil_(); rows = bacaKoko_();
    rows.forEach(r => { ikut[r.kunci] = r; });
    hidup = semua.filter(s => s.status === ST_SIJIL.SIAP && layakPajsk_(s));
    const lama = !!statusPajskLama_(), ada = {};
    hidup.forEach(s => {
      const k = kunciKoko_(s);
      let r = ikut[k];
      if (!r) {
        const terus = lama && !!s.masuk;   // sudah masuk terus ke tab REKOD melalui cara lama: jangan hantar dua kali
        r = { kod: s.kod, kunci: k, rujukan: rujukanKoko_(s), nama: s.nama, kelas: s.kelas, acara: tajukSijil_(s), kedudukan: String(s.kedudukan),
          status: terus ? ST_KOKO.LAMA : ST_KOKO.BELUM, sebab: terus ? 'Sudah masuk terus ke rekod kokurikulum sebelum kelulusan coordinator.' : '', dihantar: '', disemak: '', pdf: '' };
        rows.push(r); ikut[k] = r;
      }
      r.s = s; ada[k] = 1;
    });

    // 1. Sijil yang dibatalkan (atau murid bukan lagi Tahun 4 hingga Tingkatan 4)
    const batal = [];
    rows.forEach(r => {
      if (ada[r.kunci] || r.status === ST_KOKO.BATAL || r.status === ST_KOKO.PERLU) return;
      if (r.status === ST_KOKO.MENUNGGU) batal.push(r);
      else if (r.status === ST_KOKO.LULUS) { r.status = ST_KOKO.PERLU; r.sebab = SEBAB_PERLU_BATAL; tg.perlu.push(r); }
      else { r.status = ST_KOKO.BATAL; r.sebab = 'Sijil dibatalkan di web Hari Sukan.'; }
    });
    if (batal.length) {
      const pilih = batal.slice(0, 200), h = panggilKoko_({ mod: 'batal', rujukan: pilih.map(r => r.rujukan), sebab: 'Keputusan atau nama dipinda di web Hari Sukan.' });
      pilih.forEach(r => {
        const x = h[r.rujukan] || {};
        r.disemak = kini;
        if (x.status === 'LULUS') { r.status = ST_KOKO.PERLU; r.sebab = SEBAB_PERLU_BATAL; tg.perlu.push(r); return; }
        if (x.status === 'MENUNGGU') return;   // tidak dibatalkan: cuba lagi
        r.status = ST_KOKO.BATAL; r.sebab = x.status === 'TIADA' ? 'Sijil dibatalkan. Rekod tiada di sistem Kokurikulum.' : 'Sijil dibatalkan. Rekod di sistem Kokurikulum turut dibatalkan.';
      });
      bakiBatal = batal.length > pilih.length || pilih.some(r => r.status === ST_KOKO.MENUNGGU);
    }

    // 2. Hantar: PDF sudah ada dalam Drive, atau sudah menunggu PDF KOKO_TUNGGU_PDF minit; HANTAR SEMULA terus
    const tetap = sijilTetap_(), tu = tarikhUtama_(), peta = petaAcara_(senaraiAcara_()), had = Date.now() - KOKO_TUNGGU_PDF * 60000;
    const sedia = rows.filter(r => r.s && (r.status === ST_KOKO.SEMULA || (r.status === ST_KOKO.BELUM && (r.s.fail || dirilisPada_(r.s) < had))));
    const pakej = [];
    let bilPdf = 0;
    for (let i = 0; i < sedia.length && pakej.length < KOKO_HAD; i++) {
      const r = sedia[i], o = dataKoko_(r, tetap, tu, peta);
      if (!o) { r.status = ST_KOKO.GAGAL; r.sebab = 'Tarikh acara belum ditetapkan (SENARAI ACARA, INFO atau tarikh sijil).'; tg.gagal.push(r); continue; }
      if (r.s.fail) {
        if (bilPdf >= KOKO_HAD_PDF) continue;   // minit seterusnya
        const pdf = pdfKoko_(r.s.fail);
        if (pdf) { o.pdf = pdf; bilPdf++; }
      }
      pakej.push({ r: r, o: o });
    }
    if (pakej.length) {
      const h = panggilKoko_({ mod: 'hantar', sijil: pakej.map(p => p.o) });
      pakej.forEach(p => {
        const r = p.r, x = h[r.rujukan] || {};
        r.status = [ST_KOKO.MENUNGGU, ST_KOKO.LULUS, ST_KOKO.DITOLAK].indexOf(x.status) >= 0 ? x.status : ST_KOKO.GAGAL;
        r.sebab = String(x.sebab || (r.status === ST_KOKO.GAGAL ? 'Tiada jawapan bagi sijil ini daripada sistem Kokurikulum.' : '')).slice(0, 200);
        r.dihantar = kini; r.pdf = p.o.pdf ? 'YA' : 'TIDAK'; r.nama = r.s.nama; r.kelas = r.s.kelas;
        if (r.status === ST_KOKO.GAGAL) tg.gagal.push(r); else if (r.status === ST_KOKO.DITOLAK) tg.ditolak.push(r); else hantar++;
      });
    }

    // 3. Semak status rekod MENUNGGU (keputusan coordinator kokurikulum), paling lama disemak dahulu
    if (semak || kerja && !cache.get('koko_semak')) {
      const tanya = rows.filter(r => r.status === ST_KOKO.MENUNGGU && r.dihantar !== kini).sort((a, b) => (a.disemak || '') < (b.disemak || '') ? -1 : 1).slice(0, 200);
      if (tanya.length) {
        const h = panggilKoko_({ mod: 'status', rujukan: tanya.map(r => r.rujukan) });
        tanya.forEach(r => {
          const x = h[r.rujukan] || {};
          r.disemak = kini;
          if (x.status === 'LULUS') { r.status = ST_KOKO.LULUS; r.sebab = ''; }
          else if (x.status === 'DITOLAK') { r.status = ST_KOKO.DITOLAK; r.sebab = String(x.sebab || 'Ditolak coordinator kokurikulum.').slice(0, 200); tg.ditolak.push(r); }
          else if (x.status === 'TIADA') { r.status = ST_KOKO.GAGAL; r.sebab = 'Rekod tiada di sistem Kokurikulum (mungkin dipadam). Tekan Hantar semula.'; tg.gagal.push(r); }
        });
      }
      cache.put('koko_semak', '1', KOKO_SEMAK * 60);
    }

    const kira = st => rows.filter(r => r.s && r.status === st).length;
    const o = { koko: true, jumlah: hidup.length, masuk: kira(ST_KOKO.MENUNGGU) + kira(ST_KOKO.LULUS) + kira(ST_KOKO.LAMA), lulus: kira(ST_KOKO.LULUS) + kira(ST_KOKO.LAMA),
      menunggu: kira(ST_KOKO.MENUNGGU), ditolak: kira(ST_KOKO.DITOLAK), gagal: kira(ST_KOKO.GAGAL), belum: kira(ST_KOKO.BELUM) + kira(ST_KOKO.SEMULA),
      perluBatal: rows.filter(r => r.status === ST_KOKO.PERLU).length };
    setProp_('KOKO_STATUS', JSON.stringify(o));
    setProp_('KOKO_MENUNGGU', o.menunggu ? '1' : '0');
    if (!o.belum && !bakiBatal) setProp_('PAJSK_SEMAK', '0');
    const mesej = [];
    if (hantar && !o.belum) mesej.push('📚 <b>Rekod kokurikulum</b>: ' + o.masuk + '/' + o.jumlah + ' pencapaian Hari Sukan sudah di sistem Kokurikulum (' + o.menunggu + ' menunggu kelulusan coordinator kokurikulum).');
    if (tg.ditolak.length) mesej.push('❌ <b>Ditolak coordinator kokurikulum</b>\n' + ringkasKoko_(tg.ditolak) + '\nLihat sebab di web admin › Sijil, betulkan, kemudian tekan Hantar semula.');
    if (tg.gagal.length) mesej.push('⚠️ <b>Tidak diterima sistem Kokurikulum</b>\n' + ringkasKoko_(tg.gagal) + '\nLihat sebab di web admin › Sijil.');
    if (tg.perlu.length) mesej.push('⚠️ <b>Sijil dibatalkan tetapi sudah diluluskan di sistem Kokurikulum</b>\n' + ringkasKoko_(tg.perlu) + '\nMinta coordinator kokurikulum menolak rekod itu (rujukan dalam tab ' + TAB_KOKO + ').');
    if (mesej.length) tgHantar_(mesej.join('\n\n'));
    if (hantar || tg.ditolak.length || tg.gagal.length || tg.perlu.length)
      log_('SISTEM', 'Rekod kokurikulum (Koko)', hantar + ' dihantar, ' + tg.ditolak.length + ' ditolak, ' + tg.gagal.length + ' gagal, ' + tg.perlu.length + ' perlu dibatalkan coordinator');
  } catch (e) {
    cache.put('koko_ralat', '1', 600);
    const lama = statusPajsk_() || {};
    setProp_('KOKO_STATUS', JSON.stringify(Object.assign({ koko: true, jumlah: hidup.length, masuk: 0 }, lama, { ralat: String(e.message).slice(0, 200) })));
    throw e;
  } finally {
    if (rows) {
      tulisKoko_(rows);
      const boleh = { MENUNGGU: 1, LULUS: 1, LAMA: 1 };
      tandaMasuk_(semua, s => { const r = ikut[kunciKoko_(s)]; return !!r && r.s === s && boleh[r.status] === 1; }, kini);
    }
  }
}
/** Admin › Sijil: hantar semula satu sijil (t = token) atau semua (t = "semua") yang GAGAL / DITOLAK. DITOLAK → rujukan baharu (-v2, -v3…). */
function sijilKoko_(b) {
  if (!kokoAktif_()) throw ralat_('Sistem Kokurikulum belum disambung. Salin SUKAN_RAHSIA ke Script Properties dahulu.');
  const semua = b.t === 'semua', k = String(b.t || '').slice(0, 8);
  if (!semua && !/^[a-f0-9]{8}$/.test(k)) throw ralat_('Sijil tidak sah.');
  const lock = kunciKeputusan_();
  if (!lock.tryLock(20000)) throw ralat_('Sistem sibuk. Cuba lagi.');
  let kena = [];
  try {
    const rows = bacaKoko_();
    kena = rows.filter(r => (semua || r.kunci === k) && (r.status === ST_KOKO.GAGAL || r.status === ST_KOKO.DITOLAK));
    if (!kena.length) throw ralat_(semua ? 'Tiada sijil yang gagal atau ditolak.' : 'Sijil ini tidak boleh dihantar semula sekarang. Muat semula halaman.');
    kena.forEach(r => {
      if (r.status === ST_KOKO.DITOLAK) {   // rekod DITOLAK kekal di Koko: hantar dengan rujukan baharu
        const m = r.rujukan.match(/^(.*)-v(\d+)$/);
        r.rujukan = m ? m[1] + '-v' + (Number(m[2]) + 1) : r.rujukan + '-v2';
      }
      r.status = ST_KOKO.SEMULA; r.sebab = '';
    });
    tulisKoko_(rows);
    setProp_('PAJSK_SEMAK', '1');
    CacheService.getScriptCache().remove('koko_ralat');
  } finally { lock.releaseLock(); }
  log_('ADMIN (web)', 'Hantar semula ke sistem Kokurikulum', kena.map(r => r.kod).join(', ').slice(0, 1000));
  const o = sijilAdmin_(); o.mesej = kena.length + ' sijil akan dihantar semula ke sistem Kokurikulum dalam 1 minit.';
  return o;
}

function sijilAdmin_() {
  const tetap = sijilTetap_(), tu = tarikhUtama_(), peta = petaAcara_(senaraiAcara_());
  const semua = bacaSijil_(), ada = {}, koko = kokoAktif_(), rk = {}, perlu = [];
  if (koko) bacaKoko_().forEach(r => { rk[r.kunci] = r; if (r.status === ST_KOKO.PERLU) perlu.push({ kod: r.kod, rujukan: r.rujukan, nama: r.nama, acara: r.acara }); });
  const senarai = semua.filter(s => s.status !== ST_SIJIL.BATAL).map(s => {
    ada[s.no + '|' + s.kedudukan + '|' + s.rumah] = 1;
    const o = Object.assign(sijilKeluar_(s, tetap, tu), { status: s.status, sebab: s.sebab, drive: !!s.fail, masuk: !!s.masuk });
    if (koko && s.status === ST_SIJIL.SIAP) { const r = rk[kunciKoko_(s)]; o.koko = r ? { status: r.status, sebab: r.sebab, rujukan: r.rujukan } : { status: ST_KOKO.BELUM, sebab: '' }; }
    return o;
  });
  // Tempat RASMI yang tiada penerima (nama kosong / tiada ahli pasukan yang Sah)
  const kurang = bacaKeputusan_().filter(k => k.status === 'RASMI' && !k.dikunci && peta[k.no] && peta[k.no].jenis !== 'perbarisan' &&
    k.kedudukan <= 4 && !ada[k.no + '|' + k.kedudukan + '|' + k.rumah]).map(k => ({ no: k.no, kedudukan: k.kedudukan, rumah: k.rumah }));
  const pl = {}, emel = emelPelulus_();
  Object.keys(PELULUS).forEach(p => { const o = bacaPelulus_(p); pl[p] = { nama: tetap[p], ttd: o.ttd || '', aktif: !!o.hash, kod: !!o.kod && Date.now() < o.tamat, emel: emel[p] || '' }; });
  return { ok: true, sijil: senarai, batal: semua.length - senarai.length, kurang: kurang, tetap: tetap, pelulus: pl, cap: petaCap_(semua.filter(s => s.status !== ST_SIJIL.BATAL), tetap), folder: pautanFolderSijil_(), pajsk: statusPajsk_(), kokoPerlu: perlu };
}
function sijilTetapkan_(b) {
  semakGod_(b.godMaster);
  const tarikh = String(b.tarikh || '').trim();
  if (tarikh && !/^\d{4}-\d{2}-\d{2}$/.test(tarikh)) throw ralat_('Tarikh tidak sah.');
  setProp_('SIJIL_TETAP', JSON.stringify(Object.assign(sijilTetap_(), { tarikh: tarikh })));
  log_('ADMIN (web)', 'Tetapan sijil (God Master)', tarikh || 'tarikh acara');
  const o = sijilAdmin_(); o.mesej = 'Tarikh sijil disimpan.';
  return o;
}
/** Jana semula sijil satu acara selepas nama/kelas dibetulkan dalam master list. */
function sijilJana_(b) {
  const no = Number(b.no), a = senaraiAcara_().filter(x => x.no === no)[0];
  if (!a) throw ralat_('Acara tiada.');
  const M = master_(true);
  if (a.jenis === 'berpasukan') prosesPenyertaan(true);   // nama ahli pasukan datang daripada SEMUA PESERTA
  const lock = kunciKeputusan_();
  if (!lock.tryLock(20000)) throw ralat_('Sistem sibuk. Cuba lagi.');
  try {
    if (a.jenis === 'individu') {
      // Ejaan nama dalam keputusan diikutkan dengan master list (kedudukan & rumah tidak berubah)
      const semua = bacaKeputusan_(), tukar = [];
      semua.filter(k => k.no === no && bersih_(k.nama)).forEach(k => {
        const nama = bersih_(k.nama);
        if (M.murid.some(m => m.rumah === k.rumah && m.nama === nama)) return;
        const r = kenalPasti_(nama, '', k.rumah, M, 0.85);
        if (r.murid && r.jenis !== 'rumahLain' && !r.lain && r.skor >= 0.85) { tukar.push(nama + ' → ' + r.murid.nama); k.nama = r.murid.nama; }
      });
      if (tukar.length) { tulisKeputusan_(semua); buangCache_(); log_('ADMIN (web)', 'Betulkan ejaan nama ikut master list', 'Acara ' + no + ': ' + tukar.join('; ')); }
    }
    const h = selarasSijil_(no), o = sijilAdmin_();
    o.mesej = h.baru.length || h.batal.length
      ? h.baru.length + ' sijil dihantar untuk kelulusan' + (h.batal.length ? ', ' + h.batal.length + ' sijil lama dibatalkan' : '') + '.'
      : 'Tiada perubahan. Semak ejaan dalam master list dan keputusan acara ini.';
    return o;
  } finally { lock.releaseLock(); }
}

// =====================================================================
// 12. OLAHRAGAWAN & OLAHRAGAWATI (permintaan Sir Akmal, 29 Dis 2026)
//     Kiraan pingat (keputusan RASMI sahaja) sentiasa terkini → 3 teratas setiap kumpulan dalam web admin → Ketua Hakim
//     (Sir Akmal; akaun KOKURIKULUM di /lulus) memilih & menandatangan → Penyelaras Sukan lulus & menandatangan di /lulus → rumah pemenang terus dapat mata.
//     SULIT: nama tidak pernah masuk ke data awam, TV, Telegram atau LOG. Ibu bapa hanya diberitahu bila admin menekan butang notifikasi.
//     Script Properties: TOKOH (pilihan & status), CAP_<id> (nama & tandatangan). TETAPAN: "MATA OLAHRAGAWAN", "OLAHRAGAWAN IKUT PERINGKAT".
// =====================================================================
const TOKOH_NAMA = { L: 'Olahragawan', P: 'Olahragawati' };
function tokohKumpulan_(t) {
  return t.tokohPeringkat ? [['LR', 'Olahragawan (Rendah)'], ['PR', 'Olahragawati (Rendah)'], ['LM', 'Olahragawan (Menengah)'], ['PM', 'Olahragawati (Menengah)']]
    : [['L', TOKOH_NAMA.L], ['P', TOKOH_NAMA.P]];
}
function tokohTajuk_(k) { return TOKOH_NAMA[k.charAt(0)] + ({ R: ' (Rendah)', M: ' (Menengah)' }[k.charAt(1)] || ''); }
function bacaTokoh_() { try { return JSON.parse(prop_('TOKOH') || '{}') || {}; } catch (e) { return {}; } }
function simpanTokoh_(o) { if (Object.keys(o).length) setProp_('TOKOH', JSON.stringify(o)); else buangProp_('TOKOH'); }
/** { RUMAH: mata } daripada Olahragawan/Olahragawati yang sudah disahkan kedua-dua penyelaras. */
function tokohMata_(t) {
  const o = {}, s = bacaTokoh_();
  RUMAH.forEach(r => { o[r] = 0; });
  Object.keys(s).forEach(k => { if (s[k].st === 'SAH' && o[s[k].rumah] != null) o[s[k].rumah] += t.mataTokoh; });
  return o;
}

/**
 * Pingat setiap murid. Emas/perak/gangsa = tempat 1/2/3; acara berpasukan: setiap ahli yang Sah dapat satu pingat.
 * Susunan: emas → perak → gangsa → rekod sekolah dipecahkan (individu) → emas individu → perak individu → gangsa individu. Sama semua = seri.
 */
function kiraTokoh_() {
  const t = tetapan_(), acara = senaraiAcara_(), peta = petaAcara_(acara), rekodNo = {}, kumpul = {}, M = master_(), peserta = bacaPeserta_();
  try { Object.assign(rekodNo, rekodIkutAcara_(bacaRekod_(acara))); } catch (e) { console.error('Rekod: ' + e.message); }
  bacaKeputusan_().forEach(k => { (kumpul[k.no] = kumpul[k.no] || []).push(k); });
  const orang = {}, tiada = [], ikutKunci = {}, ikutNama = {};
  M.murid.forEach(m => { ikutKunci[m.key] = m; const k = m.nama + '|' + m.rumah; (ikutNama[k] = ikutNama[k] || []).push(m); });
  const kira = acara.filter(a => a.jenis !== 'perbarisan' && !a.tanpaMata);
  let rasmi = 0;
  kira.forEach(a => {
    const ks = kumpul[a.no] || [];
    if (!ks.length || !ks.every(k => k.status === 'RASMI' && !k.dikunci)) return;
    rasmi++;
    const individu = a.jenis !== 'berpasukan', pecah = individu ? pemecahRekod_(rekodNo[a.no], ks) : null, sudah = {};
    penerimaSijil_(a, ks.filter(k => k.kedudukan >= 1 && k.kedudukan <= 3), peserta, M).forEach(p => {
      const senama = ikutNama[p.nama + '|' + p.rumah] || [];
      const m = ikutKunci[p.nama + '|' + p.kelas] || (senama.length === 1 ? senama[0] : null);
      if (!m || !TOKOH_NAMA[m.jantina]) { tiada.push(p.nama + ' (Acara ' + a.no + ')'); return; }
      if (sudah[m.key]) return;
      sudah[m.key] = 1;
      const o = orang[m.key] = orang[m.key] || { id: m.key, nama: m.nama, kelas: m.kelas, kategori: m.kategori, jantina: m.jantina, rumah: m.rumah, pingat: [0, 0, 0], ind: [0, 0, 0], rekod: 0, acara: [] };
      const baris = ks.filter(k => k.kedudukan === p.kedudukan && k.rumah === p.rumah && (!individu || bersih_(k.nama) === p.nama))[0], rk = !!pecah && baris === pecah;
      o.pingat[p.kedudukan - 1]++;
      if (individu) o.ind[p.kedudukan - 1]++;
      if (rk) o.rekod++;
      o.acara.push({ no: a.no, acara: a.nama, jantina: a.jantina, kategori: a.kategori, kedudukan: p.kedudukan, individu: individu, catatan: baris ? String(baris.catatan || '') : '', rekod: rk });
    });
  });
  // Sir Akmal, 30 Dis 2026: berpasukan dikira juga, tetapi pingat individu diutamakan. Seri selepas itu: rekod sekolah dipecahkan
  const nilai = o => o.ind.concat(o.pingat.map((n, i) => n - o.ind[i]), [o.rekod]);
  const banding = (x, y) => { const a = nilai(x), b = nilai(y); for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return b[i] - a[i]; return 0; };
  const semua = Object.keys(orang).map(k => orang[k]);
  const kumpulan = tokohKumpulan_(t).map(g => {
    const l = semua.filter(o => o.jantina === g[0].charAt(0) && (g[0].length < 2 || (o.kategori === 'D') === (g[0].charAt(1) === 'M')))
      .sort((x, y) => banding(x, y) || (x.nama < y.nama ? -1 : 1));
    l.forEach((o, i) => { o.tempat = i && !banding(l[i - 1], o) ? l[i - 1].tempat : i + 1; o.acara.sort((x, y) => x.kedudukan - y.kedudukan || x.no - y.no); });
    // 3 teratas; murid yang benar-benar seri dengan tempat ketiga disertakan supaya tiada yang tercicir
    const had = l[2] ? l[2].tempat : 3;
    return { id: g[0], tajuk: g[1], calon: l.filter(o => o.tempat <= had).slice(0, 40) };
  });
  return { kumpulan: kumpulan, rasmi: rasmi, jumlahAcara: kira.length, tiada: tiada.slice(0, 20), mata: t.mataTokoh };
}

/** Simpan nama & tandatangan sekali bagi setiap kelulusan (kekal walaupun pelulus bertukar). */
function capTokoh_(p, ttd) {
  const o = { nama: sijilTetap_()[p], ttd: ttd }, id = b64u_(sha256_(baitTeks_(o.nama + '|' + o.ttd))).slice(0, 10);
  setProp_('CAP_' + id, JSON.stringify(o));
  return id;
}
function bacaCap_(id) { try { return (id && JSON.parse(prop_('CAP_' + id) || 'null')) || null; } catch (e) { return null; } }
function keluarTokoh_(k, s) {
  return { id: k, tajuk: tokohTajuk_(k), nama: s.nama, kelas: s.kelas, rumah: s.rumah, pingat: s.pingat, ind: s.ind || null, rekod: s.rekod || 0, st: s.st, sebab: s.sebab || '',
    pilihPada: s.pilihPada, pilihOleh: bacaCap_(s.pilihCap), sahPada: s.sahPada || '', sahOleh: bacaCap_(s.sahCap), notis: s.notis || null };
}
function tokohAdmin_(mesej) {
  const k = kiraTokoh_(), s = bacaTokoh_();
  k.pilihan = Object.keys(s).map(x => keluarTokoh_(x, s[x]));
  k.pelulus = { KOKURIKULUM: !!bacaPelulus_('KOKURIKULUM').hash && !!sijilTetap_().KOKURIKULUM, PENYELARAS: !!bacaPelulus_('PENYELARAS').hash && !!sijilTetap_().PENYELARAS };
  k.ok = true;
  if (mesej) k.mesej = mesej;
  return k;
}
function denganKunci_(fn) {
  const lock = kunciKeputusan_();
  if (!lock.tryLock(20000)) throw ralat_('Sistem sibuk. Cuba lagi.');
  try { return fn(); } finally { lock.releaseLock(); }
}

/** Ketua Hakim memilih seorang bagi setiap kumpulan. Disahkan dengan password beliau sendiri + tandatangan. */
function tokohPilih_(b) {
  const gagal = hadCubaan_('KOKURIKULUM'), o = bacaPelulus_('KOKURIKULUM');
  if (!o.hash || !sijilTetap_().KOKURIKULUM) throw ralat_('Ketua Hakim belum menetapkan password dan nama di halaman kelulusan.');
  if (String(b.kata || '').length > 200 || hashKata_(b.kata, o.garam) !== o.hash) { gagal(); throw ralat_('Password salah.'); }
  const ttd = ttdSah_(b.ttd), pilih = b.pilih || {};
  denganKunci_(() => {
    const k = kiraTokoh_(), s = bacaTokoh_(), kini = new Date().toISOString(), baru = {};
    k.kumpulan.forEach(g => {
      if (!pilih[g.id]) return;
      if (s[g.id] && s[g.id].st === 'SAH') throw ralat_(g.tajuk + ' sudah disahkan. Batalkan dahulu untuk menukar.');
      const c = g.calon.filter(x => x.id === pilih[g.id])[0];
      if (!c) throw ralat_('Kedudukan pingat baru berubah. Muat semula dan pilih sekali lagi.');
      baru[g.id] = { nama: c.nama, kelas: c.kelas, rumah: c.rumah, pingat: c.pingat, ind: c.ind, rekod: c.rekod, st: 'MENUNGGU', pilihPada: kini };
    });
    if (!Object.keys(baru).length) throw ralat_('Pilih seorang murid dahulu.');
    const cap = capTokoh_('KOKURIKULUM', ttd);
    Object.keys(baru).forEach(x => { baru[x].pilihCap = cap; s[x] = baru[x]; });
    simpanTokoh_(s);
    log_('Ketua Hakim (web)', 'Pilihan Olahragawan/Olahragawati', Object.keys(baru).map(tokohTajuk_).join(', '));
  });
  return tokohAdmin_('Pilihan disimpan. Kini menunggu kelulusan Penyelaras Sukan.');
}

/** Untuk /lulus (Penyelaras Sukan): pilihan yang menunggu, bersama butiran pencapaian terkini. */
function tokohMenunggu_() {
  const s = bacaTokoh_(), l = Object.keys(s).filter(k => s[k].st === 'MENUNGGU');
  if (!l.length) return [];
  const g = kiraTokoh_().kumpulan, mata = tetapan_().mataTokoh;
  return l.map(k => {
    const o = keluarTokoh_(k, s[k]), kini = g.filter(x => x.id === k)[0], c = kini ? kini.calon.filter(x => x.id === o.nama + '|' + o.kelas)[0] : null;
    o.acara = c ? c.acara : []; o.berubah = !c || c.pingat.join() !== o.pingat.join() || (!!o.ind && c.ind.join() !== o.ind.join()); o.mata = mata;
    return o;
  });
}
/** Penyelaras Sukan: Lulus (tandatangan) → rumah terus dapat mata. Tolak → Ketua Hakim memilih semula. */
function tokohPutus_(b) {
  if (perananSesi_(b.sesi) !== 'PENYELARAS') throw ralat_('Hanya Penyelaras Sukan boleh meluluskan pilihan ini.');
  const lulus = b.tindakan === 'LULUS', sebab = String(b.sebab || '').replace(/\s+/g, ' ').trim().slice(0, 200);
  if (!lulus && b.tindakan !== 'TOLAK') throw ralat_('Tindakan tidak sah.');
  if (!lulus && !sebab) throw ralat_('Tulis sebab ditolak.');
  if (lulus && !sijilTetap_().PENYELARAS) throw ralat_('Isi nama anda dahulu.');
  const ttd = lulus ? ttdSah_(b.ttd) : '', pilih = b.pilih || {};   // { kumpulan: pilihPada } supaya pilihan yang baru ditukar tidak terluluskan
  return denganKunci_(() => {
    const s = bacaTokoh_(), kena = Object.keys(pilih).filter(k => Object.prototype.hasOwnProperty.call(s, k) && s[k].st === 'MENUNGGU' && s[k].pilihPada === pilih[k]);
    if (!kena.length || kena.length !== Object.keys(pilih).length) throw ralat_('Pilihan sudah berubah. Muat semula halaman.');
    const cap = lulus ? capTokoh_('PENYELARAS', ttd) : '', kini = new Date().toISOString();
    kena.forEach(k => { if (lulus) { s[k].st = 'SAH'; s[k].sahPada = kini; s[k].sahCap = cap; } else { s[k].st = 'TOLAK'; s[k].sebab = sebab; } });
    simpanTokoh_(s);
    if (lulus) segarMataTokoh_();
    log_(PELULUS.PENYELARAS + ' (web)', (lulus ? 'Lulus' : 'Tolak') + ' pilihan Olahragawan/Olahragawati', kena.map(tokohTajuk_).join(', '));
    return { ok: true, mesej: lulus ? 'Diluluskan. Mata terus masuk kepada rumah.' : 'Pilihan ditolak. Ketua Hakim boleh memilih semula.' };
  });
}
/** Admin + God Master: batalkan pilihan (mata rumah ditarik balik). */
function tokohBatal_(b) {
  semakGod_(b.godMaster);
  denganKunci_(() => {
    const s = bacaTokoh_(), k = String(b.kumpulan || '');
    if (!Object.prototype.hasOwnProperty.call(s, k)) throw ralat_('Pilihan ini sudah tiada. Muat semula halaman.');
    delete s[k];
    simpanTokoh_(s);
    segarMataTokoh_();
    log_('ADMIN (web)', 'Batal pilihan Olahragawan/Olahragawati (God Master)', tokohTajuk_(k));
  });
  return tokohAdmin_('Pilihan dibatalkan dan mata rumah ditarik balik.');
}
/** Admin menekan butang: notifikasi kepada ibu bapa pemenang sahaja. Tidak pernah dihantar sendiri. */
function tokohNotis_(b) {
  if (!prop_('VAPID_PRIVATE') || !prop_('VAPID_PUBLIC')) throw ralat_('Amaran belum disediakan oleh sekolah.');
  const bil = denganKunci_(() => {
    const s = bacaTokoh_(), k = String(b.kumpulan || ''), x = Object.prototype.hasOwnProperty.call(s, k) ? s[k] : null;
    if (!x || x.st !== 'SAH') throw ralat_('Pilihan ini belum disahkan oleh kedua-dua penyelaras.');
    if (x.notis && !b.ulang) throw ralat_('Notifikasi sudah dihantar. Muat semula halaman.');
    const ikut = {}; ikut[x.nama + '|' + x.kelas] = x;
    const n = tolakNotis_(ikut, () => [{ tajuk: 'Tahniah! 🏆', isi: namaPendek_(x.nama) + ' dipilih sebagai ' + tokohTajuk_(k) + ' Hari Sukan 2027 Sekolah Tinta.',
      tag: 'tokoh-' + k, url: './index.html', t: Date.now() }]);
    x.notis = { t: new Date().toISOString(), bil: n };
    simpanTokoh_(s);
    log_('ADMIN (web)', 'Notifikasi Olahragawan/Olahragawati', tokohTajuk_(k) + ': ' + n + ' telefon');
    return n;
  });
  return tokohAdmin_(bil ? 'Notifikasi dihantar ke ' + bil + ' telefon.' : 'Tiada telefon yang memasang notifikasi untuk murid ini. Maklumkan ibu bapa secara terus.');
}

/** Papan markah web dikira semula, dan tab MARKAH (lajur MATA RASMI & JUMLAH ikut formula) ditambah nilai yang sama. */
function segarMataTokoh_() {
  buangCache_();
  try {
    const o = tokohMata_(tetapan_()), j = tab_(TAB.MARKAH).getRange('C5:C8'), f = j.getFormulas(), rumah = tab_(TAB.MARKAH).getRange('A5:A8').getValues();
    if (!f.every(r => /^=SUMIFS\(/.test(r[0]))) return;
    const baru = f.map((r, i) => { const n = o[bersih_(rumah[i][0])] || 0; return [r[0].replace(/\)\+\d+(?:\.\d+)?$/, ')') + (n ? '+' + n : '')]; });
    if (baru.some((r, i) => r[0] !== f[i][0])) j.setFormulas(baru);
  } catch (e) { console.warn('Tab MARKAH: ' + e.message); }
}
