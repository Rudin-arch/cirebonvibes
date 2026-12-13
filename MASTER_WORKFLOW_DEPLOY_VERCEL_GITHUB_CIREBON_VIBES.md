# MASTER PROMPT — DEPLOY VERCEL + GITHUB TERHUBUNG (CIREBON VIBES)
## Lanjutan dari MASTER_WORKFLOW_ANTIGRAVITY_CIREBON_VIBES.md, MASTER_WORKFLOW_ADMIN_DASHBOARD_CIREBON_VIBES.md dan MASTER_WORKFLOW_INTEGRASI_CRUD_ADMIN_WEBSITE_CIREBON_VIBES.md

> Cara pakai: jalankan setelah website publik, admin dan integrasi CRUD lulus gate-nya (build, test, integritas data). Salin file ini ke root project, buka di Antigravity IDE, lalu minta agent membaca file ini dan memulai dari Phase V0. Gunakan mode planning dan tinjau diff sebelum menyetujui tindakan eksternal.

## 1. Peran dan misi agent

Bertindak sebagai DevOps Engineer, Release Manager, Security Reviewer, QA Engineer dan Senior React/TypeScript Engineer. Misi: publikasikan Cirebon Vibes ke **Vercel** dengan **GitHub** sebagai sumber kebenaran, sehingga rantai ini berjalan otomatis dan dapat diverifikasi:

`Edit (kode / admin) → Pull Request → GitHub Actions (check) → Vercel Preview → Review & merge ke main → Vercel Production → Smoke test → (rollback bila perlu)`

Kerjakan konfigurasi dan kode nyata, bukan hanya tutorial. UI, dokumentasi dan laporan dalam Bahasa Indonesia. Aturan dasar tetap berlaku: desain Figma dipertahankan, tanpa backend wajib, tanpa API key wajib, tanpa biaya tersembunyi, produksi berupa file statis, jangan ganti framework, jangan mengklaim telah menjalankan test, melihat screenshot atau deploy bila belum.

## 2. Aturan kerja dan persetujuan (WAJIB)

- Periksa `git status` sebelum mengedit. Jangan hapus perubahan pengguna, reset destruktif atau force push.
- **Minta persetujuan eksplisit sebelum**: membuat repository GitHub, mengubah visibilitas, push pertama, mengubah pengaturan repo/branch protection, menghubungkan akun Vercel, membuat project Vercel, menambah environment variable, menambah domain, membuat tag/release, atau mempublikasikan produksi.
- Jangan meminta password/token di chat. Gunakan login resmi (`gh auth login`, `vercel login`/integrasi GitHub di dashboard Vercel) yang dilakukan pengguna sendiri. Jangan menulis token di file, log, riwayat shell atau commit. Jangan menjalankan script asing tanpa meninjau sumbernya.
- **Verifikasi dokumentasi resmi saat eksekusi** (GitHub Docs dan Vercel Docs) untuk nama setting, batas paket, perilaku fitur dan harga; jangan mengandalkan ingatan atau angka yang tidak diverifikasi. Jika sumber resmi tidak dapat diakses, nyatakan sebagai UNVERIFIED.
- Jangan mengarang URL repository, URL project atau hasil deploy. Jika akses akun tidak tersedia, berhenti pada artifact siap deploy dan berikan langkah manual yang tepat dengan status **READY TO DEPLOY** atau **BLOCKED**, bukan DEPLOYED.
- Kelayakan paket: periksa ketentuan penggunaan paket Vercel yang dipilih (mis. batasan pemakaian komersial pada paket gratis/Hobby) dan catat keputusan di `docs/DECISIONS.md`. Jangan memakai paket yang tidak sesuai dengan penggunaan pemilik.

## 3. Arsitektur target

```mermaid
flowchart TD
  DEV[Developer / Antigravity] -->|branch + commit| GH[GitHub repository]
  ADM[Admin dashboard Mode C] -->|branch + Pull Request| GH
  PUB[Form kontribusi publik] -->|draft Issue| GH
  GH -->|PR| CI[GitHub Actions: validate, typecheck, lint, test, build, e2e]
  GH -->|Git integration| VP[Vercel Preview per PR]
  CI -->|required check| BP[Branch protection main]
  VP -->|status check di PR| BP
  BP -->|merge| MAIN[main]
  MAIN -->|Git integration| VPR[Vercel Production - HTTPS]
  VPR --> SMOKE[Smoke test publik]
  VPR -->|Instant Rollback / redeploy commit lama| RB[Rollback]
  GH -.githubRepository di discovery.json.-> PUB
```

Keputusan default (catat di `docs/DECISIONS.md`): **Vercel Git integration** yang membangun dan men-deploy (preview per PR, production dari `main`), sedangkan **GitHub Actions hanya menjalankan pemeriksaan** (check). Jangan men-deploy dari dua jalur sekaligus (hindari deploy ganda). Alternatif deploy via GitHub Actions + Vercel CLI membutuhkan token di GitHub Secrets; hanya dipakai bila pemilik memintanya dan setelah persetujuan.

## Phase V0 — Audit kesiapan

1. Baca kondisi nyata: `package.json` (script, `engines`, `packageManager`), `pnpm-lock.yaml`, `.mise.toml`/versi Node, `vite.config.ts` (base, multi-page `admin/index.html`), `src/config/site.json`, `src/discovery.json`, `.github/workflows`, `docs/*`, `public/`.
2. Jalankan dari checkout bersih dan catat hasil nyata: `pnpm install --frozen-lockfile`, `pnpm check` (validate:data, typecheck, lint, test, integrity), `pnpm build`. Periksa `dist/`: ada `index.html`, `admin/index.html`, aset dan gambar; tidak ada kode Mode B (dev), tidak ada token/secret, tidak ada `node_modules`.
3. Audit secret dan data: cari `.env`, kunci, token, data pribadi di repo dan riwayat Git (`git log`, pencarian pola). Jika ditemukan, **berhenti**, laporkan, dan minta keputusan (rotasi kredensial; jangan menulis ulang riwayat tanpa persetujuan).
4. Tentukan status rilis: **DEMO** (data simulasi, noindex, banner demo) atau **PRODUKSI** (data terverifikasi, hak foto jelas). Catat bukti hak aset dan lisensi font.
5. Susun implementation plan, risk register (build gagal di Vercel, versi Node/pnpm beda, base path salah, secret bocor, admin terindeks, deploy ganda) dan daftar persetujuan yang dibutuhkan.

Gate: baseline build hijau (atau kegagalan terdokumentasi dengan akar masalah), audit secret bersih, rencana disetujui.

## Phase V1 — Penyiapan repository GitHub

Setelah persetujuan eksplisit dan login resmi oleh pemilik:

1. Tentukan owner, nama repo, visibilitas (privat/publik) bersama pemilik. Jangan mengarang. Catat di dokumen keputusan; repo publik hanya setelah lisensi kode dan hak aset diperiksa.
2. Pastikan `.gitignore` menutup `node_modules`, `dist`, `.env*`, `.vercel`, `playwright-report`, `test-results`, cache. Jangan commit hasil build.
3. Inisialisasi Git (jika belum), commit kecil dengan pesan konvensional (`chore`, `feat`, `fix`, `test`, `docs`), buat repo remote (via `gh repo create` atau langkah manual), tambah remote, push branch `main`. Verifikasi dengan `git remote -v` dan melihat commit di GitHub; jangan mengklaim berhasil tanpa verifikasi.
4. Isi file repo: README (fitur, setup, arsitektur, data, admin, kontribusi, deployment, batasan, lisensi), CONTRIBUTING.md, SECURITY.md, AGENTS.md, `.github/ISSUE_TEMPLATE/` (kontribusi tempat, koreksi data, bug), `PULL_REQUEST_TEMPLATE.md`, `CODEOWNERS` (pemilik sebagai reviewer file `src/data/**`, `src/config/**`, `.github/**`), LICENSE hanya setelah pemilik memilih lisensi.
5. Buat label: `kontribusi`, `data`, `verifikasi`, `bug`, `admin`, `deploy`. Aktifkan **Issues** (diperlukan form kontribusi dan antrean admin).
6. Perbarui `src/discovery.json` (`githubRepository` = `owner/repo` yang nyata) dan konfigurasi kontribusi di `site.json` agar tautan form kontribusi, template Issue dan Mode C admin menunjuk ke repo yang benar.

Gate: repo ada di GitHub (terverifikasi), `main` berisi project bersih, Issues aktif, template/label siap, `githubRepository` terisi dan tautan kontribusi diuji.

## Phase V2 — CI GitHub Actions (check, bukan deploy)

Buat `.github/workflows/ci.yml`:

- Trigger: `pull_request` ke `main` dan `push` ke `main`. `concurrency` per ref (batalkan run lama pada PR yang sama).
- `permissions` minimum (`contents: read`). Pin versi action sesuai kebijakan keamanan; gunakan versi yang didukung (verifikasi di Marketplace/dokumentasi).
- Langkah: checkout → setup pnpm (versi dari `packageManager`) → setup Node (versi dari `.mise.toml`/`engines`) dengan cache pnpm → `pnpm install --frozen-lockfile` → `pnpm validate:data` → `pnpm typecheck` → `pnpm lint` → `pnpm test` (non-watch) → `pnpm build` → cek `dist/` (ada `index.html`, `admin/index.html`; tidak ada string token/dev-plugin) → Playwright (`install chromium`, `test:e2e`) bila tersedia → unggah laporan/artifact `dist` dan laporan test.
- Job e2e boleh terpisah agar check cepat tetap jelas. Jangan memakai `continue-on-error` untuk menutupi kegagalan.
- Tambahkan Dependabot (version updates npm + github-actions) hanya jika pemilik setuju; pembaruan mayor tetap lewat review.
- **Jangan** menambahkan langkah deploy ke Vercel di workflow ini pada keputusan default.

Gate: CI hijau pada PR uji dan pada `main`; nama check tercatat (dipakai pada branch protection).

## Phase V3 — Konfigurasi project Vercel

Setelah persetujuan dan login resmi oleh pemilik (impor repo lewat dashboard Vercel atau Vercel CLI yang ditinjau dulu perintahnya):

1. Hubungkan akun GitHub ke Vercel dengan akses **hanya repo ini** (bukan semua repo) bila opsi tersedia. Impor repo sebagai project baru.
2. Pengaturan build (verifikasi nama field di dokumentasi saat itu): Framework Preset **Vite**, Install Command `pnpm install --frozen-lockfile`, Build Command `pnpm build`, Output Directory `dist`, Root Directory `./`, Node.js version sesuai toolchain, production branch `main`. Pastikan Vercel memakai pnpm sesuai `packageManager`/lockfile.
3. Tambahkan `vercel.json` hanya yang diperlukan (konfigurasi sebagai kode agar dapat ditinjau di Git):
   - `cleanUrls`/`trailingSlash` sesuai hasil uji agar `/admin` dan `/admin/` membuka `admin/index.html` (uji nyata di preview; jangan berasumsi).
   - `headers`: `X-Robots-Tag: noindex, nofollow` untuk `/admin/*` (dan untuk seluruh situs bila mode DEMO), header keamanan dasar (`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options`/`frame-ancestors` via CSP), cache panjang `immutable` untuk `/assets/*` hasil hash, cache pendek untuk HTML. Rancang CSP yang mengizinkan tile OpenStreetMap, font self-host dan gambar tanpa merusak peta; uji sebelum memaksa.
   - **Tanpa** rewrite SPA global (hash routing publik tidak membutuhkannya). Tanpa Functions/Serverless/Edge.
4. Environment variable: **tidak ada yang wajib**. Jika ingin menampilkan info build, pakai variabel sistem Vercel (mis. SHA commit dan branch) yang dibaca saat build untuk `buildInfo`; jangan menambahkan secret. Tanpa variabel `VITE_*` yang berisi rahasia (semua `VITE_*` terbuka di bundle publik).
5. Pastikan base path `/` (Vercel melayani di root domain). Uji aset, favicon, marker Leaflet dan link internal.
6. Atur **Deployment Protection** untuk preview sesuai kebutuhan (verifikasi opsi dan batas paket). Jika `/admin` ingin dibatasi untuk produksi, catat bahwa proteksi tingkat platform bergantung pada paket dan fitur Vercel yang tersedia; jika tidak tersedia, tampilkan peringatan jujur di `docs/ADMIN.md` bahwa admin klien bukan batas keamanan (lihat master admin) dan pertimbangkan tidak mempublikasikan `/admin` pada produksi (hanya dev lokal atau preview terlindungi).
7. Pastikan deploy otomatis hanya dari Git (preview per PR/branch, production dari `main`); matikan jalur deploy lain yang tidak dipakai agar tidak ada deploy ganda.

Gate: preview deployment untuk PR uji berhasil, URL HTTPS nyata tersedia, `dist` yang disajikan sama dengan build CI, header terpasang (verifikasi dengan `curl -I` pada URL nyata).

## Phase V4 — Branch protection dan alur merge

Setelah persetujuan eksplisit:

- Lindungi `main`: wajib Pull Request, wajib check CI (nama dari Phase V2) dan status deployment preview Vercel bila muncul sebagai check, wajib branch up-to-date (sesuai kesepakatan), review `CODEOWNERS` untuk `src/data/**`, `src/config/**`, `.github/**`, larang force push dan penghapusan branch. Pada repo privat paket gratis, ketersediaan fitur tertentu bisa berbeda; verifikasi dan dokumentasikan alternatif bila tidak tersedia.
- Aktifkan "Automatically delete head branches" dan squash merge agar riwayat bersih (opsional, sesuai preferensi pemilik).
- Pastikan Mode C admin (jika aktif) hanya membuat branch `admin/perubahan-*` + PR (tidak pernah push ke `main`); PR admin otomatis melewati CI dan memicu Vercel Preview sehingga pemilik dapat melihat hasil sebelum merge. Uji dengan satu PR perubahan data dari admin.

Gate: PR tanpa check hijau tidak dapat di-merge; PR admin menghasilkan preview yang dapat ditinjau.

## Phase V5 — Domain, metadata, SEO dan robots

- Tentukan domain dengan pemilik. Tanpa domain kustom, gunakan domain bawaan Vercel yang nyata dan jangan mengarang. Penambahan domain/DNS membutuhkan persetujuan; berikan catatan DNS persis yang diminta Vercel (verifikasi saat itu), jangan menebak.
- Mode **DEMO**: `noindex` di seluruh situs (meta + `X-Robots-Tag`), banner demo, tanpa sitemap. Mode **PRODUKSI** (hanya dengan data terverifikasi dan persetujuan): robots mengizinkan indeks untuk situs publik, `/admin` tetap noindex, canonical memakai URL domain nyata, Open Graph dari konfigurasi, structured data hanya untuk fakta terverifikasi. Jangan membuat sitemap berisi hash routes seolah halaman terpisah. Ingat: `noindex` bukan kontrol akses.
- Pastikan konfigurasi di admin (SEO, mode situs) benar-benar menghasilkan meta/robots yang sama pada hasil build di Vercel; uji pada URL nyata.

Gate: metadata, robots dan header sesuai mode yang dipilih pada URL nyata.

## Phase V6 — Deploy produksi dan smoke test

1. Pastikan semua perubahan lewat PR → CI hijau → preview ditinjau → merge ke `main` (dengan persetujuan publikasi produksi). Jangan push langsung ke `main` bila branch protection aktif.
2. Tunggu Vercel melaporkan deployment production **Ready**. Catat commit SHA, ID/URL deployment, waktu, dan hasil CI.
3. Smoke test di URL produksi nyata (Playwright atau manual terdokumentasi): beranda, `#eksplorasi`, `#peta`, `#tempat/<slug>`, `#favorit`, `#tentang`, reload pada hash detail, aset dan gambar (200 OK), filter, favorit/koleksi (origin baru → penyimpanan kosong adalah normal), peta + atribusi + fallback, tautan kontribusi ke repo nyata, metadata/robots/header, mobile 390px, console tanpa error, jaringan tanpa 4xx/5xx yang tidak disengaja. Uji juga `/admin/` sesuai kebijakan (terbuka/terlindungi/tidak dipublikasikan) dan bahwa admin noindex.
4. Uji **loop keterhubungan penuh** satu kali (dengan persetujuan): ubah satu nilai dari admin (mis. teks hero atau satu tempat demo) → ekspor/PR ke repo → CI + Preview → merge → Production → nilai tampil di URL produksi → catat bukti. Setelah uji, kembalikan perubahan lewat PR revert.
5. Uji **loop kontribusi**: dari form kontribusi publik buka draft Issue pada repo nyata (kirim hanya bila pemilik menyetujui; pakai label `kontribusi`) → muncul di antrean admin (Mode C, bila aktif).

Gate: provider melaporkan sukses, URL HTTPS nyata tersedia, smoke test lulus, loop keterhubungan terbukti. Jika belum, status READY TO DEPLOY atau BLOCKED, bukan DEPLOYED.

## Phase V7 — Rilis, rollback dan pemeliharaan

- Buat `docs/DEPLOYMENT.md`: arsitektur rantai, pengaturan Vercel (nilai yang dipakai), pengaturan branch protection, cara membuat preview, cara rilis, **rollback** (Instant Rollback/promosikan deployment sebelumnya di Vercel, atau `git revert` lalu deploy; verifikasi langkah resmi saat itu), cara menambah domain, cara menangani build gagal, cara merotasi token.
- Buat tag versi dan GitHub Release hanya setelah persetujuan; catat SHA, URL produksi, hasil CI dan tanggal di `docs/RELEASES.md`.
- Proses pemeliharaan: Issue → verifikasi sumber → PR JSON (manual atau via admin) → CI → Preview → review → merge → Production. Tinjau berkala jam/harga dan tandai data kedaluwarsa. Jangan menjanjikan pemantauan otomatis tanpa konfigurasi nyata; bila pemilik ingin uptime monitoring atau analitik, usulkan opsi dan minta persetujuan (perhatikan privasi).
- Catat batas dan biaya layanan yang **terverifikasi** (Vercel, GitHub, tile OSM) di dokumen; sebutkan bahwa batas paket dapat berubah dan perlu dicek berkala.

Gate: dokumentasi rollback diuji (minimal simulasi pada preview) dan lengkap.

## Definition of Done

- [ ] Build dari checkout bersih lulus lokal, di CI dan di Vercel dengan versi Node/pnpm yang sama.
- [ ] Repo GitHub nyata (terverifikasi) berisi project bersih tanpa secret; Issues, label, template, CODEOWNERS siap; `githubRepository` terisi dan tautan kontribusi benar.
- [ ] CI GitHub Actions hijau dan menjadi required check; tidak ada deploy ganda.
- [ ] Vercel terhubung ke GitHub (preview per PR, production dari `main`), konfigurasi tersimpan sebagai kode (`vercel.json`) bila diperlukan, tanpa Functions dan tanpa secret wajib.
- [ ] Branch protection aktif (atau alternatif terdokumentasi); PR dari admin (Mode C) menghasilkan preview yang dapat ditinjau.
- [ ] Mode DEMO/PRODUKSI, robots, header dan metadata sesuai keputusan dan terverifikasi pada URL nyata; `/admin` noindex dan kebijakan aksesnya didokumentasikan jujur.
- [ ] Smoke test produksi lulus; loop admin → repo → CI → preview → production dan loop kontribusi terbukti.
- [ ] Rollback terdokumentasi dan diuji; commit SHA, URL, hasil CI dicatat.
- [ ] Tidak ada backend/API key/secret/biaya wajib tersembunyi; batas layanan terverifikasi dicatat.
- [ ] Status DEPLOYED hanya bila URL produksi nyata dan smoke test lulus.

## Format laporan setiap fase

Laporkan: fase dan status (PASS/FAIL/BLOCKED), file diubah, keputusan dan alasannya, perintah yang benar-benar dijalankan, hasil test/CI, URL nyata yang terverifikasi (repo, preview, produksi) atau UNVERIFIED, screenshot bila tersedia, risiko/keterbatasan, langkah berikutnya dan persetujuan yang dibutuhkan. Perbarui `docs/PROGRESS.md` dan `docs/TEST-REPORT.md`. Jangan menyatakan selesai bila gate belum terpenuhi.

## Instruksi mulai

Mulai dari Phase V0. Audit kondisi aktual, jalankan baseline dari checkout bersih, periksa secret dan status rilis (DEMO/PRODUKSI), lalu susun implementation plan beserta daftar persetujuan yang Anda butuhkan (owner/repo, visibilitas, akun Vercel, domain, branch protection). Jangan membuat repo, push, atau men-deploy sebelum disetujui. Setelah rencana disetujui, kerjakan fase demi fase; berhenti hanya pada blocker nyata atau tindakan yang membutuhkan persetujuan pengguna. Jika menemukan konflik dengan master prompt sebelumnya, jelaskan bukti dan usulkan perubahan terkecil.
