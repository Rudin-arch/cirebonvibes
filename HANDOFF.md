# Cirebon Vibes — handoff

## Layar prototipe

| Lebar acuan | Tata letak |
| --- | --- |
| 1440 px | Navigasi atas, hero editorial 12 kolom, direktori dengan sidebar, peta dengan daftar di kiri. |
| 768 px | Kisi kartu dua kolom, filter dalam panel, navigasi bawah, detail dan peta ditata vertikal. |
| 390 px | Satu kolom konten, pilihan vibe dan kategori bergulir horizontal, navigasi bawah dengan safe area, panel peta yang bisa ditarik atau diketuk. |

Rute untuk diperiksa di Make Preview: `#beranda`, `#eksplorasi`, `#peta`, `#tempat/empal-gentong`, `#favorit`, `#tentang`. Layar adalah prototipe web responsif, bukan frame Figma terpisah.

## Alur

- **Temukan:** Beranda → cari atau pilih vibe → filter direktori → buka kartu atau tampilkan di peta.
- **Simpan:** ketuk hati → Favorit → Buat koleksi → pilih tempat → saring berdasarkan kategori. Menghapus favorit juga menghapusnya dari semua koleksi. Menghapus pilihan lewat **Kelola isi koleksi** tidak menghapus favorit.
- **Kontribusi:** Tambah Tempat atau Laporkan Koreksi → isi form → Siapkan draf Issue → buka di GitHub → tinjau dan kirim. Kiriman tidak langsung mengubah direktori. GitHub dapat meminta login; aplikasi tidak.
- **Peta:** filter → pilih klaster, titik, atau baris hasil → buka detail. Titik adalah contoh, bukan tujuan kunjungan.

## Token dan komponen

Token Tailwind v4 di `src/index.css`: forest `#12372A`, sage `#436850`, sand `#D4A373`, ivory `#F8F7F2`, ink `#18221D`, rust `#963F21`, line `#E4E3D9`. Judul: Plus Jakarta Sans; antarmuka: Inter. Jarak berulang 8/16/24/32 px; radius umum 12–24 px; target kontrol 44 px.

`src/App.tsx` memuat kartu, tombol primer/sekunder, pencarian, chip, status, dialog native, panel peta, toast dan empty state. Kelola fokus melalui dialog, tautan lewati konten dan fokus ke konten setelah perubahan rute. Chakra fokus/hover jangan dihapus saat mengubah token. Tampilkan skeleton hanya untuk pemuatan tile; tempat contoh tersedia langsung. Uji juga dengan keyboard, pembaca layar, pengurangan gerak, zoom 200%, tile diblokir, penyimpanan diblokir, dan area aman ponsel. Dokumen ini bukan sertifikasi WCAG.

## Konfigurasi dan publikasi

1. Atur `githubRepository` di `src/discovery.json` ke `pemilik/repositori`, dengan Issues aktif. Nilai kosong menampilkan mode uji untuk repositori yang dikendalikan pengguna. Tidak ada token GitHub. Jangan sertakan informasi pribadi dalam Issue publik.
2. Jalankan `pnpm build`. Publikasikan `dist/` di GitHub Pages, GitLab Pages, Cloudflare Pages, Netlify, atau Vercel. Untuk subdirektori, gunakan `pnpm build --base=/nama-repositori/`. Rute hash tidak memerlukan rewrite. Pada GitLab Pages, salin hasil build ke direktori publikasi yang dipilih oleh pipeline.
3. Jika ditanam di Astro, gunakan integrasi React, Tailwind melalui `@tailwindcss/vite`, `output: 'static'`, dan `<App client:only="react" />` karena Leaflet bergantung pada DOM. Impor `src/index.css`, salin `public/images`, dan set `base` sesuai host. Proyek ini sendiri tetap dibangun dengan Vite.

Favorit dan koleksi menggunakan `localStorage` (`cirebon-favorites`, `cirebon-collections`) per origin/browser. Tidak ada backend, akun aplikasi, atau database. Tempat, foto, harga, koordinat, dan jam adalah ilustrasi; jangan memublikasikannya sebagai data terverifikasi. Pertahankan atribusi dan patuhi kebijakan penggunaan tile OpenStreetMap.
