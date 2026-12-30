/* Bahasa: English (utama), Bahasa Melayu, dan Arab untuk web ibu bapa & sijil (kamus dalam lang-ar.js).
   Teks dalam kod KEKAL ditulis dalam BM. Fail ini menterjemah teks di skrin BM → English secara automatik
   (juga teks yang dipapar kemudian oleh JavaScript), dan memulihkan BM bila butang BM ditekan.

   TEKS BAHARU: tambah satu baris dalam KAMUS ('teks BM': 'English'). Satu baris = teks antara dua tag HTML.
   Ayat yang ada nombor/nama: tambah dalam CORAK. $1 = salin terus, {1} = terjemah juga, {s1} = "s" jika bukan 1.
   Teks HURUF BESAR dipadankan sendiri (cukup tulis satu kali dalam huruf biasa).
   Teks yang ditaip orang (nama murid, keterangan gambar, jawatan) tidak diterjemah: lihat LANGKAU, atau letak data-asal.
   Butang EN | BM | ع keluar dalam mana-mana elemen <span data-bahasa></span>.
   Popup pilih bahasa (kali pertama masuk) keluar di halaman yang ada <html data-pilih-bahasa>. */
(function (root) {
  'use strict';

  var KAMUS = {
    // ---------- Umum ----------
    'Hari Sukan': 'Sports Day', 'Hari Sukan 2027': 'Sports Day 2027', 'Sukan Tahunan Sekolah Tinta': 'Sekolah Tinta Annual Sports Day',
    'Unit Kokurikulum Sekolah Tinta': 'Co-curricular Unit, Sekolah Tinta',
    'Paparan contoh — data sebenar belum disambung': 'Sample view — live data not connected yet',
    'Laman utama': 'Home', 'Utama': 'Home', 'Menu utama': 'Main menu', 'Cari anak': 'Find child', 'Cari nama anak': 'Find my child',
    'Jadual': 'Schedule', 'Galeri': 'Gallery', 'Info': 'Info', 'Info penting': 'Key info', 'Tutup': 'Close', 'Batal': 'Cancel', 'Kembali': 'Back',
    'Memuatkan…': 'Loading…', 'Sila tunggu…': 'Please wait…', 'Cuba lagi': 'Try again', 'Selesai': 'Done', 'Keluar': 'Exit', 'Log keluar': 'Log out',
    'Masuk': 'Log in', 'Disimpan.': 'Saved.', 'Tidak dapat memuat data.': 'Could not load the data.',
    'Rumah': 'House', 'Biru': 'Blue', 'Kuning': 'Yellow', 'Merah': 'Red', 'Hijau': 'Green', 'Semua rumah': 'All houses', 'Semua': 'All', 'Terbuka': 'Open',
    'Lelaki': 'M', 'Perempuan': 'F', 'Campuran': 'Mixed', 'Menengah': 'Secondary', 'Acara': 'Event', 'acara': 'events', 'hari': 'days', 'orang': 'people',
    'Mata': 'Points', 'mata': 'points', 'Emas': 'Gold', 'Perak': 'Silver', 'Gangsa': 'Bronze', 'Jumlah': 'Total', 'Kedudukan': 'Position',
    'pagi': 'am', 'tengah hari': 'pm', 'petang': 'pm', 'malam': 'pm', 'Tarikh': 'Date', 'Masa': 'Time', 'Lokasi': 'Venue', 'Pakaian': 'Attire', 'Peta': 'Map',
    'Buka peta': 'Open map', 'Belum disahkan': 'To be confirmed', 'Belum ditetapkan': 'Not set yet', 'Akan dikemas kini.': 'To be updated.',
    'Hari ini': 'Today', 'Hari ini!': 'Today!', 'hari ini': 'today', 'hari lagi': 'days to go', 'lwn': 'vs', 'Individu': 'Individual', 'Pasukan': 'Team', 'Berpasukan': 'Team',

    // ---------- Nama acara (yang biasa) ----------
    'Perbarisan': 'March past', 'Perbarisan Rumah': 'House March Past', 'Bola Jaring': 'Netball', 'Bola Tampar': 'Volleyball', 'Bola Sepak': 'Football',
    'Bola Keranjang': 'Basketball', 'Bola Baling': 'Handball', 'Bola Beracun': 'Dodgeball', 'Tarik Tali': 'Tug of War', 'Lompat Jauh': 'Long Jump', 'Lompat Tinggi': 'High Jump',
    'Lontar Peluru': 'Shot Put', 'Lempar Cakera': 'Discus', 'Merejam Lembing': 'Javelin', 'Catur': 'Chess', 'Sukaneka': 'Telematch',
    'Lari Berganti-ganti': 'Relay', 'Pra-acara': 'Pre-event', 'Acara Balapan': 'Track events', 'Acara Padang': 'Field events',

    // ---------- Papan markah ----------
    'Papan Markah': 'Scoreboard', 'Papan markah': 'Scoreboard', 'Kedudukan Pingat': 'Medal Table',
    'ℹ Kedudukan rumah sukan ditentukan oleh jumlah mata terkumpul, bukan bilangan pingat.': 'ℹ House rankings are based on total points, not the number of medals.',
    'Tekan nama rumah untuk lihat butiran.': 'Tap a house to see details.', 'Kongsi gambar ke WhatsApp': 'Share image to WhatsApp',
    'Pingat dipaparkan selepas keputusan pertama disahkan.': 'Medals will appear once the first result is confirmed.',
    'Perubahan sejak anda lawat': 'Changes since your last visit', 'Kedudukan terakhir anda lihat… bergerak ke kedudukan terkini': 'The standings you last saw… moving to the latest',
    'Guru rumah': 'House teachers', 'Keputusan rumah ini': "This house's results", 'Belum ada keputusan.': 'No results yet.',

    // ---------- Acara & keputusan ----------
    'Sedang berlangsung': 'Happening now', 'Berlangsung': 'Live', 'Bersedia': 'Get ready', 'Sila bersedia': 'Get ready', 'Seterusnya': 'Up next', 'Tamat': 'Ended',
    'Semua acara telah selesai': 'All events have ended', 'Terima kasih kerana bersama kami.': 'Thank you for being with us.',
    'Belum bermula': 'Not started', 'Acara pertama': 'First event', 'Rehat': 'Break', 'Acara seterusnya': 'Next event',
    'Peserta acara di bawah, sila lapor di khemah rumah masing-masing sekarang.': 'Athletes in the events below, please report to your house tent now.',
    'Semak acara anak saya': "Check my child's events", 'Menunggu keputusan': 'Awaiting results', 'Menunggu pengesahan': 'Awaiting confirmation', 'Telah disahkan': 'Confirmed',
    'Sementara': 'Provisional', 'Rasmi': 'Official', 'Keputusan': 'Results', 'Keputusan Terkini': 'Latest Results', 'Semua keputusan': 'All results', 'Kongsi keputusan': 'Share results',
    'Kalah mati': 'Knockout', 'Separuh akhir': 'Semi-final', 'Separuh akhir 1': 'Semi-final 1', 'Separuh akhir 2': 'Semi-final 2', 'Tempat ketiga': 'Third place', 'Akhir': 'Final', 'Juara': 'Champion',
    'Menang SA 1': 'Winner SF 1', 'Menang SA 2': 'Winner SF 2', 'Kalah SA 1': 'Loser SF 1', 'Kalah SA 2': 'Loser SF 2',
    'Dipegang oleh': 'Held by', 'Rekod lama': 'Previous record', 'Tahniah!': 'Congratulations!', 'Terima kasih': 'Thank you', '🏅 Rekod baharu sekolah!': '🏅 New school record!', 'Tahniah! Rekod baharu sekolah 🏅': 'Congratulations! New school record 🏅', 'Pecah rekod sekolah': 'School record broken', 'Bonus pecah rekod sekolah (0 = tiada)': 'School record bonus (0 = none)', 'Bonus pecah rekod tidak sah.': 'Invalid school record bonus.',
    '🏅 Rekod baharu sekolah': '🏅 New school record', 'Rekod baharu sekolah': 'New school record', '🏅 Rekod baharu': '🏅 New record', 'Rekod baharu': 'New record', '🏅 Rekod': '🏅 Record',
    '🏅 Rekod baharu sekolah! Rekod lama:': '🏅 New school record! Previous record:', '🏅 Rekod lama:': '🏅 Previous record:', 'Rekod lama:': 'Previous record:', 'Rekod sekolah:': 'School record:', 'Rekod sekolah': 'School records',
    'Info ringkas': 'Quick info', 'Info lanjut': 'More info',

    // ---------- Cari anak ----------
    'Nama anak': "Child's name", 'Cari': 'Search', 'Contoh: Aisyah binti': 'Example: Aisyah binti', 'Taip sekurang-kurangnya 3 huruf daripada nama anak.': "Type at least 3 letters of your child's name.",
    'Mencari…': 'Searching…', 'Tiada nama sepadan.': 'No matching name.', 'Cuba taip sebahagian nama sahaja, contohnya nama pertama.': 'Try typing part of the name only, such as the first name.',
    'Hanya 5 nama pertama ditunjukkan. Taip nama yang lebih lengkap.': 'Only the first 5 names are shown. Type a fuller name.',
    'Belum didaftarkan dalam mana-mana acara.': 'Not registered for any event yet.',
    'Belum didaftarkan dalam mana-mana acara. Anda boleh pasang notifikasi sekarang.': 'Not registered for any event yet. You can turn on notifications now.',
    'Belum didaftarkan dalam mana-mana acara. Notifikasi sudah dipasang: telefon akan berbunyi bila anak dipanggil selepas didaftarkan.': 'Not registered for any event yet. Notifications are on: your phone will alert you when your child is called after registration.',
    '* Keputusan sementara, menunggu pengesahan.': '* Provisional result, awaiting confirmation.', 'Kongsi ke WhatsApp': 'Share to WhatsApp',
    'Kenapa?': 'Why?', 'Bila acara anak hampir bermula, telefon anda akan berbunyi supaya anak sempat lapor di khemah rumah. Tak perlu pantau web sepanjang hari. Percuma dan boleh dimatikan bila-bila masa.':
      "When your child's event is about to start, your phone will alert you so your child can report to the house tent in time. No need to watch the website all day. It's free and you can turn it off anytime.",

    // ---------- Jadual ----------
    'Jadual acara': 'Event schedule', 'Tapis ikut kategori': 'Filter by category', 'Tapis kategori': 'Filter by category', '✓ Ada keputusan': '✓ Has results',
    'Belum ada keputusan untuk pilihan ini.': 'No results for this selection yet.', 'Tiada acara.': 'No events.', 'tarikh akan dimaklumkan': 'date to be announced',

    // ---------- Info ----------
    'Maklumat penting': 'Key information', 'Guru rumah sukan': 'Sports house teachers', 'Jawatankuasa Hari Sukan': 'Sports Day Committee', 'Notifikasi telefon': 'Phone notifications', 'pilihan': 'optional',
    'Telefon berbunyi bila acara anak anda diminta bersedia, supaya anak sempat lapor di khemah rumah. Tak perlu pantau web sepanjang hari. Tidak wajib: web tetap boleh digunakan tanpa notifikasi.':
      "Your phone alerts you when your child's event is called, so your child can report to the house tent in time. No need to watch the website all day. Optional: the website works without notifications.",
    'Urus notifikasi': 'Manage notifications', 'Urus': 'Manage', 'Cara mata dikira': 'How points are awarded', 'Masuk terus ke jumlah mata rumah': 'Added straight to the house total', 'Tempat': 'Place', 'Jawatankuasa': 'Committee', 'Galeri foto': 'Photo gallery', 'Pautan': 'Links',
    'Peraturan acara': 'Event rules', 'Peraturan akan dikemas kini.': 'Rules will be updated.', 'Data rekod akan dikemas kini.': 'Records will be updated.', 'Terima kasih kepada penaja': 'Thank you to our sponsors',
    'Keputusan cabutan': 'Draw results', 'Tapak khemah rumah': 'House tent sites', 'Tapak khemah': 'Tent site', 'Lorong balapan': 'Track lanes',
    'Lorong 5–8 mengikut susunan rumah yang sama seperti lorong 1–4.': 'Lanes 5–8 follow the same house order as lanes 1–4.',

    // ---------- Galeri ----------
    'Memuatkan gambar…': 'Loading photos…', 'Galeri gambar': 'Photo gallery', 'Galeri gambar terkini': 'Latest photos', 'Galeri Sukan 2027': 'Sports Gallery 2027', 'Gambar galeri': 'Gallery photo', 'Gambar': 'Photo',
    'Gambar tidak dapat dimuatkan.': 'The photo could not be loaded.', 'Semua gambar': 'All photos', 'Slaid galeri': 'Gallery slideshow', 'slaid': 'slideshow', 'Galeri skrin penuh': 'Full screen gallery', 'Jeda': 'Pause', 'Main': 'Play', 'Skrin penuh': 'Full screen',
    'Galeri akan dikemas kini': 'Gallery coming soon', 'Gambar-gambar Hari Sukan 2027 akan dimuat naik di sini. Nantikan!': 'Sports Day 2027 photos will be uploaded here. Stay tuned!',
    'Kongsi gambar anda': 'Share your photos', 'Ada gambar menarik hari ini? Hantar di sini, terus keluar dalam galeri.': 'Got a great photo today? Send it here and it goes straight into the gallery.',
    'Ada gambar menarik hari ini? Hantar di sini. Gambar disemak oleh sekolah sebelum dipaparkan.': 'Got a great photo today? Send it here. The school checks photos before they are shown.',
    'Kongsi gambar sukan': 'Share your photos', 'Imbas dengan kamera telefon': 'Scan with your phone camera', 'Kod QR kongsi gambar': 'QR code to share photos',
    'Pilih gambar': 'Choose photos', 'Maksimum 5 gambar sekali hantar': 'Up to 5 photos at a time', 'Maksimum 5 gambar sekali hantar.': 'Up to 5 photos at a time.', 'Nama anda (pilihan)': 'Your name (optional)', 'Contoh: Ibu Aisyah': "Example: Aisyah's mum",
    'Keterangan (pilihan)': 'Caption (optional)', 'Contoh: Larian 100m Kat. C': 'Example: 100m race, Cat. C',
    'Saya setuju gambar ini dipaparkan kepada umum di web sekolah, dan gambar ini sesuai untuk dikongsi.': 'I agree to this photo being shown publicly on the school website, and it is suitable for sharing.',
    'Semua gambar disemak oleh pihak sekolah sebelum dipaparkan dalam galeri.': 'The school checks all photos before they appear in the gallery.',
    'Gambar terus dipaparkan dalam galeri. Pihak sekolah boleh membuang gambar yang tidak sesuai.': 'Photos appear in the gallery right away. The school may remove unsuitable photos.',
    'Hantar gambar': 'Send photos', 'Menghantar…': 'Sending…', 'Cuba hantar semula': 'Try sending again', 'Buang': 'Remove', 'Terima kasih!': 'Thank you!', 'Lihat dalam galeri': 'View in gallery',
    'Format gambar ini tidak disokong. Pilih gambar JPG atau PNG.': 'This photo format is not supported. Choose a JPG or PNG.',

    // ---------- Kongsi papan markah ----------
    'Kongsi papan markah': 'Share scoreboard', 'Menyediakan gambar…': 'Preparing image…', 'Gambar papan markah terkini': 'Latest scoreboard image', 'Kongsi gambar (WhatsApp dan lain-lain)': 'Share image (WhatsApp and more)',
    'Muat turun gambar': 'Download image', 'Hantar teks sahaja': 'Send text only', 'Muat turun gambar, kemudian lampirkan dalam WhatsApp.': 'Download the image, then attach it in WhatsApp.', 'Hantar teks ke WhatsApp': 'Send text to WhatsApp',
    'Kedudukan terkini': 'Latest standings', 'Kedudukan terkini:': 'Latest standings:', 'Mata rasmi': 'Official points', 'Sekolah Tinta — kedudukan terkini': 'Sekolah Tinta — latest standings',
    '(termasuk keputusan sementara)': '(includes provisional results)', 'Keputusan rasmi:': 'Official results:', 'Keputusan sementara:': 'Provisional results:',

    // ---------- Notifikasi ----------
    'Pasang notifikasi': 'Turn on notifications', 'Notifikasi dipasang': 'Notifications on', 'Mahu telefon berbunyi bila anak anda dipanggil?': 'Want your phone to alert you when your child is called?',
    'Telefon anda berbunyi bila acara anak diminta': "Your phone alerts you when your child's event is told to", 'bersedia': 'get ready',
    'Anak sempat lapor di khemah rumah, tidak terlepas acara.': 'Your child reports to the house tent in time and never misses an event.', 'Tak perlu pantau web sepanjang hari.': 'No need to watch the website all day.',
    'Percuma, pilihan sahaja dan boleh dimatikan bila-bila masa.': 'Free, optional, and you can turn it off anytime.',
    'Tekan butang': 'Tap', 'Kongsi': 'Share', 'di bawah skrin Safari.': 'at the bottom of Safari.', 'Pilih': 'Select', '(Tambah ke Skrin Utama).': '.', 'Buka app': 'Open the app',
    'di skrin utama, kemudian tekan': 'on your home screen, then tap', 'sekali lagi.': 'again.',
    'iPhone hanya membenarkan notifikasi daripada app yang dipasang di skrin utama (iOS 16.4 ke atas).': 'iPhone only allows notifications from apps added to the home screen (iOS 16.4 or later).',
    'Telefon atau pelayar ini tidak menyokong notifikasi. Cuba buka pautan dalam': 'This phone or browser does not support notifications. Try opening the link in', '(Android) atau': '(Android) or',
    '(iPhone). Anda masih boleh melihat kad "Sila bersedia" di laman utama.': '(iPhone). You can still see the "Get ready" card on the home page.',
    'Notifikasi disekat untuk laman ini. Buka tetapan pelayar › Notifikasi › benarkan laman ini, kemudian cuba lagi.': 'Notifications are blocked for this site. Open browser settings › Notifications › allow this site, then try again.',
    '✓ Notifikasi dipasang': '✓ Notifications on', 'sudah diuji': 'tested', 'Anak anda': 'Your children', 'Belum ada. Taip nama anak di bawah.': "None yet. Type your child's name below.", 'Taip nama anak untuk tambah': "Type your child's name to add",
    'Uji bunyi': 'Test sound', 'Matikan notifikasi': 'Turn off notifications', 'Sedang memasang…': 'Turning on…', 'Pastikan telefon tidak dalam mod senyap.': 'Make sure your phone is not on silent.',
    'Pastikan telefon tidak dalam mod senyap. Mahu bunyi lain yang lebih kuat?': 'Make sure your phone is not on silent. Want a louder sound?', 'Tetapan › Apps › Chrome › Notifikasi': 'Settings › Apps › Chrome › Notifications', '› pilih laman ini ›': '› select this site ›', 'Bunyi': 'Sound',
    'Pastikan telefon tidak dalam mod senyap. Mod contoh: cuba tekan': 'Make sure your phone is not on silent. Demo mode: try tapping', '. Mod contoh: cuba tekan': '. Demo mode: try tapping', 'di laman admin pada telefon yang sama.': 'on the admin page on the same phone.',
    'Pasang app di skrin utama (pilihan)': 'Add the app to your home screen (optional)', 'Menghantar notifikasi ujian…': 'Sending a test notification…', 'Tunggu sebentar.': 'One moment.', 'Langkah terakhir: ujian': 'Last step: test',
    'Kami baru hantar satu notifikasi ujian. Adakah telefon anda berbunyi?': 'We just sent a test notification. Did your phone make a sound?', 'Ya, berbunyi': 'Yes, it did', 'Tidak berbunyi': 'No sound',
    'Tiada apa-apa muncul? Tunggu 10 saat, kemudian pilih': 'Nothing showed up? Wait 10 seconds, then select', 'Matikan mod senyap (suis di tepi iPhone) dan': 'Turn off silent mode (the switch on the side of the iPhone) and', 'Fokus / Jangan Ganggu': 'Focus / Do Not Disturb',
    'Buka': 'Open', 'Tetapan › Pemberitahuan › Sukan Tinta': 'Settings › Notifications › Sukan Tinta', ': hidupkan': ': turn on', 'Benarkan': 'Allow', 'dan': 'and', 'Pastikan app dibuka dari ikon': 'Make sure you open the app from the', 'di skrin utama.': 'icon on your home screen.',
    'Matikan mod senyap dan': 'Turn off silent mode and', 'Jangan Ganggu': 'Do Not Disturb', ', kuatkan bunyi notifikasi.': ', and turn up the notification volume.', ': benarkan, dan pastikan laman ini dibenarkan.': ': allow, and make sure this site is allowed.',
    'Matikan': 'Turn off', 'Penjimat bateri': 'Battery saver', 'untuk Chrome jika ada.': 'for Chrome if it is on.', 'Cuba langkah ini, kemudian uji sekali lagi:': 'Try these steps, then test again:', 'Uji sekali lagi': 'Test again', 'Sudah berbunyi': 'It works now',
    'Jika masih tidak berbunyi, jangan risau: kad': "If there is still no sound, don't worry: the", 'tetap dipaparkan di laman utama.': 'card still appears on the home page.', 'Notifikasi dimatikan.': 'Notifications turned off.', 'Tambah': 'Add',
    'Bagus! Notifikasi sudah sedia. Anda boleh tutup tetingkap ini.': 'Great! Notifications are ready. You can close this window.', 'Notifikasi disekat. Benarkan dalam tetapan telefon, kemudian cuba lagi.': 'Notifications are blocked. Allow them in your phone settings, then try again.',
    'Kebenaran notifikasi belum diberi.': 'Notification permission has not been given.', 'Notifikasi belum disediakan oleh sekolah.': 'The school has not set up notifications yet.',
    'Panggilan': 'Call', 'Baik, faham': 'OK, got it', 'Sila lapor ke': 'Please report to the', 'Kumpulkan peserta dan hantar ke': 'Gather the athletes and send them to the', 'sekarang.': 'now.',
    'Kami baru hantar satu notifikasi ujian. Apa yang berlaku?': 'We just sent a test notification. What happened?', 'Mesej sudah tiba di telefon ini': 'The message has reached this phone', 'Berbunyi dan mesej pop-up': 'Sound and pop-up message', 'Berbunyi, tiada pop-up': 'Sound, but no pop-up',
    'Tukar bunyi atau hidupkan pop-up': 'Change the sound or turn on pop-ups', 'Hidupkan pop-up di telefon anda': 'Turn on pop-ups on your phone', 'Telefon biasanya menetapkan notifikasi laman web kepada bunyi sahaja. Tukar sekali sahaja:': 'Phones usually set website notifications to sound only. You only need to change this once:', 'Sudah pop-up': 'It pops up now',
    'Pop-up:': 'Pop-up:', 'Tukar bunyi:': 'Change sound:', 'buka': 'open', ', kemudian hidupkan': ', then turn on',
    'Sepanduk': 'Banners', 'Tetapan › Bunyi & Haptik › Amaran Lalai': 'Settings › Sounds & Haptics › Default Alerts', '(iOS 17.2 ke atas). Bunyi app lain yang guna bunyi lalai turut bertukar.': '(iOS 17.2 or later). Other apps that use the default sound will change too.', 'Leret bar atas ke bawah,': 'Swipe down from the top of the screen,',
    'tekan lama': 'press and hold', 'notifikasi ujian, kemudian pilih': 'the test notification, then choose', 'jika ada senarai.': 'if you see a list.', 'hidupkan': 'turn on',
    'Pop-up': 'Pop-up', '(Pop on screen).': '(Pop on screen).', 'tekan': 'tap', ', kemudian pilih bunyi yang anda suka.': ', then choose the sound you like.',
    'Samsung: pilihan ini tiada? Buka': 'Samsung: option not there? Open', 'Tetapan › Notifikasi › Tetapan lanjutan': 'Settings › Notifications › Advanced settings', ', hidupkan': ', turn on', 'Urus kategori notifikasi': 'Manage notification categories',
    ', kemudian cuba semula.': ', then try again.',
    'Belum siap: pop-up wajib dihidupkan': 'Not finished: pop-ups must be turned on', 'Tanpa pop-up, telefon hanya berbunyi dan anda mungkin terlepas panggilan anak.': 'Without pop-ups your phone only makes a sound, and you may miss your child\'s call.', 'Uji pop-up sekarang': 'Test the pop-up now', 'Uji notifikasi': 'Test notification',
    '✓ Notifikasi dipasang · sudah diuji': '✓ Notifications on · tested', 'Langkah terakhir (wajib): pop-up': 'Last step (required): pop-up', 'Kami baru hantar satu notifikasi ujian. Adakah mesej pop-up di skrin?': 'We just sent a test notification. Did the message pop up on your screen?', 'Ya, mesej pop-up': 'Yes, it popped up',
    'Bunyi sahaja, tiada pop-up': 'Sound only, no pop-up', 'Wajib: hidupkan pop-up di telefon anda': 'Required: turn on pop-ups on your phone', 'Sudah hidupkan, uji sekali lagi': 'I\'ve turned it on, test again', 'Notifikasi belum siap: pop-up wajib dihidupkan.': 'Notifications not finished: pop-ups must be turned on.',
    'Selesaikan': 'Finish', 'Selesaikan notifikasi': 'Finish notifications',
    'Kongsi gambar': 'Share image', 'Muat turun': 'Download', 'Kiraan hari ke Hari Sukan': 'Countdown to Sports Day', 'Main semula animasi': 'Replay animation',
    'Empat permata. Satu juara.': 'Four jewels. One champion.',
    'Taip kata semangat…': 'Type a cheer…',
    '🔈 Bunyi': '🔈 Sound',
    '🔇 Bunyi': '🔇 Sound',
    '🔊 Bunyi': '🔊 Sound',
    'Masuk sebagai admin': 'Admin sign in',
    'Taip ucapan dahulu.': 'Type a cheer first.',
    'Pautan dan nombor telefon tidak dibenarkan.': 'Links and phone numbers are not allowed.',
    'Mari guna ayat yang baik dan bersemangat.': 'Let\'s keep it kind and positive.',
    'Tunggu sebentar sebelum hantar lagi.': 'Wait a moment before sending again.',
    'Terlalu banyak ucapan. Cuba lagi sebentar.': 'Too many messages. Try again shortly.',
    'Ruang ucapan ditutup.': 'Messages are closed.',
    'Web masih ditutup kepada awam. Hanya telefon ini nampak halaman penuh.': 'The site is still closed to the public. Only this phone sees the full site.',
    'Buka di web admin': 'Open it in web admin',
    'Tutup semula': 'Close again',
    'Hantar': 'Send',
    'Web DIBUKA kepada awam': 'Site is OPEN to the public',
    'Web DITUTUP: orang awam nampak halaman coming soon': 'Site is CLOSED: the public sees the coming soon page',
    'Semua orang boleh lihat jadual, carian anak dan papan markah.': 'Everyone can see the schedule, child search and scoreboard.',
    'Jadual dan carian anak tidak dihantar kepada orang awam. Halaman guru, pengadil dan admin berfungsi seperti biasa.': 'The schedule and child search are not sent to the public. Teacher, referee and admin pages work as usual.',
    'Tekan sekali lagi untuk sahkan': 'Press again to confirm',
    'Buka web kepada awam': 'Open site to the public',
    'Lihat halaman coming soon': 'View coming soon page',
    'Isi halaman coming soon': 'Coming soon page content',
    'Kosongkan kotak untuk guna teks asal. Teks yang ditaip di sini tidak diterjemah.': 'Leave a box empty to use the original text. Text typed here is not translated.',
    'Tajuk besar': 'Main title',
    'Teks kecil di atas tajuk': 'Small text above title',
    'Ayat di bawah kiraan hari': 'Line below the countdown',
    'Pautan muzik': 'Music link',
    'Boleh guna: fail .mp3, Google Drive (Anyone with the link) atau YouTube. Fail .mp3 paling lancar. Telefon hanya membenarkan muzik bermula selepas pelawat menyentuh skrin kali pertama.': 'Works with: an .mp3 file, Google Drive (Anyone with the link) or YouTube. An .mp3 file is smoothest. Phones only allow music to start after the visitor first touches the screen.',
    'Benarkan pelawat menaip ucapan': 'Let visitors type cheers',
    'Perkataan tambahan yang disekat (asingkan dengan koma)': 'Extra blocked words (separate with commas)',
    'Ucapan pelawat': 'Visitor cheers',
    'Ucapan terus dipapar kepada semua (40 terkini). Kata kesat, pautan dan nombor telefon ditolak sendiri. Tekan Padam jika ada yang tidak sesuai.': 'Cheers appear to everyone straight away (latest 40). Bad words, links and phone numbers are rejected automatically. Press Delete if any are unsuitable.',
    'Padam semua ucapan': 'Delete all cheers',
    'Belum ada ucapan.': 'No cheers yet.',
    'Berhenti': 'Stop',
    'Memuatkan muzik…': 'Loading music…',
    '✅ Muzik berfungsi.': '✅ Music works.',
    'Jika video di bawah berbunyi, pautan ini berfungsi.': 'If the video below plays with sound, this link works.',
    'Muzik tidak dapat dimainkan daripada pautan ini. Cuba pautan .mp3 atau YouTube.': 'Music cannot be played from this link. Try an .mp3 or YouTube link.',
    'Pautan muzik tidak sah. Ia mesti bermula dengan https://': 'Invalid music link. It must start with https://',
    'Halaman coming soon disimpan.': 'Coming soon page saved.',
    'Web kini DIBUKA kepada awam.': 'The site is now OPEN to the public.',
    'Web kini DITUTUP. Orang awam nampak halaman coming soon.': 'The site is now CLOSED. The public sees the coming soon page.',
    'Ucapan dipadam.': 'Cheer deleted.',
    'Semua ucapan dipadam.': 'All cheers deleted.',
    'Tarikh kiraan (kosong = tarikh hari sukan)': 'Countdown date (empty = Sports Day date)',
    'Kongsi kiraan': 'Share countdown',
    'Lari Pecut': 'Sprint',
    'Ujian amaran Hari Sukan': 'Sports Day test alert', 'Acara anak anda dipanggil. Buka app untuk butiran.': "Your child's event has been called. Open the app for details.",

    // ---------- Paparan TV & cabutan ----------
    'Paparan skrin besar': 'Big screen view', '✓ Keputusan rasmi': '✓ Official results', 'Menunggu pengesahan keputusan': 'Awaiting result confirmation', 'Masa berjalan': 'Elapsed time',
    'Keputusan sedang disahkan oleh Ketua Hakim.': 'The Chief Official is confirming the result.', 'Mata dimasukkan ke papan markah sebaik sahaja RASMI.': 'Points go on the scoreboard as soon as the result is OFFICIAL.',
    'Mesyuarat': 'Meeting', 'Khemah': 'Tents', 'Lorong': 'Lanes', 'Bracket pra-acara': 'Pre-event brackets', 'Cabutan Hari Sukan 2027': 'Sports Day 2027 Draw', 'Menunggu cabut undi': 'Waiting to be drawn', 'Baru dicabut': 'Just drawn', 'Sudah dicabut': 'Already drawn',
    'Lorong 5–8 ikut susunan yang sama': 'Lanes 5–8 follow the same order', 'Undian': 'Draw', 'Keputusan undian': 'Draw result', '✓ Siap': '✓ Done', 'Sedang diundi': 'Drawing now', 'Belum': 'Not yet', 'Cabut undi…': 'Drawing…', '📢 Notis': '📢 Notice',
    'Kedudukan khemah akan mempengaruhi kedudukan perbarisan dan tempat duduk rumah sukan.': 'The tent position decides the march past position and the seating of each house.', 'Lorong 5–8 ikut 1–4': 'Lanes 5–8 follow 1–4', 'Cabutan umum': 'General draw', 'lagi menunggu': 'more waiting',
    '🎉 Semua cabutan selesai': '🎉 All draws completed', 'Acara yang siap dicabut akan muncul di sini': 'Completed draws will appear here', 'Cabutan yang lebih awal akan bergerak di sini': 'Earlier draws will scroll here', 'slot telah diundi': 'slots drawn', 'SA1': 'SF1', 'SA2': 'SF2',

    // ---------- Pemilih /pilih ----------
    'Pilih paparan': 'Choose a view', 'Untuk guru & urus setia. Tekan salah satu.': 'For teachers & the secretariat. Tap one.', 'Pilih web': 'Choose a website', 'Web rasmi': 'Official website',
    'Papan markah, jadual & keputusan rasmi': 'Scoreboard, schedule & official results', 'terbuka kepada ibu bapa': 'open to parents', 'Atlet, acara & mata rumah anda': "Your house's athletes, events & points", 'password rumah': 'house password',

    // ---------- Guru ----------
    'Paparan guru rumah': 'House teacher view', 'Log masuk guru': 'Teacher login', 'Satu password untuk setiap rumah': 'One password for each house', 'Masukkan password rumah anda. Anda akan terus dibawa ke laman rumah anda.': "Enter your house password. You will go straight to your house's page.",
    'Mod contoh: cuba': 'Demo mode: try', 'Amaran telefon belum disediakan oleh sekolah.': 'The school has not set up phone alerts yet.', 'iPhone: tekan': 'iPhone: tap', ', buka app dari skrin utama, kemudian hidupkan amaran di sini.': ', open the app from your home screen, then turn on alerts here.',
    'Notifikasi disekat. Buka tetapan pelayar › Notifikasi › benarkan laman ini.': 'Notifications are blocked. Open browser settings › Notifications › allow this site.', 'Telefon atau pelayar ini tidak menyokong amaran. Cuba Chrome (Android) atau Safari (iPhone).': 'This phone or browser does not support alerts. Try Chrome (Android) or Safari (iPhone).',
    'Matikan amaran': 'Turn off alerts', 'Hidupkan amaran telefon': 'Turn on phone alerts', 'Amaran telefon guru': 'Teacher phone alerts', 'Amaran guru dimatikan.': 'Teacher alerts turned off.',
    'Pendaftaran ditutup dalam': 'Registration closes in', 'Ubah dalam tab INFO Sheet Admin.': 'Change this in the INFO tab of the Admin Sheet.', 'Pendaftaran ditutup': 'Registration closes', 'Pendaftaran sudah ditutup': 'Registration has closed', 'Semua acara cukup kuota': 'All events have enough athletes', 'Tiada acara yang kurang atlet.': 'No event is short of athletes.',
    'Markah rumah': 'House points', 'Peringatan hari sukan': 'Sports day reminders', 'Masa berkumpul': 'Assembly time', 'Selepas cabutan': 'After the draw', '💬 Hubungi urus setia (WhatsApp)': '💬 Contact the secretariat (WhatsApp)',
    'Ahli': 'Members', 'Belum ada acara': 'No event yet', 'Acara cukup kuota': 'Events with enough athletes', 'Setiap murid': 'Every student', 'wajib masuk sekurang-kurangnya 1 acara': 'must join at least 1 event', '. Semua ahli sudah ada acara.': '. All members have an event.',
    'dalam Google Sheet perlu disemak. Lihat lajur STATUS (kuning atau merah).': 'in the Google Sheet need checking. See the STATUS column (yellow or red).', 'Buka Google Sheet (mod contoh)': 'Open Google Sheet (demo mode)', 'Ahli rumah': 'House members', 'Tapis ahli': 'Filter members', 'Cari ahli': 'Search members', 'Cari nama atau kelas': 'Search name or class',
    'Muat turun senarai (PDF)': 'Download lists (PDF)', '📄 Senarai murid rumah': '📄 House student list', '🏃 Senarai peserta sukan': '🏃 Sports athlete list', 'Senarai murid disusun ikut kelas. Senarai peserta disusun ikut acara.': 'The student list is sorted by class. The athlete list is sorted by event.',
    'Belum ada peserta didaftarkan. Daftar dalam Google Sheet rumah dahulu.': 'No athletes registered yet. Register them in the house Google Sheet first.', 'PDF siap.': 'PDF ready.', 'KETUA': 'HEAD',
    'Senarai murid rumah sukan': 'Sports house student list', 'Senarai peserta sukan': 'Sports athlete list', 'Ketua rumah': 'House head', 'Kat.': 'Cat.', 'L/P': 'M/F', 'Bil.': 'No.', 'Tiada peserta lagi': 'No athletes yet',
    'Acara & kuota': 'Events & quota', 'Tiada acara': 'No event', 'Semua ahli sudah masuk sekurang-kurangnya satu acara.': 'All members have joined at least one event.', 'Tiada nama.': 'No names.',

    // ---------- Admin: umum & ringkasan ----------
    'Paparan admin': 'Admin view', 'Bahagian admin': 'Admin sections', 'Ringkasan': 'Summary', 'Penyertaan': 'Entries', 'Tetapan': 'Settings', 'Log masuk admin': 'Admin login', 'Untuk urus setia Hari Sukan sahaja': 'For the Sports Day secretariat only', 'Masukkan kod admin.': 'Enter the admin code.', 'Kod admin': 'Admin code',
    'Mod contoh: kod': 'Demo mode: code', ', password God Master': ', God Master password', 'Paparan TV / projektor': 'TV / projector view', 'Papan markah besar untuk skrin di padang. Dikemas kini sendiri, mata naik turun beranimasi.': 'A big scoreboard for the screen at the field. It updates itself, with animated points.', 'Buka paparan TV': 'Open TV view',
    'Mata RASMI sahaja (sama seperti paparan ibu bapa).': 'OFFICIAL points only (same as the parents\' view).', 'Persediaan': 'Preparation', 'Acara cukup kuota (4 rumah)': 'Events with enough athletes (4 houses)', 'Murid belum ada acara': 'Students with no event',
    'Setiap murid wajib masuk sekurang-kurangnya 1 acara. Tiada had maksimum.': 'Every student must join at least 1 event. No upper limit.', 'Tiada acara ditanda sedang berlangsung.': 'No event is marked as live.', 'Tiada acara diumumkan bersedia.': 'No event has been called.', 'Urus acara & keputusan': 'Manage events & results',
    'Menunggu kelulusan': 'Awaiting approval', 'Ditolak': 'Rejected', 'Tiada keputusan menunggu.': 'No results waiting.', 'Tiada senarai. Isi blok COMMITTEE 2027 (NO | NAMA | JAWATAN) dalam master list tab "RUMAH SUKAN 2027".': 'No list. Fill in the COMMITTEE 2027 block (NO | NAMA | JAWATAN) in the master list tab "RUMAH SUKAN 2027".',
    'Ditolak. Betulkan dan hantar semula untuk kelulusan.': 'Rejected. Correct it and resubmit for approval.', 'Menunggu kelulusan Ketua Hakim': 'Waiting for approval by the Chief Official',

    // ---------- Admin: keputusan ----------
    'Tidak dikira dalam markah. Betulkan dan hantar semula: Ketua Hakim akan semak semula.': 'Not counted in the points. Correct and resubmit: the Chief Official will review it again.', 'Tekan': 'Tap', 'Mula': 'Start', 'bila acara bermula: acara': 'when an event begins: the', 'seterusnya dalam jadual': 'next event in the schedule',
    'terus dipanggil bersedia dan amaran dihantar kepada ibu bapa & guru. Butang': 'is called right away and alerts go to parents & teachers. The', 'Sedia': 'Call', 'hanya untuk panggil awal secara manual. Masukkan keputusan selepas tamat.': 'button is only for calling an event early by hand. Enter the results after it ends.',
    'DITOLAK': 'REJECTED', 'Ketua Hakim menekan': 'The Chief Official pressed', 'Gagal': 'Reject', 'Lulus': 'Approve', '. Keputusan ini': '. This result is', 'tidak dikira': 'not counted', 'dalam markah. Tekan': 'in the points. Tap', 'Betulkan keputusan': 'Correct results', ', semak tempat dan nama, kemudian tekan': ', check the places and names, then tap', 'Hantar semula': 'Resubmit',
    '. Ketua Hakim akan semak semula (Lulus/Gagal).': '. The Chief Official will review it again (Approve/Reject).', 'Isi markah perbarisan': 'Enter march past marks', 'Batal sedia': 'Cancel call', 'Pinda keputusan': 'Amend results', 'Masukkan keputusan': 'Enter results', 'Padam keputusan': 'Delete results', 'Lihat keputusan': 'View results',
    'Semua tempat dan mata acara ini dibuang, dan acara kembali "akan datang". Perlu password God Master.': 'All places and points for this event are removed and it goes back to "upcoming". The God Master password is required.', 'Password God Master': 'God Master password', 'Ya, padam': 'Yes, delete', 'Simulasi butang Telegram Sir Akmal:': "Simulate Sir Akmal's Telegram buttons:",
    'Pilih rumah bagi setiap tempat. Mata dikira automatik.': 'Choose a house for each place. Points are calculated automatically.', 'Nama peserta (tekan nama di bawah atau taip)': 'Athlete name (tap a name below or type)', 'Peserta berdaftar': 'Registered athletes', 'Semua peserta berdaftar rumah ini sudah dipilih di tempat lain.': "All of this house's registered athletes are already used in other places.", 'Tiada peserta berdaftar dari rumah ini.': 'No registered athletes from this house.',
    'Masa / jarak (pilihan)': 'Time / distance (optional)', 'Password God Master (untuk pinda)': 'God Master password (to amend)', 'Simpan pindaan': 'Save changes', 'Hantar semula untuk kelulusan': 'Resubmit for approval', 'Hantar keputusan': 'Submit results',
    'Keputusan akan berstatus SEMENTARA dan dihantar untuk kelulusan Ketua Hakim.': 'The results will be PROVISIONAL and sent to the Chief Official for approval.', 'Keputusan akan berstatus SEMENTARA dan dihantar semula untuk kelulusan Ketua Hakim.': 'The results will be PROVISIONAL and sent again to the Chief Official for approval.',
    'Pilih sekurang-kurangnya rumah untuk Tempat 1.': 'Choose at least the house for 1st place.', 'Acara berpasukan: setiap rumah hanya satu tempat.': 'Team event: each house can take only one place.', 'Keputusan disimpan.': 'Results saved.', 'Panggilan bersedia dibatalkan.': 'The call has been cancelled.', 'Acara ditanda sedang berlangsung.': 'Event marked as live.',
    'Peserta dipanggil: semua paparan tunjuk "Sila bersedia".': 'Athletes called: all views now show "Get ready".', 'Masukkan password God Master.': 'Enter the God Master password.', 'Sir Akmal tekan Lulus: keputusan kini RASMI.': 'Sir Akmal pressed Approve: the result is now OFFICIAL.', 'Sir Akmal tekan Gagal: keputusan dikunci, perlu semak semula.': 'Sir Akmal pressed Reject: the result is locked and needs checking.',

    // ---------- Admin: penyertaan, perbarisan, cetakan ----------
    'Acara & peserta': 'Events & athletes', 'Cetak semua: satu borang setiap muka surat. Pilih': 'Print all: one form per page. Select', 'Simpan sebagai PDF': 'Save as PDF', 'di tetingkap cetak untuk dapatkan fail PDF.': 'in the print window to get a PDF file.', 'Cetak': 'Print', 'Semua sudah ada acara.': 'Everyone has an event.',
    'NO. ACARA': 'EVENT NO.', 'JANTINA': 'GENDER', 'KATEGORI': 'CATEGORY', 'JENIS': 'TYPE', 'LORONG / NO': 'LANE / NO.', 'NAMA': 'NAME', 'KELAS': 'CLASS', 'MASA / KEDUDUKAN': 'TIME / POSITION', 'TARIKH / MASA': 'DATE / TIME',
    'Markah perbarisan': 'March past marks', 'Simpan markah perbarisan': 'Save march past marks',

    // ---------- Admin: tetapan ----------
    'Info untuk guru': 'Info for teachers', 'Dipapar di halaman guru rumah. Kosongkan untuk sembunyi.': 'Shown on the house teacher page. Leave blank to hide.', 'Tarikh tutup pendaftaran': 'Registration closing date', 'Masa berkumpul (hari sukan)': 'Assembly time (sports day)', 'cth. 7:00 pagi': 'e.g. 7:00 am', 'Pakaian setiap rumah': "Each house's attire", 'Simpan info guru': 'Save teacher info',
    'Nilai mata': 'Point values', 'Bila diubah, semua markah dikira semula.': 'Changing these recalculates all points.', 'Acara individu': 'Individual events', 'Acara berpasukan': 'Team events', 'Markah penuh perbarisan': 'Full march past marks', 'Nilai mata & had acara': 'Point values & event limit', 'Maksimum acara setiap murid (0 = tiada had)': 'Maximum events per student (0 = no limit)', 'Simpan & kira semula': 'Save & recalculate',
    'Password rumah sukan': 'House passwords', 'sudah ditetapkan': 'set', 'Password baharu (kosong = tidak tukar)': 'New password (blank = no change)', 'Guru taip password rumah sahaja; password menentukan rumah. Untuk tukar, isi kotak password baharu; kosongkan kotak yang tidak mahu ditukar.': 'Teachers type only the house password; the password decides the house. To change one, fill in the new password box; leave a box blank to keep it unchanged.', 'Tunjuk password': 'Show passwords', 'Sembunyi password': 'Hide passwords',
    'Penyelaras undian': 'Draw coordinator', 'Mod Undian Mesyuarat': 'Meeting Draw Mode', '✅ sudah ditetapkan': '✅ set', '⚠️ belum ditetapkan': '⚠️ not set', 'Password undian baharu (min 6)': 'New draw password (min 6)', 'Simpan password': 'Save passwords',
    'Pautan untuk diedarkan': 'Links to share', 'Ibu bapa': 'Parents', 'Guru (semua rumah)': 'Teachers (all houses)', 'Salin': 'Copy', 'Disalin': 'Copied', 'Password tidak ada dalam pautan. Beri password rumah kepada guru rumah masing-masing secara berasingan.': 'Passwords are not in the links. Give each house password to its teachers separately.',
    'Mod contoh': 'Demo mode', 'Perubahan dalam mod contoh hanya disimpan dalam pelayar ini.': 'Changes in demo mode are saved in this browser only.', 'Set semula data contoh': 'Reset demo data', 'Salin pautan ini:': 'Copy this link:', 'Set semula semua data contoh?': 'Reset all demo data?',

    // ---------- Admin: galeri ----------
    'Memuatkan galeri…': 'Loading gallery…', '↻ Muat semula': '↻ Reload', 'Belum ada gambar dalam galeri.': 'No photos in the gallery yet.', 'Buang gambar': 'Remove photo', 'Pasti buang?': 'Remove it?', 'Membuang…': 'Removing…',

    // ---------- Admin: bracket ----------
    'Bracket & liga': 'Bracket & league', 'Bracket kalah mati & liga': 'Knockout brackets & leagues', 'Penentuan tempat ketiga': 'Third-place match', 'Pilih acara…': 'Choose an event…',
    'Skor dipapar LIVE di web ibu bapa, guru dan TV. Bila semua perlawanan tamat, keputusan Tempat 1–4 terus dihantar untuk kelulusan (SEMENTARA).': 'Scores show LIVE on the parents\' and teachers\' websites and on TV. When every match has ended, the 1st–4th results are sent for approval (PROVISIONAL).',
    'Keputusan acara ini sudah dihantar.  Ubah skor / padam perlu password God Master (keputusan dipinda sekali).': "This event's results have been submitted. Changing a score or deleting needs the God Master password (the results are amended too).", 'Ubah skor / padam perlu password God Master.': 'Changing a score or deleting needs the God Master password.',
    'Tukar pasangan separuh akhir': 'Change semi-final pairs', 'Padam bracket (God Master)': 'Delete bracket (God Master)', 'Rumah…': 'House…', 'Tukar pasangan': 'Change pairs', 'Cipta bracket': 'Create bracket', 'Pilih pasangan separuh akhir (atau undi rawak).': 'Choose the semi-final pairs (or draw at random).', 'Password God Master (bracket sudah bermula)': 'God Master password (bracket has started)',
    '🎲 Undi rawak': '🎲 Random draw', 'Simpan bracket': 'Save bracket', 'Menunggu keputusan separuh akhir.': 'Waiting for the semi-final results.', 'Tolak satu': 'Subtract one', 'Tambah satu': 'Add one', 'Belum mula': 'Not started', 'Seri — pemenang (penalti/lain-lain):': 'Draw — winner (penalties/other):', 'Catatan (cth. Penalti 4-3)': 'Note (e.g. Penalties 4-3)',
    '▶ Mula (LIVE)': '▶ Start (LIVE)', 'Tamat perlawanan': 'End match', 'Buka semula': 'Reopen', 'Menyimpan…': 'Saving…', 'Bracket disimpan. Tekan "Mula (LIVE)" bila perlawanan bermula.': 'Bracket saved. Tap "Start (LIVE)" when the match begins.', 'Masukkan password God Master dahulu (kotak di atas), kemudian tekan Padam sekali lagi.': 'Enter the God Master password first (box above), then tap Delete again.', 'Padam bracket acara ini?': "Delete this event's bracket?", 'Bracket dipadam.': 'Bracket deleted.',

    // ---------- Liga ----------
    'Liga': 'League', 'Pra-acara · Liga': 'Pre-event · League', 'Lawan': 'Played', 'Menang': 'Won', 'Seri': 'Drawn', 'Beza': 'Diff', 'Perlawanan seterusnya': 'Next match',
    'Skor liga sedang dipasang. Cuba lagi dalam 10 minit.': 'League scoring is being installed. Try again in 10 minutes.', 'Batal mula': 'Undo start', 'Kedudukan masih seri': 'Places still tied', 'Sahkan susunan': 'Confirm order',
    'Penyelaras sukan putuskan. Tekan rumah ikut susunan, yang di atas dahulu.': 'The sports coordinator decides. Tap the houses in order, highest first.',
    'Menang 1, seri ½, kalah 0. Jika sama: keputusan sesama mereka.': 'Win 1, draw ½, loss 0. If level: the result between them.',
    'Terbaik 3 set, 21 mata setiap set. Menang 3, kalah 0. Jika sama: beza set, beza mata, kemudian keputusan sesama mereka.': 'Best of 3 sets, 21 points each. Win 3, loss 0. If level: set difference, point difference, then the result between them.',
    'Menang 3, seri 1, kalah 0. Jika sama: beza skor, jumlah skor, kemudian keputusan sesama mereka.': 'Win 3, draw 1, loss 0. If level: score difference, total score, then the result between them.',
    'Keputusan acara ini sudah dihantar. Ubah skor perlu password God Master (keputusan dipinda sekali).': "This event's results have been submitted. Changing a score needs the God Master password (the results are amended too).",
    'Skor set tidak sah.': 'Invalid set score.', 'Pilih menang atau seri.': 'Choose a win or a draw.', 'Acara ini bukan liga.': 'This event is not a league.', 'Tiada kedudukan seri untuk diputuskan.': 'There are no tied places to decide.', 'Susunan rumah tidak lengkap.': 'The house order is incomplete.',

    // ---------- Admin: undian ----------
    'Untuk': 'For the', 'Penyelaras Sukan': 'Sports Coordinator', 'sahaja. Masukkan password undian untuk membuka alat undian bracket dan alat kawalan paparan TV.': 'only. Enter the draw password to open the bracket draw tool and the TV remote control.', 'Password undian': 'Draw password', 'Buka mod undian': 'Open draw mode', 'Memuat mod undian…': 'Loading draw mode…',
    '📺 Alat kawalan paparan TV': '📺 TV remote control', 'Kunci': 'Lock', 'Tekan untuk tukar paparan di skrin TV (TV yang dibuka dari web admin). Berubah sendiri dalam beberapa saat.': 'Tap to change what the TV shows (a TV opened from the admin website). It changes by itself within a few seconds.', 'Paparan TV': 'TV view', 'Mod undian mesyuarat': 'Meeting draw mode', 'Buka paparan TV di tab baharu': 'Open TV view in a new tab',
    'Senarai cabutan': 'Draw list', 'Tiada acara bracket. Tekan "Ubah senarai acara".': 'No bracket events. Tap "Edit event list".', 'TAPAK KHEMAH & LORONG BALAPAN (AKHIR SEKALI)': 'TENT SITES & TRACK LANES (LAST)', 'Lorong 1–4 (5–8 ikut)': 'Lanes 1–4 (5–8 follow)', 'Tapak 1–4': 'Sites 1–4', 'Ubah senarai acara': 'Edit event list', 'Simpan senarai': 'Save list',
    '✓ Cabutan disimpan & dipapar di TV dan web ibu bapa/guru.': '✓ Draw saved & shown on TV and the parent/teacher websites.', 'Semua rumah cabut serentak: tekan rumah ikut nombor lorong (1, 2, 3). Yang terakhir terisi sendiri.': 'All houses draw at once: tap the houses in lane order (1, 2, 3). The last one fills itself.', 'Semua rumah cabut serentak: tekan rumah ikut nombor tapak khemah (1, 2, 3). Yang terakhir terisi sendiri.': 'All houses draw at once: tap the houses in tent site order (1, 2, 3). The last one fills itself.',
    'Lorong 5–8 ikut susunan sama: rumah di lorong 1 juga lorong 5, lorong 2 → 6, dan seterusnya.': 'Lanes 5–8 follow the same order: the house in lane 1 also has lane 5, lane 2 → 6, and so on.', 'Tekan rumah ↓': 'Tap a house ↓', 'Kosongkan': 'Clear', '✅ Simpan & papar di TV': '✅ Save & show on TV', '↶ Batal cabutan ini': '↶ Undo this draw', '↶ Batal undian acara ini': "↶ Undo this event's draw",
    '✓ Bracket disimpan & dipapar di TV': '✓ Bracket saved & shown on TV', 'Semua rumah cabut serentak: tekan rumah ikut slot (SA1 A, SA1 B, SA2 A). Slot terakhir terisi sendiri.': 'All houses draw at once: tap the houses in slot order (SF1 A, SF1 B, SF2 A). The last slot fills itself.', '📄 PDF untuk dicetak': '📄 PDF to print', '✓ Semua undian selesai. Pilih': '✓ All draws completed. Select', 'untuk dapatkan fail PDF.': 'to get a PDF file.',
    'landskap': 'landscape', 'Satu PDF': 'One PDF', 'halaman 1 ringkasan undian (termasuk tapak khemah & lorong balapan), kemudian': 'page 1 is the draw summary (including tent sites & track lanes), then', 'satu helai setiap acara': 'one sheet per event', '(bracket + ruang markah pengadil). Sesuai untuk cetak, pengadil isi markah dan laporan.': '(bracket + space for the referee\'s scores). Good for printing, scoring by hand and reports.',
    'Masukkan password undian.': 'Enter the draw password.', 'Cabutan disimpan. Dipapar di TV & web.': 'Draw saved. Shown on TV & the website.', 'Undian disimpan. Bracket dipapar di TV & web.': 'Draw saved. The bracket is shown on TV & the website.', 'Batal cabutan ini? Keempat-empat tempat dikosongkan.': 'Undo this draw? All four places will be cleared.', 'Batal undian acara ini? Keempat-empat slot dikosongkan.': "Undo this event's draw? All four slots will be cleared.",
    'KEPUTUSAN CABUTAN MESYUARAT': 'MEETING DRAW RESULTS', 'BRACKET & BORANG MARKAH PENGADIL': "BRACKET & REFEREE'S SCORE SHEET", '(lorong 5–8 ikut susunan 1–4)': '(lanes 5–8 follow lanes 1–4)', 'Mesyuarat undian': 'Draw meeting', 'Format: Separuh akhir → Penentuan tempat ketiga & Akhir': 'Format: Semi-finals → Third-place match & Final',
    'SEPARUH': 'HALF', 'MASA': 'TIME', 'SKOR': 'SCORE', 'AKHIR': 'FINAL', 'JOHAN (1)': 'CHAMPION (1)', 'NAIB JOHAN (2)': 'RUNNER-UP (2)', 'KETIGA (3)': 'THIRD (3)', 'KEEMPAT (4)': 'FOURTH (4)',

    // ---------- Sijil (sijil.html, lulus.html, admin › Sijil, kad anak) ----------
    'Sijil': 'Certificates', 'SIJIL': 'CERTIFICATE', 'Claim sijil': 'Claim certificate', 'Menyemak sijil…': 'Checking certificate…', 'Sijil belum diluluskan': 'Certificate not approved yet', 'Sijil ini masih menunggu kelulusan sekolah. Cuba lagi kemudian.': 'This certificate is still awaiting school approval. Try again later.',
    'Sijil dibatalkan': 'Certificate cancelled', 'Sijil ini sudah dibatalkan atau diganti dengan sijil baharu. Cari nama murid untuk sijil terkini.': "This certificate was cancelled or replaced by a new one. Search the student's name for the latest certificate.", 'Sijil tidak sah': 'Invalid certificate', 'Tiada rekod sijil ini dalam sistem Sekolah Tinta.': 'There is no record of this certificate in the Sekolah Tinta system.',
    'Sijil sah': 'Valid certificate', 'Disahkan oleh Sekolah Tinta': 'Verified by Sekolah Tinta', 'Muat turun PDF': 'Download PDF', 'Nama': 'Name', 'Kelas': 'Class', 'Diluluskan oleh': 'Approved by', 'Menyediakan PDF…': 'Preparing PDF…', 'Tidak dapat disemak': 'Could not check',
    'Kelulusan sijil': 'Certificate approval', 'Kelulusan': 'Approval', 'Kelulusan sijil Hari Sukan': 'Sports Day certificate approval', 'Pratonton sijil': 'Certificate preview', 'Sesi tamat. Masuk semula.': 'Session expired. Log in again.', 'Anda ialah': 'You are the', 'Kod sekali guna daripada Sir Akmal': 'One-time code from Sir Akmal',
    'Password baharu (minimum 8 aksara)': 'New password (minimum 8 characters)', 'Ulang password baharu': 'Repeat new password', 'Sebentar…': 'One moment…', 'Simpan password & masuk': 'Save password & log in', 'Sudah ada password': 'I already have a password', 'Kali pertama atau lupa password': 'First time or forgot password', 'Tukar jawatan': 'Change role',
    'Tandatangan anda': 'Your signature', 'Nama & tandatangan anda': 'Your name & signature', 'Isi sekali sahaja. Kedua-duanya dicetak pada setiap sijil yang anda luluskan.': 'Fill this in once only. Both are printed on every certificate you approve.', 'Nama penuh': 'Full name', 'Tandatangan dalam kotak ini': 'Sign in this box',
    'Semak & simpan': 'Check & save', 'Betulkah nama dan tandatangan ini?': 'Are this name and signature correct?', 'Beginilah ia dicetak pada sijil. Semak ejaan nama.': 'This is how it is printed on the certificate. Check the spelling of the name.', 'Ya, betul. Simpan': 'Yes, correct. Save', 'Ubah semula': 'Change it', 'Isi nama penuh anda dahulu.': 'Fill in your full name first.', 'Isi nama penuh anda (3 hingga 60 aksara).': 'Fill in your full name (3 to 60 characters).', 'Kotak tandatangan': 'Signature box', 'Padam': 'Clear', 'Tukar nama atau tandatangan': 'Change name or signature', 'Kotak tandatangan masih kosong.': 'The signature box is still empty.',
    'Lihat sijil': 'View certificate', 'Pratonton sijil contoh': 'Preview sample certificate', 'Pratonton sijil': 'Certificate preview', 'Sijil sebenar yang sudah dirilis.': 'The real certificate, already released.', 'Belum dirilis. Tandatangan keluar selepas pelulus menekan Lulus.': 'Not released yet. Signatures appear after the approvers tap Approve.', 'Contoh sahaja, dengan nama dan tandatangan pelulus yang terkini.': 'Sample only, with the latest approver names and signatures.', 'Contoh sahaja. Nama atau tandatangan pelulus belum lengkap.': 'Sample only. An approver name or signature is still missing.',
    'Google Drive, ikut kelas': 'Google Drive, by class', 'Rekod kokurikulum.sekolahtinta.my': 'Records in kokurikulum.sekolahtinta.my', 'Buka folder sijil': 'Open certificate folder', 'Folder ini peribadi: hanya akaun Google Sir boleh buka.': "This folder is private: only Sir's Google account can open it.", 'Sebahagian sijil belum disimpan ke Google Drive. Muat semula untuk sambung.': 'Some certificates are not saved to Google Drive yet. Reload to continue.', 'Fail sijil tidak sah.': 'Invalid certificate file.',
    'Tiada sijil menunggu': 'No certificates waiting', 'Isi nama anda dahulu.': 'Fill in your name first.', 'Buang semua pilihan': 'Clear selection', 'Pilih semua': 'Select all', 'Muat semula': 'Reload', 'Pilih acara': 'Select event', 'Kelas tiada': 'No class', 'Lihat': 'View',
    'cth. ejaan nama salah': 'e.g. name misspelled', 'Tolak': 'Reject', 'Pratonton. Tandatangan dicetak selepas kedua-dua pelulus meluluskan.': 'Preview. Signatures are printed after both approvers have approved.', 'Dua password itu tidak sama. Taip semula.': 'The two passwords do not match. Type them again.',
    'Menunggu Ketua Hakim': 'Awaiting Chief Official', 'Menunggu Penyelaras Sukan': 'Awaiting Sports Coordinator', 'Menunggu Penyelaras Sukan dan Principal': 'Awaiting Sports Coordinator and Principal', 'Ketua Hakim': 'Chief Official', 'Jana kod Ketua Hakim': 'Create Chief Official code', 'Emel Ketua Hakim': 'Chief Official email',
    'Tiada rekod kokurikulum (Tahun 4 hingga Tingkatan 4 sahaja)': 'No co-curricular record (Year 4 to Form 4 only)', 'Sistem Kokurikulum (kelulusan coordinator kokurikulum)': 'Co-curricular system (approval by the co-curricular coordinator)',
    '⏳ Belum dihantar ke kokurikulum': '⏳ Not sent to the co-curricular system yet', '⏳ Akan dihantar semula ke kokurikulum': '⏳ Will be sent to the co-curricular system again', '⏳ Di sistem Kokurikulum, menunggu kelulusan coordinator': '⏳ In the co-curricular system, awaiting coordinator approval',
    '✓ Diluluskan coordinator kokurikulum': '✓ Approved by the co-curricular coordinator', '✗ Ditolak coordinator kokurikulum': '✗ Rejected by the co-curricular coordinator', '⚠️ Tidak diterima sistem Kokurikulum': '⚠️ Not accepted by the co-curricular system',
    'Hantar semula ke kokurikulum': 'Send to co-curricular again', 'Hantar semula semua yang gagal atau ditolak': 'Send all failed or rejected again',
    'Sistem Kokurikulum belum disambung. Salin SUKAN_RAHSIA ke Script Properties dahulu.': 'The co-curricular system is not connected yet. Copy SUKAN_RAHSIA into Script Properties first.', 'Tiada sijil yang gagal atau ditolak.': 'No failed or rejected certificates.', 'Sijil ini tidak boleh dihantar semula sekarang. Muat semula halaman.': 'This certificate cannot be sent again right now. Reload the page.', 'Tahun 4 hingga Tingkatan 4 sahaja.': 'Year 4 to Form 4 only.',
    '✓ Sudah masuk kokurikulum': '✓ In the co-curricular records', '⏳ Belum masuk kokurikulum': '⏳ Not in the co-curricular records yet', 'Rekod kokurikulum': 'Co-curricular records', 'Sijil yang sudah dirilis dan sama ada pencapaiannya sudah masuk kokurikulum.sekolahtinta.my.': 'Released certificates, and whether each achievement is in kokurikulum.sekolahtinta.my.',
    'Tiada keputusan menunggu': 'No results awaiting approval', 'Boleh juga diluluskan di Telegram seperti biasa.': 'You can also approve on Telegram as usual.', 'Tolak keputusan ini? Ia dipulangkan untuk dibetulkan.': 'Reject this result? It will be sent back for correction.', 'Selepas ini sijil dihantar kepada Penyelaras Sukan dan Principal.': 'The certificates then go to the Sports Coordinator and the Principal.', 'Tandatangan & luluskan': 'Sign & approve', 'Tandatangan semula': 'Sign again', 'Kemudian': 'Later',
    'Isi nama sekali sahaja. Tandatangan disimpan sebagai bukti setiap kali anda meluluskan.': 'Enter your name once. Your signature is kept as proof each time you approve.', 'Semak ejaan nama.': 'Check the spelling of your name.', 'Lulus. Keputusan RASMI.': 'Approved. The result is OFFICIAL.', 'Gagal. Keputusan ditolak.': 'Rejected. The result does not count.', 'Lulus.': 'Approved.', 'Gagal. Dipulangkan kepada pengadil.': 'Rejected. Sent back to the referee.', 'Mesej lama. Rujuk mesej terbaharu.': 'This result has changed. Check the latest version.', 'Menunggu Principal': 'Awaiting Principal', 'Dirilis': 'Released', 'Memuatkan sijil…': 'Loading certificates…', 'Sijil pencapaian': 'Achievement certificates', 'Sijil dijana sendiri dalam 1 minit selepas keputusan RASMI. Ibu bapa hanya nampak sijil yang sudah dirilis.': 'Certificates are created automatically within 1 minute after a result is OFFICIAL. Parents only see released certificates.',
    'Cetak sijil yang dirilis (PDF)': 'Print released certificates (PDF)', 'Ikut acara': 'By event', 'Ikut kelas': 'By class', 'Menyediakan…': 'Preparing…', 'Sediakan PDF': 'Prepare PDF', 'Belum ada sijil. Sijil dijana selepas keputusan acara RASMI.': 'No certificates yet. They are created after event results are OFFICIAL.', 'Tiada sijil dalam senarai ini.': 'No certificates in this list.', 'kelas tiada': 'no class',
    'Tiada ahli pasukan yang Sah dalam Sheet rumah.': 'No team members marked Sah in the house Sheet.', 'Nama peserta tidak diisi dalam keputusan.': 'The athlete name was not filled in the results.', 'Nama atau kelas salah: betulkan di master list, kemudian tekan Jana semula. Pemenang salah: pinda di tab Keputusan (God Master).': 'Wrong name or class: correct it in the master list, then tap Recreate. Wrong winner: amend it in the Results tab (God Master).',
    'Menjana… (sehingga 1 minit)': 'Creating… (up to 1 minute)', 'Jana semula': 'Recreate', 'Pelulus & tarikh sijil': 'Approvers & certificate date', 'Halaman kelulusan:': 'Approval page:', 'Tarikh pada sijil (kosong = tarikh acara)': 'Date on certificate (blank = event date)', 'Pelulus isi nama dan tandatangan sendiri di halaman kelulusan.': 'Approvers fill in their own name and signature on the approval page.',
    '✅ Password ditetapkan': '✅ Password set', '⏳ Kod sekali guna belum digunakan': '⏳ One-time code not used yet', '⚠️ Belum ada password': '⚠️ No password yet', '✅ tandatangan ada': '✅ signature saved', '⚠️ tandatangan belum ada': '⚠️ no signature yet', 'Simpan tarikh': 'Save date', 'Kod sekali guna (kali pertama atau lupa password)': 'One-time code (first time or forgot password)',
    'Pelulus bermula semula: password, nama dan tandatangan lama dipadam. Sijil yang sudah lulus tidak berubah. Isi God Master di atas dahulu.': 'The approver starts again: the old password, name and signature are deleted. Certificates already approved do not change. Fill in God Master above first.', 'Jana kod Penyelaras Sukan': 'Create Sports Coordinator code', 'Jana kod Principal': 'Create Principal code', 'Kod sekali guna': 'One-time code for the', '(sah 7 hari):': '(valid for 7 days):', 'Beri terus kepada beliau atau hantar melalui emel. Kod ini tidak dipapar lagi.': 'Give it directly to them or send it by email. This code will not be shown again.',
    'Emel Penyelaras Sukan': 'Sports Coordinator email', 'Emel Principal': 'Principal email', 'nama@contoh.com': 'name@example.com', 'Hantar ke emel': 'Send by email', '✅ Emel dihantar': '✅ Email sent', 'Password rumah ini belum ditetapkan.': 'This house has no password yet.', 'Terlalu banyak emel dihantar. Cuba lagi selepas 10 minit.': 'Too many emails sent. Try again in 10 minutes.', 'Alamat emel tidak sah.': 'Invalid email address.', 'Kod ini sudah digunakan atau tamat tempoh. Jana kod baharu.': 'This code has been used or has expired. Create a new one.',
    'Kebenaran emel belum diberi. Dalam Apps Script, pilih fungsi ujiEmel › Run › Allow.': 'Email permission has not been given. In Apps Script, choose the ujiEmel function › Run › Allow.', 'Emel gagal dihantar. Semak alamat dan cuba lagi.': 'The email could not be sent. Check the address and try again.', 'Kod.gs versi baharu belum dipasang dalam Apps Script.': 'The new Kod.gs has not been installed in Apps Script yet.', 'Jana kod baharu? Password, nama dan tandatangan lama pelulus ini akan dipadam. Sijil yang sudah lulus tidak berubah.': "Create a new code? This approver's old password, name and signature will be deleted. Certificates already approved do not change.",
    'Pelulus tidak sah.': 'Invalid approver.', 'Terlalu banyak cubaan. Cuba lagi selepas 10 minit.': 'Too many attempts. Try again after 10 minutes.', 'Kod sekali guna salah, sudah digunakan atau tamat tempoh. Minta kod baharu daripada Sir Akmal.': 'The one-time code is wrong, already used or expired. Ask Sir Akmal for a new one.', 'Password mesti sekurang-kurangnya 8 aksara.': 'The password must be at least 8 characters.', 'Pilih password yang lain.': 'Choose a different password.', 'Password belum ditetapkan. Guna kod sekali guna daripada Sir Akmal.': 'No password has been set. Use the one-time code from Sir Akmal.', 'Password salah.': 'Wrong password.',
    'Tandatangan tidak sah atau terlalu panjang. Cuba tandatangan semula.': 'The signature is invalid or too long. Try signing again.', 'Nama dan tandatangan disimpan.': 'Name and signature saved.', 'Tindakan tidak sah.': 'Invalid action.', 'Tulis sebab ditolak.': 'Write the reason for rejecting.', 'Simpan tandatangan anda dahulu.': 'Save your signature first.', 'Tiada sijil yang menunggu kelulusan anda dalam pilihan ini. Muat semula halaman.': 'No certificates in this selection are awaiting your approval. Reload the page.', 'Tarikh tidak sah.': 'Invalid date.',
    'Gambar sijil gagal dimuatkan. Cuba lagi.': 'The certificate images could not be loaded. Try again.', 'Sijil gagal dijana pada peranti ini.': 'The certificate could not be created on this device.', 'Sijil tidak tersedia dalam mod contoh.': 'Certificates are not available in demo mode.',

    // ---------- Mesej pelayan (Kod.gs / api.js) ----------
    'Kod admin tidak sah.': 'Invalid admin code.', 'Acara tiada.': 'Event not found.', 'Password God Master salah.': 'Wrong God Master password.', 'Perlu password God Master.': 'The God Master password is required.', 'Pilih 4 rumah berbeza untuk separuh akhir.': 'Choose 4 different houses for the semi-finals.', 'Bracket belum dicipta.': 'The bracket has not been created.', 'Perlawanan tidak sah.': 'Invalid match.',
    'Peserta belum diketahui. Tamatkan separuh akhir dahulu.': 'The teams are not known yet. Finish the semi-finals first.', 'Masukkan skor kedua-dua rumah.': "Enter both houses' scores.", 'Skor seri: pilih pemenang (cth. penalti) sebelum tamat.': 'Scores are level: choose the winner (e.g. penalties) before ending.', 'Tindakan tidak dikenali.': 'Unknown action.', 'Permintaan tidak sah.': 'Invalid request.', 'Skor tidak sah.': 'Invalid score.', 'Status tidak sah.': 'Invalid status.',
    'Password salah. Semak semula atau hubungi Sir Akmal.': 'Wrong password. Check it or contact Sir Akmal.', 'Password undian salah.': 'Wrong draw password.', 'Jenis cabutan tidak sah.': 'Invalid draw type.', 'Masukkan 4 rumah berbeza.': 'Enter 4 different houses.', 'Tiada cabutan untuk dibatalkan.': 'There is no draw to undo.', 'Rumah tidak sah.': 'Invalid house.', 'Undian acara ini sudah lengkap.': "This event's draw is already complete.", 'Rumah ini sudah dicabut untuk acara ini.': 'This house has already been drawn for this event.',
    'Bracket acara ini sudah bermula. Ubah di tab Bracket (God Master).': "This event's bracket has started. Change it in the Bracket tab (God Master).", 'Tiada undian untuk dibatalkan.': 'There is no draw to undo.', 'Undian lengkap. Bracket disimpan.': 'Draw complete. Bracket saved.', 'Pilih sekurang-kurangnya seorang anak.': 'Choose at least one child.', 'Password guru tidak sah. Log masuk semula.': 'Invalid teacher password. Log in again.', 'Selamat datang, Penyelaras.': 'Welcome, Coordinator.',
    'Amaran belum hidup di telefon ini. Hidupkan amaran dahulu.': 'Alerts are not on for this phone. Turn them on first.', 'Amaran belum disediakan oleh sekolah.': 'The school has not set up alerts yet.', 'Keputusan acara ini sudah dihantar. Perlu password God Master untuk pinda.': "This event's results have been submitted. The God Master password is required to amend them.", 'Keputusan dipinda dan terus RASMI (God Master).': 'Results amended and now OFFICIAL (God Master).',
    'Keputusan yang dibetulkan dihantar semula kepada Sir Akmal di Telegram (SEMENTARA). Auto RASMI selepas 30 minit jika tiada tindakan.': 'The corrected results were sent again to Sir Akmal on Telegram (PROVISIONAL). They become OFFICIAL after 30 minutes if no action is taken.', 'Keputusan SEMENTARA dihantar kepada Sir Akmal di Telegram. Auto RASMI selepas 30 minit jika tiada tindakan.': 'PROVISIONAL results sent to Sir Akmal on Telegram. They become OFFICIAL after 30 minutes if no action is taken.',
    'Acara ini belum ada keputusan.': 'This event has no results yet.', 'Acara perbarisan tiada.': 'There is no march past event.', 'Acara perbarisan tiada dalam SENARAI ACARA.': 'The march past is not in SENARAI ACARA.', 'Markah perbarisan disimpan dan masuk ke jumlah mata.': 'March past marks saved and added to the total points.', 'Nilai mata dikemas kini. Semua markah dikira semula.': 'Point values updated. All points recalculated.', 'Tarikh tutup pendaftaran tidak sah.': 'Invalid registration closing date.', 'Info untuk guru disimpan.': 'Teacher info saved.',
    'Tiada password baharu diisi.': 'No new password was entered.', 'Password disimpan (mod contoh: tidak benar-benar ditukar).': 'Password saved (demo mode: not actually changed).', 'Password tidak boleh sama dengan kod admin, God Master atau kod pengadil.': 'A password cannot be the same as the admin code, God Master or referee code.', 'Setiap rumah mesti ada password yang berlainan.': 'Each house must have a different password.', 'Password undian terlalu pendek (minimum 6 aksara).': 'The draw password is too short (minimum 6 characters).',
    'Password undian belum ditetapkan. Sheet Admin › menu Hari Sukan › Tetapkan password undian bracket.': 'The draw password has not been set. Admin Sheet › Hari Sukan menu › Tetapkan password undian bracket.', 'Sistem sibuk. Cuba lagi.': 'The system is busy. Try again.', 'Sistem sibuk. Cuba lagi sebentar.': 'The system is busy. Try again in a moment.', 'Taip sekurang-kurangnya 3 huruf.': 'Type at least 3 letters.', 'Terlalu banyak ujian. Cuba lagi selepas 10 minit.': 'Too many tests. Try again after 10 minutes.',
    'Anda sudah menghantar banyak gambar. Cuba lagi selepas 10 minit.': 'You have sent a lot of photos. Try again after 10 minutes.', 'Banyak gambar sedang menunggu semakan. Cuba sebentar lagi.': 'Many photos are waiting to be checked. Try again shortly.', 'Ramai sedang menghantar gambar. Cuba lagi selepas 10 minit.': 'Many people are sending photos. Try again after 10 minutes.', 'Fail ini bukan gambar.': 'This file is not a photo.', 'Galeri belum dibuka.': 'The gallery is not open yet.', 'Gambar ini bukan dalam galeri.': 'This photo is not in the gallery.', 'Gambar ini sudah tiada.': 'This photo no longer exists.', 'Gambar tidak dinyatakan.': 'No photo was specified.', 'Perkongsian gambar ditutup buat masa ini.': 'Photo sharing is closed for now.', 'Saiz gambar terlalu besar.': 'The photo is too large.',
    'Guna tab Perbarisan untuk markah perbarisan.': 'Use the March past tab for march past marks.', 'Had acara tidak sah.': 'Invalid event limit.', 'Had langganan dicapai. Hubungi pihak sekolah.': 'The subscription limit has been reached. Contact the school.', 'Langganan telefon ini sudah tamat. Tekan Matikan amaran, kemudian hidupkan semula.': "This phone's subscription has expired. Tap Turn off alerts, then turn them on again.", 'Langganan tidak sah. Cuba hidupkan amaran semula.': 'Invalid subscription. Try turning alerts on again.', 'Markah penuh perbarisan tidak sah.': 'Invalid full march past marks.', 'Masukkan keputusan Tempat 1 hingga 4.': 'Enter results for 1st to 4th place.', 'Perbarisan tidak menggunakan bracket.': 'The march past does not use a bracket.',
    // ---------- Ruang pengadil ----------
    'Pengadil': 'Referee',
    'PENGADIL': 'REFEREE',
    'Ruang skor pengadil': 'Referee scoring area',
    'Masuk sebagai pengadil': 'Log in as referee',
    'Satu link dan satu kod untuk semua pengadil': 'One link and one code for all referees',
    'Nama anda': 'Your name',
    'Kod pengadil': 'Referee code',
    'Perlu dibetulkan': 'Needs correction',
    'Menunggu Sir': 'Waiting for Sir',
    'Diluluskan': 'Approved',
    'Pengadil:': 'Referee:',
    'anda': 'you',
    'Belum ada pengadil': 'No referee yet',
    'Scoring dilepaskan': 'Scoring released',
    'Menunggu separuh akhir': 'Waiting for semi-finals',
    'Tiada pengadil': 'No referee',
    'Sambung scoring ›': 'Continue scoring ›',
    'Buka ›': 'Open ›',
    'Lihat ›': 'View ›',
    'Sambung scoring': 'Continue scoring',
    'Belum ada perlawanan. Acara kalah mati keluar di sini selepas undian dibuat.': 'No matches yet. Knockout events appear here after the draw.',
    'Pilih pemenang atau seri selepas permainan tamat.': 'Choose the winner or a draw when the game ends.',
    'Terbaik 3 pusingan. Skor ialah pemain yang masih tinggal, bermula 6. Tekan − bila pemain keluar.': 'Best of 3 rounds. The score is the number of players left, starting at 6. Tap − when a player is out.',
    '2 set, 11 mata setiap set. Jika 1-1, jumlah mata tertinggi menang. Jika masih sama, satu mata penentu.': '2 sets of 11 points. At 1-1, the higher total wins. If still level, one deciding point.',
    'Terbaik 3 set: 11, 11 dan 7 mata. Set boleh ditamatkan bila masa habis.': 'Best of 3 sets: 11, 11 and 7 points. A set can be ended when time is up.',
    'Terbaik 3 set, 21 mata setiap set. Jika 1-1, Set 3 wajib dimainkan.': 'Best of 3 sets of 21 points. At 1-1, Set 3 must be played.',
    '2 separuh masa. Keputusan seri dibenarkan.': '2 halves. A draw is allowed.',
    '2 separuh masa. Jika seri, penalti menentukan pemenang.': '2 halves. If level, penalties decide the winner.',
    'Pusingan menang:': 'Rounds won:',
    'Set menang:': 'Sets won:',
    'Jumlah gol:': 'Total goals:',
    'Penalti': 'Penalties',
    'Mata penentu': 'Deciding point',
    'Keputusan acara ini sudah dihantar.': 'This event\'s result has already been submitted.',
    '▶ Mula perlawanan': '▶ Start match',
    'Memulakan…': 'Starting…',
    'Bila tekan Mula, skor terus LIVE di semua web dan hanya telefon ini boleh ubah skor.': 'When you tap Start, the score goes LIVE on every page and only this phone can change it.',
    'Sir tekan Gagal.': 'Sir tapped Fail.',
    'Betulkan skor, kemudian tandatangan semula.': 'Correct the score, then sign again.',
    'Seri. Penalti menentukan pemenang.': 'Level. Penalties decide the winner.',
    'Tamat separuh masa 1, mula separuh masa 2': 'End first half, start second half',
    'Tamat dan tandatangan': 'Finish and sign',
    'Pilih keputusan dahulu': 'Choose the result first',
    'Tandatangan selepas penalti': 'Sign after penalties',
    'Tandatangan selepas separuh masa 2': 'Sign after the second half',
    'Tandatangan selepas semua set tamat': 'Sign after all sets are finished',
    'Tandatangan selepas semua pusingan tamat': 'Sign after all rounds are finished',
    '↶ Batal tekan tadi': '↶ Undo last tap',
    'Tukar pengadil': 'Change referee',
    'Salah perlawanan? Batal mula': 'Wrong match? Cancel start',
    'sedang buat scoring. Anda boleh lihat sahaja, skor bergerak sendiri.': 'is scoring. You can view only; the score updates by itself.',
    'Scoring ini tiada pengadil sekarang.': 'No referee is scoring this match now.',
    'Sudah ditandatangani.': 'Signed.',
    'Keputusan sudah dihantar ke Telegram untuk Sir luluskan.': 'The result has been sent to Telegram for Sir to approve.',
    'Diluluskan.': 'Approved.',
    'Keputusan perlawanan ini sah.': 'This match result is confirmed.',
    'Perlawanan ini sudah tamat.': 'This match has finished.',
    '‹ Senarai perlawanan': '‹ Match list',
    'Sahkan keputusan': 'Confirm result',
    'Pemenang:': 'Winner:',
    'Keputusan seri': 'Draw',
    'Lulus dan hantar': 'Approve and send',
    'Kembali ke skor': 'Back to score',
    'LIVE ✓': 'LIVE ✓',
    'Keputusan dihantar kepada Sir di Telegram.': 'Result sent to Sir on Telegram.',
    'Tiada internet. Cuba lagi.': 'No internet. Try again.',
    'Tiada internet. Skor selamat, akan dihantar semula.': 'No internet. The score is safe and will be sent again.',
    'Tiada internet. Skor dan tandatangan masih ada, tekan sekali lagi.': 'No internet. The score and signature are kept; tap again.',
    'Anda masih memegang satu perlawanan. Log keluar juga?': 'You are still scoring a match. Log out anyway?',
    'Perlawanan ini bukan untuk hari ini. Mula juga?': 'This match is not scheduled for today. Start anyway?',
    'Lepaskan perlawanan ini kepada pengadil lain? Skor kekal.': 'Release this match to another referee? The score is kept.',
    'Ruang pengadil sedang dipasang. Cuba lagi dalam 10 minit.': 'The referee area is being installed. Try again in 10 minutes.',
    'Kod pengadil salah.': 'Wrong referee code.',
    'Kod pengadil belum ditetapkan. Tetapkan di web admin › Pengadil dahulu.': 'The referee code is not set yet. Set it in Admin › Referee first.',
    'Taip nama anda.': 'Type your name.',
    'Perlawanan ini sudah ditandatangani.': 'This match has already been signed.',
    'Scoring perlawanan ini sudah dilepaskan. Buka semula perlawanan ini.': 'Scoring of this match has been released. Open the match again.',
    'Undian acara ini belum dibuat.': 'The draw for this event has not been made.',
    'Skor sudah bermula. Kosongkan skor dahulu.': 'Scoring has started. Clear the score first.',
    'Tandatangan tiada. Cuba tandatangan sekali lagi.': 'Signature missing. Please sign again.',
    'Habiskan separuh masa kedua dahulu.': 'Finish the second half first.',
    'Seri. Buat penalti untuk tentukan pemenang.': 'Level. Use penalties to decide the winner.',
    'Hantar link dan kod ini kepada semua pengadil. Yang tekan Mula sahaja boleh ubah skor; pengadil lain boleh lihat sahaja.': 'Send this link and code to all referees. Only the one who taps Start can change the score; others can only view.',
    'Link pengadil': 'Referee link',
    'Tukar kod pengadil': 'Change referee code',
    'Tetapkan kod pengadil': 'Set referee code',
    'Taip kod yang anda mahu': 'Type the code you want',
    'Simpan kod': 'Save code',
    'Minimum 4 aksara, huruf atau nombor. Jangan guna kod admin. Selepas ditukar, pengadil perlu masuk semula dengan kod baharu.': 'At least 4 characters, letters or numbers. Do not use the admin code. After a change, referees must log in again with the new code.',
    'Kod pengadil terlalu pendek (minimum 4 aksara).': 'The referee code is too short (minimum 4 characters).',
    'Kod pengadil terlalu panjang (maksimum 30 aksara).': 'The referee code is too long (maximum 30 characters).',
    'Kod pengadil tidak boleh sama dengan kod admin, kerana pengadil akan boleh masuk web admin.': 'The referee code cannot be the same as the admin code, because referees could then enter the admin site.',
    'Kod ini sudah digunakan di tempat lain. Pilih kod lain.': 'This code is already used elsewhere. Choose another code.',
    'Sistem sedang dikemas kini. Cuba lagi dalam 10 minit.': 'The system is being updated. Try again in 10 minutes.',
    'Tekan lagi untuk sahkan': 'Tap again to confirm',
    'Lepaskan scoring': 'Release scoring',
    'Lihat tandatangan': 'View signature',
    'Tandatangan pengadil': 'Referee signature',
    'Tiada tandatangan.': 'No signature.',
    'Tiada perlawanan LIVE sekarang.': 'No LIVE matches now.',
    'Menunggu Lulus daripada Sir di Telegram': 'Waiting for Sir\'s approval on Telegram',
    'Pengadil sedang buat scoring. Lihat atau lepaskan di tab Pengadil.': 'A referee is scoring. View or release it in the Referee tab.',
    'Kod pengadil disimpan. Beri kod ini kepada semua pengadil.': 'Referee code saved. Give this code to all referees.',
    'Scoring dilepaskan. Pengadil lain boleh sambung dengan skor yang sama.': 'Scoring released. Another referee can continue with the same score.',
    'Tiada pengadil yang memegang perlawanan ini.': 'No referee is holding this match.',
    'Court Bola Jaring': 'Netball Court',
    'Gelanggang Bola Tampar': 'Volleyball Court',
    'Bahagian ini tidak tersedia dalam mod contoh.': 'This part is not available in sample mode.',

    // ---------- Olahragawan & Olahragawati ----------
    'Disahkan': 'Confirmed', 'Olahragawan & Olahragawati': 'Best Sportsman & Sportswoman',
    'Olahragawan': 'Best Sportsman',
    'Olahragawati': 'Best Sportswoman',
    'Olahragawan (Rendah)': 'Best Sportsman (Primary)',
    'Olahragawati (Rendah)': 'Best Sportswoman (Primary)',
    'Olahragawan (Menengah)': 'Best Sportsman (Secondary)',
    'Olahragawati (Menengah)': 'Best Sportswoman (Secondary)',
    '3 teratas lelaki dan perempuan, dikemas kini sendiri': 'Top 3 boys and girls, updated automatically',
    'Sulit: tidak dipapar di web ibu bapa, guru, TV atau Telegram.': 'Confidential: not shown on the parent or teacher pages, the TV or Telegram.',
    'Kemajuan keputusan rasmi': 'Official results progress',
    'Senarai masih boleh berubah.': 'The list can still change.',
    'Kiraan sudah muktamad.': 'The count is final.',
    'Nama ini tiada dalam master list, jadi pingatnya belum dikira:': 'These names are not in the master list, so their medals are not counted yet:',
    'Tunjuk 3 sahaja': 'Show 3 only',
    'Belum ada pingat. Senarai keluar selepas keputusan pertama RASMI.': 'No medals yet. The list appears after the first OFFICIAL result.',
    'Cara kiraan': 'How it is counted',
    'Pingat individu diutamakan: emas dahulu, kemudian perak, kemudian gangsa. Selepas itu pingat berpasukan (setiap ahli dapat satu pingat). Jika masih seri: rekod sekolah yang dipecahkan.': 'Individual medals come first: gold, then silver, then bronze. Team medals come next (each member gets one medal). If still tied: school records broken.',
    'Pilih semula di bawah.': 'Choose again below.',
    'Penyelaras Sukan meluluskan di halaman kelulusan (/lulus). Sebelum itu, pilihan masih boleh ditukar di bawah.': 'The Sports Coordinator approves on the approval page (/lulus). Until then, the choice can still be changed below.',
    'Ibu bapa belum dimaklumkan.': 'Parents have not been told yet.',
    'Hantar semula notifikasi': 'Send notification again',
    'Hantar notifikasi kepada ibu bapa': 'Send notification to parents',
    'Batalkan pilihan': 'Cancel this choice',
    'Kiraan pingat sudah berubah sejak murid ini dipilih.': 'The medal count has changed since this student was chosen.',
    'Sahkan pilihan ini?': 'Confirm this choice?',
    'Tandatangan Ketua Hakim': 'Chief Official signature',
    'Password Ketua Hakim (sama seperti di halaman kelulusan)': 'Chief Official password (same as on the approval page)',
    'Sahkan': 'Confirm',
    'Padam tandatangan': 'Clear signature',
    'Isi password dahulu.': 'Enter the password first.',
    'Ketua Hakim belum menetapkan password dan nama di halaman kelulusan.': 'The Chief Official has not set a password and name on the approval page yet.',
    'Batalkan pilihan ini?': 'Cancel this choice?',
    'Mata rumah ditarik balik dan kedua-dua tandatangan perlu dibuat semula.': 'The house points are taken back and both signatures must be done again.',
    'Ibu bapa sudah menerima notifikasi.': 'Parents have already received the notification.',
    'Hantar notifikasi sekarang?': 'Send the notification now?',
    'Hanya telefon yang mengikuti murid ini akan menerima mesej. Ia tidak boleh ditarik balik.': 'Only phones following this student will get the message. It cannot be taken back.',
    'Ya, hantar': 'Yes, send',
    'Bahagian ini sedang dipasang. Cuba lagi dalam 10 minit.': 'This section is being installed. Try again in 10 minutes.',
    'Dipilih oleh Ketua Hakim. Sulit: jangan maklumkan kepada sesiapa sebelum majlis.': 'Chosen by the Chief Official. Confidential: do not tell anyone before the ceremony.',
    'Lulus & tandatangan': 'Approve & sign',
    'Luluskan pilihan ini?': 'Approve this choice?',
    'Tolak pilihan ini?': 'Reject this choice?',
    'Sebab ditolak': 'Reason for rejection',
    'Sahkan & luluskan': 'Confirm & approve',
    'Pilihan disimpan. Kini menunggu kelulusan Penyelaras Sukan.': 'Choice saved. Now awaiting the Sports Coordinator.',
    'Diluluskan. Mata terus masuk kepada rumah.': 'Approved. The points have been added to the house.',
    'Pilihan ditolak. Ketua Hakim boleh memilih semula.': 'Choice rejected. The Chief Official can choose again.',
    'Pilihan dibatalkan dan mata rumah ditarik balik.': 'Choice cancelled and the house points taken back.',
    'Tiada telefon yang memasang notifikasi untuk murid ini. Maklumkan ibu bapa secara terus.': 'No phone has notifications on for this student. Please tell the parents directly.',
    'Kedudukan pingat baru berubah. Muat semula dan pilih sekali lagi.': 'The medal standings just changed. Reload and choose again.',
    'Pilihan sudah berubah. Muat semula halaman.': 'The choice has changed. Reload the page.',
    'Notifikasi sudah dihantar. Muat semula halaman.': 'The notification was already sent. Reload the page.',
    'Ketua Hakim': 'Chief Official'
  };

  var W = '(Biru|Kuning|Merah|Hijau)';
  var CORAK = [
    ['Tahniah! 🏆', 'Congratulations! 🏆'], ['(.+) dipilih sebagai (Olahragawan|Olahragawati)( \\((?:Rendah|Menengah)\\))? Hari Sukan 2027 Sekolah Tinta\\.', function (m) { return m[1] + ' has been named Best ' + (m[2] === 'Olahragawan' ? 'Sportsman' : 'Sportswoman') + ({ ' (Rendah)': ' (Primary)', ' (Menengah)': ' (Secondary)' }[m[3]] || '') + ' of Sekolah Tinta Sports Day 2027.'; }],
    ['(\\d+) daripada (\\d+) acara sudah RASMI', '$1 of $2 events are OFFICIAL'], ['Tunjuk (\\d+) lagi yang seri', 'Show $1 more tied'], ['Sahkan pilihan & tandatangan \\((\\d+)\\)', 'Confirm choice & sign ($1)'], ['(\\d+) acara belum RASMI\\. Kedudukan masih boleh berubah\\.', '$1 event{s1} not OFFICIAL yet. Standings can still change.'],
    ['Setiap pemenang yang disahkan menambah (\\d+) mata kepada rumahnya\\. .+', 'Each confirmed winner adds $1 points to their house. The public will see the house total go up, but not the name or the reason.'], ['Selepas lulus, setiap pemenang menambah (\\d+) mata kepada rumahnya\\.', 'Once approved, each winner adds $1 points to their house.'],
    ['Notifikasi dihantar (\\d.+)', 'Notification sent $1'], ['Notifikasi dihantar ke (\\d+) telefon\\.', 'Notification sent to $1 phone{s1}.'], ['(\\d+) telefon', '$1 phone{s1}'], ['(.+) sudah disahkan\\. Batalkan dahulu untuk menukar\\.', '{1} is already confirmed. Cancel it first to change.'],
    // Ruang pengadil
    ['Separuh masa (\\d)', 'Half $1'], ['Pusingan (\\d)', 'Round $1'], ['Penalti (\\d+-\\d+)', 'Penalties $1'], ['Jumlah (\\d+-\\d+)', 'Total $1'], ['(\\d+) perlawanan', function (m) { return m[1] + ' match' + (m[1] === '1' ? '' : 'es'); }],
    ['Mula ((?:Set|Pusingan) \\d|Penalti|Mata penentu)', 'Start {1}'], ['Masa habis, tamatkan (.+)', 'Time is up, end {1}'], ['((?:Set|Pusingan) \\d|Mata penentu) tamat\\.', '{1} finished.'], ['Ping Pong Meja (\\d)', 'Ping Pong Table $1'], ['FIFA Stesen (\\w)', 'FIFA Station $1'], ['Hari ini · (.+)', 'Today · {1}'], ['Tamat \\((\\d+)\\)', 'Finished ($1)'],
    ['Habiskan ((?:Set|Pusingan) \\d) dahulu\\.', 'Finish {1} first.'], ['(.+) sedang buat scoring perlawanan ini\\. Anda boleh lihat sahaja\\.', '$1 is scoring this match. You can only view.'], ['Pengadil (.+) sedang buat scoring perlawanan ini\\. Tekan Lepaskan scoring di tab Pengadil dahulu\\.', 'Referee $1 is scoring this match. Tap Release scoring in the Referee tab first.'],
    // Umum
    ['(.+) [Ii][Bb][Uu] [Bb][Aa][Pp][Aa] & [Gg][Uu][Rr][Uu]', '{1} Parents & Teachers'], ['Rumah ' + W, '{1} House'], ['\\(' + W + '\\)', '({1})'], ['\\(Rumah ' + W + '\\)(.*)', '({1} House){2}'], ['([A-Z]+) \\(' + W + '\\)', '$1 ({2})'], ['(SAPPHIRE|TOPAZ|RUBY|EMERALD) · Rumah ' + W, '$1 · {2} House'],
    ['Kategori ([A-D])', 'Category $1'], ['(Kategori [A-D]|LT) & (.+)', '{1} & {2}'], ['Tahun (\\d.*)', 'Year $1'], ['Acara (\\d+)', 'Event $1'], ['Tempat (\\d)(\\*?)', 'Place $1$2'], ['Tempat (\\d): (\\d+)', 'Place $1: $2'],
    ['(.+) \\(L\\)', '{1} (M)'], ['(.+) \\(P\\)', '{1} (F)'], ['(.+) \\(C\\)', '{1} (Mixed)'], ['(.+ \\([LPC]\\)) (Kategori .+|LT.*|Terbuka)', '{1} {2}'], ['(.+) \\((Kategori .+|LT.*|Terbuka)\\)', '{1} ({2})'], ['(.*[^ ·]) (Lelaki|Perempuan|Campuran)', '{1} ({2})'],
    ['(\\d+) acara', '$1 event{s1}'], ['(\\d+) hari', '$1 day{s1}'], ['(\\d+) orang', '$1 people'], ['(\\d+) gambar', '$1 photo{s1}'], ['(\\d+) mata', '$1 point{s1}'], ['(\\d+) nama', '$1 name{s1}'], ['(\\d+) murid', '$1 student{s1}'], ['(\\d+) cabutan', '$1 draw{s1}'],
    ['(\\d+) (minit|jam|hari) lalu', function (m) { return m[1] + ' ' + { minit: 'minute', jam: 'hour', hari: 'day' }[m[2]] + (m[1] === '1' ? '' : 's') + ' ago'; }],
    ['Dikemas kini (.+)', 'Updated {1}'], ['Bermula (.+)', 'Started {1}'], ['Kedudukan (\\d)', 'Position $1'], ['Kedudukan ke-(\\d)', 'Position $1'], ['(Emas|Perak|Gangsa) (\\d+)', '{1} $2'], ['dulu #(\\d)', 'was #$1'], ['Butiran (.+)', 'Details: {1}'], ['Buang (.+)', 'Remove $1'],
    ['Seterusnya: (.+) →', 'Next: {1} →'], ['(.+), masuk terus ke jumlah mata rumah', '{1}, added straight to the house total'], ['Markah penuh (\\d+)', 'Full marks $1'],
    ['Termasuk (\\d+) keputusan sementara yang belum disahkan\\.', 'Includes $1 provisional result{s1} not yet confirmed.'], ['Rekod lama: (.+)', 'Previous record: $1'], ['(.*) 🏅 REKOD BAHARU SEKOLAH', '{1} 🏅 NEW SCHOOL RECORD'], ['(\\d\\. [A-Z]+) \\(Rumah ' + W + '\\): (-?\\d+) mata', '$1 ({2} House): $3 points'],
    ['Khemah (\\d)', 'Tent $1'], ['Lorong (\\d) & (\\d)', 'Lanes $1 & $2'], ['KHEMAH (SAPPHIRE|TOPAZ|RUBY|EMERALD)', '$1 TENT'], ['(\\d+)/(\\d+) cukup', '$1/$2 full'], ['(\\d+)/(\\d+) kurang (\\d+)', '$1/$2 short $3'], ['(\\d+)/(\\d+) lebih (\\d+)', '$1/$2 over $3'],
    // Ibu bapa
    ['Sila bersedia: (.+)', function (m, t) { return 'Get ready: ' + m[1].split(', ').map(t).join(', '); }], ['Lapor di khemah (\\w+) \\(Rumah ' + W + '\\) sekarang\\.', 'Report to the $1 tent ({2} House) now.'], ['Adik-beradik (.+)', 'Siblings of $1'], ['Carian gagal: (.+)', 'Search failed: {1}'],
    ['(✓ )?Notifikasi dipasang untuk (.+)', function (m) { return (m[1] || '') + 'Notifications on for ' + m[2]; }], ['gambar tidak dapat disediakan \\((.+)\\)\\.', 'The image could not be prepared ({1}).'], ['Gambar tidak dapat disediakan \\((.+)\\)\\.', 'The image could not be prepared ({1}).'], ['Gambar tidak dapat dimuat: (.+)', 'Image could not be loaded: $1'], ['Gambar (\\d+)', 'Photo $1'], ['Hantar (\\d+) gambar', 'Send $1 photo{s1}'],
    ['tekan untuk besarkan', 'tap to enlarge'], ['Lihat semua ›', 'View all ›'], ['(\\d+) gambar sudah masuk dalam galeri\\.', '$1 photo{s1} added to the gallery.'], ['(\\d+) gambar diterima\\. Gambar akan .+', '$1 photo{s1} received. They will appear in the gallery once the school has checked them.'], ['Rangkaian bermasalah \\((.+)\\)', 'Network problem ($1)'], ['Ralat sistem: (.+)', 'System error: $1'],
    // Sijil ke Google Drive
    ['Menyimpan sijil ke Google Drive: (\\d+/\\d+)\\. Jangan tutup halaman ini\\.', 'Saving certificates to Google Drive: $1. Do not close this page.'], ['(\\d+) sijil disimpan ke Google Drive\\.', '$1 certificate{s1} saved to Google Drive.'], ['(\\d+/\\d+) sijil disimpan', '$1 certificates saved'], ['(\\d+/\\d+) pencapaian sudah masuk', '$1 achievements recorded'], ['(\\d+/\\d+) pencapaian sudah di sistem Kokurikulum', '$1 achievements in the co-curricular system'], ['(\\d+) sijil akan dihantar semula ke sistem Kokurikulum dalam 1 minit\\.', '$1 certificate{s1} will be sent to the co-curricular system again within 1 minute.'],
    ['(\\d+) sijil dibatalkan tetapi sudah diluluskan di sistem Kokurikulum\\. Minta coordinator kokurikulum menolak rekod itu\\.', '$1 certificate{s1} cancelled but already approved in the co-curricular system. Ask the co-curricular coordinator to reject those records.'],
    ['(\\d+) diluluskan coordinator kokurikulum', '$1 approved by the coordinator'], ['(\\d+) menunggu kelulusan', '$1 awaiting approval'], ['(\\d+) belum dihantar', '$1 not sent yet'], ['(\\d+) ditolak', '$1 rejected'], ['(\\d+) tidak diterima', '$1 not accepted'],
    // Pecah rekod sekolah
    ['\\+(\\d+) mata bonus', '+$1 bonus point{s1}'], ['\\+(\\d+) mata bonus untuk rumah', '+$1 bonus point{s1} for the house'],
    ['(.+) memecahkan rekod sekolah (.+) dengan catatan (.+?)\\.( Rumah (\\w+) dapat bonus (\\d+) mata\\.)?', function (m, t) { return m[1] + ' broke the school record in ' + m[2].split(' · ').map(t).join(' · ') + ' with ' + m[3] + '.' + (m[4] ? ' ' + m[5] + ' House earns ' + m[6] + ' bonus points.' : ''); }],
    // Notifikasi telefon (sw.js)
    ['Kumpul peserta: (.+)', 'Gather athletes: {1}'], ['(.+), sila lapor di khemah (\\w+) \\(Rumah ' + W + '\\) sekarang\\. (.+)', '$1, please report to the $2 tent ({3} House) now. {4}'], ['(.+), sila lapor di khemah rumah masing-masing sekarang\\. (.+)', '$1, please report to your house tent now. {2}'],
    ['Rumah ' + W + ' · (\\d+) peserta: (.+)\\. Hantar ke khemah (\\w+) sekarang\\. (.+)', '{1} House · $2 athlete{s2}: $3. Send them to the $4 tent now. {5}'], ['Jika telefon berbunyi, amaran sudah sedia untuk (.+?)\\.( Tiada tindakan lain diperlukan\\.)?', 'If your phone made a sound, alerts are ready for $1. Nothing else to do.'],
    // Guru
    ['Guru rumah ' + W, '{1} House teachers'], ['(\\d+) murid', '$1 student{s1}'], ['(\\d+) penyertaan', 'Entries: $1'], ['Dicetak (.+)', 'Printed {1}'], ['Muka (\\d+) / (\\d+)', 'Page $1 / $2'],
    ['Guru Rumah ' + W, '{1} House'], ['Guru (SAPPHIRE|TOPAZ|RUBY|EMERALD)', '$1 Teachers'], ['Guru Rumah', 'House Teachers'], ['Kumpulkan peserta rumah ' + W + ' di khemah sekarang\\.', 'Gather the {1} House athletes at the tent now.'], ['Tiada peserta rumah ' + W, 'No {1} House athletes'], ['✓ Amaran hidup untuk Rumah ' + W, '✓ Alerts on for {1} House'],
    ['Telefon anda berbunyi bila peserta Rumah ' + W + ' .+', 'Your phone alerts you when {1} House athletes are called, even when the website is closed.'], ['Siap! Telefon ini akan berbunyi bila peserta Rumah ' + W + ' dipanggil\\.', 'Done! This phone will alert you when {1} House athletes are called.'],
    ['(\\d+) acara belum cukup kuota', '$1 event{s1} short of athletes'], ['\\+(\\d+) lagi dalam senarai .+', '+$1 more in the "Events & quota" list below'], ['\\. (\\d+) murid belum ada acara: .+', '. $1 student{s1} without an event: see the "No event yet" list below.'], ['Buka Google Sheet rumah ' + W, 'Open the {1} House Google Sheet'],
    ['Daftar atau tukar peserta dalam Google Sheet rumah ' + W + '\\. .+', 'Register or change athletes in the {1} House Google Sheet. Names are checked automatically and this page updates.'], ['Belum ada acara \\((\\d+)\\)', 'No event yet ($1)'], ['Semua \\((\\d+)\\)', 'All ($1)'], ['Sudah cukup (\\d+) acara \\((\\d+)\\)', 'Already in $1 events ($2)'], ['Paling banyak (\\d+) acara setiap murid; lebih daripada itu ditolak\\.', 'At most $1 events per student; any more are rejected.'], ['Bilangan peserta rumah ' + W + ' bagi setiap acara\\.', 'Number of {1} House athletes in each event.'], ['Tunjuk lagi \\((\\d+)\\)', 'Show more ($1)'],
    // Sijil
    ['✅ Dihantar ke (.+)', '✅ Sent to $1'], ['(\\d+) sijil menunggu kelulusan anda', '$1 certificate{s1} awaiting your approval'], ['Menunggu (Ketua Hakim|Penyelaras Sukan|Principal): (\\d+)', 'Awaiting {1}: $2'], ['(\\d+) sijil menunggu tandatangan anda', '$1 certificate{s1} awaiting your signature'], ['(\\d+) keputusan menunggu kelulusan anda', '$1 result{s1} awaiting your approval'], ['Tandatangan untuk (\\d+) sijil', 'Sign for $1 certificate{s1}'], ['Lulus sendiri pada (.+) jika tiada tindakan\\.', 'Approved automatically at {1} if no action is taken.'], ['([✓⏳]) (\\d+/\\d+) masuk', '$1 $2 recorded'], ['(\\d+) sijil diluluskan\\. Kini menunggu (.+)\\.', '$1 certificate{s1} approved. Now awaiting: {2}.'], ['Dirilis: (\\d+)', 'Released: $1'], ['Ditolak: (\\d+)', 'Rejected: $1'], ['Sebab ditolak \\((\\d+) sijil\\)', 'Reason for rejecting ($1 certificate{s1})'], ['Tolak (\\d+) sijil', 'Reject $1 certificate{s1}'], ['Lulus (\\d+) sijil', 'Approve $1 certificate{s1}'],
    ['(\\d+) sijil diluluskan dan dirilis\\.', '$1 certificate{s1} approved and released.'], ['(\\d+) sijil ditolak\\. Admin dimaklumkan\\.', '$1 certificate{s1} rejected. The admin has been told.'], ['(\\d+) sijil', '$1 certificate{s1}'], ['Sijil ([^ ·].*)', 'Certificate: {1}'],
    ['PDF gagal(?: disediakan)?: (.+)', 'The PDF could not be prepared: {1}'], ['Sijil tidak dapat disemak sekarang\\. Semak internet dan cuba lagi\\. ?(.*)', 'The certificate cannot be checked right now. Check your internet and try again. {1}'], ['(Semua|Menunggu Ketua Hakim|Menunggu Penyelaras Sukan dan Principal|Menunggu Penyelaras Sukan|Menunggu Principal|Dirilis|Ditolak) \\((\\d+)\\)', '{1} ($2)'], ['(\\d)\\. Tiada nama', '$1. No name'], ['Menyediakan (\\d+/\\d+)', 'Preparing $1'], ['Kod sekali guna untuk (.+) sudah dijana\\. .+', 'One-time code for the {1} created. Copy it now; it will not be shown again.'], ['Nama (Ketua Hakim|Penyelaras Sukan|Principal) belum diisi\\. .+', 'The {1} name is not filled in. Ask the admin to fill it in at the admin website › Certificates.'],
    // Admin
    ['Acara ditanda sedang berlangsung\\. Auto bersedia: (.+?)( \\(amaran ke (\\d+) telefon\\))?\\.', function (m, t) { return 'Event marked as live. Called automatically: ' + m[1].split(', ').map(t).join(', ') + (m[3] ? ' (alerts to ' + m[3] + ' phones)' : '') + '.'; }],
    ['Mata RASMI sahaja .+\\. (\\d+) keputusan menunggu .+', "OFFICIAL points only (same as the parents' view). $1 result{s1} awaiting approval not counted yet."], ['Murid sudah cukup (\\d+) acara', 'Students already in $1 events'], ['Setiap murid wajib .+, paling banyak (\\d+)\\. .+', 'Every student must join at least 1 event, at most $1. Further events are rejected automatically.'], ['(\\d+) daripada (\\d+) belum ada acara', '$1 of $2 without an event'],
    ['Dihantar (.+)', 'Submitted {1}'], ['auto RASMI (.+) jika tiada tindakan', 'becomes OFFICIAL at {1} if no action is taken'], ['⚠️ (\\d+) keputusan DITOLAK perlu dibetulkan', '⚠️ $1 REJECTED result{s1} to correct'], ['Padam keputusan Acara (\\d+)\\?', 'Delete the results of Event $1?'], ['Rumah tempat (\\d)', 'House in place $1'], ['Nama peserta tempat (\\d)', 'Athlete name, place $1'], ['Masa atau jarak tempat (\\d)', 'Time or distance, place $1'],
    ['Isi tempat mengikut turutan: Tempat (\\d) masih kosong\\.', 'Fill the places in order: place $1 is still empty.'], ['Nama yang sama dipilih dua kali: (.+)', 'The same name was chosen twice: $1'], ['Keputusan Acara (\\d+) dipadam\\. .+', 'Event $1 results deleted. Points recalculated and the event is back to "upcoming".'], ['Cetak semua \\((\\d+)\\)', 'Print all ($1)'], ['kuota (\\d+) setiap rumah', 'quota $1 per house'], ['Murid belum ada acara \\((\\d+)\\)', 'Students with no event ($1)'],
    ['Masukkan markah akhir selepas potongan juri \\(penuh (\\d+)\\)\\. .+', 'Enter the final marks after the judges\' deductions (full marks $1). Marks go straight into the house total.'], ['Peserta dipanggil: (.+?)\\. Amaran dihantar ke (\\d+) telefon ibu bapa\\.', 'Athletes called: all views now show "Get ready". Alerts sent to $2 parent phone{s2}.'], ['terbaru di atas\\. .+', 'newest first. Tap 🗑 twice to remove (goes to the Drive Trash).'], ['Tunjuk (\\d+) lagi', 'Show $1 more'],
    ['Disimpan ✓ (.+)', function (m) { return 'Saved ✓ ' + m[1].replace(/\bPG\b/i, 'am').replace(/\bPTG\b/i, 'pm'); }], ['Bracket tamat\\. (.+)', 'Bracket finished. {1}'], ['Liga tamat\\. (.+)', 'League finished. {1}'], ['Perlawanan (\\d+)', 'Match $1'], ['▶ Mula Set (\\d)', '▶ Start Set $1'], ['Habiskan Set (\\d) dahulu( \\(21 mata\\))?\\.', 'Finish Set $1 first (21 points).'], ['(\\d+) daripada (\\d+) perlawanan tamat', '$1 of $2 matches finished'], ['(\\d*½?) mata liga', '$1 league points'], ['Skor (SAPPHIRE|TOPAZ|RUBY|EMERALD)', '$1 score'], ['● (.+)', '● {1}'], ['BRACKET ACARA \\((\\d+)\\)', 'EVENT BRACKETS ($1)'], ['(.+) Cabutan', '$1 Draw'], ['(\\S+) Cabutan tapak khemah rumah', '$1 House tent site draw'], ['(\\S+) Cabutan lorong balapan', '$1 Track lane draw'], ['(⛺|🏃) (Tapak khemah rumah|Lorong balapan)', '$1 {2}'],
    ['(\\d+) daripada (\\d+) acara sudah diundi .+ Pilih', '$1 of $2 events drawn (only drawn events are printed). Select'], ['📄 PDF semua cabutan \\((\\d+)\\)', '📄 PDF of all draws ($1)'], ['(\\d+) acara bracket', '$1 bracket event{s1}'], ['HARI SUKAN 2027 · (.+)', 'SPORTS DAY 2027 · $1'],
    ['(Disahkan|Tarikh|Hakim|Pencatat masa|Ketua pengadil|Urus setia|Penyelaras Sukan|Menang SA1|Menang SA2|Kalah SA1|Kalah SA2): (_+)', function (m) { return { 'Disahkan': 'Approved', 'Tarikh': 'Date', 'Hakim': 'Judge', 'Pencatat masa': 'Timekeeper', 'Ketua pengadil': 'Chief referee', 'Urus setia': 'Secretariat', 'Penyelaras Sukan': 'Sports Coordinator', 'Menang SA1': 'Winner SF1', 'Menang SA2': 'Winner SF2', 'Kalah SA1': 'Loser SF1', 'Kalah SA2': 'Loser SF2' }[m[1]] + ': ' + m[2]; }],
    ['Pemenang: (_+)(\\s+)Pengadil: (_+)(\\s+)T/T: (_+)', 'Winner: $1$2Referee: $3$4Signature: $5'], ['Markah rumah (\\w+) tidak sah\\.', 'Invalid marks for $1.'], ['Password rumah (\\w+) terlalu pendek .+', 'The $1 password is too short (minimum 4 characters).'], ['Nilai mata (.+) tidak sah\\.', 'Invalid point values: $1.'], ['Peserta (.+) belum diketahui\\. Tamatkan separuh akhir dahulu\\.', 'The {1} teams are not known yet. Finish the semi-finals first.'], ['Amaran ujian gagal dihantar \\((.+)\\)\\. .+', 'The test alert could not be sent ($1). Try again in a moment.']
  ].map(function (c) { return [new RegExp('^' + c[0] + '$'), c[1]]; });

  // Teks yang ditaip orang: jangan terjemah
  var LANGKAU = 'script,style,code,textarea,[data-asal],[data-bahasa],.sl-tajuk strong,.sl-oleh,.gl-item span,.adm-gl-item figcaption b,.ajk li,.kid-name,.mem strong,.nm-pick,.panggil-nama,.penaja,.bullets,.sj-sebab b';
  var HARI = { Ahad: 'Sunday', Isnin: 'Monday', Selasa: 'Tuesday', Rabu: 'Wednesday', Khamis: 'Thursday', Jumaat: 'Friday', Sabtu: 'Saturday', Aha: 'Sun', Isn: 'Mon', Sel: 'Tue', Rab: 'Wed', Kha: 'Thu', Jum: 'Fri', Sab: 'Sat' };
  var BULAN = { Januari: 'January', Februari: 'February', Mac: 'March', Mei: 'May', Jun: 'June', Julai: 'July', Ogos: 'August', Oktober: 'October', Disember: 'December', Ogo: 'Aug', Okt: 'Oct', Dis: 'Dec' };
  var RE_HARI = new RegExp('(^|[^A-Za-z])(' + Object.keys(HARI).join('|') + '), (?=\\d)', 'g');
  var RE_BULAN = new RegExp('(\\d) (' + Object.keys(BULAN).join('|') + ')(?![A-Za-z])', 'g');

  var BESAR = {}, ingat = {}, bilIngat = 0;
  Object.keys(KAMUS).forEach(function (k) { var b = k.toUpperCase(); if (!BESAR[b]) BESAR[b] = KAMUS[k].toUpperCase(); });
  function ada(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  function kira(s) {
    if (ada(KAMUS, s)) return KAMUS[s];
    if (s === s.toUpperCase() && ada(BESAR, s)) return BESAR[s];
    for (var i = 0; i < CORAK.length; i++) {
      var m = CORAK[i][0].exec(s), g = CORAK[i][1];
      if (!m) continue;
      if (typeof g === 'function') return g(m, en);
      return g.replace(/\$(\d)|\{(s?)(\d)\}/g, function (x, salin, s1, n) {
        if (salin) return m[salin] || '';
        return s1 ? (m[n] === '1' ? '' : 's') : en(m[n] || '');
      });
    }
    if (s.indexOf(' · ') > 0) return s.split(' · ').map(en).join(' · ');
    return s.replace(/(\d{1,2}[:.]\d{2}) (pagi|tengah hari|petang|malam)/g, function (x, j, w) { return j + (w === 'pagi' ? ' am' : ' pm'); })
      .replace(RE_HARI, function (x, a, h) { return a + HARI[h] + ', '; })
      .replace(RE_BULAN, function (x, a, b) { return a + ' ' + BULAN[b]; });
  }
  // Terjemah satu teks BM → English (ruang di tepi dikekalkan; tiada padanan = teks asal)
  function en(s) {
    s = String(s == null ? '' : s);
    if (!/[A-Za-z]/.test(s)) return s;
    if (ada(ingat, s)) return ingat[s];
    var t = s.trim(), i = s.indexOf(t), tepi = /^· /.test(t) ? '· ' : '', isi = t.slice(tepi.length);
    var ekor = / ·$/.test(isi) ? ' ·' : ''; if (ekor) isi = isi.slice(0, -2);
    var h = s.slice(0, i) + tepi + kira(isi) + ekor + s.slice(i + t.length);
    if (++bilIngat > 4000) { ingat = {}; bilIngat = 0; }
    return (ingat[s] = h);
  }

  // ---------- Arab (lang-ar.js); teks yang tiada dalam kamus Arab keluar dalam English ----------
  var A = root.SukanArab, arBesar = {}, arIngat = {}, arCorak, arHari, arBulan;
  if (A) {
    Object.keys(A.KAMUS).forEach(function (k) { var b = k.toUpperCase(); if (!arBesar[b]) arBesar[b] = A.KAMUS[k]; });
    arCorak = A.CORAK.map(function (c) { return [new RegExp('^' + c[0] + '$'), c[1]]; });
    arHari = new RegExp('(^|[^A-Za-z])(' + Object.keys(A.HARI).join('|') + '), (?=\\d)', 'g');
    arBulan = new RegExp('(\\d) (' + Object.keys(A.BULAN).join('|') + ')(?![A-Za-z])', 'g');
  }
  function kiraAr(s) {
    if (ada(A.KAMUS, s)) return A.KAMUS[s];
    if (s === s.toUpperCase() && ada(arBesar, s)) return arBesar[s];
    for (var i = 0; i < arCorak.length; i++) {
      var m = arCorak[i][0].exec(s), g = arCorak[i][1];
      if (!m) continue;
      if (typeof g === 'function') return g(m, ar);
      return g.replace(/\$(\d)|\{(\d)\}/g, function (x, salin, n) { return salin ? m[salin] || '' : ar(m[n] || ''); });
    }
    if (/^\d+ [A-Z]+$/.test(s)) return '\u2066' + s + '\u2069';   // nama kelas ("2 MAKER") kekal kiri ke kanan
    if (s.indexOf(' · ') > 0) return s.split(' · ').map(ar).join(' \u200F·\u200F ');   // tanda RLM: susunan kekal walaupun ada teks Latin
    var h = s.replace(/(\d{1,2}[:.]\d{2}) (pagi|tengah hari|petang|malam)/g, function (x, j, w) { return j + (w === 'pagi' ? ' ص' : ' م'); })
      .replace(arHari, function (x, a, h) { return a + A.HARI[h] + '، '; })
      .replace(arBulan, function (x, a, b) { return a + ' ' + A.BULAN[b]; });
    return h === s ? en(s) : h;
  }
  function ar(s) {
    s = String(s == null ? '' : s);
    if (!A || !/[A-Za-z]/.test(s)) return A ? s : en(s);
    if (ada(arIngat, s)) return arIngat[s];
    var t = s.trim(), i = s.indexOf(t), tepi = /^· /.test(t) ? '· ' : '', isi = t.slice(tepi.length);
    var ekor = / ·$/.test(isi) ? ' ·' : ''; if (ekor) isi = isi.slice(0, -2);
    var h = s.slice(0, i) + tepi + kiraAr(isi) + ekor + s.slice(i + t.length);
    if (++bilIngat > 4000) { ingat = {}; arIngat = {}; bilIngat = 0; }
    return (arIngat[s] = h);
  }

  if (!root.document) { root.SukanBahasa = { en: en, ar: ar }; return; }   // service worker

  // ---------- Pilihan bahasa ----------
  var KUNCI = 'sukan_bahasa', doc = root.document, pilihan = null, bolehSimpan = true;
  try { pilihan = localStorage.getItem(KUNCI); } catch (e) { bolehSimpan = false; }
  // Bahasa yang dipapar: Arab hanya di halaman yang ada kamus Arab, dan bukan di paparan TV
  function kiraBahasa() {
    if (pilihan === 'bm') return 'bm';
    return pilihan === 'ar' && A && root.location.hash !== '#tv' ? 'ar' : 'en';
  }
  var bahasa = kiraBahasa();
  function t(s) { return bahasa === 'en' ? en(s) : bahasa === 'ar' ? ar(s) : s; }
  // Teks berbilang baris (cth. mesej WhatsApp)
  function teks(s) { return String(s).split('\n').map(t).join('\n'); }
  function simpanSW() {   // service worker tiada localStorage: simpan bahasa dalam Cache Storage
    try { if (root.caches) caches.open(KUNCI).then(function (c) { return c.put('/' + KUNCI, new Response(pilihan || 'en')); }).catch(function () { /* abaikan */ }); } catch (e) { /* abaikan */ }
  }
  function setHtml() {
    var h = doc.documentElement;
    h.lang = { en: 'en', bm: 'ms', ar: 'ar' }[bahasa];
    h.dir = bahasa === 'ar' ? 'rtl' : 'ltr';
  }

  // ---------- Terjemah halaman ----------
  var ATRIBUT = ['placeholder', 'aria-label', 'title', 'alt', 'aria-roledescription'];
  var asalTeks = new WeakMap(), asalAtr = new WeakMap();
  function langkau(el) { return !el || (el.closest && el.closest(LANGKAU)); }
  function nodTeks(n) {
    var r = asalTeks.get(n), lama = r && n.data === r.hasil;
    if (lama && r.b === bahasa) return;
    var asal = lama ? r.asal : n.data;
    if (!lama && (bahasa === 'bm' || !/[A-Za-z]/.test(asal) || langkau(n.parentNode))) return;
    var h = t(asal);
    if (h === asal) asalTeks.delete(n); else asalTeks.set(n, { asal: asal, hasil: h, b: bahasa });
    if (h !== n.data) n.data = h;
  }
  function atribut(el) {
    for (var i = 0; i < ATRIBUT.length; i++) {
      var a = ATRIBUT[i], v = el.getAttribute(a);
      if (!v) continue;
      var r = asalAtr.get(el), lama = r && r[a] && r[a].hasil === v;
      if (lama && r[a].b === bahasa) continue;
      if (!lama && (bahasa === 'bm' || el.closest('[data-asal],[data-bahasa]'))) continue;
      var asal = lama ? r[a].asal : v, h = t(asal);
      if (h === asal) { if (r) delete r[a]; } else { if (!r) asalAtr.set(el, r = {}); r[a] = { asal: asal, hasil: h, b: bahasa }; }
      if (h !== v) el.setAttribute(a, h);
    }
  }
  function nod(n) {
    if (n.nodeType === 3) { nodTeks(n); return; }
    if (n.nodeType !== 1 && n.nodeType !== 9) return;
    var w = doc.createTreeWalker(n, 5), x = n;
    do {
      if (x.nodeType === 3) nodTeks(x);
      else if (x.nodeType === 1) { atribut(x); if (x.hasAttribute('data-bahasa')) suis(x); }
    } while ((x = w.nextNode()));
  }
  function olah(senarai) {
    senarai.forEach(function (m) {
      if (m.type === 'characterData') nodTeks(m.target);
      else if (m.type === 'attributes') atribut(m.target);
      else Array.prototype.forEach.call(m.addedNodes, nod);
    });
  }
  var pemerhati = new MutationObserver(olah);

  // ---------- Butang EN | BM | ع ----------
  function suis(el) {
    if (!el.firstChild) {
      el.className = (el.className + ' suis-bahasa').trim();
      el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Language / Bahasa');
      el.innerHTML = '<button type="button" data-lang="en" aria-label="English" lang="en">EN</button><button type="button" data-lang="bm" aria-label="Bahasa Melayu" lang="ms">BM</button>' +
        (A ? '<button type="button" data-lang="ar" aria-label="العربية" lang="ar">ع</button>' : '');
    }
    Array.prototype.forEach.call(el.children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === bahasa); });
  }
  function kemas() {   // papar semula halaman dalam bahasa semasa
    var b = kiraBahasa();
    if (b === bahasa) return;
    bahasa = b;
    setHtml();
    nod(doc);
    doc.dispatchEvent(new CustomEvent('bahasa:tukar', { detail: b }));
    root.dispatchEvent(new Event('resize'));   // gelembung menu dikira semula (kanan ke kiri)
  }
  function tukar(b) {
    pilihan = b;
    try { localStorage.setItem(KUNCI, b); } catch (e) { /* abaikan */ }
    simpanSW();
    kemas();
  }
  doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-bahasa] [data-lang]');
    if (b) tukar(b.getAttribute('data-lang'));
  });
  root.addEventListener('hashchange', kemas);   // masuk/keluar paparan TV

  // ---------- Popup kali pertama masuk ----------
  function popup() {
    if (pilihan || !bolehSimpan || doc.documentElement.classList.contains('tertutup') || !doc.documentElement.hasAttribute('data-pilih-bahasa') || root.location.hash === '#tv') return;
    var d = doc.createElement('dialog');
    if (!d.showModal) return;
    function btn(kod, nama, ringkas, bhs) { return '<button type="button" data-pilih="' + kod + '" lang="' + bhs + '"' + (bhs === 'ar' ? ' dir="rtl"' : '') + '><b>' + nama + '</b><span aria-hidden="true">' + ringkas + '</span></button>'; }
    d.className = 'bahasa-popup';
    d.dir = 'ltr';
    d.setAttribute('data-asal', '');
    d.setAttribute('aria-labelledby', 'bp-tajuk');
    d.innerHTML = '<img src="assets/img/logo-sekolah-tinta.png" alt="Sekolah Tinta"><h2 id="bp-tajuk" tabindex="-1" autofocus>Choose your language</h2><p><span lang="ms">Pilih bahasa</span>' + (A ? ' · <span lang="ar" dir="rtl">اختر اللغة</span>' : '') + '</p>' +
      btn('en', 'English', 'EN', 'en') + btn('bm', 'Bahasa Melayu', 'BM', 'ms') + (A ? btn('ar', 'العربية', 'ع', 'ar') : '') +
      '<small>You can change this anytime at the top of the page.</small>';
    d.addEventListener('click', function (e) { var b = e.target.closest('[data-pilih]'); if (b) { tukar(b.getAttribute('data-pilih')); d.close(); } });
    d.addEventListener('close', function () { if (!pilihan) tukar('en'); d.remove(); });   // ditutup tanpa memilih = English
    doc.body.appendChild(d);
    d.showModal();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', popup); else popup();

  setHtml();
  nod(doc);
  pemerhati.observe(doc, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATRIBUT });
  simpanSW();
  // Cetakan dibuat serta-merta selepas isi disediakan: terjemah dahulu
  root.addEventListener('beforeprint', function () { olah(pemerhati.takeRecords()); });
  ['confirm', 'prompt', 'alert'].forEach(function (k) {
    var asal = root[k];
    root[k] = function (m, v) { return v === undefined ? asal.call(root, t(m)) : asal.call(root, t(m), v); };
  });

  root.SukanBahasa = { t: t, teks: teks, en: en, ar: ar, bahasa: function () { return bahasa; }, tukar: tukar, popup: popup };
})(typeof self !== 'undefined' ? self : this);
