# Keamanan

Untuk masalah yang berpotensi memaparkan data pengguna, hubungi pemilik melalui kanal privat yang disepakati. Bila repositori resmi memiliki private vulnerability reporting, gunakan fitur **Security → Report a vulnerability**. Belum ada alamat kontak publik resmi.

Sertakan versi/commit, rute, dampak, dan konteks browser yang telah disamarkan. Jangan mengirim token, isi lengkap localStorage pengguna atau data pribadi ke Issue publik.

Pengelola meninjau laporan, menguji perbaikan pada data sintetis dan merilis sesudah review. Jalankan `pnpm audit` serta tinjau lockfile saat memperbarui paket. Semua nilai `VITE_*` bersifat publik di bundle. Tidak ada token GitHub yang dibutuhkan situs. Noindex hanya mengatur pengindeksan, bukan kontrol akses.
