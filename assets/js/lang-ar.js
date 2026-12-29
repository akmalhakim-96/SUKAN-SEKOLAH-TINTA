/* Kamus bahasa ARAB untuk web ibu bapa (index.html), sijil.html dan notifikasi telefon.
   Dimuat SEBELUM lang.js. Halaman yang tidak memuatkan fail ini tiada pilihan Arab.
   Kunci = teks BM dalam kod (sama seperti lang.js). Teks yang tiada di sini keluar dalam English.
   KAMUS: teks penuh. CORAK: [corak, hasil]; $1 = salin terus, {1} = terjemah juga. */
(function (root) {
  'use strict';

  // Kata bilangan Arab: 1, 2, 3–10 (jamak), 11 ke atas (tunggal)
  function bil(satu, dua, jamak, tunggal) {
    return function (m) {
      var n = +m[1];
      return n === 1 ? satu : n === 2 ? dua : m[1] + ' ' + (n % 100 >= 3 && n % 100 <= 10 ? jamak : tunggal);
    };
  }
  var W = '([Bb]iru|[Kk]uning|[Mm]erah|[Hh]ijau|BIRU|KUNING|MERAH|HIJAU)';

  var KAMUS = {
    // Umum
    'Hari Sukan': 'يوم الرياضة', 'Hari Sukan 2027': 'يوم الرياضة 2027', 'Sukan Tahunan Sekolah Tinta': 'اليوم الرياضي السنوي · Sekolah Tinta', 'Unit Kokurikulum Sekolah Tinta': 'وحدة الأنشطة المدرسية، Sekolah Tinta',
    'The 4 Jewels': 'الجواهر الأربع', 'Paparan contoh — data sebenar belum disambung': 'عرض تجريبي — البيانات الحقيقية غير متصلة بعد',
    'Laman utama': 'الصفحة الرئيسية', 'Utama': 'الرئيسية', 'Menu utama': 'القائمة الرئيسية', 'Cari anak': 'بحث', 'Cari nama anak': 'ابحث عن طفلي',
    'Jadual': 'الجدول', 'Galeri': 'المعرض', 'Info': 'معلومات', 'Info penting': 'معلومات مهمة', 'Tutup': 'إغلاق', 'Batal': 'إلغاء', 'Kembali': 'رجوع',
    'Memuatkan…': 'جارٍ التحميل…', 'Sila tunggu…': 'يرجى الانتظار…', 'Cuba lagi': 'حاول مرة أخرى', 'Selesai': 'تم', 'Keluar': 'خروج', 'Tidak dapat memuat data.': 'تعذّر تحميل البيانات.',
    'Rumah': 'الفريق', 'Biru': 'الأزرق', 'Kuning': 'الأصفر', 'Merah': 'الأحمر', 'Hijau': 'الأخضر', 'Semua rumah': 'جميع الفرق', 'Semua': 'الكل', 'Terbuka': 'مفتوح',
    'Lelaki': 'ذكور', 'Perempuan': 'إناث', 'Campuran': 'مختلط', 'Menengah': 'الثانوي', 'Kategori': 'الفئة', 'Acara': 'الفعالية', 'acara': 'فعاليات', 'hari': 'أيام', 'orang': 'أشخاص',
    'Liga': 'الدوري', 'Pra-acara · Liga': 'فعاليات تمهيدية · الدوري', 'Lawan': 'لعب', 'Menang': 'فوز', 'Seri': 'تعادل', 'Beza': 'الفارق', 'Perlawanan seterusnya': 'المباراة التالية',
    'Mata': 'النقاط', 'mata': 'نقطة', 'Emas': 'ذهبية', 'Perak': 'فضية', 'Gangsa': 'برونزية', 'Jumlah': 'المجموع', 'Kedudukan': 'المركز',
    'pagi': 'ص', 'tengah hari': 'م', 'petang': 'م', 'malam': 'م', 'Tarikh': 'التاريخ', 'Masa': 'الوقت', 'Lokasi': 'المكان', 'Pakaian': 'الملابس', 'Peta': 'الخريطة', 'Buka peta': 'فتح الخريطة',
    'Belum disahkan': 'يُحدَّد لاحقًا', 'Belum ditetapkan': 'لم يُحدَّد بعد', 'Akan dikemas kini.': 'سيتم التحديث.', 'Hari ini': 'اليوم', 'Hari ini!': 'اليوم!', 'hari ini': 'اليوم', 'hari lagi': 'يومًا متبقيًا', 'lwn': 'ضد',
    'Individu': 'فردي', 'Pasukan': 'جماعي', 'Berpasukan': 'جماعي', 'LT': 'LT', 'LIVE': 'مباشر',

    // Nama acara
    'Perbarisan': 'طابور العرض', 'Perbarisan Rumah': 'طابور عرض الفرق', 'Bola Jaring': 'كرة الشبكة', 'Bola Tampar': 'الكرة الطائرة', 'Bola Sepak': 'كرة القدم', 'Bola Keranjang': 'كرة السلة', 'Bola Baling': 'كرة اليد',
    'Bola Beracun': 'كرة المراوغة', 'Dodgeball': 'كرة المراوغة', 'Futsal': 'كرة الصالات', 'Tarik Tali': 'شد الحبل', 'Lompat Jauh': 'الوثب الطويل', 'Lompat Tinggi': 'الوثب العالي', 'Lontar Peluru': 'دفع الجلة', 'Lempar Cakera': 'رمي القرص', 'Merejam Lembing': 'رمي الرمح',
    'Catur': 'الشطرنج', 'Sukaneka': 'ألعاب ترفيهية', 'Lari Berganti-ganti': 'سباق التتابع', 'Pra-acara': 'فعاليات تمهيدية', 'Acara Balapan': 'سباقات المضمار', 'Acara Padang': 'فعاليات الميدان', 'Badminton': 'الريشة الطائرة', 'Ping Pong': 'تنس الطاولة',

    // Papan markah
    'Papan Markah': 'لوحة النقاط', 'Papan markah': 'لوحة النقاط', 'Kedudukan Pingat': 'جدول الميداليات',
    'ℹ Kedudukan rumah sukan ditentukan oleh jumlah mata terkumpul, bukan bilangan pingat.': 'ℹ يُحدَّد ترتيب الفرق بمجموع النقاط وليس بعدد الميداليات.',
    'Tekan nama rumah untuk lihat butiran.': 'اضغط على اسم الفريق لعرض التفاصيل.', 'Kongsi gambar ke WhatsApp': 'مشاركة الصورة عبر WhatsApp', 'Pingat dipaparkan selepas keputusan pertama disahkan.': 'تظهر الميداليات بعد اعتماد أول نتيجة.',
    'Perubahan sejak anda lawat': 'التغييرات منذ زيارتك الأخيرة', 'Sejak lawatan anda': 'منذ زيارتك الأخيرة', 'Kedudukan terakhir anda lihat… bergerak ke kedudukan terkini': 'الترتيب الذي رأيته آخر مرة… ينتقل إلى الترتيب الحالي',
    'Guru rumah': 'معلمو الفريق', 'Keputusan rumah ini': 'نتائج هذا الفريق', 'Belum ada keputusan.': 'لا توجد نتائج بعد.', 'KETUA': 'رئيس الفريق', 'Ketua': 'رئيس الفريق', 'Ketua rumah': 'رئيس الفريق',

    // Acara & keputusan
    'Sedang berlangsung': 'يجري الآن', 'Berlangsung': 'جارية', 'Bersedia': 'استعدوا', 'Sila bersedia': 'استعدوا', 'Seterusnya': 'التالي', 'Tamat': 'انتهت', 'Semua acara telah selesai': 'انتهت جميع الفعاليات', 'Terima kasih kerana bersama kami.': 'شكرًا لحضوركم معنا.',
    'Belum bermula': 'لم تبدأ بعد', 'Acara pertama': 'الفعالية الأولى', 'Rehat': 'استراحة', 'Acara seterusnya': 'الفعالية التالية',
    'Peserta acara di bawah, sila lapor di khemah rumah masing-masing sekarang.': 'على المشاركين في الفعاليات أدناه التوجه إلى خيمة فريقهم الآن.', 'Semak acara anak saya': 'عرض فعاليات طفلي',
    'Menunggu keputusan': 'بانتظار النتائج', 'Menunggu pengesahan': 'بانتظار الاعتماد', 'Telah disahkan': 'تم الاعتماد', 'Sementara': 'مؤقتة', 'Rasmi': 'رسمية', 'Keputusan': 'النتائج', 'Keputusan Terkini': 'أحدث النتائج', 'Semua keputusan': 'جميع النتائج', 'Kongsi keputusan': 'مشاركة النتائج',
    'Kalah mati': 'خروج المغلوب', 'Bracket': 'مخطط المباريات', 'Separuh akhir': 'نصف النهائي', 'Separuh akhir 1': 'نصف النهائي 1', 'Separuh akhir 2': 'نصف النهائي 2', 'Tempat ketiga': 'المركز الثالث', 'Akhir': 'النهائي', 'Juara': 'البطل',
    'Menang SA 1': 'فائز نصف النهائي 1', 'Menang SA 2': 'فائز نصف النهائي 2', 'Kalah SA 1': 'خاسر نصف النهائي 1', 'Kalah SA 2': 'خاسر نصف النهائي 2',
    'Dipegang oleh': 'صاحب الرقم', 'Rekod lama': 'الرقم السابق', 'Tahniah!': 'تهانينا!', 'Terima kasih': 'شكرًا', '🏅 Rekod baharu sekolah!': '🏅 رقم قياسي مدرسي جديد!', 'Tahniah! Rekod baharu sekolah 🏅': 'تهانينا! رقم قياسي مدرسي جديد 🏅', 'Pecah rekod sekolah': 'تحطيم الرقم القياسي المدرسي',
    '🏅 Rekod baharu sekolah': '🏅 رقم قياسي مدرسي جديد', 'Rekod baharu sekolah': 'رقم قياسي مدرسي جديد', '🏅 Rekod baharu': '🏅 رقم قياسي جديد', 'Rekod baharu': 'رقم قياسي جديد', '🏅 Rekod': '🏅 الرقم القياسي',
    '🏅 Rekod baharu sekolah! Rekod lama:': '🏅 رقم قياسي مدرسي جديد! الرقم السابق:', '🏅 Rekod lama:': '🏅 الرقم السابق:', 'Rekod lama:': 'الرقم السابق:', 'Rekod sekolah:': 'الرقم القياسي المدرسي:', 'Rekod sekolah': 'الأرقام القياسية المدرسية',
    'Info ringkas': 'معلومات سريعة', 'Info lanjut': 'المزيد',

    // Cari anak
    'Nama anak': 'اسم الطفل', 'Cari': 'بحث', 'Contoh: Aisyah binti': 'مثال: Aisyah binti', 'Taip sekurang-kurangnya 3 huruf daripada nama anak.': 'اكتب 3 أحرف على الأقل من اسم طفلك بالأحرف اللاتينية.',
    'Mencari…': 'جارٍ البحث…', 'Tiada nama sepadan.': 'لا يوجد اسم مطابق.', 'Cuba taip sebahagian nama sahaja, contohnya nama pertama.': 'جرّب كتابة جزء من الاسم فقط، مثل الاسم الأول، بالأحرف اللاتينية.',
    'Hanya 5 nama pertama ditunjukkan. Taip nama yang lebih lengkap.': 'تظهر أول 5 أسماء فقط. اكتب الاسم بشكل أكمل.', 'Belum didaftarkan dalam mana-mana acara.': 'لم يُسجَّل في أي فعالية بعد.',
    'Belum didaftarkan dalam mana-mana acara. Anda boleh pasang notifikasi sekarang.': 'لم يُسجَّل في أي فعالية بعد. يمكنك تفعيل الإشعارات الآن.',
    'Belum didaftarkan dalam mana-mana acara. Notifikasi sudah dipasang: telefon akan berbunyi bila anak dipanggil selepas didaftarkan.': 'لم يُسجَّل في أي فعالية بعد. الإشعارات مفعّلة: سينبهك هاتفك عند استدعاء طفلك بعد تسجيله.',
    '* Keputusan sementara, menunggu pengesahan.': '* نتيجة مؤقتة بانتظار الاعتماد.', 'Kongsi ke WhatsApp': 'مشاركة عبر WhatsApp', 'Kenapa?': 'لماذا؟',
    'Bila acara anak hampir bermula, telefon anda akan berbunyi supaya anak sempat lapor di khemah rumah. Tak perlu pantau web sepanjang hari. Percuma dan boleh dimatikan bila-bila masa.':
      'عند اقتراب موعد فعالية طفلك، سينبهك هاتفك ليتمكن طفلك من الوصول إلى خيمة الفريق في الوقت المناسب. لا حاجة لمتابعة الموقع طوال اليوم. الخدمة مجانية ويمكنك إيقافها في أي وقت.',

    // Jadual
    'Jadual acara': 'جدول الفعاليات', 'Tapis ikut kategori': 'تصفية حسب الفئة', 'Tapis kategori': 'تصفية حسب الفئة', '✓ Ada keputusan': '✓ لها نتائج', 'Belum ada keputusan untuk pilihan ini.': 'لا توجد نتائج لهذا الاختيار بعد.', 'Tiada acara.': 'لا توجد فعاليات.', 'tarikh akan dimaklumkan': 'سيُعلن التاريخ لاحقًا',

    // Info
    'Maklumat penting': 'معلومات مهمة', 'Guru rumah sukan': 'معلمو الفرق الرياضية', 'Jawatankuasa Hari Sukan': 'لجنة يوم الرياضة', 'Notifikasi telefon': 'إشعارات الهاتف', 'pilihan': 'اختياري',
    'Telefon berbunyi bila acara anak anda diminta bersedia, supaya anak sempat lapor di khemah rumah. Tak perlu pantau web sepanjang hari. Tidak wajib: web tetap boleh digunakan tanpa notifikasi.':
      'ينبهك هاتفك عند استدعاء فعالية طفلك ليصل إلى خيمة الفريق في الوقت المناسب. لا حاجة لمتابعة الموقع طوال اليوم. الأمر اختياري: يعمل الموقع دون إشعارات.',
    'Urus notifikasi': 'إدارة الإشعارات', 'Urus': 'إدارة', 'Cara mata dikira': 'طريقة احتساب النقاط', 'Masuk terus ke jumlah mata rumah': 'تُضاف مباشرة إلى مجموع نقاط الفريق', 'Tempat': 'المركز', 'Jawatankuasa': 'اللجنة', 'Galeri foto': 'معرض الصور', 'Pautan': 'روابط',
    'Peraturan acara': 'قواعد الفعاليات', 'Peraturan akan dikemas kini.': 'سيتم تحديث القواعد.', 'Data rekod akan dikemas kini.': 'سيتم تحديث الأرقام القياسية.', 'Terima kasih kepada penaja': 'شكرًا لرعاتنا',
    'Keputusan cabutan': 'نتائج القرعة', 'Tapak khemah rumah': 'مواقع خيام الفرق', 'Tapak khemah': 'موقع الخيمة', 'Lorong balapan': 'حارات المضمار', 'Lorong 5–8 mengikut susunan rumah yang sama seperti lorong 1–4.': 'تتبع الحارات 5–8 ترتيب الفرق نفسه في الحارات 1–4.',

    // Galeri
    'Memuatkan gambar…': 'جارٍ تحميل الصور…', 'Galeri gambar': 'معرض الصور', 'Galeri gambar terkini': 'أحدث الصور', 'Galeri Sukan 2027': 'معرض الرياضة 2027', 'Gambar galeri': 'صورة من المعرض', 'Gambar': 'صورة', 'Gambar tidak dapat dimuatkan.': 'تعذّر تحميل الصورة.',
    'Semua gambar': 'جميع الصور', 'Slaid galeri': 'عرض شرائح المعرض', 'slaid': 'عرض شرائح', 'Galeri skrin penuh': 'المعرض بملء الشاشة', 'Jeda': 'إيقاف مؤقت', 'Main': 'تشغيل', 'Skrin penuh': 'ملء الشاشة',
    'Galeri akan dikemas kini': 'المعرض قريبًا', 'Gambar-gambar Hari Sukan 2027 akan dimuat naik di sini. Nantikan!': 'ستُنشر صور يوم الرياضة 2027 هنا. ترقبوا!', 'Kongsi gambar anda': 'شارك صورك',
    'Ada gambar menarik hari ini? Hantar di sini, terus keluar dalam galeri.': 'هل التقطت صورة جميلة اليوم؟ أرسلها هنا لتظهر في المعرض مباشرة.', 'Ada gambar menarik hari ini? Hantar di sini. Gambar disemak oleh sekolah sebelum dipaparkan.': 'هل التقطت صورة جميلة اليوم؟ أرسلها هنا. تراجع المدرسة الصور قبل عرضها.',
    'Kongsi gambar sukan': 'شارك صورك', 'Imbas dengan kamera telefon': 'امسح الرمز بكاميرا هاتفك', 'Kod QR kongsi gambar': 'رمز QR لمشاركة الصور', 'Pilih gambar': 'اختر الصور', 'Maksimum 5 gambar sekali hantar': '5 صور كحد أقصى في كل مرة', 'Maksimum 5 gambar sekali hantar.': '5 صور كحد أقصى في كل مرة.',
    'Nama anda (pilihan)': 'اسمك (اختياري)', 'Contoh: Ibu Aisyah': 'مثال: والدة عائشة', 'Keterangan (pilihan)': 'وصف الصورة (اختياري)', 'Contoh: Larian 100m Kat. C': 'مثال: سباق 100 م، الفئة C',
    'Saya setuju gambar ini dipaparkan kepada umum di web sekolah, dan gambar ini sesuai untuk dikongsi.': 'أوافق على عرض هذه الصورة للعموم في موقع المدرسة، وهي مناسبة للمشاركة.', 'Semua gambar disemak oleh pihak sekolah sebelum dipaparkan dalam galeri.': 'تراجع المدرسة جميع الصور قبل ظهورها في المعرض.',
    'Gambar terus dipaparkan dalam galeri. Pihak sekolah boleh membuang gambar yang tidak sesuai.': 'تظهر الصور في المعرض مباشرة. يجوز للمدرسة حذف الصور غير المناسبة.', 'Hantar gambar': 'إرسال الصور', 'Menghantar…': 'جارٍ الإرسال…', 'Cuba hantar semula': 'حاول الإرسال مجددًا', 'Buang': 'إزالة', 'Terima kasih!': 'شكرًا لك!', 'Lihat dalam galeri': 'عرض في المعرض',
    'Format gambar ini tidak disokong. Pilih gambar JPG atau PNG.': 'صيغة الصورة غير مدعومة. اختر صورة JPG أو PNG.',

    // Kongsi papan markah
    'Kongsi papan markah': 'مشاركة لوحة النقاط', 'Menyediakan gambar…': 'جارٍ تجهيز الصورة…', 'Gambar papan markah terkini': 'صورة أحدث لوحة نقاط', 'Kongsi gambar (WhatsApp dan lain-lain)': 'مشاركة الصورة (WhatsApp وغيره)', 'Muat turun gambar': 'تنزيل الصورة', 'Hantar teks sahaja': 'إرسال النص فقط',
    'Muat turun gambar, kemudian lampirkan dalam WhatsApp.': 'نزّل الصورة ثم أرفقها في WhatsApp.', 'Hantar teks ke WhatsApp': 'إرسال النص إلى WhatsApp', 'Kedudukan terkini': 'الترتيب الحالي', 'Kedudukan terkini:': 'الترتيب الحالي:', 'Mata rasmi': 'النقاط الرسمية', 'Sekolah Tinta — kedudukan terkini': 'Sekolah Tinta — الترتيب الحالي',
    '(termasuk keputusan sementara)': '(يشمل النتائج المؤقتة)', 'Keputusan rasmi:': 'النتائج الرسمية:', 'Keputusan sementara:': 'النتائج المؤقتة:',

    // Notifikasi
    'Pasang notifikasi': 'تفعيل الإشعارات', 'Notifikasi dipasang': 'الإشعارات مفعّلة', 'Mahu telefon berbunyi bila anak anda dipanggil?': 'هل تريد أن ينبهك هاتفك عند استدعاء طفلك؟', 'Telefon anda berbunyi bila acara anak diminta': 'ينبهك هاتفك عندما يُطلب من فعالية طفلك', 'bersedia': 'الاستعداد',
    'Anak sempat lapor di khemah rumah, tidak terlepas acara.': 'يصل طفلك إلى خيمة الفريق في الوقت المناسب ولا تفوته الفعالية.', 'Tak perlu pantau web sepanjang hari.': 'لا حاجة لمتابعة الموقع طوال اليوم.', 'Percuma, pilihan sahaja dan boleh dimatikan bila-bila masa.': 'مجاني واختياري ويمكن إيقافه في أي وقت.',
    'Tekan butang': 'اضغط', 'Kongsi': 'مشاركة', 'di bawah skrin Safari.': 'أسفل شاشة Safari.', 'Pilih': 'اختر', '(Tambah ke Skrin Utama).': '(إضافة إلى الشاشة الرئيسية).', 'Buka app': 'افتح تطبيق', 'di skrin utama, kemudian tekan': 'من الشاشة الرئيسية، ثم اضغط', 'sekali lagi.': 'مرة أخرى.',
    'iPhone hanya membenarkan notifikasi daripada app yang dipasang di skrin utama (iOS 16.4 ke atas).': 'يسمح iPhone بالإشعارات فقط من التطبيقات المضافة إلى الشاشة الرئيسية (iOS 16.4 أو أحدث).', 'Telefon atau pelayar ini tidak menyokong notifikasi. Cuba buka pautan dalam': 'هذا الهاتف أو المتصفح لا يدعم الإشعارات. جرّب فتح الرابط في', '(Android) atau': '(Android) أو',
    '(iPhone). Anda masih boleh melihat kad "Sila bersedia" di laman utama.': '(iPhone). لا يزال بإمكانك رؤية بطاقة "استعدوا" في الصفحة الرئيسية.', 'Notifikasi disekat untuk laman ini. Buka tetapan pelayar › Notifikasi › benarkan laman ini, kemudian cuba lagi.': 'الإشعارات محظورة لهذا الموقع. افتح إعدادات المتصفح › الإشعارات › اسمح لهذا الموقع، ثم حاول مرة أخرى.',
    '✓ Notifikasi dipasang': '✓ الإشعارات مفعّلة', 'sudah diuji': 'تم الاختبار', 'Anak anda': 'أطفالك', 'Belum ada. Taip nama anak di bawah.': 'لا يوجد بعد. اكتب اسم طفلك أدناه.', 'Taip nama anak untuk tambah': 'اكتب اسم طفلك للإضافة', 'Uji bunyi': 'اختبار الصوت', 'Matikan notifikasi': 'إيقاف الإشعارات', 'Sedang memasang…': 'جارٍ التفعيل…',
    'Pastikan telefon tidak dalam mod senyap.': 'تأكد من أن هاتفك ليس في الوضع الصامت.', 'Pastikan telefon tidak dalam mod senyap. Mahu bunyi lain yang lebih kuat?': 'تأكد من أن هاتفك ليس في الوضع الصامت. هل تريد صوتًا أعلى؟', 'Tetapan › Apps › Chrome › Notifikasi': 'الإعدادات › التطبيقات › Chrome › الإشعارات', '› pilih laman ini ›': '› اختر هذا الموقع ›', 'Bunyi': 'الصوت',
    'Pastikan telefon tidak dalam mod senyap. Mod contoh: cuba tekan': 'تأكد من أن هاتفك ليس في الوضع الصامت. وضع تجريبي: جرّب الضغط على', '. Mod contoh: cuba tekan': '. وضع تجريبي: جرّب الضغط على', 'di laman admin pada telefon yang sama.': 'في صفحة الإدارة على الهاتف نفسه.', 'Sedia': 'استدعاء',
    'Pasang app di skrin utama (pilihan)': 'أضف التطبيق إلى الشاشة الرئيسية (اختياري)', 'Menghantar notifikasi ujian…': 'جارٍ إرسال إشعار تجريبي…', 'Tunggu sebentar.': 'لحظة من فضلك.', 'Langkah terakhir: ujian': 'الخطوة الأخيرة: الاختبار', 'Kami baru hantar satu notifikasi ujian. Adakah telefon anda berbunyi?': 'أرسلنا إشعارًا تجريبيًا. هل أصدر هاتفك صوتًا؟', 'Ya, berbunyi': 'نعم', 'Tidak berbunyi': 'لا يوجد صوت',
    'Tiada apa-apa muncul? Tunggu 10 saat, kemudian pilih': 'لم يظهر شيء؟ انتظر 10 ثوانٍ ثم اختر', 'Matikan mod senyap (suis di tepi iPhone) dan': 'أوقف الوضع الصامت (المفتاح على جانب iPhone) و', 'Fokus / Jangan Ganggu': 'التركيز / عدم الإزعاج', 'Buka': 'افتح', 'Tetapan › Pemberitahuan › Sukan Tinta': 'الإعدادات › الإشعارات › Sukan Tinta', ': hidupkan': ': فعّل', 'Benarkan': 'السماح', 'dan': 'و',
    'Pastikan app dibuka dari ikon': 'تأكد من فتح التطبيق من أيقونة', 'di skrin utama.': 'في الشاشة الرئيسية.', 'Matikan mod senyap dan': 'أوقف الوضع الصامت و', 'Jangan Ganggu': 'عدم الإزعاج', ', kuatkan bunyi notifikasi.': '، وارفع صوت الإشعارات.', ': benarkan, dan pastikan laman ini dibenarkan.': ': اسمح بها، وتأكد من السماح لهذا الموقع.',
    'Matikan': 'أوقف', 'Penjimat bateri': 'توفير البطارية', 'untuk Chrome jika ada.': 'لمتصفح Chrome إن كان مفعّلًا.', 'Cuba langkah ini, kemudian uji sekali lagi:': 'جرّب هذه الخطوات ثم اختبر مجددًا:', 'Uji sekali lagi': 'اختبار مرة أخرى', 'Sudah berbunyi': 'يعمل الآن', 'Jika masih tidak berbunyi, jangan risau: kad': 'إذا لم يصدر صوت بعد، فلا تقلق: بطاقة', 'tetap dipaparkan di laman utama.': 'تظل ظاهرة في الصفحة الرئيسية.',
    'Notifikasi dimatikan.': 'تم إيقاف الإشعارات.', 'Tambah': 'إضافة', 'Bagus! Notifikasi sudah sedia. Anda boleh tutup tetingkap ini.': 'رائع! الإشعارات جاهزة. يمكنك إغلاق هذه النافذة.', 'Notifikasi disekat. Benarkan dalam tetapan telefon, kemudian cuba lagi.': 'الإشعارات محظورة. اسمح بها في إعدادات الهاتف ثم حاول مرة أخرى.',
    'Kebenaran notifikasi belum diberi.': 'لم يُمنح إذن الإشعارات بعد.', 'Notifikasi belum disediakan oleh sekolah.': 'لم تُجهّز المدرسة الإشعارات بعد.', 'Panggilan': 'استدعاء', 'Baik, faham': 'حسنًا، فهمت', 'Sila lapor ke': 'يرجى التوجه إلى', 'sekarang.': 'الآن.',
    'Kami baru hantar satu notifikasi ujian. Apa yang berlaku?': 'أرسلنا إشعارًا تجريبيًا. ماذا حدث؟', 'Mesej sudah tiba di telefon ini': 'وصلت الرسالة إلى هذا الهاتف', 'Berbunyi dan mesej pop-up': 'صوت مع ظهور الرسالة', 'Berbunyi, tiada pop-up': 'صوت دون ظهور الرسالة',
    'Tukar bunyi atau hidupkan pop-up': 'تغيير الصوت أو تفعيل النوافذ المنبثقة', 'Hidupkan pop-up di telefon anda': 'فعّل النوافذ المنبثقة على هاتفك', 'Telefon biasanya menetapkan notifikasi laman web kepada bunyi sahaja. Tukar sekali sahaja:': 'عادةً ما تضبط الهواتف إشعارات المواقع على الصوت فقط. غيّر ذلك مرة واحدة فقط:', 'Sudah pop-up': 'تظهر الآن',
    'Pop-up:': 'النافذة المنبثقة:', 'Tukar bunyi:': 'تغيير الصوت:', 'buka': 'افتح', ', kemudian hidupkan': '، ثم فعّل',
    'Sepanduk': 'الشعارات', 'Tetapan › Bunyi & Haptik › Amaran Lalai': 'الإعدادات › الأصوات واللمس › التنبيهات الافتراضية', '(iOS 17.2 ke atas). Bunyi app lain yang guna bunyi lalai turut bertukar.': '(iOS 17.2 أو أحدث). سيتغير أيضًا صوت التطبيقات الأخرى التي تستخدم الصوت الافتراضي.', 'Leret bar atas ke bawah,': 'اسحب من أعلى الشاشة إلى الأسفل، ثم',
    'tekan lama': 'اضغط مطولًا', 'notifikasi ujian, kemudian pilih': 'على الإشعار التجريبي، ثم اختر', 'Tetapan': 'الإعدادات', 'jika ada senarai.': 'إذا ظهرت قائمة.',
    'hidupkan': 'فعّل', 'Pop-up': 'النافذة المنبثقة', '(Pop on screen).': '(Pop on screen).', 'tekan': 'اضغط على',
    ', kemudian pilih bunyi yang anda suka.': '، ثم اختر الصوت الذي تفضله.', 'Samsung: pilihan ini tiada? Buka': 'سامسونج: لا تجد هذا الخيار؟ افتح', 'Tetapan › Notifikasi › Tetapan lanjutan': 'الإعدادات › الإشعارات › الإعدادات المتقدمة', ', hidupkan': '، وفعّل',
    'Urus kategori notifikasi': 'إدارة فئات الإشعارات', ', kemudian cuba semula.': '، ثم حاول مرة أخرى.',
    'Belum siap: pop-up wajib dihidupkan': 'لم يكتمل: يجب تفعيل النوافذ المنبثقة', 'Tanpa pop-up, telefon hanya berbunyi dan anda mungkin terlepas panggilan anak.': 'بدون النوافذ المنبثقة يصدر الهاتف صوتًا فقط وقد يفوتك استدعاء طفلك.', 'Uji pop-up sekarang': 'اختبر النافذة المنبثقة الآن', 'Uji notifikasi': 'اختبار الإشعار',
    '✓ Notifikasi dipasang · sudah diuji': '✓ الإشعارات مفعّلة · تم الاختبار', 'Langkah terakhir (wajib): pop-up': 'الخطوة الأخيرة (إلزامية): النافذة المنبثقة', 'Kami baru hantar satu notifikasi ujian. Adakah mesej pop-up di skrin?': 'أرسلنا إشعارًا تجريبيًا. هل ظهرت الرسالة على شاشتك؟', 'Ya, mesej pop-up': 'نعم، ظهرت الرسالة',
    'Bunyi sahaja, tiada pop-up': 'صوت فقط دون ظهور الرسالة', 'Wajib: hidupkan pop-up di telefon anda': 'إلزامي: فعّل النوافذ المنبثقة على هاتفك', 'Sudah hidupkan, uji sekali lagi': 'فعّلتها، اختبر مرة أخرى', 'Notifikasi belum siap: pop-up wajib dihidupkan.': 'لم يكتمل تفعيل الإشعارات: يجب تفعيل النوافذ المنبثقة.',
    'Selesaikan': 'أكمل', 'Selesaikan notifikasi': 'أكمل الإشعارات',
    'Kongsi gambar': 'مشاركة الصورة', 'Muat turun': 'تنزيل', 'Kiraan hari ke Hari Sukan': 'العد التنازلي ليوم الرياضة', 'Main semula animasi': 'إعادة تشغيل الحركة',
    'Empat permata. Satu juara.': 'أربع جواهر. بطل واحد.',
    'Taip kata semangat…': 'اكتب كلمة تشجيع…',
    '🔈 Bunyi': '🔈 الصوت',
    '🔇 Bunyi': '🔇 الصوت',
    '🔊 Bunyi': '🔊 الصوت',
    'Masuk sebagai admin': 'دخول المسؤول',
    'Taip ucapan dahulu.': 'اكتب رسالتك أولًا.',
    'Pautan dan nombor telefon tidak dibenarkan.': 'الروابط وأرقام الهواتف غير مسموح بها.',
    'Mari guna ayat yang baik dan bersemangat.': 'لنستخدم كلمات طيبة ومشجعة.',
    'Tunggu sebentar sebelum hantar lagi.': 'انتظر لحظة قبل الإرسال مرة أخرى.',
    'Terlalu banyak ucapan. Cuba lagi sebentar.': 'رسائل كثيرة جدًا. حاول بعد قليل.',
    'Ruang ucapan ditutup.': 'الرسائل مغلقة.',
    'Web masih ditutup kepada awam. Hanya telefon ini nampak halaman penuh.': 'الموقع لا يزال مغلقًا للجمهور. هذا الهاتف فقط يرى الموقع الكامل.',
    'Buka di web admin': 'افتحه من صفحة المسؤول',
    'Tutup semula': 'إغلاق مجددًا',
    'Kod admin tidak sah.': 'رمز المسؤول غير صحيح.',
    'Masuk': 'دخول',
    'Kod admin': 'رمز المسؤول',
    'Hantar': 'إرسال',
    'Kongsi kiraan': 'شارك العد التنازلي',
    'Lari Pecut': 'العدو السريع',
    'Ujian amaran Hari Sukan': 'تنبيه تجريبي ليوم الرياضة', 'Acara anak anda dipanggil. Buka app untuk butiran.': 'تم استدعاء فعالية طفلك. افتح التطبيق لمعرفة التفاصيل.',

    // Sijil
    'Sijil': 'الشهادات', 'SIJIL': 'الشهادة', 'Claim sijil': 'استلام الشهادة', 'Menyemak sijil…': 'جارٍ التحقق من الشهادة…', 'Sijil belum diluluskan': 'لم تُعتمد الشهادة بعد', 'Sijil ini masih menunggu kelulusan sekolah. Cuba lagi kemudian.': 'هذه الشهادة بانتظار اعتماد المدرسة. حاول لاحقًا.', 'Sijil dibatalkan': 'الشهادة ملغاة',
    'Sijil ini sudah dibatalkan atau diganti dengan sijil baharu. Cari nama murid untuk sijil terkini.': 'أُلغيت هذه الشهادة أو استُبدلت بشهادة جديدة. ابحث عن اسم الطالب للحصول على أحدث شهادة.', 'Sijil tidak sah': 'شهادة غير صالحة', 'Tiada rekod sijil ini dalam sistem Sekolah Tinta.': 'لا يوجد سجل لهذه الشهادة في نظام Sekolah Tinta.',
    'Sijil sah': 'شهادة صالحة', 'Disahkan oleh Sekolah Tinta': 'معتمدة من Sekolah Tinta', 'Muat turun PDF': 'تنزيل PDF', 'Nama': 'الاسم', 'Kelas': 'الصف', 'Diluluskan oleh': 'اعتمدها', 'Menyediakan PDF…': 'جارٍ تجهيز PDF…', 'Tidak dapat disemak': 'تعذّر التحقق', 'Lihat sijil': 'عرض الشهادة', 'Pratonton sijil': 'معاينة الشهادة',
    'Gambar sijil gagal dimuatkan. Cuba lagi.': 'تعذّر تحميل صور الشهادة. حاول مرة أخرى.', 'Sijil gagal dijana pada peranti ini.': 'تعذّر إنشاء الشهادة على هذا الجهاز.'
  };

  var CORAK = [
    ['Tahniah! 🏆', 'تهانينا! 🏆'], ['(.+) dipilih sebagai (Olahragawan|Olahragawati)(?: \\((?:Rendah|Menengah)\\))? Hari Sukan 2027 Sekolah Tinta\\.', function (m) { return 'تم اختيار ' + m[1] + (m[2] === 'Olahragawan' ? ' أفضل رياضي' : ' أفضل رياضية') + ' في اليوم الرياضي 2027 لمدرسة تينتا.'; }],
    ['Separuh masa (\\d)', 'الشوط $1'], ['Pusingan (\\d)', 'الجولة $1'], ['Penalti (\\d+-\\d+)', 'ركلات الترجيح $1'], ['Jumlah (\\d+-\\d+)', 'المجموع $1'],
    ['Set (\\d)', 'الشوط $1'],
    ['Perlawanan (\\d+)', 'المباراة $1'], ['(\\d+) daripada (\\d+) perlawanan tamat', 'انتهت $1 من $2 مباريات'], ['(\\d*½?) mata liga', '$1 نقطة في الدوري'],
    // Umum
    ['Rumah ' + W, 'الفريق {1}'], ['\\(' + W + '\\)', '({1})'], ['\\(Rumah ' + W + '\\)(.*)', '(الفريق {1}){2}'], ['(SAPPHIRE|TOPAZ|RUBY|EMERALD) · Rumah ' + W, '$1 · الفريق {2}'], ['([A-Z]+) \\(' + W + '\\)', '$1 ({2})'],
    ['Kategori ([A-D])', 'الفئة $1'], ['(Kategori [A-D]|LT) & (.+)', '{1} و{2}'], ['Tahun (\\d.*)', 'السنة $1'], ['Acara (\\d+)', 'الفعالية $1'], ['Tempat (\\d)(\\*?)', 'المركز $1$2'], ['Tempat (\\d): (\\d+)', 'المركز $1: $2'],
    ['(.+) \\(L\\)', '{1} (ذكور)'], ['(.+) \\(P\\)', '{1} (إناث)'], ['(.+) \\(C\\)', '{1} (مختلط)'], ['(.+ \\([LPC]\\)) (Kategori .+|LT.*|Terbuka)', '{1} {2}'], ['(.+) \\((Kategori .+|LT.*|Terbuka)\\)', '{1} ({2})'], ['(.*[^ ·]) (Lelaki|Perempuan|Campuran)', '{1} ({2})'],
    ['(\\d+) ?[Mm]', '$1 م'], ['(\\d+) ?[xX×] ?(\\d+) ?[Mm]', 'تتابع $1 × $2 م'], ['(\\d+ ?[xX×] ?\\d+ ?[Mm]) (.+)', '{1} {2}'],
    ['[Ii][Bb][Uu] [Bb][Aa][Pp][Aa] & [Gg][Uu][Rr][Uu]', 'أولياء الأمور والمعلمون'], ['(.+) [Ii][Bb][Uu] [Bb][Aa][Pp][Aa] & [Gg][Uu][Rr][Uu]', '{1} أولياء الأمور والمعلمون'],
    ['(\\d+) acara', bil('فعالية واحدة', 'فعاليتان', 'فعاليات', 'فعالية')], ['(\\d+) hari', bil('يوم واحد', 'يومان', 'أيام', 'يومًا')], ['(\\d+) orang', bil('شخص واحد', 'شخصان', 'أشخاص', 'شخصًا')], ['(\\d+) gambar', bil('صورة واحدة', 'صورتان', 'صور', 'صورة')],
    ['(\\d+) mata', bil('نقطة واحدة', 'نقطتان', 'نقاط', 'نقطة')], ['(\\d+) nama', bil('اسم واحد', 'اسمان', 'أسماء', 'اسمًا')], ['(\\d+) murid', bil('طالب واحد', 'طالبان', 'طلاب', 'طالبًا')],
    ['(\\d+) minit lalu', function (m) { return 'قبل ' + bil('دقيقة', 'دقيقتين', 'دقائق', 'دقيقة')(m); }], ['(\\d+) jam lalu', function (m) { return 'قبل ' + bil('ساعة', 'ساعتين', 'ساعات', 'ساعة')(m); }], ['(\\d+) hari lalu', function (m) { return 'قبل ' + bil('يوم', 'يومين', 'أيام', 'يومًا')(m); }],
    ['Dikemas kini (.+)', 'آخر تحديث {1}'], ['Bermula (.+)', 'تبدأ {1}'], ['Kedudukan (?:ke-)?(\\d)', 'المركز $1'], ['(Emas|Perak|Gangsa) (\\d+)', '{1} $2'], ['dulu #(\\d)', 'سابقًا #$1'], ['Butiran (.+)', 'التفاصيل: {1}'], ['Buang (.+)', 'إزالة $1'],
    ['(.+), masuk terus ke jumlah mata rumah', '{1}، تُضاف مباشرة إلى مجموع نقاط الفريق'], ['Markah penuh (\\d+)', 'العلامة الكاملة $1'], ['Termasuk (\\d+) keputusan sementara yang belum disahkan\\.', 'يشمل نتائج مؤقتة لم تُعتمد بعد ($1).'],
    ['Rekod lama: (.+)', 'الرقم السابق: $1'], ['(.*) 🏅 REKOD BAHARU SEKOLAH', '{1} 🏅 رقم قياسي مدرسي جديد'], ['(\\d\\. [A-Z]+) \\(Rumah ' + W + '\\): (-?\\d+) mata', '$1 (الفريق {2}): $3 نقطة'],
    ['Khemah (\\d)', 'الخيمة $1'], ['Lorong (\\d) & (\\d)', 'الحارتان $1 و$2'], ['KHEMAH (SAPPHIRE|TOPAZ|RUBY|EMERALD)', 'خيمة $1'], ['Guru rumah ' + W, 'معلمو الفريق {1}'],
    ['Hari Sukan 2027 · Sekolah Tinta — kedudukan terkini', 'يوم الرياضة 2027 · Sekolah Tinta — الترتيب الحالي'],
    // Ibu bapa
    ['Sila bersedia: (.+)', function (m, t) { return 'استعدوا: ' + m[1].split(', ').map(t).join('، '); }], ['Lapor di khemah (\\w+) \\(Rumah ' + W + '\\) sekarang\\.', 'توجه إلى خيمة $1 (الفريق {2}) الآن.'], ['Adik-beradik (.+)', 'إخوة $1'], ['Carian gagal: (.+)', 'فشل البحث: {1}'],
    ['(✓ )?Notifikasi dipasang untuk (.+)', function (m) { return (m[1] || '') + 'الإشعارات مفعّلة لـ ' + m[2]; }], ['[Gg]ambar tidak dapat disediakan \\((.+)\\)\\.', 'تعذّر تجهيز الصورة ({1}).'], ['Gambar tidak dapat dimuat: (.+)', 'تعذّر تحميل الصورة: $1'], ['Gambar (\\d+)', 'صورة $1'], ['Hantar (\\d+) gambar', function (m) { return 'إرسال ' + bil('صورة واحدة', 'صورتين', 'صور', 'صورة')(m); }],
    ['tekan untuk besarkan', 'اضغط للتكبير'], ['Lihat semua ›', 'عرض الكل ›'], ['(\\d+) gambar sudah masuk dalam galeri\\.', 'أُضيفت الصور إلى المعرض ($1).'], ['(\\d+) gambar diterima\\. Gambar akan .+', 'تم استلام الصور ($1). ستظهر في المعرض بعد مراجعة المدرسة.'], ['Rangkaian bermasalah \\((.+)\\)', 'مشكلة في الاتصال ($1)'], ['Ralat sistem: (.+)', 'خطأ في النظام: $1'],
    ['\\+(\\d+) mata bonus', '$1 نقطة إضافية'], ['\\+(\\d+) mata bonus untuk rumah', '$1 نقطة إضافية للفريق'],
    ['(.+) memecahkan rekod sekolah (.+) dengan catatan (.+?)\\.( Rumah (\\w+) dapat bonus (\\d+) mata\\.)?', function (m, t) { return 'حطّم ' + m[1] + ' الرقم القياسي المدرسي في ' + m[2].split(' · ').map(t).join(' · ') + ' بنتيجة ' + m[3] + '.' + (m[4] ? ' يحصل ' + t('Rumah ' + m[5]) + ' على ' + m[6] + ' نقطة إضافية.' : ''); }],
    // Notifikasi telefon (sw.js)
    ['(.+), sila lapor di khemah (\\w+) \\(Rumah ' + W + '\\) sekarang\\. (.+)', '$1: يرجى التوجه إلى خيمة $2 (الفريق {3}) الآن. {4}'], ['(.+), sila lapor di khemah rumah masing-masing sekarang\\. (.+)', '$1: يرجى التوجه إلى خيمة الفريق الآن. {2}'],
    ['Jika telefon berbunyi, amaran sudah sedia untuk (.+?)\\.( Tiada tindakan lain diperlukan\\.)?', 'إذا أصدر هاتفك صوتًا فالتنبيهات جاهزة لـ $1. لا يلزم أي إجراء آخر.'],
    // Sijil
    ['Sijil ([^ ·].*)', 'الشهادة: {1}'], ['PDF gagal(?: disediakan)?: (.+)', 'تعذّر تجهيز PDF: {1}'], ['Sijil tidak dapat disemak sekarang\\. Semak internet dan cuba lagi\\. ?(.*)', 'لا يمكن التحقق من الشهادة الآن. تحقق من الإنترنت وحاول مرة أخرى. {1}']
  ];

  root.SukanArab = {
    KAMUS: KAMUS, CORAK: CORAK,
    HARI: { Ahad: 'الأحد', Isnin: 'الاثنين', Selasa: 'الثلاثاء', Rabu: 'الأربعاء', Khamis: 'الخميس', Jumaat: 'الجمعة', Sabtu: 'السبت', Aha: 'الأحد', Isn: 'الاثنين', Sel: 'الثلاثاء', Rab: 'الأربعاء', Kha: 'الخميس', Jum: 'الجمعة', Sab: 'السبت' },
    BULAN: { Januari: 'يناير', Februari: 'فبراير', Mac: 'مارس', April: 'أبريل', Mei: 'مايو', Jun: 'يونيو', Julai: 'يوليو', Ogos: 'أغسطس', September: 'سبتمبر', Oktober: 'أكتوبر', November: 'نوفمبر', Disember: 'ديسمبر',
      Jan: 'يناير', Feb: 'فبراير', Apr: 'أبريل', Jul: 'يوليو', Ogo: 'أغسطس', Sep: 'سبتمبر', Okt: 'أكتوبر', Nov: 'نوفمبر', Dis: 'ديسمبر' }
  };
})(typeof self !== 'undefined' ? self : this);
