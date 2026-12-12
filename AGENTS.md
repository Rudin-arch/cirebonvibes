# Panduan kerja proyek

- Admin: buka `/admin/` pada dev; konfigurasi utama `src/config/site.json`, validasi bersama `src/config/site.schema.ts` dan `src/lib/schema.ts`. Mode B hanya loopback dev. Baca `docs/ADMIN.md`.
- Untuk perubahan admin jalankan juga `pnpm check:artifact` dan `pnpm test:admin-integration`. `pnpm build:public` menghasilkan situs tanpa entry admin. Mode C dan publikasi memerlukan izin terpisah.

- React 19, TypeScript, Vite 8 dan Tailwind v4. Gunakan Node `22.16.0`, pnpm `10.34.3`, `pnpm install --frozen-lockfile`, lalu `pnpm dev` atau `pnpm build && pnpm preview`. Gunakan port yang dicetak terminal.
- Pertahankan UI Bahasa Indonesia, token di `src/index.css`, layout di `HANDOFF.md`, rute hash, ID lama dan kedua key localStorage. Sumber visual awal ada di `docs/qa/baseline/`.
- Perbarui data di `src/data/`, bukan di JSX. Demo harus jelas; verifikasi sumber, tanggal dan hak aset sebelum mengusulkan data nyata. Pastikan foto publik berfungsi di `import.meta.env.BASE_URL`.
- Jalankan `pnpm check` dan `pnpm test:e2e`; perbarui `docs/TEST-REPORT.md` dan `docs/PROGRESS.md` untuk perubahan fase. `.figma/` disimpan sebagai arsip. Jangan gunakan skrip deploy asal.
- Tidak ada backend atau akun wajib. Jangan kirim Issue, push, hubungkan akun atau deploy tanpa persetujuan. Jangan masukkan `.env`, token, profil browser, hasil build atau `node_modules` ke Git.
