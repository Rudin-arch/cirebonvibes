# Menyiapkan admin privat di Vercel

## Model akses

Admin privat adalah deployment Vercel terpisah dari situs publik. Lindungi seluruh deployment admin (production **dan** preview) dengan Vercel Deployment Protection/team authentication. Aplikasi juga memakai GitHub OAuth dan hanya menerima satu akun pada `ADMIN_GITHUB_LOGIN`.

Token login GitHub dienkripsi dalam cookie `Secure`, `HttpOnly`, dan berumur 8 jam. Token itu hanya meminta `read:user`. Operasi repo memakai token GitHub App sementara, dibatasi pada satu repo dan izin `Contents: read/write` serta `Pull requests: read/write`. Token, private key, dan rahasia OAuth hanya berada di environment server Vercel; jangan taruh di source code atau browser.

Admin membaca `src/data/places.reference.json` dari `main`. Pengiriman perubahan membuat branch dan PR; tidak ada endpoint yang menulis ke `main` atau menerbitkan situs secara langsung. Review, pemeriksaan CI, merge dan build publik tetap diperlukan. Entri lama tidak bisa dihapus dari admin, foto rujukan belum didukung, dan skema mempertahankan `status: "perlu-verifikasi"` serta `lastVerifiedAt: null`.

## Persiapan satu kali

1. Buat project Vercel kedua dari repo `Rudin-arch/cirebonvibes`, cabang produksi `main`.
2. Pasang `corepack pnpm install --frozen-lockfile`; build command `corepack pnpm build:admin-private`; output directory `dist`.
3. Tentukan origin HTTPS stabil untuk project admin. Aktifkan Deployment Protection pada **production dan preview** dan batasi ke akun/team yang dipercaya. Jangan menganggap URL rahasia, `noindex`, atau robots sebagai kontrol akses.
4. Buat GitHub App:
   - User authorization callback URL: `https://<ADMIN_ORIGIN>/api/admin/callback`.
   - Repository permission: **Contents: Read and write**, **Pull requests: Read and write**. Metadata read diberikan GitHub secara otomatis.
   - Install hanya pada `Rudin-arch/cirebonvibes`.
   - Catat App ID, Client ID, Client secret, Installation ID dan private key. Jangan kirim private key/secret lewat chat.
5. Tambahkan environment variables berikut pada **project admin privat saja**, untuk Production dan Preview:

   | Nama | Nilai |
   | --- | --- |
   | `ADMIN_ORIGIN` | Origin HTTPS persis, tanpa slash akhir |
   | `ADMIN_GITHUB_LOGIN` | Login GitHub pemilik yang diizinkan |
   | `ADMIN_SESSION_KEY` | Kunci acak 32 byte, base64url |
   | `GITHUB_REPOSITORY` | `Rudin-arch/cirebonvibes` |
   | `GITHUB_OAUTH_CLIENT_ID` | Client ID GitHub App |
   | `GITHUB_OAUTH_CLIENT_SECRET` | Client secret GitHub App |
   | `GITHUB_APP_ID` | App ID GitHub App |
   | `GITHUB_APP_PRIVATE_KEY` | Private key PEM GitHub App |
   | `GITHUB_APP_INSTALLATION_ID` | ID instalasi pada repo tersebut |

   Buat session key tanpa membagikannya, misalnya:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
   ```

6. Redeploy project admin, buka `/admin/`, lalu masuk dengan akun allowlist. Uji pemuatan data, logout/revokasi token, dan PR percobaan sebelum memberikan akses.

## Pemeriksaan sebelum akses pengguna

- Jalankan `pnpm check:admin-private`. Artifact harus hanya memiliki entry admin, tanpa `dist/index.html`.
- Pastikan Deployment Protection tidak dapat dilewati pada file statis maupun `/api/admin/*`.
- Pastikan project situs publik tetap memakai `pnpm build:public` dan **tidak** menerima secret di atas. Tanpa konfigurasi server, endpoint admin mengembalikan 503 dan tidak dapat menulis.
- Uji akun selain allowlist ditolak, sesi tanpa cookie ditolak, POST tanpa Origin/CSRF ditolak, dan PR hanya menyentuh `src/data/places.reference.json`.
- Tinjau PR hasil admin seperti PR data biasa. CI dan merge adalah batas publikasi; perubahan browser tidak langsung mengubah katalog.

Deployment belum aktif sampai project privat, GitHub App, environment secrets, dan proteksi akses di atas dikonfigurasi oleh pemilik.
