# Hari Sukan 2027 · Sekolah Tinta — The 4 Jewels

Web Hari Sukan 2027. Tiga pautan, tiga paparan:

| Pautan | Fail | Untuk | Login |
|---|---|---|---|
| https://sport.sekolahtinta.my | `index.html` | Ibu bapa (awam) | Tiada |
| https://sport.sekolahtinta.my/guru | `guru.html` | Guru rumah (satu pautan untuk semua) | Password rumah — password menentukan rumah, terus ke laman rumah itu |
| https://sport.sekolahtinta.my/pilih | `pilih.html` | Pemilih untuk guru & AJK: Web rasmi / Guru | Tiada (web guru minta password rumah) |
| https://sport.sekolahtinta.my/admin | `admin.html` | Admin | Kod admin + password God Master untuk tindakan sensitif |

Domain: fail `CNAME` + rekod DNS `CNAME sport → akmalhakim-96.github.io`, kemudian GitHub
Settings › Pages › Custom domain `sport.sekolahtinta.my` › Enforce HTTPS.

## Mod contoh

Selagi `API_URL` dalam `assets/js/config.js` kosong, web guna **data contoh** (nama murid rekaan)
dan bar hitam "Paparan contoh" dipaparkan di atas. Kod contoh:

- Guru: `DEMO-BIRU`, `DEMO-KUNING`, `DEMO-MERAH`, `DEMO-HIJAU`
  (password sebenar disimpan dalam Script Properties, bukan di sini)
- Admin: `DEMO-ADMIN`, God Master: `DEMO-GOD`

Perubahan admin dalam mod contoh disimpan dalam pelayar sahaja (boleh set semula di tab Tetapan).

## Cuba di komputer

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

## Penting: repo ini AWAM

Jangan letak dalam repo: ID Google Sheet, nama murid, password rumah, kod admin, password God Master
atau token Telegram. Semua itu disimpan dalam **Script Properties** Apps Script.

## Struktur

```
index.html  guru.html  admin.html  pilih.html
assets/css/style.css     ← tema setiap portal (blok TEMA di atas fail)
assets/js/config.js      ← tetapan (API_URL)
assets/js/api.js         ← data: contoh atau Apps Script
assets/js/demo-data.js   ← data contoh (rekaan)
assets/js/common.js      ← warna rumah, format masa, papan markah
assets/js/parent.js  guru.js  admin.js
assets/img/*.svg         ← logo 4 rumah (dummy)
assets/img/logo-sekolah-tinta.png ← logo rasmi Sekolah Tinta
apps-script/Kod.gs       ← kod pelayan (tampal dalam Sheet Admin › Apps Script)
apps-script/README.md    ← cara pasang langkah demi langkah
docs/api.md              ← bentuk data antara web dan Apps Script
```

## Google Sheet

Lima Sheet dalam folder *Hari Sukan 2027* (ID tidak disimpan dalam repo):

- **4 Sheet rumah** — guru taip NAMA dan KELAS atlet dalam tab acara. Sistem menyemak nama dengan
  master list *RUMAH SUKAN 2027* (dibaca sahaja) dan menulis STATUS.
- **Sheet Admin** — SENARAI ACARA, TETAPAN, INFO, PERATURAN, REKOD, KEPUTUSAN, MARKAH dan tab yang diisi sistem.
  Apps Script dipasang di sini.

## Langkah seterusnya

1. Pasang Apps Script ikut [`apps-script/README.md`](apps-script/README.md).
2. Deploy Apps Script sebagai Web App, salin URL `/exec` ke `API_URL`.
3. Sambung subdomain di Hostinger (GitHub Pages sudah dihidupkan).

## Sijil pencapaian
`/lulus` = halaman kelulusan (Penyelaras Kokurikulum: keputusan & sijil dahulu; kemudian Penyelaras Sukan & Principal), `/sijil?s=…` = claim dan pengesahan QR, admin › Sijil = status, cetak PDF, kod pelulus.
Ikon aksi: [game-icons.net](https://game-icons.net) (CC BY 3.0) dan Material Design Icons (Apache 2.0). Fon: Barlow Condensed & Archivo (OFL).
