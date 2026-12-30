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

### Kemas kini kod selepas ini (tanpa salin-tampal)

Tiada persediaan khas. Kod yang ditampal dalam editor menjadi **kod asas**. Setiap 10 minit ia membaca `Kod.gs` dari cabang
`claude/new-session-n5uesf`; jika `KOD_VERSI` lebih baharu, kod itu diuji dengan data sebenar (baca sahaja), disimpan dalam
Script Properties (`KOD_ISI…`) dan terus digunakan oleh Web App, trigger dan menu. Group Telegram dimaklumkan.

- Ditangguh semasa ada acara berlangsung. Kod yang gagal ujian tidak dipasang; kod tersimpan yang rosak diabaikan dan kod asas digunakan.
- Cara segera: `/kemaskini` di Telegram, atau menu Sheet **Hari Sukan › Kemas kini kod dari GitHub**.
- Semak versi yang live: `/exec?action=awam` › `kodVersi`.
- Editor Apps Script kekal menunjukkan kod asas. Tampal semula (dan *New version*) hanya jika Telegram menyatakan kod "perlu ditampal":
  ada kebenaran, trigger atau menu baharu (`KOD_ASAS_MIN`).
- Apps Script API tidak digunakan (Google tidak membenarkannya dalam projek biasa).

## 2. Bot Telegram

1. Dalam Telegram, cari **@BotFather** › hantar `/newbot` › beri nama (cth. *Hari Sukan Tinta*) dan
   username yang berakhir dengan `bot`.
2. BotFather memberi **token** (panjang, ada tanda `:`). Simpan untuk langkah 3.
3. **Group urus setia** (keputusan Sir: semua mesej masuk ke group):
   - Buat group Telegram (cth. *Urus Setia Hari Sukan*) dan masukkan AJK.
   - Tambah bot ke dalam group itu (*Add member* › cari nama bot).
   - Sir sendiri hantar `/start@usernamebot` dalam group itu (ganti dengan username bot). Jangan biar orang lain hantar arahan kepada bot sebelum langkah 5.

   Jika bot tidak membalas arahan dalam group, taip arahan dengan nama bot, contoh `/sedia@usernamebot 12`,
   atau pilih arahan daripada menu `/` (Telegram menambah nama bot sendiri).

Jangan kongsi token bot dengan sesiapa. Bot hanya melayan group itu (dan chat peribadi Sir); group atau orang lain diabaikan.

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
| `KOD_UNDIAN` | Password undian bracket untuk Penyelaras Sukan (tab Undian di web admin). Huruf besar/kecil mesti tepat. Boleh juga ditetapkan melalui menu Sheet *Tetapkan password undian bracket* |
| `TELEGRAM_AJK` | Pilihan: ID Telegram AJK yang boleh guna `/sedia` dan `/mula`, dipisah koma (cth. `11111111, 22222222`). Boleh diisi kemudian |
| `SUKAN_RAHSIA` | Pilihan: kunci sistem Kokurikulum. Jana dengan `pasangSukan()` dalam Apps Script **sistem Koko**, salin nilainya ke sini. Bila ada, sijil dirilis dihantar ke sistem Koko untuk kelulusan coordinator kokurikulum (lihat bawah). Jangan tampal di mana-mana tempat lain |
| `KOKO_URL` | Pilihan: URL Web App sistem Koko (`…/exec`) jika deployment Koko bertukar. Kosong = URL dalam kod |

**ID Sheet** ialah bahagian pautan antara `/d/` dan `/edit`:
`https://docs.google.com/spreadsheets/d/`**`ID_DI_SINI`**`/edit`

Password rumah dibanding tanpa kira huruf besar/kecil, dan mesti berbeza bagi setiap rumah.
`ADMIN_ID`, `TELEGRAM_CHAT_ID` dan `TELEGRAM_SIR_ID` diisi sendiri oleh sistem.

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

Pastikan Sir sudah hantar `/start` dalam group (langkah 2), kemudian terus pilih fungsi **`ujiTelegram`** › **Jalankan**.
Group akan menerima mesej "Bot Hari Sukan 2027 bersambung". Sistem menyimpan group itu (`TELEGRAM_CHAT_ID`)
dan akaun yang menghantar `/start` sebagai akaun Sir (`TELEGRAM_SIR_ID`). Jalankan `ujiTelegram` segera selepas `/start`.

**Siapa boleh buat apa**

| | Sir | AJK berdaftar | Ahli group lain |
|---|---|---|---|
| Nampak keputusan, backup borang, laporan | ✓ | ✓ | ✓ |
| Butang **Lulus / Gagal** | ✓ | ✗ | ✗ |
| `/sedia 12`, `/mula 12` | ✓ | ✓ | ✗ |
| `/markah`, `/status`, `/saya` | ✓ | ✓ | ✓ |

**Daftar AJK:** AJK taip `/saya` dalam group › bot balas ID mereka › Sir masukkan ID itu dalam
Script Properties `TELEGRAM_AJK` (dipisah koma). Berkuat kuasa serta-merta, tiada deploy semula.
Untuk membuang AJK, padam ID mereka daripada senarai itu.

Arahan bot (juga dalam menu `/` Telegram): `/sedia 12` (panggil peserta; boleh `/sedia 12 13`),
`/mula 12` (sedang berlangsung), `/sedia` sahaja (senarai acara seterusnya), `/markah`, `/status`, `/saya`.
Sir juga boleh menghantar arahan dalam chat peribadi dengan bot. Perbualan biasa dalam group diabaikan oleh bot.

Mahu tukar ke group lain? Padam `TELEGRAM_CHAT_ID` dalam Script Properties, hantar `/start` dalam group baharu, jalankan `ujiTelegram`.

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

## Sedia automatik

Bila acara ditanda **Mula** (web admin atau Telegram `/mula 12`), acara **seterusnya dalam jadual**
(ikut lajur MASA, kemudian nombor acara, hari yang sama) terus ditanda **bersedia**: kad "Sila bersedia"
dipaparkan dan amaran dihantar kepada ibu bapa & guru yang melanggan. Group Telegram dimaklumkan.

Untuk panggil lebih awal (cth. 2 acara ke depan), tambah baris dalam tab **TETAPAN**:
`AUTO SEDIA (ACARA)` = `2`. Nilai `0` menutup ciri ini. Tanpa baris ini, lalai = 1.

## Galeri foto (folder Google Drive)

Gambar yang dimuat naik ke folder Drive **Galeri Sukan 2027** keluar sendiri di web ibu bapa
(tab **Galeri**, kad di laman utama, dan selingan skrin penuh setiap 90 saat dalam paparan TV).

1. Jalankan **`pasangGaleri`** sekali (editor: pilih fungsi › Run, atau menu **Hari Sukan › Galeri foto**).
   Folder dicipta di sebelah Sheet Admin, dikongsi *Anyone with the link · Viewer* (perlu supaya
   gambar boleh dipapar), dan ID-nya disimpan dalam Script Properties `GALERI_FOLDER`.
   Pautan folder dipaparkan; simpan atau kongsi kepada guru yang mahu membantu (Share › Editor).
2. Muat naik gambar (telefon: app Google Drive › **+** › Upload). Gambar baharu keluar dalam masa 2 minit.
   Susunan: terbaru dahulu.
3. **Tajuk gambar**: isi *Description* fail di Drive (cth. `Larian 100m Kat. C`), atau namakan fail
   (`Larian_100m.jpg` → "Larian 100m"). Nama automatik kamera (`IMG_1234`, `PXL_…`, `WhatsApp Image…`) tiada tajuk.
4. **Sembunyi gambar**: buang ke Trash, atau tukar nama supaya bermula dengan `_`.

Gambar potret dan landskap disusun sendiri: yang sepadan dengan skrin dipapar penuh (zum perlahan),
yang tidak sepadan dipapar penuh di tengah atas latar kabur gambar yang sama (tiada jalur hitam, tiada
kepala terpotong), dan dua gambar potret berturut-turut dipapar berpasangan di skrin lebar.
Hanya gambar (JPG, PNG, HEIC, WebP); video tidak dipaparkan.

### Ibu bapa hantar gambar

Dalam tab Galeri ada butang **Kongsi gambar anda**. Ibu bapa pilih hingga 5 gambar (dikecilkan dalam
telefon, maks 1920px), isi nama dan keterangan jika mahu, dan tanda setuju gambar dipapar kepada umum.

1. **Lalai: terus masuk galeri** (keputusan Sir Akmal). Gambar disimpan terus dalam folder galeri dan
   keluar di web dan TV serta-merta.
2. **Telegram tidak dibanjiri**: tiada mesej untuk setiap gambar. Setiap 15 minit (dalam `tiapMinit`)
   group menerima SATU ringkasan, contoh "📷 37 gambar baharu daripada ibu bapa dalam galeri", bersama
   pautan web admin. Tiada gambar baharu → tiada mesej.
3. **Buang gambar tidak sesuai**: web admin › tab **Galeri** (`/admin#galeri`). Grid semua gambar, terbaru
   di atas; tekan 🗑 dua kali → fail ke Trash Drive (boleh dipulihkan), hilang dari web serta-merta.
   Boleh juga buang terus dari folder galeri di Drive.
4. **Had** (supaya ratusan ibu bapa boleh hantar serentak tetapi tidak disalah guna): 600 gambar setiap
   10 minit untuk semua, 60 setiap telefon. Galeri memaparkan 600 gambar terbaharu.
5. Mahu semak dahulu? Tab **TETAPAN** › `SEMAK GAMBAR IBU BAPA` = `YA`. Gambar masuk folder
   **Galeri Sukan 2027 · Menunggu semakan** (bukan awam), dan setiap gambar dihantar ke Telegram dengan
   butang **✅ Papar** / **🗑 Buang** (Sir + AJK). Sesuai hanya jika gambar sedikit.

Paparan TV (`#tv`) menunjukkan **kod QR** di kepala dan semasa selingan galeri. Ibu bapa imbas dengan
kamera telefon → `sport.sekolahtinta.my/#kongsi` → borang kongsi gambar terus terbuka.
Pautan yang sama boleh dikongsi di WhatsApp atau dicetak.

Tutup ciri ini: tab **TETAPAN** › tambah baris `KONGSI GAMBAR IBU BAPA` = `TIDAK` (butang hilang dari web).
Had: 80 gambar setiap 10 minit (dan 150 gambar menunggu semakan jika semakan dihidupkan).

Jika akaun sekolah menghalang perkongsian ke luar, `pasangGaleri` memberi amaran. Pilihan: guna folder
dalam akaun Gmail peribadi (Share › Anyone with the link · Viewer, dan kongsi kepada akaun pemilik skrip
sebagai Editor), kemudian letak ID folder itu dalam Script Properties `GALERI_FOLDER` dan jalankan `pasangGaleri` semula.

## Bracket kalah mati (pra-acara)

Ganti Challonge: web admin › tab **Bracket**.
1. Pilih acara (mesti ada dalam SENARAI ACARA; letak SESI = `Pra-acara` supaya ia di atas senarai).
2. Pilih pasangan separuh akhir (atau 🎲 Undi rawak) → **Simpan bracket**. Tab **BRACKET** dicipta sendiri dalam Sheet Admin.
3. Bila perlawanan bermula tekan **▶ Mula (LIVE)**, kemudian tekan + / − untuk skor (disimpan sendiri).
   Ibu bapa, guru dan TV nampak skor LIVE (dikemas kini setiap 15 saat).
4. **Tamat perlawanan**. Skor seri → pilih pemenang (cth. penalti) dan tulis catatan "Penalti 4-3".
   Pemenang ke Akhir, yang kalah ke Penentuan tempat ketiga secara automatik.
5. Bila Akhir dan Tempat ketiga tamat → keputusan Tempat 1–4 terus dihantar (SEMENTARA → Telegram Sir Lulus/Gagal → auto RASMI),
   mata berpasukan dikira seperti biasa. Group Telegram juga dapat mesej setiap perlawanan tamat.
6. Ubah skor selepas keputusan dihantar, tukar separuh akhir selepas perlawanan seterusnya bermula, atau padam bracket → perlu God Master.
   Jika Sir tekan Gagal, admin betulkan skor tanpa God Master dan keputusan dihantar semula.

## Undian bracket semasa mesyuarat

Untuk Penyelaras Sukan sahaja (password `KOD_UNDIAN`).
1. Buka paparan TV di skrin mesyuarat: [sport.sekolahtinta.my/#tv](https://sport.sekolahtinta.my/#tv) (atau admin › Ringkasan › **Buka paparan TV**), tekan **Skrin penuh**.
2. Di telefon: web admin › tab **Undian** › masukkan password undian.
3. Tekan **🎲 Mod undian mesyuarat**: TV beralih sendiri (dalam ~3 saat) ke senarai semua bracket.
4. Semua rumah cabut undi serentak → tekan rumah ikut slot (SA1 A, SA1 B, SA2 A; slot ke-4 terisi sendiri) →
   **✅ Simpan & papar di TV**. TV mendedahkan kedua-dua separuh akhir, kemudian bracket disimpan (tab BRACKET).
5. Tersilap → **Kosongkan** (sebelum simpan) atau **↶ Batal undian acara ini** (selagi bracket belum bermula).
   **📄 PDF semua cabutan**: satu PDF landskap, halaman ringkasan + satu helai setiap acara untuk pengadil isi markah.
6. Selesai → tekan **📊 Papan markah**: TV kembali ke papan markah.

Senarai acara lalai ialah acara *berpasukan* dengan sesi pra-acara; tekan **Ubah senarai acara** untuk menambah/membuang.

**Jumlah cabutan** = bilangan acara bracket + 2. Selepas semua bracket: **⛺ Tapak khemah rumah** (khemah 1–4), kemudian
paling akhir **🏃 Lorong balapan** (lorong 1–4; lorong 5–8 ikut susunan sama: rumah di lorong 1 juga lorong 5, dan
seterusnya). Cara sama: tekan 3 rumah, yang ke-4 automatik, **Simpan & papar di TV**. Keputusan keluar di Info ibu bapa,
web guru dan halaman 1 PDF. **↶ Batal cabutan ini** untuk ulang.

## Jawatankuasa Hari Sukan

Dibaca live dari master list, tab "RUMAH SUKAN 2027", blok bertajuk **COMMITTEE 2027** (atau JAWATANKUASA):
baris bawahnya NO | NAMA | JAWATAN, kemudian senarai sehingga baris kosong. Orang pertama dipapar sebagai ketua.
Jawatan berganda pisahkan dengan `/` (cth. `Setiausaha/Hakim olahraga`). Keluar di web ibu bapa (Info), guru dan
admin (Ringkasan) dalam masa 10 minit selepas Sheet dikemas kini.

## Guru rumah sukan

Dibaca terus dari master list, tab yang namanya mengandungi **RUMAH SUKAN 2027** (blok BIRU / MERAH / HIJAU / KUNING dengan tajuk NO · NAMA · JAWATAN).
Ketua diambil dari blok **RUMAH | KETUA**; jika tiada, dari JAWATAN yang bermula `KETUA`. Web guru papar guru rumah sendiri berserta tugas.
Dipapar kepada umum di tab **Info** dan dalam butiran setiap rumah. Tambah/buang guru di Sheet itu; web dikemas kini dalam 10 minit.
Blok COMMITTEE tidak dipapar.

## Rekod sekolah (tab REKOD)

Lajur dibaca ikut tajuk: NO ACARA (boleh kosong), ACARA, JANTINA, KATEGORI, REKOD, NAMA, RUMAH, TAHUN,
LEBIH BAIK (RENDAH/TINGGI). NO ACARA kosong → sistem padankan sendiri ikut nama acara + jantina + kategori
dalam SENARAI ACARA (cth. "LOMPAT JAUH", L, C). Masa: `12.42s` atau `1:09.00`; jarak `3.74m`; lompat tinggi `120 cm`
(admin boleh taip `1.25` atau `125`, kedua-duanya dibanding betul). Rekod 2026 sudah dimasukkan.

Bila keputusan memecahkan rekod: lencana **🏅 Rekod baharu sekolah** di keputusan (ibu bapa, guru, TV, admin),
rekod lama dicoret, dan mesej Telegram kepada Sir ada baris "PECAH REKOD SEKOLAH". Info › Rekod sekolah
menunjukkan rekod baharu selepas keputusan RASMI. Selepas Hari Sukan, kemas kini lajur REKOD/NAMA/TAHUN sendiri
(tulis TAHUN 2027 supaya bonus rumah kekal).

**Bonus pecah rekod**: web admin › Tetapan › "Bonus pecah rekod sekolah" (God Master; TETAPAN `BONUS PECAH REKOD`, 0 = tiada).
Satu bonus bagi setiap acara, kepada rumah pemecah rekod terbaik. Menyamai rekod tidak dikira. Dikira hanya bila RASMI dan
ditarik balik sendiri jika keputusan dipinda atau dipadam. Acara tanpa mata: ucapan sahaja, tiada bonus. Catatan yang lebih baik
dua kali ganda daripada rekod dianggap salah taip (amaran Telegram). `semakRekod_()` (setiap minit) menyalin bonus ke lajur O
KEPUTUSAN untuk tab MARKAH dan menghantar notifikasi tahniah sekali kepada ibu bapa yang mengikuti nama murid itu.

## Tab INFO (maklumat untuk ibu bapa)

Lajur A = perkara, lajur B = nilai. Tambah baris bila maklumat ada; baris kosong tidak dipaparkan.

| Perkara (lajur A) | Contoh nilai | Dipaparkan |
|---|---|---|
| `TARIKH` | taip sebagai tarikh (cth. 20/3/2027) | Banner + **kira detik "X hari lagi"** |
| `MASA` | 7:30 pagi – 12:30 tengah hari | Banner, Info |
| `LOKASI` | Padang Sekolah Tinta | Banner, Info |
| `PETA` | pautan Google Maps (https://…) | Butang **Buka peta** |
| `TEMA` | Sukan Tahunan Sekolah Tinta | Tajuk kecil banner |
| `PAKAIAN BIRU` … `PAKAIAN HIJAU` | Baju rumah biru, seluar trek | Info, butiran rumah |
| `KETUA BIRU` … `KETUA HIJAU` | Cikgu … | Butiran rumah (tekan papan markah) |
| `NOTA 1`, `NOTA 2` … | Bawa botol air | Info |
| `INFOPACK` | pautan PDF (https://…) | Info › Pautan |
| `JAWATANKUASA` | pautan gambar/PDF carta | Info › Pautan |
| `GALERI` | pautan folder Google Drive / Photos | Info › Pautan |
| `FACEBOOK`, `INSTAGRAM`, `TIKTOK`, `YOUTUBE` | pautan https://… | Info › Pautan |
| `PENAJA 1`, `PENAJA 2` … | nama penaja | Info › Terima kasih kepada penaja |

Pautan mesti bermula `https://`. Perubahan muncul di web dalam masa ~1 minit.

## Menu dalam Sheet Admin

Selepas pasang, buka semula Sheet Admin. Menu **Hari Sukan** muncul:

| Menu | Guna |
|---|---|
| Semak nama sekarang | Semak semua Sheet rumah tanpa menunggu 15 minit |
| Selaraskan senarai acara ke Sheet rumah | Selepas mengubah SENARAI ACARA (tambah/ubah acara) |
| Sambung / uji Telegram | Sama seperti `ujiTelegram` |
| Pasang (atau pasang semula) | Selepas menukar Script Properties |
| Galeri foto: cipta / buka folder | Sama seperti `pasangGaleri` (lihat *Galeri foto*) |
| Tetapkan password undian bracket (Penyelaras)… | Simpan `KOD_UNDIAN` (password tab Undian di web admin) |
| Reset data ujian (God Master)… | Selepas ujian, sebelum hari sebenar. Kosongkan semua keputusan & markah perbarisan (mata kembali 0), status acara kembali "akan", butang Telegram Lulus/Gagal yang tertunggak. Pilihan: buang gambar ibu bapa (`Kongsi · …`) dari galeri. **Tidak** disentuh: senarai acara, penyertaan murid, TETAPAN, langganan amaran, LOG. |

## Jika kod perlu ditampal semula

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
. Admin tekan **Betulkan keputusan**, betulkan dan **Hantar semula** (tanpa God Master) › SEMENTARA semula ›
mesej Telegram baharu "DIHANTAR SEMULA" untuk Sir Lulus/Gagal. Pinda keputusan yang belum ditolak perlu God Master (terus RASMI).
Ibu bapa dan guru hanya nampak keputusan dan mata **RASMI**; admin nampak semua.

**Penyertaan.** Setiap murid paling banyak 4 acara (web admin › Tetapan, atau TETAPAN › HAD ACARA SETIAP MURID; 0 = tiada had).
Nama dalam acara seterusnya ditolak: STATUS merah "Melebihi had 4 acara…", tidak dikira, tetapi tidak dipadam. Jika guru membuang
nama itu daripada acara lain, penyertaan yang ditolak diterima sendiri dalam semakan 15 minit. Setiap murid wajib masuk sekurang-kurangnya
1 acara: bilangan murid yang belum ada acara dipaparkan dalam PANDUAN setiap Sheet rumah, web guru,
SEMAKAN PENYERTAAN dan laporan Telegram harian.

**Backup.** Apabila satu acara cukup kuota bagi keempat-empat rumah, borang PDF dihantar ke Telegram.
Jika nama diubah selepas itu, amaran dan borang terkini dihantar.

## Sijil pencapaian
Tab `SIJIL` dicipta sendiri. Selepas tampal Kod.gs dan deploy versi baharu: web admin › Sijil → isi tarikh jika perlu (God Master) → jana kod sekali guna
untuk setiap pelulus → tekan **Hantar ke emel** (atau beri kod dan pautan `/lulus` sendiri).

**Kebenaran emel (sekali sahaja, SEBELUM deploy):** tampal `Kod.gs` dan `appsscript.json` → pilih fungsi `ujiEmel` › **Run** › **Allow** (contoh emel sampai ke
akaun Sir sendiri) → baru deploy versi baharu. Jika deploy dahulu tanpa Allow, web boleh terhenti sehingga kebenaran diberi.

## Sambung ke sistem Kokurikulum (kelulusan coordinator kokurikulum)

Sijil tempat 1–4 yang sudah **DIRILIS** (murid Tahun 4 hingga Tingkatan 4; murid lain tidak dihantar, dan itu bukan kegagalan) dihantar sendiri ke sistem Kokurikulum
sekolah. Di sana rekodnya **MENUNGGU** sehingga coordinator kokurikulum meluluskan atau menolaknya.

1. Dalam Apps Script **sistem Koko**: deploy versi yang ada `sijilSukan`, kemudian jalankan `pasangSukan()` sekali.
   Nilai `SUKAN_RAHSIA` kini ada dalam Script Properties projek Koko.
2. Salin nilai itu ke Script Properties projek **Hari Sukan** dengan nama yang sama, `SUKAN_RAHSIA`.
   Jangan tampal kunci ini dalam Sheet, Telegram, chat atau repo.
3. Siap. Dalam 1 minit sijil yang sudah dirilis mula dihantar (25 sijil seminit, PDF dari folder Drive sijil dihantar bersama;
   sijil yang belum ada PDF menunggu 60 minit, kemudian dihantar tanpa PDF).

Tab **HANTAR KOKURIKULUM** dalam Sheet Admin (dicipta sendiri) menunjukkan setiap sijil: RUJUKAN, STATUS dan SEBAB.

| STATUS | Maksud |
|---|---|
| BELUM / HANTAR SEMULA | Akan dihantar dalam masa beberapa minit |
| MENUNGGU | Sudah di sistem Kokurikulum, menunggu coordinator kokurikulum (disemak setiap 15 minit) |
| LULUS | Diluluskan coordinator kokurikulum |
| DITOLAK | Ditolak coordinator: baca SEBAB, betulkan, tekan **Hantar semula** di web admin › Sijil (rujukan baharu `-v2`) |
| GAGAL | Tidak diterima sistem Kokurikulum, biasanya murid tiada dalam tab MURID sistem Koko (nama/kelas berbeza). Betulkan, tekan **Hantar semula** |
| BATAL | Sijil dibatalkan di web Hari Sukan (keputusan dipinda); rekod MENUNGGU di Koko turut dibatalkan |
| PERLU BATAL | Sijil dibatalkan tetapi Koko sudah LULUS: minta coordinator kokurikulum menolak rekod itu sendiri |
| LAMA | Sudah masuk terus ke rekod kokurikulum dengan cara lama (sebelum kunci dipasang); tidak dihantar lagi |

Tanpa `SUKAN_RAHSIA`, cara lama (rekod terus ke tab REKOD) kekal. TETAPAN **REKOD KOKURIKULUM** = TIDAK menutup kedua-duanya.
Jika deployment Web App Koko bertukar URL, isi Script Property `KOKO_URL`.
