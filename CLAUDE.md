# Hari Sukan 2027 — Sekolah Tinta (The 4 Jewels)

Bahasa antara muka: English (utama), boleh tukar ke Bahasa Melayu; web ibu bapa juga Bahasa Arab (keputusan Sir Akmal, Dis 2026). Mesra telefon, ringkas, tidak serabut.
Pemilik: Sir Akmal (Penolong Kanan Kokurikulum). Perkara janggal → tanya Sir Akmal untuk diputuskan.

## Repo ini AWAM
Jangan commit: ID Google Sheet, nama murid sebenar, password rumah/kod admin, password God Master,
token Telegram. Semua dalam Apps Script Script Properties. Data contoh mesti nama rekaan.

## Keputusan yang sudah dibuat
- Domain (keputusan Sir Akmal): satu repo, subdomain sport.sekolahtinta.my (fail CNAME);
  ibu bapa `/`, guru `/guru`, admin `/admin`. Jangan tukar domain selepas link disebar (amaran telefon terikat pada alamat).
- Tiga pautan, tiga paparan: ibu bapa `index.html` (tanpa login), guru `guru.html` (satu pautan;
  guru taip password rumah sahaja → password menentukan rumah → terus ke laman rumah itu; kekal
  log masuk di telefon sehingga Log keluar), admin `admin.html` (kod admin).
- Link pemilih `/pilih` (pilih.html, permintaan Sir Akmal): popup 2 kad besar (Web rasmi / Guru rumah; Admin dibuang atas permintaan Sir Akmal) untuk
  guru & AJK sahaja (link ibu bapa `/` kekal tanpa popup). Tidak ingat pilihan: popup setiap kali dibuka.
- Password permulaan guru sudah diberi oleh Sir Akmal (satu setiap rumah). Simpan HANYA dalam
  Script Properties (KOD_BIRU dll.), banding tanpa kira huruf besar/kecil. JANGAN tulis dalam repo.
- Guru DAFTAR atlet dengan menaip dalam Google Sheet rumah masing-masing (keputusan Sir Akmal:
  lebih mudah dan guru boleh nampak). Web guru hanya untuk MELIHAT (belum ada acara, kuota, mata).
  Jangan tukar kepada pendaftaran melalui web.
- God Master diperlukan untuk: ubah nilai mata, pinda keputusan, markah perbarisan, padam/reset.
  Reset data ujian: menu Sheet Admin › Hari Sukan › Reset data ujian (resetUjian; God Master); skor bracket dikosongkan, hasil undian kekal.
- Master list (Sheet "RUMAH SUKAN 2027", tab SEMUA MURID) dibaca live. Sir Akmal akan kemas kini
  kelas/kategori di situ; cari lajur ikut tajuk (bermula "KELAS", "RUMAH 2027"), bukan ikut kedudukan.
- Kategori: LT, A (Y1-2), B (Y3-4), C (Y5-6), D (Menengah).
- Mata (ditetapkan Sir Akmal dalam web admin, 24 Dis 2026): individu DAN berpasukan 40/30/20/10, perbarisan markah penuh 200 masuk terus,
  bonus pecah rekod 10. Sumber sebenar ialah tab TETAPAN; jangan tulis nilai mata tetap dalam kod.
- Keputusan: admin hantar → SEMENTARA → Telegram Sir Akmal (Lulus/Gagal) → auto RASMI 30 minit.
  Gagal → DITOLAK, tidak dikira. Admin betulkan dan HANTAR SEMULA tanpa God Master → SEMENTARA
  semula → Telegram Sir Lulus/Gagal (keputusan Sir Akmal). Pinda keputusan RASMI/SEMENTARA tetap perlu God Master.
- Ibu bapa & guru hanya nampak keputusan dan mata RASMI. Admin nampak semua (SEMENTARA & DITOLAK).
- God Master dipegang Sir Akmal seorang sahaja (nilai hanya dalam Script Properties GOD_MASTER).
- Had MAKSIMUM acara setiap murid = 4 (ditukar Sir Akmal di Tetapan, 24 Dis 2026; asalnya 3; individu & berpasukan dikira, 8x50m ibu bapa/guru tidak).
  Diubah di web admin › Tetapan (TETAPAN "HAD ACARA SETIAP MURID", 0 = tiada had). Acara yang melebihi had DITOLAK automatik (STATUS merah,
  tidak dikira, nama tidak dipadam); yang diterima dahulu kekal. Setiap murid WAJIB minimum 1 acara;
  ingatkan guru (PANDUAN Sheet rumah, web guru, laporan Telegram).
- Tema 4 Jewels: Biru SAPPHIRE, Kuning TOPAZ, Merah RUBY, Hijau EMERALD (warna dalam common.js).
- Logo rasmi sekolah (diberi Sir Akmal): assets/img/logo-sekolah-tinta.png, di kepala setiap laman.
- Tema ikut portal (blok TEMA di atas style.css): ibu bapa = biru & kuning logo sekolah;
  guru = penuh warna rumah selepas log masuk (body.tema-biru/kuning/merah/hijau);
  admin = ungu (body.tema-admin).

- Sedia AUTOMATIK (keputusan Sir Akmal): bila admin tekan Mula (atau Telegram `/mula 12`), acara
  seterusnya dalam jadual (ikut masa, hari sama) terus jadi "bersedia" + amaran ibu bapa & guru.
  Bilangan: TETAPAN "AUTO SEDIA (ACARA)" (lalai 1; 0 = tutup). Butang Sedia kekal untuk panggil awal manual.
- Jadual ikut TARIKH + MASA (lajur TARIKH & MASA SENARAI ACARA; tarikh kosong = hari sukan utama, info TARIKH).
  Sheet Admin berlokasi US: sel "04/02/2027" boleh bertukar jadi tarikh 2 April. tarikhDari_ membaca paparan sel sebagai hari/bulan/tahun;
  catatan (skor "4-3", masa "1:11") ditulis sebagai teks biasa supaya tidak jadi tarikh.
  Jadual dikumpul ikut hari (pra-acara / hari sukan). Status BERLANGSUNG TIDAK ikut jam (keputusan Sir Akmal):
  hanya bila admin tekan Mula / Telegram /mula / bracket LIVE.
  Mula satu acara menamatkan acara lain yang berlangsung, KECUALI bracket yang masih LIVE (beberapa gelanggang serentak).
  dan acara LIGA pada hari yang sama (kekal serentak; sukan yang sama pada masa lain menamatkan yang lama). TV bergilir setiap 12 saat antara acara serentak.
  LIGA (pilihan Sir Akmal, 25 Dis 2026): acara yang CATATAN mengandungi "LIGA" ada 6 perlawanan tetap ikut Atur Cara (SUSUNAN_LIGA), skor LIVE
  di web admin › Bracket & liga (tab LIGA Sheet Admin, dicipta sendiri), dipapar di ibu bapa, guru, Jadual dan TV. Mata liga (MATA_LIGA) ≠ mata rumah.
  Sama mata: beza skor → jumlah skor → keputusan sesama mereka → Penyelaras putuskan. Catur 1/½/0. Badminton terbaik 3 set, 21 mata tanpa deuce
  (Sir Akmal, 25 Dis 2026): 1-1 = Set 3, Tamat hanya selepas satu rumah menang 2 set; sama mata: beza set → beza mata → sesama. Mata set dalam CATATAN tab LIGA.
  Semua tamat → tempat 1–4 terus SEMENTARA → Telegram Sir (tiada mesej Telegram setiap perlawanan). God Master sama seperti bracket.
- Ruang pengadil `/pengadil` (permintaan Sir Akmal, 25 Dis 2026; ganti kertas skor): satu link + satu KOD PENGADIL (Script Properties KOD_PENGADIL, DITAIP sendiri oleh Sir, 27 Dis 2026: jangan jana rawak; tidak boleh sama dengan kod admin,
  dilihat/ditukar di web admin › Pengadil). Ramai boleh masuk; yang tekan Mula sahaja boleh ubah skor perlawanan itu, lain lihat sahaja; admin boleh "Lepaskan scoring".
  Mula → LIVE di semua web → + / − → semua set / separuh masa tamat → tandatangan (terkunci sebelum itu) → TERUS ke Telegram SETIAP perlawanan (jangan kumpul 6).
  Sir Lulus/Gagal setiap perlawanan (auto lulus ikut AUTO RASMI); Gagal → pulang kepada pengadil. Semua perlawanan acara lulus → keputusan 1–4 terus RASMI tanpa mesej kelulusan kedua.
  Kiraan ikut sukan: formatPengadil_ (Kod.gs) dan S.pg* (common.js) / pengadil.js mesti sama. Masa, gelanggang & pasangan liga: dibaca dari tab JADUAL PERLAWANAN dalam Sheet Admin (NO ACARA, ACARA, PERLAWANAN G1–G6/SF1/SF2/T3/AKHIR, MASA, TEMPAT, RUMAH A, RUMAH B, CATATAN); ubah Atur Cara → ubah tab itu, bukan kod. slotPerlawanan_ / SUSUNAN_LIGA hanya lalai jika tab kosong. Jangan ubah pasangan selepas liga bermula.
  Dodgeball ikut Atur Cara: terbaik 3 pusingan, skor = pemain yang tinggal (mula 6). Skor semasa dalam Script Properties PG_<no>_<perlawanan>; rekod tandatangan dalam tab PENGADIL.
  Tab Keputusan dan Bracket & liga admin kekal; perlawanan yang dipegang pengadil tidak boleh diubah di situ. Nama pengadil tidak dihantar ke web awam.
- Status acara "bersedia": admin tekan Sedia → kad kuning "Sila bersedia" di semua paparan.
  Sir juga boleh guna Telegram `/sedia 12` dan `/mula 12` (laluan sama, amaran ibu bapa ikut dihantar).
- Telegram (pilihan C Sir Akmal): bot dalam GROUP urus setia. Semua ahli nampak mesej; Lulus/Gagal
  Sir sahaja (TELEGRAM_SIR_ID); /sedia & /mula Sir + AJK (ID dalam Script Properties TELEGRAM_AJK, via /saya).
- Amaran telefon ibu bapa ialah PILIHAN (Web Push, PWA): ibu bapa hidupkan sendiri dan pilih nama anak;
  yang tidak mahu tetap nampak kad di web. Paparan mesti ringkas, tidak memeningkan ibu bapa.
  Kunci VAPID dalam Script Properties sahaja (dijana oleh pasang()).
  Label untuk ibu bapa: "Pasang notifikasi" (bukan "Amaran", permintaan Sir Akmal) + sebab ringkas kenapa.
  Butang dipapar walaupun anak belum ada acara (langganan ikut nama anak).
  Bunyi & pop-up notifikasi TIDAK boleh ditetapkan oleh web (Android: saluran laman web = bunyi sahaja; pengguna hidupkan pop-up / tukar bunyi sendiri).
  Panduan ada dalam helaian "Pasang notifikasi" (langkahTetapan, amaran.js); jawapan ujian: pop-up / tiada pop-up / tidak berbunyi.
  Pop-up WAJIB (keputusan Sir Akmal, 27 Dis 2026): selagi ibu bapa belum sahkan mesej ujian pop-up, status "Belum siap" (Amaran.siap, medan popup); bunyi tetap dihantar.

- Galeri foto (permintaan Sir Akmal): folder Drive "Galeri Sukan 2027" (dicipta `pasangGaleri()`, ID dalam
  Script Properties GALERI_FOLDER, dikongsi Anyone with link · Viewer). Muat naik → keluar di web dalam 2 minit
  sebagai slaid (Ken Burns, potret/landskap disusun sendiri, latar kabur) + grid. TV: selingan galeri setiap 90 saat.
- Ibu bapa boleh hantar gambar (keputusan Sir Akmal): TERUS masuk galeri tanpa kelulusan. Telegram TIDAK terima
  setiap gambar (elak banjir, cth 500 gambar): satu ringkasan setiap 15 minit. Buang gambar di web admin › Galeri
  (kod admin, ke Trash Drive). Had 600 gambar/10 minit semua, 60 setiap telefon. TETAPAN "SEMAK GAMBAR IBU BAPA" = YA
  untuk kembali ke semakan dahulu (folder "Menunggu semakan" → ✅ Papar / 🗑 Buang). "KONGSI GAMBAR IBU BAPA" = TIDAK untuk tutup.
- Bracket kalah mati pra-acara (ganti Challonge, permintaan Sir Akmal): web admin › Bracket. Format tetap 4 rumah:
  separuh akhir 1 & 2 → penentuan tempat ketiga + akhir. Skor LIVE di web ibu bapa/guru/TV. Akhir & T3 tamat →
  keputusan 1–4 terus SEMENTARA → Telegram Sir. Ubah selepas keputusan / padam → God Master.
- Guru rumah sukan dipapar kepada umum (permintaan Sir Akmal): dibaca live dari master list tab "RUMAH SUKAN 2027".
- Jawatankuasa Hari Sukan di SEMUA web (ibu bapa › Info, guru, admin › Ringkasan): blok "COMMITTEE 2027"
  (NO | NAMA | JAWATAN) tab yang sama, dibaca live (info.ajk). Jawatan "a/b" dipapar sebagai tag berasingan.
- Kemas kini kod Apps Script (Sir Akmal, 25 Dis 2026: "terus awak ubah sendiri"): kod baharu dipasang SENDIRI setiap 10 minit
  dari cabang claude/new-session-n5uesf (semakKodBaharu_; ditangguh semasa acara berlangsung). Kod yang ditampal = KOD ASAS; kod baharu diuji
  (ujiKod_), disimpan dalam Script Properties KOD_ISI*, dan setiap pintu masuk menyerahkan kerja kepadanya (pintu_). Gagal = kod asas digunakan.
  Apps Script API TIDAK boleh digunakan (projek Cloud lalai), jangan cuba lagi.
  WAJIB naikkan KOD_VERSI (dan tulis KOD_NOTA) setiap kali Kod.gs diubah, kalau tidak ia tidak dipasang; sahkan live melalui ?action=awam › kodVersi.
  Skop, trigger, menu atau pintu masuk baharu → naikkan KOD_ASAS_MIN = KOD_VERSI dan Sir kena tampal semula: elakkan. Fungsi pintu masuk baharu mesti
  ada dalam PINTU dan bermula dengan baris pintu_.
- Rupa "liquid glass" ala Apple (permintaan Sir Akmal): latar aurora, kad kaca kabur, menu kapsul terapung,
  semua perubahan beralih lembut (S.lembut, View Transitions). Hormati "kurangkan gerakan/ketelusan".

- Password rumah & undian boleh ditetapkan dari web admin › Tetapan › "Password rumah sukan" (permintaan Sir Akmal): perlu kod admin + God Master; simpan dalam Script Properties (KOD_BIRU dll., KOD_UNDIAN) sahaja; admin boleh LIHAT password 4 rumah dengan butang "Tunjuk password" (kod admin sahaja, permintaan Sir Akmal 24 Dis 2026; direkod dalam LOG) dan HANTAR password rumah itu ke emel yang ditaip (kotak emel di sebelah Salin; alamat dicatat dalam LOG Sheet sahaja); password undian, kod admin & God Master tidak pernah dipapar; kosong = tidak tukar; mesti berlainan antara rumah dan bukan kod admin/God Master.
- Laman utama ibu bapa terus papar (permintaan Sir Akmal: jangan keluar banner dahulu baru paparan utama): data kali lepas disimpan di localStorage `sukan_cache_v1` dan dipapar segera, rangka (skeleton) jika belum ada; banner ringkas (tanpa tajuk berulang); butang "Cari nama anak" (kuning berkilat/berdenyut) di sebelah "Info penting" di bawah banner (kad Cari anak asal dibuang); masuk berperingkat.
- Kad "90 hari lagi" (permintaan Sir Akmal): tekan → popup animasi trek 4 lorong + gambar peringatan untuk dikongsi (assets/js/hitung.js; lukis(c, t) satu adegan untuk animasi dan gambar; bilangan hari, tarikh, masa & lokasi dari tab INFO).
- Kedudukan sejak lawatan terakhir (permintaan Sir Akmal): web ibu bapa simpan petikan kedudukan dalam localStorage `sukan_lawatan_v1`; bila dibuka semula papan markah mula dari kedudukan LAMA lalu meluncur ke TERKINI (FLIP) dengan lencana ▲▼ "dulu #n" + "+mata" dan nota "Sejak lawatan anda" (boleh Tutup). Lawatan pertama: tiada animasi. Reka bentuk gelap v3 dibatalkan; kekal laman rata terang.
- Jalur atas ibu bapa (.pentas) bertukar warna lembut 4 rumah biru → merah → kuning → hijau (24 s, @property; permintaan Sir Akmal). Kepala .top ibu bapa biru gelap #0B1838.
- Papan markah ibu bapa: bila mula dilihat (scroll), baris naik satu per satu, tempat 1 dahulu (setiap kali discroll masuk ke skrin, bukan bila data dikemas kini; naikSekali parent.js).
- Laman RATA (permintaan Sir Akmal: "tak nak kotak-kotak, terus dengan background macam web profesional"):
  ibu bapa & guru body.laman-rata. Kepala + banner + status acara = satu jalur biru penuh lebar (.pentas);
  bahagian lain tanpa kad, dipisah garis halus. Kotak kekal hanya untuk Sila bersedia, kad anak, butang. Admin kekal kad.
- Rekod sekolah (permintaan Sir Akmal): diambil dari PDF keputusan 2026 (yang bertanda NEW SR) ke tab REKOD
  Sheet Admin (nama sebenar dalam Sheet sahaja, BUKAN dalam repo). Info papar rekod sahaja. Keputusan yang pecah
  rekod lama ditanda "🏅 Rekod baharu sekolah" + rekod lama dicoret + baris Telegram. Padanan ikut nama acara +
  jantina + kategori (NO ACARA pilihan). Rumah 2026 (VOLTRA/MECHA/TECHNO/CYBORG) dipapar seperti asal.
- Bonus pecah rekod (permintaan Sir Akmal): rumah yang memecahkan rekod sekolah dapat mata tambahan (TETAPAN "BONUS PECAH REKOD", ditetapkan di
  web admin › Tetapan dengan God Master; 0 = tiada). Satu bonus setiap acara, hanya bila RASMI; pinda/padam menariknya balik sendiri; menyamai rekod
  tidak dikira. Ibu bapa yang pasang notifikasi untuk murid itu dapat notifikasi + popup TAHNIAH (berpasukan: semua ahli).
- Paparan TV: link terus sport.sekolahtinta.my/#tv, SESIAPA boleh buka (keputusan Sir Akmal, kunci localStorage dibuang).
  Butang admin › Ringkasan › "Buka paparan TV" kekal; tiada butang TV dalam menu ibu bapa. TV gelap premium + butang "Skrin penuh" jelas.
  Acara berlangsung → panggung besar + jam detik (MULA_<no> dalam Script Properties, a.mulaPada), papan markah kecil.
  Tamat & belum RASMI → "Menunggu pengesahan keputusan". RASMI → papan markah besar semula, mata naik lembut,
  "+mata" terapung, baris bertukar tempat perlahan, kad "Keputusan rasmi" (dipapar 20 saat). Galeri selingan tidak muncul semasa live.
  Baris papan markah TV berwarna ikut KEDUDUKAN (1 emas, 2 perak, 3 gangsa; ke-4 ikut warna rumah; sebelum keputusan pertama
  warna rumah) dan warna bertukar lembut bila kedudukan berubah (permintaan Sir Akmal, rujukan mockup).
- Undian bracket mesyuarat (permintaan Sir Akmal): web admin › tab Undian, PENYELARAS SUKAN sahaja (password undian
  dalam Script Properties KOD_UNDIAN, ditetapkan melalui menu Sheet › "Tetapkan password undian bracket"; JANGAN tulis
  dalam repo). Cabutan fizikal → penyelaras tekan rumah → TV dedah nama besar → slot terbalik; slot ke-3 → ke-4 automatik
  → bracket terus dicipta. "Batal undian terakhir" (selagi bracket belum bermula). Alat kawalan jauh TV: Papan markah /
  Mod undian (Script Properties UNDIAN; TV tarik ?action=tv setiap 3 saat; peralihan kabur-zum lembut).
  Senarai lalai: acara berpasukan sesi pra-acara (boleh diubah dalam tab Undian).
  KEMAS KINI (keputusan Sir Akmal): semua rumah cabut SERENTAK → penyelaras masukkan 4 slot sekali gus (tekan rumah ikut
  SA1 A, SA1 B, SA2 A; ke-4 automatik) → "Simpan & papar di TV" (tindakan serentak) → TV dedah kedua-dua SA sekali gus.
  "Batal undian acara ini" kosongkan 4 slot. PDF: SATU PDF, LANDSKAP, halaman 1 ringkasan + SATU HELAI SETIAP ACARA
  (bracket + ruang skor separuh masa/akhir + pemenang/pengadil/T/T + kedudukan 1–4 + tandatangan).
  Cabutan tambahan (permintaan Sir Akmal): TAPAK KHEMAH rumah 1–4 dan LORONG BALAPAN 1–4 (lorong 5–8 ikut susunan
  sama: lorong n+4 = rumah lorong n). Susunan: semua bracket dahulu, tapak khemah kedua terakhir, lorong balapan
  paling akhir. Cara sama (tekan 3 rumah, ke-4 automatik, "Simpan & papar di TV"); disimpan dalam UNDIAN.khas;
  dipapar di TV, Info ibu bapa, web guru (info.undian) dan halaman 1 PDF. Jumlah cabutan = bilangan acara bracket + 2.
  Paparan TV mod undian = 3 LAPISAN (permintaan Sir Akmal, jangan kecilkan semua kad dalam satu skrin): 1 menunggu cabut undi
  (yang sedang diundi dahulu, lebihan "+N lagi menunggu"), 2 baru dicabut (4 terkini), 3 sudah dicabut lebih awal bergerak
  perlahan kanan → kiri. Kad Tapak khemah sebelum cabutan papar notis: kedudukan khemah mempengaruhi kedudukan perbarisan
  dan tempat duduk rumah sukan.
- Info penting halaman guru (permintaan Sir Akmal): kad selepas kad rumah: kiraan hari tutup pendaftaran, acara belum cukup
  kuota (3 dahulu, "+N lagi"), kedudukan/mata/pingat, peringatan hari sukan (masa berkumpul, tapak khemah dari cabutan,
  pakaian rumah), butang WhatsApp urus setia (wa.link/u0ponx). Tarikh tutup, masa berkumpul & pakaian ditetapkan di
  web admin › Tetapan › "Info untuk guru" (kod admin sahaja; disimpan tab INFO: TUTUP PENDAFTARAN, MASA BERKUMPUL, PAKAIAN <RUMAH>).

- Web guru (permintaan Sir Akmal): kad "Guru rumah" (Ketua dahulu + tugas; dibaca live dari tab guru master list, JANGAN tulis nama dalam kod) dan
  muat turun 2 PDF (assets/js/senarai-pdf.js, dijana dalam pelayar): senarai murid rumah ikut kelas, senarai peserta ikut acara. Rumah sendiri sahaja.

- Sijil pencapaian tempat 1–4 (permintaan Sir Akmal): keputusan RASMI → sijil dijana sendiri (tab SIJIL, kod HS27/01…; berpasukan = setiap
  ahli yang Sah). Kelulusan di `/lulus` (permintaan Sir Akmal, 29 Dis 2026): KETUA HAKIM (English: "Chief Official"; Sir Akmal; dahulu dipanggil Penyelaras Kokurikulum, kunci dalaman kekal KOKURIKULUM) dahulu. KEPUTUSAN disahkan Ketua Hakim SAHAJA; Principal & Penyelaras Sukan untuk SIJIL sahaja (keputusan Sir Akmal, 30 Dis 2026)
  (Lulus/Gagal keputusan acara & perlawanan, sama laluan seperti butang Telegram yang kekal; selepas Lulus terus popup tandatangan; tandatangan setiap kelulusan
  disimpan dalam tab KELULUSAN KOKURIKULUM sebagai bukti, TIDAK dicetak pada sijil), kemudian Penyelaras Sukan dan Principal IKUT MANA-MANA DAHULU; sijil dirilis selepas
  KETIGA-TIGA lulus. Lulus di Telegram / auto RASMI = keputusan sahaja; sijil tetap menunggu tandatangan Ketua Hakim. Pelulus tetapkan password sendiri (hash dalam Script Properties)
  guna kod sekali guna yang Sir jana di admin › Sijil (God Master); butang "Hantar ke emel" (rupa ikut emel Kod Khas Dismissal Card; alamat dalam Script Properties SIJIL_EMEL, JANGAN dalam repo). Pelulus isi NAMA dan tandatangan sendiri di `/lulus` (bukan admin; permintaan Sir Akmal) dan sahkan dalam popup yang menunjukkan rupanya pada sijil. Jana kod baharu = pelulus bermula dari KOSONG (password, nama & tandatangan lama dipadam; permintaan Sir Akmal); sijil yang sudah lulus kekal dengan nama & tandatangan semasa diluluskan (CAP_<id>). Admin › Sijil boleh pratonton: sijil contoh (tera SAMPLE, tandatangan terkini) dan setiap sijil sebenar. NAMA pelulus & tandatangan JANGAN dalam repo.
  Ditolak → admin betulkan nama/kelas di master list → "Jana semula"; keputusan dipinda → sijil lama BATAL, perlu lulus semula.
  Ibu bapa: butang "Claim sijil" dalam kad anak (hasil carian) + notifikasi; tiada bahagian sijil berasingan. QR → `sijil?s=<token>` (sah/tidak sah).
  Reka bentuk sijil (assets/js/sijil.js): teks English, sporty, gambar ikut acara, warna ikut kedudukan, baris PAJSK kecil italic di bawah sekali.
  Nama murid & pelulus JANGAN dikecilkan walaupun panjang (permintaan Sir Akmal): saiz sama pada semua sijil, pecah baris.
  Google Drive (permintaan Sir Akmal): sijil DIRILIS disimpan sebagai PDF dalam folder PERIBADI "Sijil Sukan 2027" (SIJIL_FOLDER) › subfolder ikut KELAS,
  dicipta hanya bila ada pemenang kelas itu (ibu bapa & guru: folder sendiri). PDF dilukis oleh pelayar Principal selepas lulus (atau bila admin › Sijil dibuka)
  kerana reka bentuk sijil ialah kanvas; tertinggal → disambung sendiri. Sijil BATAL → failnya ke Trash. Jangan kongsi folder ini.
  Rekod kokurikulum (permintaan Sir Akmal, 29 Dis 2026): sijil DIRILIS masuk sendiri ke kokurikulum.sekolahtinta.my (repo PAJSK2027new) sebagai rekod LULUS
  dalam tab REKOD Sheet "PAJSK 2027 - DATABASE" (dicari ikut nama dalam Drive akaun Sir; ID disimpan PAJSK_DB). Sijil BATAL → rekod DITOLAK. rekodPajsk_ (Kod.gs), 25 rekod seminit.
  Tempat 1–3 = Juara 1–3; tempat 4 = "Tempat Keempat" (5 markah untuk acara INDIVIDU sahaja, berpasukan 0: garis panduan PAJSK KPM). Lajur MASUK KOKURIKULUM tab SIJIL → "✓ Sudah masuk kokurikulum" di admin › Sijil & `/lulus`. Acara ibu bapa/guru tidak direkod.
  PAJSK untuk Tahun 4 hingga Tingkatan 4 SAHAJA (keputusan Sir Akmal, 29 & 30 Dis 2026; Tingkatan 5 & 6 juga tiada): LT–Tahun 3 dapat sijil biasa tanpa baris PAJSK dan tanpa rekod. Ikut KATEGORI murid di master list + kelas (layakPajsk_), bukan kategori acara. TETAPAN "REKOD KOKURIKULUM" = TIDAK untuk tutup.
  Sistem Kokurikulum (permintaan Sir Akmal, 30 Dis 2026; branch claude/sijil-ke-koko, belum digabung): bila Script Property SUKAN_RAHSIA ada, sijil DIRILIS
  (layakPajsk_) DIHANTAR ke Web App sistem Koko (aksi sijilSukan, pelayan ke pelayan) sebagai rekod MENUNGGU, dan coordinator kokurikulum meluluskannya di sana.
  rekodPajsk_ berhenti merekod terus (hanya batalkan rekod lama). hantarKoko_ (Kod.gs, setiap minit): tab HANTAR KOKURIKULUM (Sheet Admin) satu baris setiap sijil
  dengan RUJUKAN (kod-6 aksara token; -v2 selepas ditolak), STATUS, SEBAB. PDF dari Drive dihantar bersama (tunggu 60 minit). Sijil BATAL → rekod MENUNGGU dibatalkan;
  rekod LULUS → PERLU BATAL (coordinator tolak sendiri). Status MENUNGGU disemak setiap 15 minit. Admin › Sijil: status setiap sijil + Hantar semula (sijilKoko).
  JANGAN tulis SUKAN_RAHSIA dalam repo, LOG atau Telegram. Ujian: stub sahaja, jangan hantar ke Koko sebenar.
  Jika lajur tab REKOD diubah di repo itu, semak WAJIB_PAJSK.

- Olahragawan & Olahragawati (permintaan Sir Akmal, 29 Dis 2026): web admin › Olahragawan (tokoh.js; seksyen 12 Kod.gs). 3 teratas lelaki & perempuan ikut pingat (RASMI sahaja,
  sentiasa terkini): pingat INDIVIDU dahulu (emas → perak → gangsa), kemudian pingat BERPASUKAN, kemudian rekod sekolah dipecahkan (keputusan Sir Akmal, 30 Dis 2026); 2 pemenang; berpasukan = setiap ahli yang Sah dapat satu pingat; seri = semua dipapar. KETUA HAKIM (English: Chief Official; = Sir Akmal, keputusan Sir; akaun Ketua Hakim di `/lulus`) pilih +
  password sendiri + tandatangan → Penyelaras Sukan lulus + tandatangan di `/lulus` → rumah terus dapat TETAPAN "MATA OLAHRAGAWAN" (lalai 10) setiap pemenang. Batal = God Master.
  TETAPAN "OLAHRAGAWAN IKUT PERINGKAT" = YA → rendah & menengah berasingan (4 pemenang). SULIT: nama JANGAN masuk data awam, TV, guru, Telegram atau LOG, dan tiada popup ucapan;
  notifikasi ibu bapa hanya bila admin menekan butang. Disimpan dalam Script Properties TOKOH + CAP_<id>.

- Halaman COMING SOON (permintaan Sir Akmal, 27 Dis 2026; tirai.js, tirai3d.js, badan3d.js, muzik.js, tirai.css): menutup web ibu bapa dan #tv sehingga dibuka di web admin › Coming soon
  (Script Properties TIRAI; kosong = DITUTUP). Semasa ditutup pelayan tidak menghantar jadual/carian/undian (awamWeb_) kecuali dengan PAS_AWAM (diberi selepas kod admin / password rumah).
  Guru, pengadil, admin, lulus, sijil tidak terkesan. Grafik = 11 sukan sekolah bertukar-tukar dengan transisi sinematik (permintaan Sir Akmal, 28 Dis 2026; aksi3d.js, BABAK ikut senarai acara sekolah sahaja; acara bertukar → ubah BABAK), nama sukan dalam tanda kuning .t-sukan. MESTI sentiasa beranimasi (jangan statik), profesional, dan tiada apa bertindih / terkeluar pada telefon, tablet, komputer (susun() mengira ruang antara tajuk dan label). Ucapan pelawat (UCAPAN, 40 terkini) ditapis kesat_; muzik hanya selepas sentuhan pertama (peraturan pelayar).

- Dua bahasa (keputusan Sir Akmal): butang EN | BM di atas kanan setiap laman (<span data-bahasa></span>), pilihan diingat (localStorage `sukan_bahasa`).
  Teks dalam kod KEKAL ditulis dalam BM; assets/js/lang.js menterjemah di skrin. SETIAP teks baharu: tambah dalam KAMUS/CORAK lang.js.
  Jantina English = (M)/(F), bukan Boys/Girls. Teks yang ditaip orang, Telegram dan Google Sheet tidak diterjemah. Kanvas sijil sentiasa English.
- Bahasa Arab + popup pilih bahasa (permintaan Sir Akmal, 24 Dis 2026): Arab (kanan ke kiri) di index.html & sijil.html sahaja, kamus assets/js/lang-ar.js
  (kunci = teks BM; tiada padanan = English). Teks baharu di web ibu bapa: tambah juga di situ. Guru/admin/pilih/lulus/TV kekal EN | BM; nama rumah & gambar kongsi kekal English.
  Popup "Choose your language" sekali sahaja kali pertama masuk (index, guru, pilih: <html data-pilih-bahasa>; bukan #tv). CSS: guna text-align start/end dan margin/padding-inline, bukan left/right.

## Belum diputuskan
Lihat senarai terkini dalam perbualan / README. Senarai acara 2027, peraturan, rekod sekolah,
tarikh/lokasi/pakaian, hosting subdomain.
