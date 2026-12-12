# Berkontribusi

Untuk usulan tempat atau koreksi, siapkan draf lewat situs atau gunakan template Issue. Periksa ulang isi sebelum mengirim. Issue bukan persetujuan tayang.

1. Maintainer memeriksa lokasi, nama dan sumber sah (misalnya halaman resmi pengelola), hak foto dan tanggal verifikasi. Jangan menyalin katalog pihak ketiga tanpa izin.
2. Gunakan ID stabil berbentuk slug; perubahan nama tidak mengubah ID. Pada PR JSON, gunakan rupiah utuh, pasangan wilayah/kecamatan yang telah ditinjau dan koordinat sah atau `null`. Jika kecamatan belum didukung, verifikasi ejaannya dan perbarui daftar di `src/lib/schema.ts`. Jangan menebak jam: hilangkan hari yang tidak diketahui.
3. Untuk simulasi, pilih file dan status `demo`, tanpa tanggal verifikasi. Untuk fakta terverifikasi, pilih file `verified` dengan sumber HTTP(S) dan tanggal pemeriksaan. Katalog terverifikasi belum diterbitkan. Peralihan dari demo perlu review editorial dan teknis.
4. Jalankan `pnpm check` dan `pnpm test:e2e`, ajukan PR, periksa artifact dan tampilan. Setelah CI hijau dan review, merge ke `main`; publikasi memerlukan persetujuan terpisah.

Sebelum rilis dan secara berkala sesudahnya, tinjau tanggal sumber, jam, harga, fasilitas dan status usaha. Tahan entri yang tidak lagi dapat dikonfirmasi; gunakan Issue untuk mencatat koreksi. Tidak ada pemantauan otomatis.
