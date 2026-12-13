# Publikasi statis dan rollback

## Kebijakan dashboard

Panduan [ADMIN.md](ADMIN.md) menjelaskan Mode A/B dan rollback konfigurasi. Pilihan lokal menggunakan `pnpm build:public` untuk artifact hosting tanpa admin. Ganti perintah build pada contoh provider di bawah bila memilih kebijakan ini.

Jika admin ikut diterbitkan, `pnpm build` menghasilkan `/admin/index.html` pada base root dan `/nama-repo/admin/index.html` pada project subpath (GitHub/GitLab Pages). Cloudflare Pages, Netlify, dan Vercel mengikuti base yang ditetapkan. Proteksi akses nyata harus dikonfigurasi terpisah; noindex bukan autentikasi. Belum ada layanan proteksi atau publikasi yang diaktifkan.

**Produksi saat ini: data rujukan statis.** Repo distribusi memakai `origin` https://github.com/Rudin-arch/cirebonvibes. Situs https://cirebon-vibes.vercel.app/ menayangkan katalog 38 tempat dari `main` setelah PR #4, lalu logo dan taksonomi kecamatan setelah PR #5. Project Vercel `arch-512f/cirebon-vibes` memakai preset Vite, Node 22.x, perintah build `pnpm build:public`, output `dist`; admin tidak masuk artefak publik, `/admin/` 404, dan `noindex` dipertahankan. Smoke test produksi pasca-PR #5 memeriksa jumlah hasil, logo/favicon, filter kedua wilayah, dan status admin.

Mode `reference` menampilkan sumber yang dihimpun per 13 Desember 2026; ini bukan sinkronisasi real-time. Jangan menyebut jam/harga/koordinat sebagai data langsung. `src/data/places.reference.json` memuat bahan sumber; pembaruan melalui PR dan deployment Git. Pertahankan `pnpm build:public` dan `noindex` sampai ada keputusan terpisah tentang akses admin dan pengindeksan.

## Sebelum menghubungkan akun

1. Pastikan hak publikasi kode, foto, font dan favicon. File `public/licenses/` mencakup pemberitahuan pihak ketiga; lisensi proyek belum ditetapkan. `noindex` tetap aktif untuk demo.
2. Tentukan pemilik/repo dan satu provider. Setelah persetujuan gunakan login resmi, tanpa membagikan token. Atur `identity.githubRepository` di `src/config/site.json` hanya jika repo itu benar-benar ada dan Issues aktif.
3. Gunakan Node `22.16.0` atau patch 22 yang kompatibel dan teruji, pnpm `10.34.3`, install dengan `--frozen-lockfile`. `pnpm check`, `pnpm exec playwright install --with-deps chromium --only-shell` (Linux) dan `pnpm test:e2e` harus lulus. CI di `.github/workflows/ci.yml` hanya menguji dan mengarsipkan `dist`, tidak menerbitkan.
4. Lindungi `main` dengan review dan CI wajib. Jangan beri job PR izin deploy atau akses rahasia. Terapkan approval environment jika workflow dapat menerbitkan. Penerbitan pertama memerlukan izin pemilik.

## Cloudflare Pages (pilihan utama)

- Buat proyek **Pages** statis melalui koneksi Git resmi, pilih repo yang disetujui, cabang produksi `main`, root direktori tempat `package.json` berada. Gunakan preset Vite atau custom build.
- Tetapkan `NODE_VERSION=22.16.0`, `PNPM_VERSION=10.34.3`. Untuk build yang mengatur instalasi sendiri gunakan `SKIP_DEPENDENCY_INSTALL=true`, perintah `corepack pnpm install --frozen-lockfile && corepack pnpm build`, output `dist`, base `/`. Tidak perlu Worker/Functions. Periksa log instalasi dan versi aktual build image.
- Batasi produksi pada cabang yang ditinjau; nonaktifkan publikasi otomatis jika kebijakan approval belum disiapkan. Preview PR bisa diberi akses terbatas bila tersedia.
- Per 11 Desember 2026, [batas resmi Pages](https://developers.cloudflare.com/pages/platform/limits/) menyebut paket Free: 500 build/bulan, satu build simultan, batas 20 menit/build, 20.000 file/situs, 25 MiB/file. Verifikasi kembali [konfigurasi build](https://developers.cloudflare.com/pages/configuration/build-configuration/), syarat dan kuota akun saat aktivasi. Domain kustom dapat berbiaya terpisah.

## Alternatif (pilih satu)

| Provider | Langkah |
|---|---|
| [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) | Pilih Settings → Pages → GitHub Actions. Setelah disetujui, salin `docs/examples/github-pages.yml` ke `.github/workflows/pages.yml`. Batasi environment `github-pages` pada `main` dengan approval. Jalankan manual di `main`; workflow memanggil CI, membaca base path Pages, membangun ulang, mengunggah artifact Pages lalu mendeploy. Pada project site base biasanya `/nama-repo/`. |
| [GitLab Pages](https://docs.gitlab.com/user/project/pages/) | Gunakan runner dengan Node/pnpm sesuai proyek. Setelah test, job khusus `main` yang disetujui menjalankan `pnpm build --base=/` pada domain unik, atau `pnpm build --base=/path-aktual/` di subpath. Pada GitLab modern gunakan `pages: { publish: dist }`. Untuk versi lama gunakan job `pages` dengan artifact `public/`: setelah build pindahkan `public` sumber ke nama sementara **di runner**, lalu salin `dist/` sebagai `public/`. Pastikan pipeline menampilkan URL aktual sebelum menguji. |
| [Netlify](https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/) | Import repo, pilih `main`, root proyek, Node/pnpm terpin, `pnpm build`, publish `dist`, base `/`. Periksa log bahwa install memakai lockfile frozen (bila perlu tetapkan `PNPM_FLAGS=--frozen-lockfile`). Pakai deploy preview hanya setelah setelan akses ditinjau. |
| [Vercel](https://vercel.com/docs/frameworks/frontend/vite) | Koneksi Git resmi ke `Rudin-arch/cirebonvibes`, root proyek, preset Vite, Node 22.x, build **`pnpm build:public`**, output `dist`. Pastikan log instalasi mematuhi lockfile. [Hobby](https://vercel.com/docs/plans/hobby) memiliki ketentuan penggunaan pribadi/nonkomersial; jangan aktifkan paket berbayar tanpa izin. |

Hash routing tidak memerlukan rewrite, Worker, Function atau sitemap hash. Jangan menetapkan canonical atau structured data bisnis sebelum ada URL dan data produksi yang nyata. Paket gratis/menit CI/storage punya batas; tidak ada jaminan kuota tanpa batas atau SLA dari tile OSM.

## Sesudah publikasi

Catat SHA, provider, waktu, URL HTTPS, log CI dan artifact di laporan. Pada origin baru periksa keenam rute, reload detail, gambar/font, favicon, pencarian “nasi jamblang”, penyimpanan favorit sesudah reload, atribusi peta, fallback daftar, draf kontribusi, console/network dan tampilan ponsel. Penyimpanan lokal tidak berpindah antar-origin. Untuk mode demo verifikasi `meta[name=robots]` dan `robots.txt`. Tag rilis hanya setelah persetujuan.

**Rollback:** pilih deployment produksi sebelumnya yang telah diuji (Cloudflare: Deployments → Rollback; Netlify: publish deployment sebelumnya; Vercel: rollback/promote deployment sebelumnya sesuai paket). Pada Pages berbasis CI, gunakan PR `git revert` terhadap perubahan yang bermasalah, jalankan pemeriksaan, lalu deploy kembali commit yang telah disetujui dengan base yang sama. Setelah rollback ulangi smoke test dan catat SHA serta URL. Jika riwayat provider kedaluwarsa, bangun ulang SHA yang tersimpan dari Git. Hindari force push.
