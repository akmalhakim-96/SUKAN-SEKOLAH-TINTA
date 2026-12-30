# Kontrak data web ↔ Apps Script

Web memanggil satu Apps Script Web App (`API_URL`, berakhir `/exec`).
Kod pelayan: [`apps-script/Kod.gs`](../apps-script/Kod.gs). Cara pasang: [`apps-script/README.md`](../apps-script/README.md).
Semua jawapan JSON. Ralat: `{ "ralat": "mesej untuk pengguna" }`.

- Bacaan awam guna **GET** `?action=...`
- Tindakan guru/admin guna **POST** dengan badan JSON dan `Content-Type: text/plain`
  (elak CORS preflight).

## Rahsia (Script Properties, bukan dalam repo)

| Kunci | Isi |
|---|---|
| `KOD_BIRU`, `KOD_KUNING`, `KOD_MERAH`, `KOD_HIJAU` | Password rumah untuk guru (banding tanpa kira huruf besar/kecil) |
| `KOD_ADMIN` | Kod admin |
| `GOD_MASTER` | Password God Master |
| `TELEGRAM_TOKEN` | Token bot (daripada BotFather) |
| `TELEGRAM_CHAT_ID` | Diisi automatik oleh `ujiTelegram()`: group urus setia (ID negatif) atau chat peribadi |
| `TELEGRAM_SIR_ID` | Diisi automatik oleh `ujiTelegram()`: akaun Sir; satu-satunya yang boleh tekan Lulus/Gagal |
| `TELEGRAM_AJK` | Pilihan: ID akaun AJK (dipisah koma) yang boleh guna `/sedia` dan `/mula` |
| `MASTER_ID` | ID master list "RUMAH SUKAN 2027" (baca sahaja) |
| `SHEET_BIRU`, `SHEET_KUNING`, `SHEET_MERAH`, `SHEET_HIJAU` | ID Sheet rumah |
| `ADMIN_ID` | Diisi automatik oleh `pasang()` |
| `VAPID_PRIVATE`, `VAPID_PUBLIC` | Kunci amaran ibu bapa, dijana automatik oleh `pasang()` (`sediaAmaran`). Jangan salin ke repo |
| `GALERI_FOLDER` | Diisi oleh `pasangGaleri()`: ID folder Drive "Galeri Sukan 2027" (dikongsi *Anyone with the link · Viewer*) |
| `VAPID_SUBJEK` | Pilihan: alamat `https://…` atau `mailto:…` untuk pelayan push (lalai: URL Web App) |
| `SUKAN_RAHSIA` | Pilihan: kunci sistem Kokurikulum (dijana `pasangSukan()` dalam Apps Script Koko, disalin oleh Sir). Ada = sijil dihantar ke Koko (`hantarKoko_`) |
| `KOKO_URL` | Pilihan: URL Web App Koko jika bukan yang dalam kod (`URL_KOKO`) |

Kunci lain (`TG_OFFSET`, `TG_MSG_<no>`, `LENGKAP_<no>`, `ADA_SEMENTARA`, `SEMAK_MULA`, `TERAKHIR_SEMAK`) diurus oleh skrip.

## GET `?action=awam`

Semasa web ditutup (halaman coming soon) dan tiada `pas` yang sah: `{ "tutup": true, "info": { "tarikhISO": "…" }, "acara": [], "laman": {…}, "ucapan": [{ "id", "t", "s" }] }`.
Dengan pas atau selepas dibuka: data penuh di bawah + `"penuh": true`. `cari` dan `tv` juga perlukan pas semasa ditutup.
POST berkaitan: `ucap` `{teks, alat}`, `masukAwam` `{kod}` → `{pas}`, `tirai` `{kod, tindakan: baca|simpan|web|padamUcapan|kosongUcapan}`.

```json
{
  "dikemaskini": "2027-03-14T02:43:00Z",
  "info": { "tarikh": "…", "masa": "…", "lokasi": "…", "petaUrl": "https://…",
            "pakaian": { "BIRU": "…", "KUNING": "…", "MERAH": "…", "HIJAU": "…" }, "nota": ["…"] },
  "tetapanMata": { "individu": [10,7,5,3], "berpasukan": [20,14,10,6], "perbarisanPenuh": 200, "hadAcara": 3, "bonusRekod": 0 },
  "rumah": [ { "id": "BIRU", "mata": 237, "kedudukan": 1 } ],
  "sementara": 1,
  "acara": [ {
    "no": 1, "nama": "50M", "jantina": "L|P|C", "kategori": "LT|A|B|C|D|TERBUKA atau gabungan, cth. \"LT,A\"",
    "jenis": "individu|berpasukan|perbarisan", "masa": "08:00", "tarikh": "", "sesi": "Hari Sukan",
    "kuota": 2, "catatan": "", "status": "akan|bersedia|berlangsung|selesai",
    "status_keputusan": "SEMENTARA|RASMI", "dikunci": false, "dihantar": "ISO masa dihantar ke Telegram",
    "keputusan": [ { "kedudukan": 1, "rumah": "HIJAU", "nama": "…", "catatan": "8.9s", "mata": 10, "markah": 182, "rekodBaru": true } ],
    "rekod": { "catatan": "9.1s", "nama": "…", "rumah": "VOLTRA", "tahun": "2026" }
  } ],
  "peraturan": [ { "tajuk": "…", "isi": ["…"] } ],
  "rekod": [ { "acara": "…", "catatan": "12.4s", "nama": "…", "rumah": "", "tahun": "2023",
               "baru": { "catatan": "12.1s", "nama": "…", "rumah": "MERAH" } } ]
}
```

`mata` dikira oleh pelayan daripada `tetapanMata` (perbarisan: `markah`).

`acara[].rekod` = rekod sekolah acara itu (tab REKOD). `rekodBaru: true` pada baris keputusan terbaik yang
memecahkan rekod lama (masa lebih rendah / jarak & tinggi lebih jauh). `rekod[]` (Info) hanya senarai rekod;
`baru` diisi bila juara RASMI memecahkannya. `bonus` pada baris itu = mata bonus rumah (`tetapanMata.bonusRekod`), sudah termasuk dalam `mata`.

**Hanya keputusan RASMI dipaparkan** (keputusan Sir Akmal). Dalam `awam`, acara yang keputusannya masih
SEMENTARA atau DITOLAK dihantar dengan `keputusan: null` tanpa `status_keputusan`, dan `sementara` sentiasa 0.
Jumlah `rumah[].mata` hanya daripada keputusan RASMI. `hadAcara: 0` bermaksud tiada had.
Disimpan 30 saat dalam cache pelayan.
**Jangan** pulangkan senarai murid dalam `awam`.

## GET `?action=galeri`

Senarai gambar dalam folder `GALERI_FOLDER` (cache 2 minit), terbaru dahulu, maksimum 600.

```json
{ "ada": true, "gambar": [ { "id": "<ID fail Drive>", "tajuk": "Larian 100m", "t": 1805000000000 } ] }
```

`ada: false` jika folder belum dipasang. Gambar dipapar melalui
`https://lh3.googleusercontent.com/d/<id>=w<lebar>` (ganti: `https://drive.google.com/thumbnail?id=<id>&sz=w<lebar>`).
Hanya `image/*`; fail dalam Trash atau bernama `_…` diabaikan. Tajuk = Description fail, atau nama fail tanpa sambungan.

## POST `{ action: "kongsiGambar", gambar, nama, tajuk, peranti }`

Ibu bapa hantar satu gambar (`gambar` = data URL JPEG, dikecilkan dalam pelayar; `peranti` = ID rawak telefon
dalam localStorage, untuk had 60 gambar / 10 minit setiap telefon; had semua 600 / 10 minit).
Lalai: disimpan terus dalam `GALERI_FOLDER` (keluar serta-merta). Tiada mesej Telegram setiap gambar:
`ringkasanGaleri_()` (dalam `tiapMinit`) hantar satu ringkasan setiap 15 minit (Script Property `GALERI_TG_MASA`
= masa ringkasan lepas). Jawapan: `{ ok: true, menunggu: false }`.
Jika TETAPAN `SEMAK GAMBAR IBU BAPA` = `YA`: disimpan dalam `GALERI_MENUNGGU`, setiap gambar ke Telegram dengan
butang `GP|<id>` (papar: pindah ke `GALERI_FOLDER`) dan `GB|<id>` (buang: Trash); jawapan `menunggu: true`. `galeri` memulangkan `semak: true|false`.
Ditutup jika TETAPAN `KONGSI GAMBAR IBU BAPA` = `TIDAK` (`galeri` memulangkan `kongsi: false`).
Item galeri boleh ada `oleh` (nama pengirim).

Setiap acara dalam `awam`/`admin` ada `tarikhISO` (`yyyy-MM-dd` dari lajur TARIKH; kosong = hari sukan utama). Web susun ikut tarikh, masa, nombor.

## POST `{ action: "bracket", kod, no, tindakan, … }` (kod admin)

Bracket kalah mati 4 rumah (tab `BRACKET`: NO ACARA · PERLAWANAN · RUMAH A · RUMAH B · SKOR A · SKOR B · STATUS · PEMENANG · CATATAN · DIKEMASKINI).
- `tindakan: "cipta", sf1: [A, B], sf2: [C, D]` — 4 rumah berbeza. God Master jika bracket sudah bermula / keputusan sudah ada.
- `tindakan: "skor", perlawanan: "SF1"|"SF2"|"T3"|"AKHIR", skorA, skorB, status: "akan"|"live"|"tamat", pemenang?, catatan?`
  Seri + tamat perlu `pemenang`. T3 = yang kalah SF1/SF2, AKHIR = pemenang SF1/SF2 (dikira, tidak disimpan).
  Live pertama → status acara `berlangsung`. Akhir & T3 tamat → keputusan 1–4 dihantar seperti `keputusan` (jawapan `keputusanDihantar: true`).
- `tindakan: "padam", godMaster`.
`awam`/`admin`: setiap acara berbracket ada `bracket: { perlawanan: [{kod, a, b, skorA, skorB, status, pemenang, catatan}], kedudukan: [4 rumah]|null, live }`.
`info.guru`: `{ BIRU: [{nama, jawatan}], … }` dari master list tab `RUMAH SUKAN 2027` (cache 10 minit).

## POST `{ action: "buangGambar", kod, id }`

Admin (kod admin) buang satu gambar dari galeri web: fail dalam `GALERI_FOLDER` sahaja → Trash Drive, cache
galeri dibuang. Jawapan `{ ok: true }`.

## GET `?action=cari&q=…`

Minimum 3 huruf. Pulangkan **paling banyak 5** murid.

```json
{ "hasil": [ { "nama": "…", "kelas": "…", "kategori": "A", "jantina": "L", "rumah": "BIRU",
               "acara": [1, 7], "adikBeradik": [ { "nama": "…", "kelas": "…", "kategori": "B", "jantina": "P", "rumah": "MERAH", "acara": [6] } ] } ] }
```

## POST `{ action: "guru", kod, rumah }`

Cari rumah yang password-nya sepadan dengan `kod` (tanpa kira huruf besar/kecil). `rumah` biasanya
kosong (satu pautan untuk semua guru); jika diberi, mesti sepadan. Pulangkan ahli rumah itu sahaja.

```json
{ "rumah": "BIRU", "ahli": [ { "nama": "…", "kelas": "…", "kategori": "A", "jantina": "L", "acara": [1, 7] } ],
  "semak": 3, "sheetUrl": "https://docs.google.com/spreadsheets/d/…/edit" }
```

`acara` hanya mengandungi penyertaan yang sudah **Sah** (nama dikenal pasti dalam master list).
`semak` = bilangan baris dalam Sheet rumah yang belum Sah (kuning/merah). `sheetUrl` membuka Sheet rumah;
guru hanya boleh membukanya jika Sir Akmal sudah berkongsi Sheet itu dengan mereka.

## POST tindakan admin (semua perlu `kod` = `KOD_ADMIN`)

| action | Medan lain | Nota |
|---|---|---|
| `admin` | — | `{ "murid": [ …semua murid, dengan "rumah" dan "acara" ], "data": { …bentuk awam, tetapi penuh } }` |
| `statusAcara` | `no`, `status` | `bersedia` (panggil peserta ke khemah; amaran telefon kepada ibu bapa dan guru rumah yang ada peserta; boleh lebih daripada satu), `berlangsung` (yang lain automatik berhenti), `akan` (batal sedia) |
| `keputusan` | `no`, `keputusan[]`, `godMaster` | Kali pertama: SEMENTARA → Telegram (Lulus/Gagal, auto RASMI 30 minit). DITOLAK: hantar semula tanpa `godMaster` → SEMENTARA semula + Telegram baharu. Pinda selain itu: perlu `godMaster` (terus RASMI) |
| `padamKeputusan` | `no`, `godMaster` | Perlu `godMaster`. Buang semua baris keputusan acara itu, status kembali `akan`, mata dikira semula; Telegram dimaklumkan |
| `perbarisan` | `godMaster`, `markah{BIRU..}` | Perlu `godMaster` |
| `kodLihat` | — | `{ "password": { "BIRU": "…", … } }` password 4 rumah sahaja (bukan undian/admin/God Master); dicatat dalam LOG |
| `kodEmel` | `rumah`, `emel` | Emel password rumah itu (dibaca di pelayan) kepada satu alamat; had 30 setiap 10 minit; dicatat dalam LOG |
| `tetapanMata` | `godMaster`, `tetapan{}` | Perlu `godMaster`; kira semula semua |

`data` dalam jawapan `admin` sama seperti `awam` tetapi termasuk keputusan SEMENTARA (`status_keputusan:
"SEMENTARA"`, `dihantar`) dan DITOLAK (`dikunci: true`; Sir Akmal tekan **Gagal**), dan `sementara` = bilangan
keputusan menunggu kelulusan. Jumlah mata tetap RASMI sahaja.

Setiap tindakan sensitif dicatat dalam tab LOG (siapa, apa, bila). Kod admin atau God Master yang salah
dilambatkan 1.2 saat.

## Amaran ibu bapa (pilihan, Web Push)

Ibu bapa yang mahu boleh hidupkan amaran dan pilih nama anak. Bila admin menanda acara `bersedia`,
telefon yang mengikut murid dalam acara itu menerima push **tanpa kandungan**. Service worker (`sw.js`)
kemudian bertanya mesejnya sendiri. Yang tidak hidupkan amaran tetap nampak kad "Sila bersedia".

| Tindakan | Badan / parameter | Hasil |
|---|---|---|
| data awam `amaran` | — | `{ "kunci": "<VAPID_PUBLIC>" }` atau `null` (amaran belum disediakan: butang disembunyikan) |
| POST `langgan` | `sub: { endpoint }`, `anak: [{ nama, kelas }]` (≤ 6) | `{ ok, anak: [nama…] }`; disimpan dalam tab LANGGANAN AMARAN |
| POST `langgan` (guru) | `jenis: 'guru'`, `sub: { endpoint }`, `kod` (password rumah) | `{ ok, rumah }`; entri `GURU|RUMAH` digabung dengan anak pada telefon sama |
| POST `hentiLanggan` | `endpoint`, `jenis` (`anak` / `guru` / kosong = semua) | `{ ok }`; hanya bahagian itu dibuang |
| POST `ujiAmaran` | `endpoint` | `{ ok }`; hantar satu amaran ujian ke telefon itu sahaja (had 5 setiap 10 minit) |
| GET `?action=notis&e=<endpoint>` | — | `{ notis: [{ tajuk, isi, tag, no, url, t }] }` (disediakan semasa amaran dihantar, 20 minit; hanya yang < 3 minit, atau yang terakhir). `url` membuka popup `#sedia-N` |
| POST `statusAcara` (`bersedia`) | — | `{ ok, amaran: <bilangan telefon> }` |

Sebaik amaran dihidupkan, web terus menghantar **amaran ujian** dan bertanya "Adakah telefon anda berbunyi?".
Jika tidak, web tunjuk langkah membaiki (mod senyap, kebenaran notifikasi, penjimat bateri) dan butang uji semula.
Butang **Uji bunyi** kekal dalam tetingkap amaran.

Langganan yang tamat (jawapan 404/410 daripada pelayan push) dibuang automatik.

## Telegram (bukan API web)

Skrip menyemak bot setiap minit (polling, tiada webhook), jadi butang **Lulus/Gagal** mengambil masa
sehingga ~1 minit. Hanya mesej dalam `TELEGRAM_CHAT_ID` (dan chat peribadi Sir) diterima; Lulus/Gagal hanya akaun
`TELEGRAM_SIR_ID`; `/sedia` dan `/mula` hanya Sir dan `TELEGRAM_AJK`; `/saya` memberi ID akaun. Dalam group, `/arahan@NamaBot`
diterima dan perbualan biasa diabaikan. Arahan bot: `/sedia <no…>` (status `bersedia` + amaran ibu bapa, sama seperti butang Sedia; maksimum 6 acara),
`/mula <no>` (status `berlangsung`; satu acara sahaja), `/sedia` tanpa nombor (senarai acara seterusnya), `/markah`, `/status`.
Acara `selesai` tidak diubah melalui Telegram; acara yang sudah `bersedia` tidak menghantar amaran semula.
Mesej lama (keputusan sudah dipinda) tidak lagi berkesan.

## Sijil pencapaian
Status: `MENUNGGU PENYELARAS` → `MENUNGGU PRINCIPAL` → `DIRILIS`; `DITOLAK`; `BATAL`.

- `GET ?action=sijil&s=<token>` (umum): `{sah:true, sijil, pelulus}` atau `{sah:false, sebab:'tiada'|'batal'|'belum'}`.
- `GET ?action=cari`: setiap murid ada `sijil: [{t, no, kedudukan}]` (yang DIRILIS sahaja).
- `POST lulusMasuk {peranan, kata}` / `lulusAktif {peranan, kodSekali, kata}` → `{sesi}` (6 jam). `peranan`: `PENYELARAS` | `PRINCIPAL`.
- `POST lulusData {sesi}`, `lulusTtd {sesi, ttd, nama}`, `lulusPutus {sesi, tindakan:'LULUS'|'TOLAK', t:[token], sebab}`. Sesi tamat → ralat `SESI_TAMAT`.
- `POST sijilFail {sesi | kod, t, pdf}` (pdf = base64): simpan sijil DIRILIS ke Drive ikut kelas. `lulusData.simpan` / `sijilAdmin.sijil[].drive === false` = belum disimpan.
- Olahragawan (sulit): `kod` admin: `tokohAdmin`, `tokohPilih {kata, pilih:{L,P}, ttd}`, `tokohNotis {kumpulan, ulang}`, `tokohBatal {kumpulan, godMaster}`; sesi Penyelaras Sukan: `tokohPutus {sesi, tindakan, pilih:{kumpulan: pilihPada}, ttd | sebab}`.
- `POST` dengan `kod` admin: `sijilAdmin`, `sijilJana {no}`; tambah `godMaster`: `sijilTetap {tarikh}`, `lulusKod {peranan}` → kod sekali guna (dipapar sekali).
- `POST` dengan `kod` admin: `sijilKoko {t}` (`t` = token sijil, atau `semua`) → hantar semula sijil GAGAL / DITOLAK ke sistem Kokurikulum (DITOLAK dapat rujukan baharu `-v2`). `sijilAdmin.sijil[].koko = {status, sebab, rujukan}` bila SUKAN_RAHSIA ada; `sijilAdmin.kokoPerlu` = rekod yang perlu ditolak coordinator.
- Ke sistem Koko (pelayan sahaja, `hantarKoko_`): `POST <URL Koko> {aksi:'sijilSukan', data:{rahsia, mod:'hantar'|'status'|'batal', …}}`. Status dalam tab HANTAR KOKURIKULUM: BELUM, HANTAR SEMULA, MENUNGGU, LULUS, DITOLAK, GAGAL, BATAL, PERLU BATAL, LAMA.
- `POST` dengan `kod` admin: `lulusEmel {peranan, kodSekali, emel}` → emel kod yang masih sah kepada pelulus; alamat diingat dalam Script Properties `SIJIL_EMEL`.
