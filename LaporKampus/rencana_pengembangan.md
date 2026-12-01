# Rencana Pengembangan Jangka Panjang (Future Roadmap) Aplikasi "SiLapor"

Dokumen ini memuat rencana penambahan fitur dan eskalasi sistem "SiLapor" di masa depan, setelah versi dasar (MVP - Minimum Viable Product) yang dikerjakan pada semester ini selesai. Rencana ini disusun untuk menjadikan SiLapor sebagai sistem skala institusi yang sesungguhnya.

---

## TAHAP 1: Jangka Pendek (Peningkatan Administrasi & Pelaporan)
*Fokus: Membangun sistem untuk penerima laporan (Pihak Kampus/Sarpras).*

**1. Pembuatan Web Admin Dashboard**
- **Deskripsi:** Saat ini, data diatur melalui aplikasi *mobile* atau langsung ke database. Ke depannya, akan dibangun aplikasi berbasis Web (menggunakan React.js atau Vue.js) khusus untuk staf Sarana dan Prasarana (Sarpras).
- **Fungsi:** Memudahkan staf melihat tabel laporan masuk di layar monitor yang besar, mengubah status secara massal, dan mengelola data pengguna (menambah/menghapus akun teknisi).

**2. Fitur Export Laporan (PDF & Excel)**
- **Deskripsi:** Menambahkan *endpoint* API baru yang bisa menghasilkan *file* rekapitulasi.
- **Fungsi:** Staf kampus dapat mencetak laporan bulanan kerusakan fasilitas (misalnya: "Berapa banyak AC yang rusak di bulan Oktober?") sebagai bahan evaluasi anggaran perawatan kampus.

---

## TAHAP 2: Jangka Menengah (Peningkatan UX & Keamanan)
*Fokus: Membuat aplikasi lebih interaktif dan mencegah duplikasi data.*

**1. Integrasi Push Notifications (Notifikasi Real-time)**
- **Deskripsi:** Menambahkan layanan seperti Firebase Cloud Messaging (FCM).
- **Fungsi:** Mahasiswa akan mendapatkan notifikasi langsung (pop-up di layar HP) ketika status laporan mereka diubah dari "Menunggu" menjadi "Selesai", tanpa harus membuka aplikasi terlebih dahulu.

**2. Fitur "Dukung Laporan" (Upvote) & Pencegahan Duplikasi**
- **Deskripsi:** Seringkali dalam satu kelas, beberapa mahasiswa melaporkan proyektor rusak yang sama. 
- **Fungsi:** Aplikasi akan menampilkan laporan yang ada di radius terdekat. Jika sudah ada yang melaporkan, mahasiswa lain cukup menekan tombol "Saya juga mengalami ini" (*Upvote*) alih-alih membuat laporan baru. Ini akan menghemat ruang database dan tidak membuat staf bingung.

**3. Peningkatan Keamanan (JWT - JSON Web Token)**
- **Deskripsi:** Mengganti sistem sesi (*session*) biasa dengan JWT pada API Node.js.
- **Fungsi:** Memastikan bahwa setiap permintaan (seperti hapus laporan atau ubah status) benar-benar dilakukan oleh pengguna yang berhak dan *token*-nya valid, sehingga sistem tidak mudah diretas.

---

## TAHAP 3: Jangka Panjang (Integrasi Hardware & Kecerdasan Buatan)
*Fokus: Otomatisasi cerdas dan akurasi tinggi.*

**1. Pelacakan Lokasi Berbasis GPS (Geolocation)**
- **Deskripsi:** Mengintegrasikan Google Maps API atau fitur GPS bawaan (Location Services) dari React Native.
- **Fungsi:** Selain mahasiswa mengetikkan nama ruangan (misal: "Gedung A"), aplikasi akan otomatis mengambil koordinat *Latitude* dan *Longitude* pelapor saat memotret, sehingga teknisi tidak akan salah lokasi atau tersesat di area kampus yang luas.

**2. Pengelompokan Otomatis Menggunakan AI (Machine Learning)**
- **Deskripsi:** Menerapkan model Machine Learning sederhana (misal menggunakan TensorFlow Lite).
- **Fungsi:** Saat mahasiswa mengunggah foto, sistem AI akan langsung mengenali objek tersebut (misalnya mengenali bentuk AC, kursi, atau komputer) dan merekomendasikan kategori laporan secara otomatis, sehingga mempercepat proses pengisian formulir.