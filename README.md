# Cirebon Vibes

Website CIREBON VIBES — [repositori GitHub](https://github.com/Rudin-arch/cirebonvibes).

## Dashboard admin

Buka `/admin/` pada server dev untuk mengelola konfigurasi dan tempat. Lihat [panduan admin](docs/ADMIN.md) untuk draf, ekspor/impor, penyimpanan lokal, dan rollback. Gunakan `pnpm build:public` untuk hasil hosting tanpa entry admin.

Direktori demo untuk menjelajahi kuliner dan tempat nongkrong di Kota dan Kabupaten Cirebon. Lima entri, foto, harga, jam dan lokasi adalah ilustrasi. Situs berjalan sebagai file statis tanpa backend, login aplikasi, database atau API key.

## Jalankan

Gunakan Node `22.16.0` dan pnpm `10.34.3` (lihat `.mise.toml` dan `package.json`). Pada instalasi Node yang menyediakan Corepack tetapi tidak menyediakan perintah `pnpm`, gunakan `corepack pnpm` sebagai penggantinya.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Buka URL yang dicetak Vite. Untuk melihat **artifact produksi**:

```bash
pnpm build
pnpm preview --host 127.0.0.1 --port 4173
```

Hanya isi `dist/` yang dibutuhkan hosting. Untuk subpath, misalnya `pnpm build --base=/cirebon-vibes/`. Sajikan melalui HTTP(S); membuka `index.html` langsung dari filesystem tidak setara dengan hosting.

## Yang bisa dicoba

- Cari **nasi jamblang**, pilih wilayah/kecamatan, vibe, fasilitas, anggaran atau simulasi buka sekarang. Coba tampilan kisi, daftar dan peta.
- Buka detail untuk estimasi harga per orang, jadwal WIB, galeri, status data, berbagi dan pelaporan koreksi.
- Simpan favorit, buat koleksi lalu kelola anggotanya. Data disimpan per browser dan origin; bila penyimpanan diblokir, perubahan hanya berlaku pada tab itu.
- **Tambah Tempat** menyiapkan draf Issue untuk `Rudin-arch/cirebonvibes`. Setelah formulir valid, pengguna dapat membuka GitHub untuk meninjau dan mengirim sendiri usulannya.

## Struktur

| Lokasi | Isi |
|---|---|
| `src/App.tsx`, `src/pages/`, `src/components/` | Shell, rute hash, UI berdasarkan prototipe Figma, halaman beranda/detail dan komponen bersama |
| `src/features/` | Peta Leaflet yang dimuat sesuai kebutuhan dan formulir kontribusi |
| `src/data/`, `src/lib/` | Katalog demo dan terverifikasi terpisah, schema Zod, jam, pencarian, rute, penyimpanan dan validasi nama repo |
| `scripts/validate-data.ts` | Validasi kedua katalog dan keberadaan foto; dijalankan juga saat build Vite |
| `tests/unit/`, `tests/e2e/` | Vitest dan Playwright; build terpisah di root dan subpath |
| `public/images/`, `public/licenses/` | Foto WebP dan teks lisensi pihak ketiga. Font Inter dan Plus Jakarta Sans dibundel dari paket Fontsource |
| `HANDOFF.md`, `.figma/` | Acuan desain dan arsip konfigurasi asal; tidak dibutuhkan runtime |

`src/data/places.demo.json` adalah sumber tampilan. `places.verified.json` kosong dan divalidasi, tetapi tidak dicampur ke demo. Harga berupa integer IDR. Hari 0=Minggu; hari tanpa entri berarti belum diketahui, `[]` berarti tutup. Jam akhir eksklusif; akhir lebih kecil daripada awal berarti lewat tengah malam. Pengecualian `YYYY-MM-DD` menggantikan jadwal seluruh tanggal lokal. Rute hash tidak menyediakan dokumen SEO terpisah. Demo menggunakan `noindex`.

## Pemeriksaan

```bash
pnpm check
pnpm exec playwright install chromium --only-shell
pnpm test:e2e
pnpm audit
```

Di Linux CI, tambahkan `--with-deps` saat memasang browser. E2E memakai port loopback 4174 dan 4175 serta profil sementara. Tile OSM diblokir di test agar tidak membebani layanannya. [Laporan pengujian](docs/TEST-REPORT.md) mencatat hasil dan batas pengukuran.

## Kontribusi, lisensi dan rilis

Lihat [panduan kontribusi](CONTRIBUTING.md), [keamanan](SECURITY.md), [deployment dan rollback](docs/DEPLOYMENT.md), dan [status proyek](docs/PROGRESS.md). Atribusi peta © OpenStreetMap contributors; [kebijakan tile](https://operations.osmfoundation.org/policies/tiles/). Layanan tile tidak memiliki SLA.

Belum ada lisensi proyek yang ditetapkan pemilik. WebP asli dan favicon berasal dari ZIP dan belum disertai bukti hak publikasi. Varian gambar ponsel berasal dari aset yang sama. Lisensi paket pihak ketiga tidak memberikan izin atas foto atau branding. Publikasi menunggu persetujuan pemilik dan pemeriksaan hak aset.
