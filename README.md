# Hari Sukan 2027 · Sekolah Tinta — The 4 Jewels

Web Hari Sukan 2027. Tiga pautan, tiga paparan:

| Pautan | Untuk | Login |
|---|---|---|
| `index.html` | Ibu bapa (awam) | Tiada |
| `guru.html` | Guru rumah (satu pautan untuk semua) | Password rumah — password menentukan rumah, terus ke laman rumah itu |
| `admin.html` | Admin | Kod admin + password God Master untuk tindakan sensitif |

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
index.html  guru.html  admin.html
assets/css/style.css
assets/js/config.js      ← tetapan (API_URL)
assets/js/api.js         ← data: contoh atau Apps Script
assets/js/demo-data.js   ← data contoh (rekaan)
assets/js/common.js      ← warna rumah, format masa, papan markah
assets/js/parent.js  guru.js  admin.js
assets/img/*.svg         ← logo 4 rumah (dummy)
docs/api.md              ← bentuk data yang mesti dipulangkan oleh Apps Script
```

## Langkah seterusnya

1. Bina Google Sheet (4 rumah + 1 admin) dan Apps Script (lihat `docs/api.md`).
2. Deploy Apps Script sebagai Web App, salin URL `/exec` ke `API_URL`.
3. Hidupkan GitHub Pages dan sambung subdomain di Hostinger.
