/* Amaran telefon untuk ibu bapa (PILIHAN).
   Ibu bapa pilih nama anak dan hidupkan amaran. Bila acara anak ditanda "bersedia",
   telefon berbunyi walaupun app tidak dibuka. Yang tidak hidupkan tetap nampak kad
   "Sila bersedia" di laman utama. */
(function () {
  'use strict';
  var S = window.Sukan, API = window.SukanAPI, C = window.SUKAN_CONFIG || {}, esc = S.esc, $ = S.$;
  var KUNCI = 'sukan_amaran_v1';
  var kunciAwam = null, promptPasang = null, draf = [], mesej = '', sibuk = false, tCari = null;
  var uji = null; // null | 'hantar' | 'tanya' | 'tidak' | 'popup'
  var mesejUji = null; // mesej ujian yang benar-benar tiba di telefon ini (daripada service worker)
  var IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var APP = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); promptPasang = e; });

  function baca() { try { return JSON.parse(localStorage.getItem(KUNCI) || 'null') || { anak: [] }; } catch (e) { return { anak: [] }; } }
  function tulis(s) { try { localStorage.setItem(KUNCI, JSON.stringify(s)); } catch (e) { /* abaikan */ } }
  function ubah() { document.dispatchEvent(new CustomEvent('amaran:ubah')); }
  function sama(a, b) { return a.nama === b.nama && a.kelas === b.kelas; }

  function keadaan() {
    var sokong = 'serviceWorker' in navigator && 'Notification' in window && (API.demo || 'PushManager' in window);
    if (IOS && !APP) return 'pasang-ios';
    if (!sokong) return 'tidak';
    if (Notification.permission === 'denied') return 'disekat';
    return 'boleh';
  }
  function hidup() { var s = baca(); return !!(s.hidup && s.anak.length && 'Notification' in window && Notification.permission === 'granted'); }

  // Pop-up WAJIB (keputusan Sir Akmal): pemasangan dikira siap hanya selepas ibu bapa nampak mesej ujian pop-up.
  // Pelayar tidak memberitahu web sama ada pop-up hidup, jadi pengesahan datang daripada jawapan ujian.
  function siap() { return hidup() && !!baca().popup; }

  // ---------- service worker & langganan ----------
  function daftarSW() {
    return navigator.serviceWorker.register('sw.js?api=' + encodeURIComponent((C.API_URL || '').trim()), { scope: './' })
      .then(function () { return navigator.serviceWorker.ready; });
  }
  function kunciU8(b64) {
    var s = (b64 + '===='.slice(b64.length % 4 || 4)).replace(/-/g, '+').replace(/_/g, '/');
    var raw = atob(s), out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }
  // Kebenaran + service worker + langganan push (dikongsi dengan halaman guru)
  function pushSub() {
    var izin = Notification.permission === 'granted' ? 'granted' : Notification.requestPermission();
    return Promise.resolve(izin).then(function (p) {
      if (p !== 'granted') throw new Error(p === 'denied' ? 'Notifikasi disekat. Benarkan dalam tetapan telefon, kemudian cuba lagi.' : 'Kebenaran notifikasi belum diberi.');
      return daftarSW();
    }).then(function (reg) {
      if (API.demo) return { endpoint: 'demo' };
      if (!kunciAwam) throw new Error('Notifikasi belum disediakan oleh sekolah.');
      return reg.pushManager.getSubscription().then(function (sub) {
        return sub || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: kunciU8(kunciAwam) });
      });
    }).then(function (sub) { return sub.toJSON ? sub.toJSON() : sub; });
  }
  function guruHidup() { try { var g = JSON.parse(localStorage.getItem('sukan_amaran_guru_v1') || 'null'); return !!(g && g.hidup); } catch (e) { return false; } }
  // Matikan push telefon ini. jenis 'anak' / 'guru': jika bahagian lain masih hidup, langganan push dikekalkan.
  function hentiPush(jenis, endpointLama, masihPerlu) {
    if (API.demo) return Promise.resolve();
    return navigator.serviceWorker.getRegistration('./').then(function (reg) {
      return reg && reg.pushManager.getSubscription();
    }).then(function (sub) {
      var ep = (sub && sub.endpoint) || endpointLama;
      return Promise.all([sub && !masihPerlu ? sub.unsubscribe() : null, ep ? API.hentiLanggan(ep, jenis) : null]);
    }).catch(function () { /* abaikan */ });
  }
  function langgan(anak) {
    return pushSub().then(function (json) {
      return API.langgan(json, anak.map(function (k) { return { nama: k.nama, kelas: k.kelas }; })).then(function () {
        var lama = baca();
        tulis({ hidup: true, anak: anak, endpoint: json.endpoint, popup: !!(lama.hidup && lama.popup && lama.endpoint === json.endpoint) }); ubah();
      });
    });
  }
  function matikan() {
    var s = baca();
    return hentiPush('anak', s.endpoint, guruHidup()).then(function () { tulis({ hidup: false, anak: [] }); draf = []; uji = null; ubah(); });
  }
  // Hantar satu amaran ujian ke telefon ini, kemudian tanya: berbunyi atau tidak?
  function hantarUji() {
    uji = 'hantar'; mesej = ''; mesejUji = null; render();
    var ep = baca().endpoint;
    API.ujiAmaran(ep).then(function () { if (uji === 'hantar') uji = 'tanya'; })
      .catch(function (er) { uji = null; mesej = er.message; })
      .then(render);
  }
  function tandaDiuji() { var s = baca(); s.popup = true; tulis(s); uji = null; mesej = 'Bagus! Notifikasi sudah sedia. Anda boleh tutup tetingkap ini.'; render(); ubah(); }
  // Semak langganan masih wujud (contoh: selepas pelayar membersihkan data)
  function semakLangganan() {
    if (API.demo || !baca().hidup || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.getRegistration('./').then(function (reg) {
      return reg ? reg.pushManager.getSubscription() : null;
    }).then(function (sub) {
      if (!sub || Notification.permission !== 'granted') { var s = baca(); s.hidup = false; tulis(s); ubah(); }
    }).catch(function () { /* abaikan */ });
  }

  // ---------- helaian (bottom sheet) ----------
  var IKON_KONGSI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';

  function sheet() {
    var d = $('#amaran-sheet');
    if (d) return d;
    d = document.createElement('dialog');
    d.id = 'amaran-sheet'; d.className = 'sheet'; d.setAttribute('aria-labelledby', 'amaran-tajuk');
    document.body.appendChild(d);
    d.addEventListener('click', klik);
    d.addEventListener('input', taip);
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    return d;
  }
  function anakHTML(k, buang) {
    var h = S.rumah(k.rumah);
    return '<li class="am-anak" style="' + S.hv(k.rumah) + '"><img src="' + h.logo + '" alt=""><span><strong>' + esc(k.nama) + '</strong>' +
      '<small>' + esc(k.kelas || '') + ' · ' + esc(h.permata) + '</small></span>' +
      (buang ? '<button type="button" class="am-buang" data-buang="' + esc(k.nama + '|' + k.kelas) + '" aria-label="Buang ' + esc(k.nama) + '">✕</button>' : '') + '</li>';
  }
  function render() {
    var d = sheet(), st = keadaan(), on = hidup();
    var html = '<div class="sheet-head"><span class="sheet-ikon">' + S.ikonLoceng() + '</span><h2 id="amaran-tajuk">Pasang notifikasi</h2>' +
      '<button type="button" class="sheet-tutup" data-tutup aria-label="Tutup">✕</button></div>' +
      '<p class="sheet-lead">Telefon anda berbunyi bila acara anak diminta <strong>bersedia</strong>.</p>' +
      '<ul class="am-kenapa"><li>Anak sempat lapor di khemah rumah, tidak terlepas acara.</li><li>Tak perlu pantau web sepanjang hari.</li><li>Percuma, pilihan sahaja dan boleh dimatikan bila-bila masa.</li></ul>';

    if (st === 'pasang-ios') {
      html += '<ol class="am-langkah">' +
        '<li>Tekan butang <b>Kongsi</b> <span class="am-ikon">' + IKON_KONGSI + '</span> di bawah skrin Safari.</li>' +
        '<li>Pilih <b>Add to Home Screen</b> (Tambah ke Skrin Utama).</li>' +
        '<li>Buka app <b>Sukan Tinta</b> di skrin utama, kemudian tekan <b>Pasang notifikasi</b> sekali lagi.</li></ol>' +
        '<p class="am-nota">iPhone hanya membenarkan notifikasi daripada app yang dipasang di skrin utama (iOS 16.4 ke atas).</p>';
    } else if (st === 'tidak') {
      html += '<p class="am-kotak">Telefon atau pelayar ini tidak menyokong notifikasi. Cuba buka pautan dalam <b>Chrome</b> (Android) atau <b>Safari</b> (iPhone). Anda masih boleh melihat kad "Sila bersedia" di laman utama.</p>';
    } else if (st === 'disekat') {
      html += '<p class="am-kotak">Notifikasi disekat untuk laman ini. Buka tetapan pelayar › Notifikasi › benarkan laman ini, kemudian cuba lagi.</p>';
    } else {
      var senarai = on ? baca().anak : draf;
      if (on && uji) { html += ujiHTML(); d.innerHTML = html; return; }
      html += (!on ? '' : siap() ? '<p class="am-status">✓ Notifikasi dipasang · sudah diuji</p>' :
          '<div class="am-belum"><strong>Belum siap: pop-up wajib dihidupkan</strong><p>Tanpa pop-up, telefon hanya berbunyi dan anda mungkin terlepas panggilan anak.</p>' +
          '<button type="button" class="btn btn-dark am-penuh" data-uji' + (sibuk ? ' disabled' : '') + '>Uji pop-up sekarang</button></div>') +
        '<h3 class="am-sub">Anak anda</h3>' +
        (senarai.length ? '<ul class="am-senarai">' + senarai.map(function (k) { return anakHTML(k, true); }).join('') + '</ul>'
          : '<p class="am-nota">Belum ada. Taip nama anak di bawah.</p>') +
        '<label class="sr-only" for="am-cari">Cari nama anak</label>' +
        '<input id="am-cari" class="fld" type="search" placeholder="Taip nama anak untuk tambah" autocomplete="off" enterkeyhint="search">' +
        '<ul id="am-hasil" class="am-hasil"></ul>' +
        (mesej ? '<p class="am-mesej" role="status">' + esc(mesej) + '</p>' : '') +
        (on ? (siap() ? '<button type="button" class="btn btn-ghost am-penuh" data-uji' + (sibuk ? ' disabled' : '') + '>' + S.ikonSedia() + ' Uji notifikasi</button>' : '') +
            '<button type="button" class="btn btn-ghost am-penuh" data-matikan' + (sibuk ? ' disabled' : '') + '>Matikan notifikasi</button>'
          : '<button type="button" class="btn btn-dark am-penuh" data-hidup' + (!senarai.length || sibuk ? ' disabled' : '') + '>' + (sibuk ? 'Sedang memasang…' : 'Pasang notifikasi') + '</button>') +
        (on ? panduanHTML() : '') +
        '<p class="am-nota">Pastikan telefon tidak dalam mod senyap.' + (API.demo ? ' Mod contoh: cuba tekan <b>Sedia</b> di laman admin pada telefon yang sama.' : '') + '</p>' +
        (promptPasang && !APP ? '<button type="button" class="btn btn-ghost btn-sm am-penuh" data-pasang>Pasang app di skrin utama (pilihan)</button>' : '');
    }
    d.innerHTML = html;
  }

  // Web tidak boleh memilih bunyi atau memaksa pop-up: kedua-duanya tetapan telefon. Android menetapkan
  // notifikasi laman web kepada "bunyi sahaja" (IMPORTANCE_DEFAULT); hanya pengguna boleh menghidupkan pop-up.
  // Tekan lama notifikasi = jalan paling pendek, sama untuk Chrome dan app yang dipasang.
  function langkahTetapan() {
    return '<ol class="am-langkah">' + (IOS
      ? '<li><b>Pop-up:</b> buka <b>Tetapan › Pemberitahuan › Sukan Tinta</b>, kemudian hidupkan <b>Sepanduk</b> dan <b>Bunyi</b>.</li>' +
        '<li><b>Tukar bunyi:</b> buka <b>Tetapan › Bunyi &amp; Haptik › Amaran Lalai</b> (iOS 17.2 ke atas). Bunyi app lain yang guna bunyi lalai turut bertukar.</li>'
      : '<li>Leret bar atas ke bawah, <b>tekan lama</b> notifikasi ujian, kemudian pilih <b>Tetapan</b>.</li>' +
        '<li>Pilih <b>sport.sekolahtinta.my</b> jika ada senarai.</li>' +
        '<li><b>Pop-up:</b> hidupkan <b>Pop-up</b> (Pop on screen).</li>' +
        '<li><b>Tukar bunyi:</b> tekan <b>Bunyi</b>, kemudian pilih bunyi yang anda suka.</li>') + '</ol>' +
      (IOS ? '' : '<p class="am-nota">Samsung: pilihan ini tiada? Buka <b>Tetapan › Notifikasi › Tetapan lanjutan</b>, hidupkan <b>Urus kategori notifikasi</b>, kemudian cuba semula.</p>');
  }
  function panduanHTML() {
    return '<details class="am-panduan"><summary>' + S.ikonLoceng() + '<span>Tukar bunyi atau hidupkan pop-up</span></summary>' + langkahTetapan() + '</details>';
  }
  function ujiHTML() {
    if (uji === 'hantar') return '<div class="am-uji"><p class="am-uji-tanya">Menghantar notifikasi ujian…</p><p class="am-nota">Tunggu sebentar.</p></div>';
    if (uji === 'tanya') return '<div class="am-uji"><p class="am-uji-langkah">Langkah terakhir (wajib): pop-up</p>' +
      '<p class="am-uji-tanya">Kami baru hantar satu notifikasi ujian. Adakah mesej pop-up di skrin?</p>' +
      (mesejUji ? '<div class="am-tiba" role="status"><small>Mesej sudah tiba di telefon ini</small><strong>' + esc(mesejUji.tajuk) + '</strong><p>' + esc(mesejUji.isi) + '</p></div>' : '') +
      '<div class="am-uji-pilih am-uji-tiga"><button type="button" class="btn btn-dark" data-uji-ya>Ya, mesej pop-up</button>' +
      '<button type="button" class="btn btn-ghost" data-uji-popup>Bunyi sahaja, tiada pop-up</button>' +
      '<button type="button" class="btn btn-ghost" data-uji-tidak>Tidak berbunyi</button></div>' +
      panduanHTML() +
      '<p class="am-nota">Tiada apa-apa muncul? Tunggu 10 saat, kemudian pilih <b>Tidak berbunyi</b>.</p></div>';
    if (uji === 'popup') return '<div class="am-uji"><p class="am-uji-tanya">Wajib: hidupkan pop-up di telefon anda</p>' +
      '<p class="am-nota">Telefon biasanya menetapkan notifikasi laman web kepada bunyi sahaja. Tukar sekali sahaja:</p>' + langkahTetapan() +
      '<div class="am-uji-pilih am-uji-tiga"><button type="button" class="btn btn-dark" data-uji>Sudah hidupkan, uji sekali lagi</button></div></div>';
    // uji === 'tidak': langkah membaiki, ringkas
    var tip = IOS
      ? '<li>Matikan mod senyap (suis di tepi iPhone) dan <b>Fokus / Jangan Ganggu</b>.</li>' +
        '<li>Buka <b>Tetapan › Pemberitahuan › Sukan Tinta</b>: hidupkan <b>Benarkan</b> dan <b>Bunyi</b>.</li>' +
        '<li>Pastikan app dibuka dari ikon <b>Sukan Tinta</b> di skrin utama.</li>'
      : '<li>Matikan mod senyap dan <b>Jangan Ganggu</b>, kuatkan bunyi notifikasi.</li>' +
        '<li>Buka <b>Tetapan › Apps › Chrome › Notifikasi</b>: benarkan, dan pastikan laman ini dibenarkan.</li>' +
        '<li>Matikan <b>Penjimat bateri</b> untuk Chrome jika ada.</li>';
    return '<div class="am-uji"><p class="am-uji-tanya">Cuba langkah ini, kemudian uji sekali lagi:</p><ol class="am-langkah">' + tip + '</ol>' +
      '<div class="am-uji-pilih am-uji-tiga"><button type="button" class="btn btn-dark" data-uji>Uji sekali lagi</button></div>' +
      '<p class="am-nota">Jika masih tidak berbunyi, jangan risau: kad <b>Sila bersedia</b> tetap dipaparkan di laman utama.</p>' +
      '<button type="button" class="btn btn-ghost btn-sm am-penuh" data-uji-tutup>Kembali</button></div>';
  }

  function simpanSenarai(senarai) {
    if (!hidup()) { draf = senarai; render(); return; }
    if (!senarai.length) { sibuk = true; render(); matikan().then(function () { sibuk = false; mesej = 'Notifikasi dimatikan.'; render(); }); return; }
    sibuk = true; render();
    langgan(senarai).then(function () { mesej = 'Disimpan.'; }).catch(function (e) { mesej = e.message; })
      .then(function () { sibuk = false; render(); });
  }
  function senaraiSemasa() { return hidup() ? baca().anak.slice() : draf.slice(); }

  function klik(e) {
    var t = e.target.closest('button');
    if (!t) return;
    if (t.hasAttribute('data-tutup')) { sheet().close(); return; }
    if (t.hasAttribute('data-buang')) {
      var key = t.getAttribute('data-buang');
      simpanSenarai(senaraiSemasa().filter(function (k) { return k.nama + '|' + k.kelas !== key; })); return;
    }
    if (t.hasAttribute('data-tambah')) {
      var k = JSON.parse(t.getAttribute('data-tambah')), sen = senaraiSemasa();
      if (!sen.some(function (x) { return sama(x, k); }) && sen.length < 6) sen.push(k);
      mesej = ''; simpanSenarai(sen); return;
    }
    if (t.hasAttribute('data-hidup')) {
      sibuk = true; mesej = ''; render();
      langgan(draf).then(function () { draf = []; sibuk = false; hantarUji(); })
        .catch(function (er) { mesej = er.message; sibuk = false; render(); });
      return;
    }
    if (t.hasAttribute('data-uji')) { hantarUji(); return; }
    if (t.hasAttribute('data-uji-ya')) { tandaDiuji(); return; }
    if (t.hasAttribute('data-uji-popup')) { uji = 'popup'; render(); return; }
    if (t.hasAttribute('data-uji-tidak')) { uji = 'tidak'; render(); return; }
    if (t.hasAttribute('data-uji-tutup')) { uji = null; render(); return; }
    if (t.hasAttribute('data-matikan')) { sibuk = true; render(); matikan().then(function () { sibuk = false; mesej = 'Notifikasi dimatikan.'; render(); }); return; }
    if (t.hasAttribute('data-pasang') && promptPasang) {
      promptPasang.prompt(); promptPasang.userChoice.then(function () { promptPasang = null; render(); });
    }
  }
  function taip(e) {
    if (e.target.id !== 'am-cari') return;
    var q = e.target.value, out = $('#am-hasil');
    clearTimeout(tCari);
    if (API.norm(q).replace(/ /g, '').length < 3) { out.innerHTML = ''; return; }
    tCari = setTimeout(function () {
      API.cari(q).then(function (d) {
        var list = [];
        (d.hasil || []).forEach(function (k) { list.push(k); (k.adikBeradik || []).forEach(function (s) { list.push(s); }); });
        var dah = senaraiSemasa();
        list = list.filter(function (k, i) { return list.findIndex(function (x) { return sama(x, k); }) === i && !dah.some(function (x) { return sama(x, k); }); });
        out.innerHTML = list.length ? list.map(function (k) {
          var h = S.rumah(k.rumah);
          return '<li><button type="button" class="am-pilih" style="' + S.hv(k.rumah) + '" data-tambah="' + esc(JSON.stringify({ nama: k.nama, kelas: k.kelas, rumah: k.rumah })) + '">' +
            '<img src="' + h.logo + '" alt=""><span><strong>' + esc(k.nama) + '</strong><small>' + esc(k.kelas || '') + ' · ' + esc(h.permata) + '</small></span><b>Tambah</b></button></li>';
        }).join('') : '<li class="am-nota">Tiada nama sepadan.</li>';
      }).catch(function (er) { out.innerHTML = '<li class="am-nota">' + esc(er.message) + '</li>'; });
    }, 400);
  }

  // Mesej ujian tiba semasa helaian dibuka: papar isinya di sini walaupun telefon tidak pop-up
  document.addEventListener('panggilan:push', function (e) {
    var n = ((e.detail && e.detail.notis) || []).filter(function (x) { return x.tag === 'uji'; }).pop();
    if (!n || (uji !== 'hantar' && uji !== 'tanya')) return;
    mesejUji = n; uji = 'tanya'; render();
  });

  // ---------- API untuk parent.js ----------
  window.Amaran = {
    set: function (amaran) { kunciAwam = amaran && amaran.kunci ? amaran.kunci : null; },
    // Tunjuk butang amaran? Mod sebenar perlukan kunci daripada pelayan.
    tersedia: function () { return (API.demo || !!kunciAwam) && keadaan() !== 'tidak'; },
    hidup: hidup, siap: siap,
    pushSub: pushSub, hentiPush: hentiPush, keadaan: keadaan,
    anak: function () { return hidup() ? baca().anak : []; },
    ikut: function (k) { return hidup() && baca().anak.some(function (x) { return sama(x, k); }); },
    buka: function (k) {
      mesej = ''; uji = null;
      if (k && keadaan() === 'boleh') {
        var sen = senaraiSemasa();
        if (!sen.some(function (x) { return sama(x, k); })) {
          if (hidup()) { render(); sheet().showModal(); simpanSenarai(sen.concat([{ nama: k.nama, kelas: k.kelas, rumah: k.rumah }])); return; }
          draf = sen.concat([{ nama: k.nama, kelas: k.kelas, rumah: k.rumah }]);
        }
      }
      render();
      var d = sheet();
      if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    }
  };

  if ('serviceWorker' in navigator && (window.isSecureContext || location.hostname === 'localhost')) {
    daftarSW().then(semakLangganan).catch(function () { /* abaikan */ });
  }
})();
