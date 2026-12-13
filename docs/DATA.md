# Sumber dan pembaruan data tempat

## Katalog publik saat ini

Mode `reference` membaca `src/data/places.reference.json`. Snapshot berisi 38 entri kurasi dari artikel media yang dihimpun pada 13 Desember 2026; semua entri masih berstatus sumber `perlu-verifikasi` dan tanggal `lastVerifiedAt` kosong. Situs menyebutnya **data rujukan per 13 Desember 2026**, bukan hasil verifikasi mandiri atau sinkronisasi langsung.

Lampiran `places.json` cocok byte-for-byte dengan `cirebon-vibes-data-pack/cirebon-vibes-data-pack/data/places.json`. Pembaruan mempertahankan semua 24 ID yang telah dipublikasikan dan menambah 14 ID. Laporan paket menyebut 38 entri kurasi, tidak menjalankan pengambilan OSM (`--no-osm`), tidak ada koordinat, dan tidak ada foto tempat. Karena itu:

- Jangan mengarang pin peta atau menyebut placeholder sebagai foto lokasi.
- `priceMin`/`priceMax` yang kosong tetap tampil sebagai “Harga belum tersedia”. Harga yang catatannya menyebut harga menu diberi label “per menu”, bukan harga per orang.
- Jam yang kosong tidak dianggap buka/tutup; `open24h` yang eksplisit didukung terpisah.
- Catatan, kualitas kelengkapan, dan tautan artikel ditampilkan pada detail agar keterbatasan sumber tetap terlihat.
- Jangan tampilkan lencana “belum terverifikasi” sesuai pilihan pemilik; jangan pula menyebut entri ini terverifikasi.

File `public/images/placeholder-kuliner.svg`, `placeholder-kopi.svg`, dan `placeholder-umum.svg` adalah ilustrasi placeholder dari paket, bukan foto tempat. Tidak ada data/foto Google Maps yang diimpor. Dataset ini bukan hasil OSM, sehingga tidak menambahkan atribusi ODbL untuk data tempat; atribusi tile OpenStreetMap tetap ditampilkan pada peta dasar.

## Wilayah administratif

Taksonomi kecamatan di `src/config/site.json` disusun dari dokumen yang diberikan pemilik, `data_kecamatan_kota_dan_kabupaten_cirebon.md`: 5 kecamatan Kota Cirebon dan 40 kecamatan Kabupaten Cirebon. Ini dipakai untuk pilihan filter meskipun belum ada tempat katalog di kecamatan tersebut. Data tempat yang kecamatannya kosong tetap “belum tercatat”; daftar administratif tidak dipakai untuk menebak kecamatan dari alamat/nama tempat. Alias “Tengah Tani” dipertahankan untuk data demo lama, sedangkan ejaan `Tengahtani` pada dataset rujukan mengikuti dokumen sumber.

## Cara memperbarui

1. Edit `src/data/places.reference.json` melalui PR; jangan mengubah ID yang sudah digunakan untuk favorit/tautan.
2. Simpan tanggal riset dan setiap sumber artikel; jangan isi `lastVerifiedAt` atau tandai verified tanpa verifikasi manusia yang terdokumentasi.
3. Jangan masukkan koordinat/foto tanpa sumber dan hak yang sesuai. Jika memakai OSM pada pembaruan mendatang, tinjau kecocokan manual, simpan atribusi/lisensi ODbL, dan perbarui laporan impor.
4. Jalankan `pnpm validate:data`, `pnpm check`, `pnpm check:artifact`, `pnpm test:e2e`, `pnpm test:admin-integration`, lalu `pnpm build:public`.
5. Tinjau preview (jumlah, catatan, sumber, harga/jam kosong, peta tanpa pin rekaan, placeholder, `noindex`, dan admin 404) sebelum meminta persetujuan merge/deploy.

Dashboard admin lokal belum mengedit katalog rujukan; sumber kebenarannya tetap berkas Git tersebut.
