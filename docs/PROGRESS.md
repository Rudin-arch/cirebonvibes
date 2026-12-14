# Cirebon Vibes — kemajuan proyek

## Admin privat berbasis GitHub App — kode tergabung, deployment menunggu konfigurasi

PR [#7](https://github.com/Rudin-arch/cirebonvibes/pull/7) menggabungkan build admin terpisah, login GitHub dengan allowlist, cookie sesi terenkripsi, dan API yang memakai token GitHub App berumur pendek serta dibatasi pada satu repo. Editor membuat PR untuk `places.reference.json`; tidak menulis ke produksi. Build publik tetap `build:public`, tanpa entry admin. Deployment privat belum aktif: pemilik perlu membuat GitHub App, menetapkan origin Vercel admin dan environment secrets, mengaktifkan Deployment Protection, lalu menguji callback/login/PR sungguhan. Jangan masukkan secrets ke repo/chat.

## Logo dan kecamatan — diterbitkan

Logo ikon dari `Logo IKON.jpeg` dipakai pada header/admin dengan favicon PNG 128×128. Taksonomi memuat 5 kecamatan Kota dan 40 Kabupaten sesuai dokumen pemilik; filter menampilkan kecamatan berdasarkan wilayah dan data tempat kosong tetap tidak ditebak. Commit `35e00dc` diterbitkan lewat PR [#5](https://github.com/Rudin-arch/cirebonvibes/pull/5), digabung ke `main` sebagai `354f91d`. CI lulus 3/3. Smoke test `https://cirebon-vibes.vercel.app/` mengonfirmasi katalog 38 tempat, logo dan favicon termuat, `noindex` aktif, filter kecamatan kedua wilayah, serta `/admin/` 404.

## Katalog 38 tempat — diterbitkan

PR [#4](https://github.com/Rudin-arch/cirebonvibes/pull/4) menerbitkan 38 tempat rujukan (24 ID lama dipertahankan, 14 baru) dengan 0 koordinat dan tanpa foto lokasi. Data harga/jam kosong, sumber, catatan, kualitas, label harga per menu, dan status rujukan bertanggal dipertahankan sesuai paket sumber. Placeholder bukan foto dan peta tidak membuat pin. PR #5 memperbarui logo dan daftar kecamatan; keduanya kini ada di `main` dan produksi.

Rilis 24 tempat sebelumnya telah diterbitkan melalui PR #3.

## Pengiriman preview — 13 Desember 2026

Pemilik menyetujui publikasi foto dan favicon serta meminta demo di Vercel. Commit `fd51af863e95` berhasil di-push ke branch `rilis/snapshot-demo`; PR [#1](https://github.com/Rudin-arch/cirebonvibes/pull/1) dibuka ke `main`. Koneksi Git project Vercel `arch-512f/cirebon-vibes` yang semula salah (`Rudin-arch/cirebon-vibes`, repo privat lain) telah dialihkan ke `Rudin-arch/cirebonvibes`. Setelan build: Vite, Node 22.x, `pnpm build:public`, output `dist`; admin dikecualikan dari distribusi publik. CI, preview, domain dan produksi belum dinyatakan lulus sebelum pengujian URL.

## V1 — kandidat lokal untuk repo publik yang sudah ada

Pemilik memilih memakai commit README GitHub sebagai dasar dan menerima bahwa metadata penulisnya tetap terlihat. Branch lokal `rilis/snapshot-demo` berasal dari `origin/main` (`8053d4776d99`); clone memakai format objek SHA-256 yang sama dengan remote. Sumber snapshot mencakup situs dan admin; tujuh commit pengembangan lama tidak diimpor. Tujuan kontribusi dikonfigurasi ke `Rudin-arch/cirebonvibes`; README, CODEOWNERS, template bug dan pengecualian `.vercel/` disiapkan di salinan distribusi. Saat pengujian lokal selesai belum ada push atau PR. Sebelum push publik, konfirmasi izin publikasi aset termasuk foto/favicon atau ganti dengan aset yang boleh diterbitkan.

## Verifikasi tujuan distribusi — menunggu keputusan privasi

Repo publik yang ditunjuk pemilik sudah ada dan berisi README pada `main`. Pemeriksaan read-only menemukan email lama pada metadata author root commit remote. Identitas author dan committer di salinan distribusi sudah disetel ke noreply; belum ada commit distribusi, push atau perubahan Vercel. Keputusan dan pilihan penanganan tercatat di `DECISIONS.md`.

## Deploy GitHub + Vercel — hasil V0 setelah pilihan 1

Baseline lokal **PASS**, gate rencana V0 menunggu persetujuan; rilis publik **BLOCKED**. `Distribusi Cirebon Vibes` di folder induk adalah repo lokal baru tanpa commit/remote. Snapshot tidak membawa objek atau metadata Git lama; email lokal repo distribusi dikosongkan agar identitas global tidak dipakai sebelum pemilik memberikan alamat GitHub noreply. Repo asli tetap di tempatnya. Bukti pengujian ada di `TEST-REPORT.md`.

**Rencana yang diajukan:** (V1) konfirmasi identitas noreply dan target repo, siapkan root commit distribusi dan tinjau isinya; buat repo, Issues, label dan push pertama setelah izin masing-masing. (V2) jalankan CI check-only di `main` dan PR. (V3–V4) sesudah pilihan paket dan izin integrasi, batasi akses Vercel pada repo itu; periksa preview, header, lalu aktifkan required checks sesuai dukungan akun. Karena impor Vercel dapat langsung menghasilkan deployment, minta persetujuan sebelum memicu build yang akan terbuka untuk publik. (V5–V7) pertahankan DEMO/noindex, tinjau hak aset, lakukan smoke test, uji loop kontribusi/perubahan dan rollback pada URL asli setelah persetujuan.

| Risiko | Tindakan sebelum rilis |
|---|---|
| Salah repo/identitas penulis | Gunakan hanya repo distribusi; verifikasi author, committer, tidak ada parent, dan remote sebelum push. |
| Node/pnpm atau base berbeda di Vercel | Cocokkan log install/build dengan toolchain dan uji aset plus `/admin/` di preview. |
| Secret terunggah, admin terindeks atau terbuka | Audit diff/artifact terakhir, kecualikan `.vercel`, cek meta/header dan pilih kebijakan akses admin. |
| Deploy ganda atau tanpa review | Git integration sebagai satu-satunya penerbit, Actions hanya check, proteksi `main` setelah nama check nyata tersedia. |
| Hak aset, prasyarat CRUD atau kelayakan Hobby belum jelas | Jangan publikasikan sebelum bukti hak dan keputusan pemilik; uji cakupan integritas yang belum terverifikasi. |

## Deploy GitHub + Vercel — V0: BLOCKED, menunggu keputusan privasi

Workflow deploy disalin ke root proyek. `git status` mula-mula menunjukkan `main` di `188d56e` tanpa remote; dashboard dan tes integrasi masih berupa perubahan lokal. Checkout `HEAD` saja tidak menguji kandidat rilis yang sekarang. Sebelum mengirim riwayat ke GitHub, diperlukan keputusan pemilik tentang alamat email pribadi yang tersimpan di metadata penulis commit. Nilainya tidak disalin ke laporan. Sesuai langkah V0.3, eksekusi dihentikan untuk keputusan ini.

Setelah keputusan privasi: uji snapshot kandidat lengkap dari checkout bersih, jalankan install frozen, check/build, pemeriksaan artifact dan tes browser/integrasi. Verifikasi prasyarat CRUD termasuk integritas data; belum ditemukan script `integrity` tersendiri dan belum ada bukti semua gate master integrasi lulus. Lalu ajukan rencana sebelum V1. Risiko utama: source belum ter-commit, hak foto/favicon belum dikonfirmasi, versi build Vercel belum dibandingkan, header noindex dan path admin belum diuji di provider. Kandidat saat ini adalah **DEMO**. Repo, preview, produksi: **UNVERIFIED**.

## Dashboard — implementasi setelah persetujuan

Pengguna menyetujui A0 dan Mode A/B lokal; pemeriksaan lokal diterima sebagai dasar implementasi. Catatan audit di bawah dipertahankan sebagai riwayat.

| Fase | Status dan bukti |
|---|---|
| A1 | PASS lokal: `src/config/site.json`, schema bersama admin/CLI/build, dua katalog dengan ID lama, boolean arsip dan metadata foto. |
| A2–A4 | PASS fungsional lokal: entry admin, pengaturan situs, pratinjau tema/hero, tabel/editor tempat, draft, diff, ekspor/impor JSON/CSV. |
| A5 | PASS Mode B: tombol nyata menulis salinan proyek uji, konflik 409, validasi dan allowlist; artifact produksi diperiksa. Mode C ditunda sesuai keputusan. |
| A6 | PASS pemeriksaan lokal: noindex, pemisahan entry, validasi URL, audit dependensi; model ancaman dan pilihan hosting tanpa admin di `ADMIN.md`. Proteksi provider belum diaktifkan. |
| A7 | PASS tes otomatis: 38 unit, 40 e2e (root/subpath, desktop/mobile), typecheck, lint, build, artifact dan integrasi ekspor → rebuild. Kesamaan visual pixel-identik belum dibuktikan. |
| A8 | Dokumentasi dan workflow diperbarui. Gate CI remote/checkout bersih belum terpenuhi: belum ada remote resmi dan belum menjalankan Actions admin. |
| A9 | **BLOCKED untuk rilis publik**: persetujuan publikasi, hak aset dan CI remote belum tersedia. Dashboard lokal dapat dipakai. Tidak ada deploy atau tag rilis. |

Integrasi menggunakan proyek sementara agar data aktif tetap 5 demo dan 0 terverifikasi. Perbaikan harness integrasi memuat konfigurasi dev sekali tanpa watcher konfigurasi agar restart Vite tidak tersisa setelah penghapusan fixture. Mode publik tanpa admin juga diuji. Panduan penggunaan dan batasan ada di `docs/ADMIN.md`.

## Dashboard admin — A0: audit selesai, implementasi menunggu persetujuan

Baseline `main` pada `188d56e` bersih sebelum audit. Workflow admin disalin ke root. `pnpm check` dan 24 e2e publik lulus ulang. Workflow GitHub tersedia tetapi `git remote` kosong: **belum ada CI hijau di GitHub**. Usulan: terima pemeriksaan lokal sebagai prasyarat pengembangan A1–A8; CI remote dan publikasi tetap menunggu otorisasi. Belum ada halaman admin.

| Sumber sekarang | Nilai yang perlu dikonfigurasi |
|---|---|
| `src/pages/Home.tsx`, `src/App.tsx`, `src/components/ui.tsx` | Nama/logo, judul dan aksen hero, teks dan tujuan CTA, urutan seksi, tempat unggulan, tentang, label navigasi dan visibilitas fitur. |
| `src/index.css`, `components/styles.ts`, `components/vibes.ts` | Tujuh token warna, font lokal, radius, nama/ikon vibe. |
| `src/lib/catalog.ts`, `src/lib/schema.ts` | Wilayah dan kecamatan hardcoded; kategori/fasilitas diturunkan dari tempat; referensi saat ini berupa label. |
| `src/data/places.demo.json`, `places.verified.json` | Lima demo, nol terverifikasi. Sudah ada ID, harga rupiah, jadwal WIB, pengecualian dan validasi. Belum ada arsip, alt per foto dan catatan hak. |
| `features/LeafletMap.tsx`, `features/ContributionForm.tsx`, `src/discovery.json` | Pusat/zoom, URL tile, atribusi dan fallback; repo kosong, format Issue, label dan petunjuk form. |
| `index.html`, `public/robots.txt`, `vite.config.ts` | Metadata demo, satu entry HTML; belum ada build admin, sitemap maupun endpoint tulis. |

**Rencana untuk disetujui:**

1. **A1:** Buat `src/config/site.json` berversi dengan bagian identitas, tema, beranda, taksonomi, peta, SEO, fitur dan kontribusi. Jadikan nilai baseline sebagai default. Gunakan satu validasi Zod lintas admin, CLI dan build. Pertahankan ID tempat serta kedua katalog; migrasikan referensi taksonomi dengan pemetaan eksplisit, dan jangan tampilkan entri arsip.
2. **A2–A4 / Mode A:** Entry Vite kedua `admin/index.html`, modul admin terpisah, tanpa tautan publik, noindex dan tanpa sitemap. Bangun ringkasan, editor berbahasa Indonesia, pratinjau hero/tema, kontras, tabel dan editor tempat, pemilih koordinat, impor massal serta pemrosesan gambar. Simpan draft versi lokal; bandingkan dengan **versi build**, bukan klaim tentang deployment. Ekspor JSON per file dan aset terpisah.
3. **A5 / Mode B:** Penulisan lokal hanya saat dev, di loopback, sesudah konfirmasi. Validasi keseluruhan perubahan, cek versi sumber, tolak konflik dan batasi file tujuan. **Mode C ditunda**: tanpa PAT, branch, PR, OAuth proxy, atau layanan akun sampai ada izin terpisah.
4. **A6–A9:** Uji invalid input, kerusakan storage, konflik impor/tulis, ekspor → rebuild → perubahan publik. Bandingkan screenshot lama, jalankan unit, e2e desktop/mobile root/subpath, typecheck, lint, build dan inspeksi `dist`. Dokumentasikan pilihan admin lokal/akses eksternal, rollback dan hasil CI yang benar-benar tersedia; buka dashboard di browser lokal. Rilis publik terpisah.

| Risiko | Penanganan yang direncanakan |
|---|---|
| Draft hilang atau menimpa data lebih baru | Penyimpanan berversi, status simpan/ekspor, diff, konfirmasi dan pemeriksaan konflik. |
| Tema merusak keterbacaan atau data gagal dirujuk | Token/ikon terbatas, cek kontras, reset default, validasi referensi termasuk tempat arsip. |
| Form admin dianggap autentikasi atau endpoint dev ikut terpublikasi | Banner eksplisit, tanpa password klien, endpoint hanya lokal, pemeriksaan artifact; kontrol akses nyata di hosting bila disetujui. |
| Foto/data atau rahasia bocor | Validasi format, ukuran, alt dan hak pakai; tanpa token dalam mode A/B. Persetujuan terpisah untuk rilis. |

## Hasil implementasi · 11 Desember 2026

**Preview lokal tersedia** di [beranda Cirebon Vibes](http://127.0.0.1:4173/#beranda). Artifact: `dist/`. Pengguna menyetujui rencana implementasi lokal setelah meninjau temuan fase 0. Build dan pemeriksaan lokal lulus. **Publikasi BLOCKED** sampai owner/repo, hak publikasi aset dan persetujuan penerbitan tersedia. Tidak ada URL produksi, remote atau tag rilis.

| Fase | Status dan berkas utama | Bukti / keputusan |
|---|---|---|
| 0 | **PASS** · `docs/qa/baseline`, audit di bawah | 18 gambar acuan; simpan ekspor di commit lokal `52ab877`. |
| 1 | **PASS** · `vite.config.ts`, `index.html`, `public/robots.txt`, `.mise.toml`, `package.json`, lockfile, `.gitattributes`, README dan AGENTS | Vite React/Tailwind standar. Konfigurasi Make lama hanya arsip. Foto dan favicon di commit aktif berupa biner biasa; checkout bersih tidak membutuhkan LFS untuk build. Commit infrastruktur `06241e6`. |
| 2 | **PASS** · `src/pages`, `src/components`, `src/features`, CSS dan font | Shell tetap React/hash. Hero, Mega Mendung, kartu dan navigasi mengikuti baseline. Bandingkan [hasil](qa/hasil/) dengan [baseline](qa/baseline/); overflow mobile diperbaiki. Ekstraksi awal di `ed52c8d`. |
| 3 | **PASS** · kedua JSON di `src/data`, `src/lib/schema.ts`, `hours.ts`, `catalog.ts`, `scripts/validate-data.ts` | Lima demo divalidasi, nol entri terverifikasi. ID lama dipertahankan. Validasi dijalankan saat build; tidak membundel Zod untuk pengunjung. |
| 4 | **PASS** · `src/App.tsx`, `src/pages/Detail.tsx`, `src/lib/storage.ts`, `src/features` | Pencarian jamblang, filter rupiah, jam WIB, koleksi, peta dan draf diuji. Detail demo hanya menautkan peta internal. Kontribusi tidak mengirim otomatis. Implementasi data/fitur `1c4f3e6`. |
| 5 | **PASS** · `tests`, konfigurasi Vitest/Playwright, varian gambar ponsel dan `docs/TEST-REPORT.md` | `pnpm check`, 32 unit, 24 e2e, axe enam rute, audit dependensi. Lighthouse beranda mobile: performa 95 dan aksesibilitas 100. Perbaikan QA `bb44eb0`. |
| 6 | **PASS lokal / BLOCKED untuk CI remote** · `.github`, README, panduan kontribusi, keamanan dan rilis | Checkout bersih dari `68bc047`: frozen install, check, build root/subpath dan 24 e2e lulus. CI hanya menguji dan mengunggah `dist`; hasil GitHub Actions belum ada tanpa repo resmi. |
| 7 | **BLOCKED untuk publikasi** · `docs/DEPLOYMENT.md`, `docs/examples/github-pages.yml` | Artifact demo lokal telah diuji. Cloudflare Pages adalah opsi utama. Pemilik perlu memeriksa hak aset dan memilih akun/repo sebelum koneksi, push atau deploy. |
| 8 | **BLOCKED** | Belum ada layanan produksi untuk smoke test atau rollback. Prosedur rilis, rollback dan tinjauan data sudah didokumentasikan. |

Rincian perintah, kegagalan yang ditemukan, hasil uji ulang dan batas pengukuran tercantum di [laporan pengujian](TEST-REPORT.md). Biaya layanan yang diaktifkan selama pekerjaan: tidak ada. Backlog setelah izin: tinjau lisensi kode/foto/favicon, tetapkan repo Issues, jalankan CI remote, pilih satu host, uji URL HTTPS aktual. Katalog terverifikasi dan pengindeksan memerlukan keputusan rilis tersendiri.

## Phase 0 · PASS · 11 Desember 2026

Prototipe asli berhasil dijalankan sebelum perubahan; URL preview kini menampilkan hasil implementasi. Lihat [hasil pengujian](TEST-REPORT.md) dan [18 tangkapan layar acuan](qa/baseline/).

### Inventaris dan temuan

- ZIP diekstrak ke direktori baru `Cirebon Vibes/` setelah pemeriksaan path. Arsip asli tetap tersedia. Tidak ada `.git`; `git status` dari Git bawaan GitHub Desktop mengonfirmasi folder bukan repositori.
- `src/main.tsx` memasang React; `src/App.tsx` (419 baris, sekitar 59 kB) memuat enam rute, komponen, lima contoh tempat, filter, peta klaster Leaflet, dialog kontribusi dan penyimpanan lokal. `src/index.css` berisi token desain, font eksternal, fokus dan reduced motion.
- `public/images/` berisi lima WebP ilustratif (sekitar 683 KiB total); ada satu favicon PNG. Tidak ditemukan lisensi proyek atau dokumen perizinan foto/favicon di arsip. Dependensi utama: React/React DOM MIT, Leaflet BSD-2-Clause, lucide-react ISC menurut manifest paket; ini tidak menetapkan lisensi situs atau aset.
- `HANDOFF.md` dan enam rute yang didefinisikan di kode cocok. `AGENTS.md` menjelaskan lingkungan Make; port 8443 tidak aktif di mesin ini. `vite.config.ts` memasang metadata dan plugin khusus Make/HMR. Konfigurasi situs tidak mengaktifkan analytics atau custom script.
- **Ada dan diuji:** enam rute dapat dirender; pencarian nama tanpa membedakan kapital → detail → favorit → muat ulang; halaman untuk slug yang tak dikenal; dialog kontribusi dan Escape; fallback saat peta dasar gagal.
- **Masalah terukur:** kata kunci “nasi jamblang” mengembalikan nol hasil meski hidangan itu ditampilkan di beranda. Pada lebar 390 px header menampilkan CTA desktop dan sebagian tombol menu melampaui viewport. Build berisi dua deskripsi, `og:title` generik “Figma Make App” dan `dist/.gitattributes`.
- **Belum ada:** schema JSON, pengecekan unik/sumber/jadwal saat build, kalender dengan beberapa interval dan pengecualian tanggal, suite unit/e2e, lint, pipeline CI, dokumentasi rilis, repo kontribusi resmi. TypeScript aktual dari lockfile adalah **5.9.3** (`^5.7.0` pada manifest).
- **Belum terverifikasi menyeluruh:** kombinasi semua filter, koleksi lintas perubahan state, pembaca layar, pemulihan storage/gambar, jam lintas hari, kebijakan dan hak publikasi, akses di subpath serta hasil checkout bersih. Belum ada provider, biaya, domain atau URL publik yang ditetapkan.

### Rencana implementasi untuk persetujuan

| Fase | Pekerjaan | Kriteria sebelum lanjut |
|---|---|---|
| 0 ☑ | Ekstraksi, audit sumber/toolchain, build asli, preview dan dokumentasi | Build dan smoke test asli tercatat; 6 rute × 3 viewport |
| 1 ☐ | Simpan baseline di Git lokal, sederhanakan Vite dan HTML, pertahankan noindex, benahi aset publik, pasang skrip pemeriksaan nyata | Build, typecheck dan aset di root/subpath, tanpa plugin Make |
| 2 ☐ | Pisahkan komponen dan halaman bertahap; atasi konflik tombol header; pertahankan warna, hero, foto, tipografi dan interaksi | Bandingkan 18 viewport acuan; cek 320 px, keyboard dan zoom |
| 3 ☐ | Migrasi lima tempat ke JSON tervalidasi, ID lama tetap; harga ke rupiah utuh; tambah istilah makanan, jadwal WIB dan status demo | Data tidak valid menggagalkan build; uji harga dan batas waktu, termasuk tengah malam |
| 4 ☐ | Hubungkan data ke eksplorasi, detail, peta, favorit/koleksi dan kontribusi; navigasi hanya untuk titik terverifikasi | Alur utama berfungsi termasuk keadaan kosong, gagal dan tanpa repositori |
| 5 ☐ | Vitest, Playwright desktop/mobile, pengujian root/subpath, audit aksesibilitas, dependensi dan bundle | Catat hasil nyata; hentikan rilis jika pemeriksaan wajib gagal |
| 6 ☐ | README, panduan kontribusi/keamanan, template, CI dengan izin minimum, build dari checkout bersih | Periksa artifact lokal; status GitHub CI baru dapat dinilai setelah akses remote disetujui |
| 7–8 ☐ | Siapkan panduan deployment statis dan rollback; sesudah persetujuan, deploy lalu smoke test URL aktual | Sebelum izin publikasi tetap lokal; simpan bukti rilis hanya jika benar-benar terbit |

### Keputusan dan risiko

| Keputusan/risiko | Tindakan |
|---|---|
| Kesetiaan desain saat memecah `App.tsx` | Pertahankan React/Vite/Tailwind/hash, ID tempat dan key storage; bandingkan gambar per rute dengan baseline. |
| Satuan harga dan status buka salah setelah migrasi | Migrasi nilai dan opsi filter bersama; uji dengan waktu tetap WIB dan batas inklusif/eksklusif. |
| Data dan koordinat simulasi disangka nyata | Pertahankan label demo dan noindex; pisahkan sumber terverifikasi, hindari tautan arah perjalanan ke titik demo. |
| Font dan peta memakai jaringan pihak ketiga | Uji fallback; tinjau lisensi font sebelum self-host; pertahankan atribusi OSM dan batasi akses tile dalam QA. |
| Aset biner bisa menjadi pointer LFS saat checkout | Tinjau aturan `.gitattributes` warisan Figma, validasi WebP/PNG hasil build dari checkout baru. |
| Repositori kosong, lisensi proyek dan hak aset belum ditentukan | Jangan isi URL rekaan. Publikasi, push, layanan berbayar, Issue nyata dan lisensi MIT memerlukan persetujuan terpisah. |

**Perubahan fase 0:** salinan instruksi di root proyek, dokumen ini, `docs/TEST-REPORT.md` dan `docs/qa/baseline/*.png`. `node_modules/` dan `dist/` adalah keluaran lokal. Kode aplikasi, konfigurasi asli serta lockfile tetap menjadi acuan.
