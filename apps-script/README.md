# Apps Script · cara pasang

Kod: [`Kod.gs`](Kod.gs) (satu fail). Ia dipasang dalam **Sheet Admin** dan menjalankan semua kerja di belakang:

- semak nama yang guru taip dalam Sheet rumah (serta-merta, dan setiap 15 minit);
- isi tab SEMUA PESERTA, SEMAKAN PENYERTAAN dan LOG PERTUKARAN;
- salin SENARAI ACARA ke Sheet rumah (tab acara baharu dicipta sendiri);
- web ibu bapa, guru dan admin (Web App);
- Telegram: Lulus/Gagal keputusan, auto RASMI selepas 30 minit, backup borang PDF dan laporan harian 7 pagi.

> **Repo ini awam.** Password, kod, token dan ID Sheet hanya dimasukkan dalam **Script Properties**
> (langkah 3), bukan dalam kod atau fail ini.

---

## 1. Tampal kod

1. Buka **Sheet Admin** (folder *Hari Sukan 2027* dalam Google Drive).
2. Menu **Sambungan › Apps Script** (*Extensions › Apps Script*).
3. Namakan projek: `Hari Sukan 2027`.
4. Dalam fail `Code.gs`, padam semua isi, kemudian tampal **seluruh** isi `Kod.gs`.
5. Tekan ikon simpan (💾).

## 2. Bot Telegram

1. Dalam Telegram, cari **@BotFather** › hantar `/newbot` › beri nama (cth. *Hari Sukan Tinta*) dan
   username yang berakhir dengan `bot`.
2. BotFather memberi **token** (panjang, ada tanda `:`). Simpan untuk langkah 3.
3. Buka bot baharu itu dan tekan **Start**.

Jangan kongsi token atau username bot. Bot hanya menerima arahan daripada akaun Sir Akmal.

## 3. Script Properties

Dalam Apps Script: ikon gear **Tetapan projek** (*Project Settings*) › bawah sekali **Script Properties**
› **Tambah sifat skrip** (*Add script property*). Masukkan satu demi satu:

| Sifat (property) | Nilai |
|---|---|
| `KOD_BIRU` | Password guru Rumah Biru |
| `KOD_KUNING` | Password guru Rumah Kuning |
| `KOD_MERAH` | Password guru Rumah Merah |
| `KOD_HIJAU` | Password guru Rumah Hijau |
| `KOD_ADMIN` | Kod admin (untuk web admin) |
| `GOD_MASTER` | Password God Master, dipegang Sir Akmal seorang sahaja (huruf besar/kecil mesti tepat) |
| `MASTER_ID` | ID Sheet master list *RUMAH SUKAN 2027* |
| `SHEET_BIRU` | ID Sheet Rumah Biru |
| `SHEET_KUNING` | ID Sheet Rumah Kuning |
| `SHEET_MERAH` | ID Sheet Rumah Merah |
| `SHEET_HIJAU` | ID Sheet Rumah Hijau |
| `TELEGRAM_TOKEN` | Token daripada BotFather |

**ID Sheet** ialah bahagian pautan antara `/d/` dan `/edit`:
`https://docs.google.com/spreadsheets/d/`**`ID_DI_SINI`**`/edit`

Password rumah dibanding tanpa kira huruf besar/kecil, dan mesti berbeza bagi setiap rumah.
`ADMIN_ID` dan `TELEGRAM_CHAT_ID` diisi sendiri oleh sistem.

Tekan **Simpan sifat skrip** (*Save script properties*).

## 4. Pasang

1. Kembali ke editor (ikon `< >`). Di bar atas, pilih fungsi **`pasang`** › tekan **Jalankan** (*Run*).
2. Kali pertama, Google meminta kebenaran: **Semak kebenaran** › pilih akaun Sir ›
   **Lanjutan** (*Advanced*) › **Pergi ke Hari Sukan 2027 (tidak selamat)** › **Benarkan** (*Allow*).
   Amaran "tidak selamat" muncul kerana skrip ini milik Sir sendiri dan bukan daripada kedai Google.
3. Tunggu sehingga selesai (kali pertama boleh ambil 1–2 minit). Ia akan:
   - menyemak Script Properties;
   - mencipta trigger (setiap minit, setiap 15 minit, harian 7 pagi, dan semakan serta-merta untuk 4 Sheet rumah);
   - menjalankan semakan nama pertama;
   - menyediakan **amaran ibu bapa** (kunci disimpan sendiri dalam Script Properties, tab LANGGANAN AMARAN dicipta).

Jika ada ralat "Script Properties belum lengkap", isi sifat yang disebut dan jalankan `pasang` semula.

## 5. Sambung Telegram

Pastikan Sir sudah tekan **Start** pada bot (langkah 2), kemudian terus pilih fungsi **`ujiTelegram`** › **Jalankan**.
Sir akan menerima mesej "Bot Hari Sukan 2027 bersambung". Arahan bot (juga dalam menu `/` Telegram):
`/sedia 12` (panggil peserta; boleh `/sedia 12 13`), `/mula 12` (sedang berlangsung), `/sedia` sahaja (senarai acara seterusnya), `/markah`, `/status`.

Jalankan `ujiTelegram` segera selepas menekan Start: sistem menyimpan akaun yang terakhir menghantar mesej kepada bot.

## 6. Web App (sambung web ke Sheet)

1. **Deploy › New deployment** › ikon gear › **Web app**.
2. *Description*: `Hari Sukan 2027`. *Execute as*: **Me**. *Who has access*: **Anyone**.
3. **Deploy** › salin **Web app URL** (berakhir `/exec`).
4. Hantar URL itu kepada Claude (atau letak dalam `assets/js/config.js` › `API_URL`). Web akan berhenti
   menggunakan data contoh.

URL ini tidak mendedahkan data murid: tanpa password, ia hanya memberi papan markah, jadual dan carian nama
(3 huruf ke atas, paling banyak 5 hasil).

## 7. Kongsi Sheet rumah

Kongsi setiap Sheet rumah (butang **Kongsi**) dengan guru rumah itu sahaja, sebagai **Editor**.
Guru hanya boleh menaip dalam lajur NAMA, KELAS dan LULUS; selebihnya dikunci.
Jangan kongsi Sheet Admin atau master list dengan guru.

---

## Menu dalam Sheet Admin

Selepas pasang, buka semula Sheet Admin. Menu **Hari Sukan** muncul:

| Menu | Guna |
|---|---|
| Semak nama sekarang | Semak semua Sheet rumah tanpa menunggu 15 minit |
| Selaraskan senarai acara ke Sheet rumah | Selepas mengubah SENARAI ACARA (tambah/ubah acara) |
| Sambung / uji Telegram | Sama seperti `ujiTelegram` |
| Pasang (atau pasang semula) | Selepas menukar Script Properties |

## Selepas kod dikemas kini

1. Tampal `Kod.gs` baharu (langkah 1) dan simpan.
2. **Deploy › Manage deployments** › ikon pensel › *Version*: **New version** › **Deploy**.
   URL `/exec` kekal sama.
3. Jika diberitahu, jalankan `pasang` semula.

## Cara sistem berfungsi (ringkas)

**Sila bersedia & amaran ibu bapa.** Admin tekan **Sedia** pada acara (atau Sir hantar `/sedia 12` di Telegram; tindak balas dalam ~1 minit) › semua paparan tunjuk kad kuning
"Sila bersedia" (guru nampak nama murid rumahnya). Ibu bapa yang **memilih** untuk hidupkan amaran
(butang loceng di web, pilih nama anak) menerima notifikasi telefon walaupun app tidak dibuka.
iPhone: perlu *Add to Home Screen* dahulu (iOS 16.4 ke atas). Telefon dalam mod senyap tidak berbunyi.
Selepas hidupkan, telefon terus menerima **amaran ujian** dan ibu bapa ditanya sama ada telefon berbunyi
(jika tidak, langkah membaiki dipaparkan). Butang **Uji bunyi** boleh ditekan bila-bila masa.
Senarai telefon yang melanggan ada dalam tab LANGGANAN AMARAN (Sheet Admin).

**Nama murid.** Guru taip nama dan kelas. Sistem cari dalam master list (rumah 2027 guru itu):

| STATUS | Maksud |
|---|---|
| Sah | Nama tepat |
| Dibetulkan daripada "…" | Ejaan dibetulkan (kelas sama, yakin ≥ 90%) |
| Semak cadangan / Semak: lebih daripada seorang… | Kuning: semak CADANGAN NAMA, tanda LULUS jika betul |
| Rumah lain / Tiada dalam senarai / Tidak layak / Melebihi had | Merah: perlu dibetulkan oleh guru |

Setiap pembetulan dicatat dalam LOG PERTUKARAN. Semakan 15 minit dilangkau jika tiada Sheet berubah
(menjimatkan kuota harian Google), tetapi berjalan sekurang-kurangnya setiap 3 jam.

**Keputusan.** Admin hantar di web › SEMENTARA › mesej Telegram dengan butang **Lulus** / **Gagal**
(sistem membaca butang setiap minit). Tiada tindakan 30 minit › auto RASMI. Gagal › DITOLAK (tidak dikira)
dan keputusan perlu dipinda dengan password God Master. Pindaan God Master terus RASMI.
Ibu bapa dan guru hanya nampak keputusan dan mata **RASMI**; admin nampak semua.

**Penyertaan.** Tiada had maksimum acara (TETAPAN › HAD ACARA = 0). Setiap murid wajib masuk sekurang-kurangnya
1 acara: bilangan murid yang belum ada acara dipaparkan dalam PANDUAN setiap Sheet rumah, web guru,
SEMAKAN PENYERTAAN dan laporan Telegram harian.

**Backup.** Apabila satu acara cukup kuota bagi keempat-empat rumah, borang PDF dihantar ke Telegram.
Jika nama diubah selepas itu, amaran dan borang terkini dihantar.
