# Rencana Kerja Pengerjaan "SiLapor" (12 Minggu)
**Fokus Strategi:** Mengerjakan Backend (API) terlebih dahulu hingga tuntas, baru berpindah ke Frontend (Mobile).

---

## FASE 1: Backend & Database (Minggu 1 - 4)
*Tujuan: Membuat server API yang bisa menerima, menyimpan, dan mengirim data.*

**Minggu 1: Persiapan Lingkungan Kerja & Database**
- [ ] Install Node.js dan Visual Studio Code di laptop.
- [ ] Buat akun MongoDB Atlas (gratis), buat cluster baru.
- [ ] Dapatkan *Connection String* (URL) dari MongoDB Atlas.
- [ ] Buat folder proyek baru (`silapor-backend`), buka di VS Code, jalankan `npm init -y`.
- [ ] Install library utama: `npm install express mongoose cors dotenv`.

**Minggu 2: Membuat Kerangka API & Otentikasi**
- [ ] Buat file `server.js` dan jalankan server Express sederhana.
- [ ] Hubungkan `server.js` dengan MongoDB Atlas menggunakan `mongoose`.
- [ ] Buat Schema/Model untuk `users` dan `reports`.
- [ ] Buat *endpoint* `POST /api/register` (menyimpan data user baru).
- [ ] Buat *endpoint* `POST /api/login` (mencocokkan NIM dan Password).

**Minggu 3: CRUD Laporan (Tanpa Foto)**
- [ ] Install aplikasi Postman di laptop (untuk testing API).
- [ ] Buat *endpoint* `POST /api/reports` (menyimpan data teks laporan ke database).
- [ ] Buat *endpoint* `GET /api/reports` (mengambil seluruh data laporan).
- [ ] Test semua *endpoint* di atas menggunakan Postman dan pastikan data masuk ke database MongoDB.

**Minggu 4: Menangani Upload Foto**
- [ ] Install library untuk file upload: `npm install multer`.
- [ ] Buat folder `public/uploads` di dalam proyek backend.
- [ ] Modifikasi rute `POST /api/reports` agar bisa menerima *file* gambar dari Postman dan menyimpannya di folder `uploads`, lalu menyimpan nama filenya di MongoDB.

---

## FASE 2: Frontend & UI Mobile (Minggu 5 - 8)
*Tujuan: Membuat tampilan layar aplikasi di HP.*

**Minggu 5: Setup React Native & Navigasi**
- [ ] Install aplikasi **Expo Go** di HP Android/iOS kamu.
- [ ] Buka terminal baru, buat proyek mobile: `npx create-expo-app silapor-mobile`.
- [ ] Install navigasi: `npm install @react-navigation/native @react-navigation/stack`.
- [ ] Buat struktur folder: `screens/` dan `components/`.
- [ ] Buat file kosong untuk layar: `LoginScreen.js`, `HomeScreen.js`, `FormReportScreen.js`.

**Minggu 6: Slicing UI (Membuat Tampilan) Bagian 1**
- [ ] Desain `LoginScreen.js` (Input NIM, Password, dan Tombol Login).
- [ ] Desain `HomeScreen.js` (Buat Header sederhana dan gunakan `FlatList` dengan data *dummy*/palsu untuk menampilkan daftar laporan).

**Minggu 7: Slicing UI (Membuat Tampilan) Bagian 2**
- [ ] Desain `FormReportScreen.js` (Input lokasi, deskripsi, dan dropdown kategori).
- [ ] Install pustaka kamera: `npx expo install expo-image-picker`.
- [ ] Tambahkan tombol "Pilih Foto" dan tampilkan foto yang dipilih di layar.

---

## FASE 3: Integrasi API & Mobile (Minggu 8 - 10)
*Tujuan: Menghubungkan HP (React Native) dengan Server (Express.js).*

**Minggu 8: Integrasi Otentikasi**
- [ ] Install axios: `npm install axios` di proyek mobile.
- [ ] Sambungkan tombol Login di mobile ke *endpoint* `POST /api/login`.
- [ ] Jika login sukses, pindahkan halaman ke `HomeScreen`. *(Opsional: simpan data user yang login menggunakan `AsyncStorage`)*.

**Minggu 9: Menampilkan Data Laporan (GET)**
- [ ] Sambungkan `HomeScreen` dengan *endpoint* `GET /api/reports`.
- [ ] Ganti data *dummy* di `FlatList` dengan data asli yang ditarik dari database.
- [ ] Tampilkan indikator *Loading* saat aplikasi sedang mengambil data.

**Minggu 10: Mengirim Laporan & Foto (POST)**
- [ ] Sambungkan tombol "Kirim" di `FormReportScreen` ke *endpoint* `POST /api/reports`.
- [ ] Pastikan pengiriman menggunakan format `FormData` agar teks dan foto bisa terkirim bersamaan.
- [ ] Tampilkan pesan (Alert) "Laporan Berhasil Dikirim" dan kembalikan *user* ke `HomeScreen`.

---

## FASE 4: Finishing, Testing & Persiapan Demo (Minggu 11 - 12)

**Minggu 11: Merapikan UI dan Bug Fixing**
- [ ] Perbaiki tata letak (margin, padding) dan beri warna yang rapi (hijau untuk status selesai, merah untuk menunggu).
- [ ] Coba jalankan aplikasi dari awal (Login -> Buat Laporan -> Lihat Daftar) untuk menemukan *error* atau aplikasi *crash*.

**Minggu 12: Dokumentasi & Persiapan Presentasi**
- [ ] Rekam layar (Screen Record) HP kamu saat menjalankan aplikasi dengan lancar.
- [ ] Susun presentasi akhir untuk dosen.
- [ ] Kumpulkan *source code* dan dokumentasi tugas akhir.