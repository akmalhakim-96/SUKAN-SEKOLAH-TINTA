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
| `TELEGRAM_TOKEN` | Token bot peribadi Sir Akmal (daripada BotFather) |
| `TELEGRAM_CHAT_ID` | Diisi automatik oleh `ujiTelegram()`; hanya akaun ini boleh tekan Lulus/Gagal |
| `MASTER_ID` | ID master list "RUMAH SUKAN 2027" (baca sahaja) |
| `SHEET_BIRU`, `SHEET_KUNING`, `SHEET_MERAH`, `SHEET_HIJAU` | ID Sheet rumah |
| `ADMIN_ID` | Diisi automatik oleh `pasang()` |

Kunci lain (`TG_OFFSET`, `TG_MSG_<no>`, `LENGKAP_<no>`, `ADA_SEMENTARA`, `SEMAK_MULA`, `TERAKHIR_SEMAK`) diurus oleh skrip.

## GET `?action=awam`

```json
{
  "dikemaskini": "2027-03-14T02:43:00Z",
  "info": { "tarikh": "…", "masa": "…", "lokasi": "…", "petaUrl": "https://…",
            "pakaian": { "BIRU": "…", "KUNING": "…", "MERAH": "…", "HIJAU": "…" }, "nota": ["…"] },
  "tetapanMata": { "individu": [10,7,5,3], "berpasukan": [20,14,10,6], "perbarisanPenuh": 200, "hadAcara": 3 },
  "rumah": [ { "id": "BIRU", "mata": 237, "kedudukan": 1 } ],
  "sementara": 1,
  "acara": [ {
    "no": 1, "nama": "50M", "jantina": "L|P|C", "kategori": "LT|A|B|C|D|TERBUKA atau gabungan, cth. \"LT,A\"",
    "jenis": "individu|berpasukan|perbarisan", "masa": "08:00", "tarikh": "", "sesi": "Hari Sukan",
    "kuota": 2, "catatan": "", "status": "akan|bersedia|berlangsung|selesai",
    "status_keputusan": "SEMENTARA|RASMI", "dikunci": false, "dihantar": "ISO masa dihantar ke Telegram",
    "keputusan": [ { "kedudukan": 1, "rumah": "HIJAU", "nama": "…", "catatan": "8.9s", "mata": 10, "markah": 182 } ]
  } ],
  "peraturan": [ { "tajuk": "…", "isi": ["…"] } ],
  "rekod": [ { "acara": "…", "catatan": "12.4s", "nama": "…", "rumah": "", "tahun": "2023",
               "baru": { "catatan": "12.1s", "nama": "…", "rumah": "MERAH" } } ]
}
```

`mata` dikira oleh pelayan daripada `tetapanMata` (perbarisan: `markah`).

**Hanya keputusan RASMI dipaparkan** (keputusan Sir Akmal). Dalam `awam`, acara yang keputusannya masih
SEMENTARA atau DITOLAK dihantar dengan `keputusan: null` tanpa `status_keputusan`, dan `sementara` sentiasa 0.
Jumlah `rumah[].mata` hanya daripada keputusan RASMI. `hadAcara: 0` bermaksud tiada had.
Disimpan 30 saat dalam cache pelayan.
**Jangan** pulangkan senarai murid dalam `awam`.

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
| `statusAcara` | `no`, `status` | `bersedia` (panggil peserta ke kemah; boleh lebih daripada satu), `berlangsung` (yang lain automatik berhenti), `akan` (batal sedia) |
| `keputusan` | `no`, `keputusan[]`, `godMaster` | Kali pertama: SEMENTARA → Telegram (Lulus/Gagal, auto RASMI 30 minit). Pinda: perlu `godMaster` |
| `perbarisan` | `godMaster`, `markah{BIRU..}` | Perlu `godMaster` |
| `tetapanMata` | `godMaster`, `tetapan{}` | Perlu `godMaster`; kira semula semua |

`data` dalam jawapan `admin` sama seperti `awam` tetapi termasuk keputusan SEMENTARA (`status_keputusan:
"SEMENTARA"`, `dihantar`) dan DITOLAK (`dikunci: true`; Sir Akmal tekan **Gagal**), dan `sementara` = bilangan
keputusan menunggu kelulusan. Jumlah mata tetap RASMI sahaja.

Setiap tindakan sensitif dicatat dalam tab LOG (siapa, apa, bila). Kod admin atau God Master yang salah
dilambatkan 1.2 saat.

## Telegram (bukan API web)

Skrip menyemak bot setiap minit (polling, tiada webhook), jadi butang **Lulus/Gagal** mengambil masa
sehingga ~1 minit. Hanya akaun `TELEGRAM_CHAT_ID` diterima. Arahan bot: `/markah`, `/status`.
Mesej lama (keputusan sudah dipinda) tidak lagi berkesan.
