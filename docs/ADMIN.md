# Panduan dashboard

> Mode rujukan (`src/data/places.reference.json`) saat ini dibaca oleh situs publik dan divalidasi saat build. Editor admin lokal masih mengelola hanya `places.demo.json` dan `places.verified.json`; untuk mengubah entri rujukan, edit berkas sumber dan tinjau perubahan lewat Git. Tidak ada penulisan langsung ke situs produksi.

Untuk rancangan deployment terpisah yang login GitHub dan mengusulkan PR khusus data rujukan, lihat [ADMIN-PRIVATE.md](ADMIN-PRIVATE.md). Implementasi privat memerlukan GitHub App, project Vercel kedua, secret server, serta proteksi Deployment Protection; belum dapat dipakai sebelum semua itu dikonfigurasi.

Jalankan `corepack pnpm dev --host 127.0.0.1 --port 5173`, lalu buka http://127.0.0.1:5173/admin/. Untuk build statis, gunakan `pnpm build` dan `pnpm preview`, kemudian `/admin/`. Subpath hosting mengikuti base Vite.

## Mode A: draf dan ekspor

Editor menyediakan identitas, tema/kontras, beranda, taksonomi, tempat, peta, SEO, fitur dan kontribusi. Draf browser memakai `cirebon-admin-draft:v1`. Status dibandingkan dengan **versi build**, bukan hasil pemeriksaan deployment.

1. Edit pengaturan atau tambah/ubah/duplikat tempat. ID lama dikunci. Arsip menyembunyikan entri tanpa menghapus data.
2. Jadwal memakai WIB (Minggu=0), interval ganda dan lintas tengah malam; tanggal khusus menggantikan jadwal tanggal itu. Kosong berarti belum diketahui, array kosong berarti tutup.
3. Foto WebP/JPEG/PNG maksimum 2 MiB memerlukan alt dan catatan hak pakai. Unduh aset sebelum menyimpan tempat, lalu salin ke `public/images/`; binary gambar tidak disimpan di localStorage.
4. Tinjau **Ekspor & impor**. Cadangan lengkap dapat diimpor kembali. Untuk menerapkan manual, salin:
   - `site.json` → `src/config/site.json`
   - `places.demo.json` → `src/data/places.demo.json`
   - `places.verified.json` → `src/data/places.verified.json`
5. Periksa diff Git, jalankan pemeriksaan, build ulang, lalu terbitkan melalui proses yang disetujui. Ekspor tidak menerbitkan situs.

Mode demo membaca katalog demo; produksi membaca katalog terverifikasi. Arsip memakai boolean `archived` agar status asal tetap tersimpan. Taksonomi mempertahankan ID lama sebagai referensi stabil; label dapat diubah. ID yang dipakai tidak boleh dihapus.

### Impor

Cadangan lengkap berisi `{site,demo,verified}`. `site.json` mengganti konfigurasi; nama kedua katalog di atas mengganti katalog terkait. Array JSON bernama lain atau CSV digabung berdasarkan ID. Selalu tinjau diff dan konfirmasi.

CSV menggunakan nama field schema tempat sebagai header unik. Nilai array, objek, angka dan boolean ditulis sebagai JSON; nilai nullable memakai `null`. Terapkan quoting CSV standar untuk koma/kutip. Contoh isi cell jadwal: `"{""1"":[[""09:00"",""17:00""]]}"`. Impor invalid ditolak seluruhnya, dengan pesan baris/field.

## Mode B: file lokal

Tombol **Terapkan ke file lokal** hanya tersedia saat dev. Plugin memeriksa loopback, Origin/Host, POST JSON, schema, aset, serta konflik snapshot sebelum menulis tiga file allowlist. Konflik sumber menghasilkan 409. Jangan mengedit JSON bersamaan dengan proses simpan. Perubahan dapat memicu restart Vite.

Nonaktifkan dengan `$env:CIREBON_LOCAL_WRITE='0'` sebelum `pnpm dev` (PowerShell). Build produksi tidak menyertakan endpoint tulis.

## Pemulihan

- Storage diblokir/penuh: segera ekspor; data sementara masih ada di memori.
- Draf rusak atau sumber berubah: unduh salinan pemulihan sebelum membuang draf. Muat ulang sumber dan impor kembali untuk meninjau konflik.
- Aset hilang: salin unduhan ke path relatif yang benar dalam `public/`.
- Rollback: pulihkan JSON dari commit yang ditinjau, uji dan build ulang. Draf browser tidak otomatis mengikuti rollback deployment.

## Akses dan hosting

Admin statis **tidak memiliki autentikasi**. `noindex`, robots dan tidak adanya tautan publik bukan kontrol akses. Jangan simpan rahasia di editor. Mode C/PAT/PR dan moderasi GitHub belum diaktifkan.

Untuk admin hanya lokal, publikasikan hasil **`pnpm build:public`**: entry admin tidak dihasilkan. Bila admin akan diterbitkan, gunakan kontrol akses hosting yang disetujui, misalnya Cloudflare Access pada path admin termasuk subpath. Verifikasi syarat/kuota layanan saat aktivasi; belum ada akun atau layanan yang dihubungkan.

Header yang disarankan pada host: `X-Robots-Tag: noindex, nofollow` untuk admin, `X-Content-Type-Options: nosniff`, dan `Referrer-Policy: strict-origin-when-cross-origin`. Kandidat CSP produksi yang harus diuji pada host:

```text
default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://tile.openstreetmap.org; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'
```

Inline style diperlukan untuk tema/Leaflet; dev memerlukan aturan HMR terpisah. Jangan bulk-prefetch tile atau menghilangkan atribusi OSM. Header belum diterapkan pada provider.

## Pemeriksaan

`pnpm check`, `pnpm check:artifact`, `pnpm test:e2e` dan `pnpm test:admin-integration`. Integrasi memakai salinan sementara di `.cache` untuk menguji simpan lokal dan ekspor → build → situs publik tanpa mengubah katalog aktif. Pada mesin ini gunakan `PLAYWRIGHT_BROWSERS_PATH` ke `.cache/browsers`.
