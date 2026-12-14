# Laporan pengujian

## Admin privat — CI/lokal lulus, deployment belum diaktifkan

PR #7 lulus CI dan telah digabung ke `main`. `corepack pnpm check` lulus (45 unit termasuk pemeriksaan cookie sesi terenkripsi, state OAuth, allowlist, Origin/CSRF, dan signature JWT GitHub App); `check:admin-private` lulus dengan hanya entry `/admin/`, `noindex`, tanpa entry situs/data katalog di bundle; `test:e2e` 44/44; `test:admin-integration` lulus; `build:public` lulus tanpa admin. OAuth callback, izin GitHub App, Vercel Deployment Protection, dan pembuatan PR belum diuji end-to-end karena domain admin serta environment secrets belum disetel. Tidak ada rahasia yang dibuat atau dimasukkan ke repo. Lihat `docs/ADMIN-PRIVATE.md`.

## Logo dan taksonomi kecamatan — CI dan produksi

Logo ikon header/admin dan favicon memakai aset dari pemilik. Taksonomi mencakup 5 kecamatan kota dan 40 kabupaten dari dokumen terlampir, satu alias data demo, dan opsi wilayah belum tercatat. `corepack pnpm check` lulus (41 unit, validasi, typecheck, lint, build); `check:artifact` lulus; `test:e2e` lulus 44/44 pada root/subpath dan desktop/mobile; `test:admin-integration` lulus; `build:public` lulus tanpa entry admin. PR #5 lulus 3/3 pemeriksaan dan preview Vercel Ready; digabung sebagai `354f91d`. Smoke test domain produksi mengonfirmasi 38 hasil, `noindex`, logo JPEG terunduh HTTP 200/terdekode 256×256, favicon PNG tampil 128×128, pilihan filter menampilkan lima kecamatan kota dan 40 kabupaten, dan `/admin/` merespons 404.

## Paket data 38 tempat — pemeriksaan lokal

Sumber `D:\CIREBON VIBES\places.json` cocok byte-for-byte dengan `cirebon-vibes-data-pack/.../data/places.json`; validator pembuat paket melaporkan 38 entri, 0 berkoordinat, 38 tanpa koordinat, validasi lulus. Semua 24 ID lama dipertahankan dan 14 tempat ditambahkan. Integrasi memetakan semuanya ke status internal `reference`, menyimpan sumber/catatan/kualitas, mempertahankan 28 harga kosong, dan tidak membuat foto/koordinat. PR #4 lulus 3 pemeriksaan dan telah digabung; produksi menampilkan 38 hasil tanpa pin peta.

## Kandidat katalog rujukan — pengujian lokal

`corepack pnpm check` lulus: validasi 24 kandidat beserta sumber/tanggal, 40 unit, typecheck, lint dan build. `corepack pnpm check:artifact` lulus untuk build lengkap. `corepack pnpm test:admin-integration` lulus dengan `PLAYWRIGHT_BROWSERS_PATH` lokal; `corepack pnpm test:e2e` lulus 40/40 pada root/subpath, desktop/mobile, termasuk pencarian tempat nyata, harga/jam yang tidak diketahui, peta tanpa koordinat, favorit, kontribusi dan aksesibilitas. `corepack pnpm build:public` lulus dan menghasilkan `dist/index.html` tanpa `dist/admin/index.html`. Pemeriksa `check:artifact` hanya untuk build lengkap; jika dijalankan sesudah `build:public`, ia gagal karena memang mengharapkan entry admin. Hasil ini bukan bukti publikasi produksi kandidat.

## Pemeriksaan pengiriman GitHub/Vercel — 13 Desember 2026

Branch `rilis/snapshot-demo` berisi commit `fd51af863e95` dan PR #1 dibuka ke `main`. Project Vercel terhubung ke `Rudin-arch/cirebonvibes` setelah ditemukan koneksi sebelumnya menunjuk repo lain. Node 22.x, preset Vite, build `pnpm build:public` dan output `dist` disimpan pada setelan project. Belum ada klaim hasil CI, preview, atau domain produksi sampai URL hasil build diperiksa.

## V1 — kandidat dengan repositori kontribusi resmi

Pada `rilis/snapshot-demo`, `corepack pnpm install --frozen-lockfile`, `check` (38 unit), `check:artifact`, `test:admin-integration` dan `test:e2e` (40/40) lulus. Tes draf Issue di desktop/mobile pada root/subpath memeriksa URL tujuan repo resmi, label dan isi sebelum dikirim. Tes tidak membuat Issue. Impor JSON di tes memakai atribut `type: "json"` untuk runner Node; `typecheck` dan `lint` juga lulus sesudah koreksi. Ini hasil lokal; belum ada hasil CI atau preview Vercel untuk kandidat ini.

## Verifikasi tujuan GitHub/Vercel

GitHub REST API publik dan `git ls-remote --symref` mengonfirmasi `Rudin-arch/cirebonvibes`, default branch `main` dengan tip `8053d4776d99`, Issues aktif, satu root commit dan `README.md` pada tree. Perbandingan lokal terhadap metadata author menunjukkan kecocokan dengan email lama; nilainya tidak dicetak. `git var GIT_AUTHOR_IDENT` dan `GIT_COMMITTER_IDENT` di repo distribusi dicocokkan dengan noreply berbasis ID. URL dashboard Vercel merespons HTTP 200; itu tidak memverifikasi status deployment atau integrasi. Pemeriksaan kali ini hanya menyangkut identitas, tujuan dan dokumentasi; tidak ada perubahan kode aplikasi atau pengulangan tes aplikasi.

## Audit deploy V0 — baseline setelah keputusan riwayat baru

Snapshot memuat 136 file proyek termasuk perubahan admin dan file baru yang tidak diabaikan Git. Alamat author/committer lama diperiksa terhadap isi file sebelum penyalinan; tidak ditemukan. Untuk audit saja, snapshot dibuat menjadi commit tanpa induk dengan identitas uji lokal, lalu diklon ke `.cache/v0-checkout` dengan status bersih. Tree Git uji: `509e2a267fd2711f270998cf4378e72397632f40`. Commit uji ini bukan commit distribusi.

| Pemeriksaan dari checkout bersih | Hasil |
|---|---|
| `corepack pnpm install --frozen-lockfile` | PASS, 84 paket, lockfile tidak diubah |
| `corepack pnpm check` | PASS: validasi data/aset, typecheck, lint, 38/38 unit, build |
| `corepack pnpm build` dan `corepack pnpm check:artifact` | PASS; pemeriksaan tambahan atas 35 file `dist/`: gambar tersedia, kedua entry noindex, tidak ada sitemap, `node_modules`, path rahasia atau kecocokan pola kredensial/endpoint lokal yang diperiksa |
| `corepack pnpm test:e2e` | PASS, 40/40: desktop/mobile, root/subpath |
| `corepack pnpm test:admin-integration` | PASS: simpan lokal, ekspor → rebuild → publik dan build tanpa admin |

Data tetap 5 demo/0 terverifikasi. Validasi terintegrasi tersedia; ini bukan bukti bahwa semua persyaratan master CRUD terpisah sudah selesai. Hasil di atas lokal, bukan CI GitHub atau smoke test Vercel.

## Audit deploy V0 — terhenti saat pemeriksaan data pribadi

`git status`, `git log`, `git remote`, inventaris file, `git rev-list --objects --all` dan pembacaan objek Git dijalankan lokal. Pemindaian pola pada berkas kandidat tracked/untracked non-ignored dan riwayat (7 commit, 184 blob) memberi satu kandidat URL berkredensial pada fixture pengujian `example.com`; ini bukan bukti token aktif. Metadata penulis commit mengandung email pribadi. Tidak ada nilai kredensial atau alamat email yang dikutip. Pemindaian pola bukan jaminan bebas rahasia.

Node lokal `22.16.0`, pnpm `10.34.3`; kedua font menyertakan SIL OFL 1.1 di `public/licenses/`. Baseline checkout bersih untuk V0 **belum dijalankan** saat audit dihentikan. Angka tes dashboard di bawah merupakan hasil fase sebelumnya. Belum ada hasil CI/preview/produksi.

## Dashboard — hasil implementasi lokal

- `corepack pnpm check`: lulus validasi 5 demo/0 terverifikasi, typecheck, lint, 38 tes unit dan build multi-entry.
- `corepack pnpm check:artifact`: lulus pemisahan entry, noindex dan pemeriksaan penanda endpoint tulis/pola kredensial.
- `corepack pnpm test:e2e`: **40/40 lulus**, termasuk 24 regresi publik serta 16 kasus admin pada root/subpath dan desktop/mobile. Uji admin meliputi pratinjau, persistensi, impor invalid, tambah/arsip, storage korup/diblokir, peringatan sebelum keluar, keyboard, reduced motion, dan axe.
- `corepack pnpm test:admin-integration`: lulus tombol simpan lokal → file, penolakan stale snapshot, ekspor → build subpath → hero/tema/taksonomi/arsip/feature flags, dan build tanpa entry admin. Fixture di `.cache` dibuang setelah selesai.
- `corepack pnpm audit`: tidak ada kerentanan diketahui pada pemeriksaan yang dijalankan.
- Screenshot dashboard desktop 1440 dan mobile 390 dibuat serta ditinjau di `docs/qa/admin/desktop.png` dan `docs/qa/admin/mobile.png`. Ringkasan, navigasi dan kartu terbaca tanpa tumpang tindih. Dev server direstart dengan `--force` setelah cache optimizer lama menghasilkan HTTP 504; dashboard kemudian berhasil dimuat kembali.

Perbaikan uji: input warna diberi nama aksesibel eksplisit; harness integrasi menghentikan watcher konfigurasi pada fixture agar selesai tanpa proses restart tersisa. Belum ada Actions remote atau smoke test hosting. Tidak mengklaim screenshot pixel-identik maupun sertifikasi WCAG menyeluruh.

## Dashboard admin — A0

Sebelum perubahan aplikasi: `git status --short --branch` menunjukkan `main` bersih di `188d56e`; `git remote` tidak menghasilkan nama remote. `corepack pnpm check` lulus: 5 demo, 0 terverifikasi, typecheck, lint, 32/32 unit, Vite build 872 ms. `corepack pnpm test:e2e` lulus 24/24 dalam 58,1 detik pada Chromium lokal, dua viewport dan dua base path. Ini hasil **situs publik sebelum implementasi admin**. Belum ada hasil tes dashboard atau eksekusi GitHub Actions.

## Hasil akhir lokal — 11 Desember 2026

**Lulus untuk preview statis lokal.** Build yang diuji berasal dari kode pada `68bc047` (`main`). Tidak ada eksekusi Actions di GitHub, rilis produksi atau verifikasi mesin hosting. Baseline sebelum implementasi berada di bagian berikutnya.

| Pemeriksaan | Hasil aktual |
|---|---|
| Clone Git lokal baru (`git clone --no-local`), `corepack pnpm install --frozen-lockfile` | PASS: 84 paket, lockfile sesuai. WebP asli hasil checkout terbaca (hero 222.506 byte). |
| `corepack pnpm check` di checkout bersih | PASS: schema 5 demo dan 0 terverifikasi, TypeScript termasuk tests/config, Oxlint tanpa peringatan, Vitest 32/32, build Vite. Node 22.16 memberi peringatan bahwa type stripping untuk validator CLI masih eksperimental. |
| `corepack pnpm build --base=/cirebon-vibes/ --outDir dist-subpath` | PASS di checkout bersih; Playwright juga membangun dan menyajikan kedua artifact secara terpisah. |
| `corepack pnpm test:e2e` | **24/24** (40,2 s di checkout bersih), Chromium Headless Shell 160.0.8195.19. Enam skenario × desktop/ponsel × root/subpath. Tidak ada test dilewati. |
| Keamanan dan distribusi | `pnpm audit` dan `pnpm audit --prod`: tidak ada kerentanan dikenal saat diperiksa. Pemeriksaan berkas `dist` dan pola token GitHub/private key yang diperiksa: tidak ada kecocokan. Tidak ada `.env`, sourcemap, plugin Make, konfigurasi QA atau `.gitattributes` di artifact. React merender teks data; ikon HTML klaster berisi SVG konstan, warna tetap dan jumlah numerik. Tujuan Issue divalidasi dan dikodekan melalui `URLSearchParams`. |
| Alur nyata peta | Satu kunjungan browser ke `#peta` via jaringan: 8 tile termuat, 4 marker/klaster, atribusi `Leaflet \| © OpenStreetMap contributors`. Kembali ke beranda sesudah pemeriksaan. Tes otomatis memblokir tile; pesan fallback, daftar dan pemilihan marker tetap berfungsi. |
| Lighthouse CLI `12.8.2`, Edge 158, profil mobile simulasi, beranda loopback | Sebelum varian foto ponsel: performa 85, aksesibilitas 100, LCP 4,13 s. Sesudah optimasi: **95 / 100**, LCP 2,76 s, TBT 32,5 ms, CLS 0,0047. Ini pengukuran lab tunggal per kondisi, bukan data pengguna produksi. |
| Ukuran | JS awal 260,04 kB (gzip 80,49) vs baseline 402,61 kB (gzip 122,56); Leaflet terpisah 152,15 kB (gzip 44,94). CSS awal 33,04 kB (gzip 7,53). Di ponsel hero memakai WebP 640 px, 51.266 byte vs 222.506 byte asli. |

**Cakupan unit:** harga, gabungan filter dan kata kunci makanan, sorting, jadwal tutup/tidak diketahui, interval ganda, batas menit, pergantian tahun WIB, interval dari hari sebelumnya, libur khusus, validasi schema/URL/status/ID dan pemisahan berkas, storage rusak/duplikat, rute dan repo draf.

**Cakupan browser:** pencarian → detail → favorit persisten; membuat/mengubah koleksi serta membuang anggota/favorit; filter wilayah mereset kecamatan, anggaran, hasil kosong, reset, urutan dan tampilan daftar/peta; marker dan daftar; reload/back/forward; draf Issue tanpa pengiriman, koreksi, validasi form, keyboard/Escape/fokus; storage diblokir, gambar gagal, fallback tile, reduced motion; pergantian status pada menit WIB berikutnya, galeri dan fallback clipboard. Axe-core `4.14.1` pada keenam rute dan empat konfigurasi tidak menemukan pelanggaran untuk aturan WCAG A/AA 2.0–2.2 yang dijalankan. Tidak ada audit pembaca layar langsung atau klaim sertifikasi.

### Perbandingan visual

Bandingkan PNG viewport dari [baseline](qa/baseline/) dan [hasil akhir](qa/hasil/), dengan nama berkas yang sama. Ditinjau berpasangan pada 1440/768/390 px untuk keenam rute. Komposisi hero, foto, kartu, sidebar desktop, panel peta dan navigasi bawah dipertahankan. Perbedaan disengaja: label demo pada hero, font lokal, tombol desktop disembunyikan di header kecil, harga ditulis dalam rupiah utuh, atribusi peta di atas panel, CTA detail membuka peta demo.

- Di 320/390/768/1440 px, `scrollWidth` sama dengan lebar viewport pada keenam rute. Tidak ada overflow dokumen; chip mobile tetap dapat digeser di dalam kontainernya.
- Zoom **browser 200%** di profil Edge QA khusus, jendela 1440 px, DPR dasar dipaksa 1: DPR efektif 2, viewport CSS 708 px. Enam rute memiliki `scrollWidth` 708 px; tombol menu berhasil diklik dan navigasi terbuka. Uji awal CDP pinch-zoom tidak memberikan koordinat klik menu yang konsisten, sehingga pengujian diulang menggunakan zoom browser sebenarnya.
- [Beranda desktop](qa/hasil/1440-beranda.png) · [Beranda tablet](qa/hasil/768-beranda.png) · [Beranda ponsel](qa/hasil/390-beranda.png)

### Masalah selama pengujian dan tindak lanjut

1. Instalasi Chromium lengkap pada disk sistem gagal `ENOSPC`. Headless Shell resmi berhasil dipasang di drive proyek: set `PLAYWRIGHT_BROWSERS_PATH` dan temp ke `.cache` lalu `pnpm exec playwright install chromium --only-shell`. CI memakai `--with-deps`.
2. `check` semula memanggil shim `pnpm` yang tidak ada di PATH Windows. Rangkaian skrip dijalankan melalui npm bawaan Node; install/lock tetap pnpm.
3. Putaran awal e2e mengungkap nama aksesibel logo/galeri, siklus fokus dialog dan locator kategori. Nama kontrol diperbaiki, Tab/Shift+Tab dibatasi di dialog, dan locator memilih combobox sesuai nama aksesibelnya. Seluruh matriks kemudian lulus, termasuk dari checkout bersih.
4. Pemeriksaan lokal tidak menggantikan CI aktual atau peninjauan hak aset. Produksi tetap diblokir; lihat [status per fase](PROGRESS.md).

## Baseline asli — 11 Desember 2026

Windows, Node `22.16.0`, pnpm `10.34.3` melalui Corepack (`COREPACK_ENABLE_AUTO_PIN=0`), Vite `8.1.7`, TypeScript `5.9.3`, React `19.2.4`, Tailwind `4.2.2`. Node yang tersedia memenuhi engine Vite dan plugin React (`^20.19.0 || >=22.12.0`). Arsip tidak menyediakan skrip lint/test.

| Perintah / pemeriksaan yang dijalankan dari root proyek | Hasil |
|---|---|
| `git status --short --branch` (Git dari GitHub Desktop) | Bukan repositori; tidak ada SHA atau remote. |
| `corepack pnpm@10.34.3 install --frozen-lockfile` | PASS, 48 paket; tidak perlu resolusi ulang. SHA-256 lockfile: `72258BE14E0519766BB4F7A72C6145FB90BD2EC6BD7F1B4B3E84621F3F030EFC`. |
| `corepack pnpm@10.34.3 exec tsc --noEmit` | PASS, kode keluar 0. |
| `corepack pnpm@10.34.3 build` | PASS, 2.214 modul, 770 ms. CSS 47,74 kB (gzip 13,76); JS 402,61 kB (gzip 122,56). Produksi masih menggunakan konfigurasi Make. |
| `corepack pnpm@10.34.3 audit --prod` dan `corepack pnpm@10.34.3 audit` | Keduanya melaporkan `No known vulnerabilities found` saat dijalankan. |
| `corepack pnpm@10.34.3 preview --host 127.0.0.1 --port 4173 --strictPort` | Beranda termuat di browser; snapshot berisi judul, pencarian dan tautan detail. Tidak ada pesan level error di console beranda saat diperiksa. |

### Matriks tampilan

Otomasi lokal memakai `playwright-core@1.56.1` di folder sementara, Microsoft Edge `158.0.4370.61` headless, profil kosong, viewport CSS sesuai tabel. Gambar adalah tangkapan viewport, bukan halaman penuh. Permintaan `tile.openstreetmap.org` sengaja diblokir **di profil QA saja**, agar baseline peta dapat direplikasi tanpa mengambil banyak tile. Tidak ada `pageerror` pada 18 kunjungan. Font berasal dari Google Fonts; pemeriksaan `document.fonts.check` untuk Plus Jakarta Sans pada ukuran/bobot default mengembalikan `false` saat pengukuran sehingga kesamaan font belum dijamin.

| Rute | 1440 × 900 | 768 × 1024 | 390 × 844 |
|---|---|---|---|
| Beranda | [PNG](qa/baseline/1440-beranda.png) | [PNG](qa/baseline/768-beranda.png) | [PNG](qa/baseline/390-beranda.png) |
| Eksplorasi | [PNG](qa/baseline/1440-eksplorasi.png) | [PNG](qa/baseline/768-eksplorasi.png) | [PNG](qa/baseline/390-eksplorasi.png) |
| Peta | [PNG](qa/baseline/1440-peta.png) | [PNG](qa/baseline/768-peta.png) | [PNG](qa/baseline/390-peta.png) |
| Detail empal gentong | [PNG](qa/baseline/1440-tempat-empal-gentong.png) | [PNG](qa/baseline/768-tempat-empal-gentong.png) | [PNG](qa/baseline/390-tempat-empal-gentong.png) |
| Favorit | [PNG](qa/baseline/1440-favorit.png) | [PNG](qa/baseline/768-favorit.png) | [PNG](qa/baseline/390-favorit.png) |
| Tentang | [PNG](qa/baseline/1440-tentang.png) | [PNG](qa/baseline/768-tentang.png) | [PNG](qa/baseline/390-tentang.png) |

- **PASS:** keenam rute merender heading yang diharapkan. Tidak terukur overflow dokumen di 1440 dan 768 px.
- **FAIL:** di 390 px keenam rute mengalami overflow horizontal. Pada halaman Tentang, `scrollWidth` mencapai 419 px; sisi kanan tombol menu berada di 419,1 px. Tangkapan beranda juga memperlihatkan CTA desktop pada header mobile.
- **PASS:** pencarian `KOPI SELA` → satu hasil → Detail → simpan ke favorit → Favorit → muat ulang, kartu tetap ada.
- **FAIL:** pencarian `nasi jamblang` → nol hasil meskipun ada entri `nasi-jamblang`. Kata kunci makanan tidak masuk data yang dicari.
- **PASS:** slug `#tempat/tidak-ada` menampilkan halaman tidak ditemukan. Dialog Tambah Tempat terbuka, belum menawarkan tautan pengiriman, lalu menutup dengan Escape. Tidak ada Issue dikirim.
- **PASS (mode gagal):** peta tetap dirender dan memberi pemberitahuan saat tile diblokir. Belum merupakan uji layanan tile publik atau semua interaksi marker.

Belum ada hasil checkout bersih, subpath, Lighthouse, axe, CI remote, deployment atau audit hak aset. Pengujian ini adalah acuan sebelum perubahan, bukan tanda siap publikasi.
