# Cetak Biru Final: Aplikasi Pelaporan Kerusakan Fasilitas Kampus

## 1. Tumpukan Teknologi (Tech Stack) Super Ringan

* **Mobile Frontend:** React Native menggunakan **Expo** (Testing langsung di HP pakai aplikasi Expo Go, menghemat RAM laptop).

* **Backend API:** Node.js dengan framework **Express.js**.

* **Database:** **MongoDB Atlas** (Database NoSQL berbasis Cloud, gratis, dan tidak perlu diinstal di laptop).

* **Penyimpanan File:** Folder lokal di server Node.js (menggunakan library `multer`).

## 2. Struktur Database (MongoDB / NoSQL)

Karena MongoDB adalah NoSQL, data disimpan dalam bentuk "Dokumen" (mirip JSON), bukan tabel yang kaku.

### A. Collection: `users`

Menyimpan data akun mahasiswa.

```
{
  "_id": "64a1b2c3d...", // Dibuat otomatis oleh MongoDB
  "nim": "12345678",
  "nama": "Budi Santoso",
  "password": "$2b$10$hashedpassword..." // Menggunakan bcrypt
}

```

### B. Collection: `categories`

Menyimpan daftar kategori kerusakan untuk dropdown.

```
{
  "_id": "64a1b2c3e...",
  "nama_kategori": "Elektronik & AC"
}

```

### C. Collection: `reports`

Menyimpan data laporan kerusakan.

```
{
  "_id": "64a1b2c3f...",
  "userId": "64a1b2c3d...", // Relasi ke ID user
  "kategori": "Elektronik & AC", // Bisa langsung simpan teksnya agar praktis
  "lokasi_ruangan": "Gedung B, Ruang 205",
  "deskripsi": "AC bocor dan menetes ke meja",
  "fotoUrl": "167890_kabel.jpg", // Nama file yang tersimpan di server Express
  "status": "Menunggu", // Pilihan: Menunggu, Diproses, Selesai
  "createdAt": "2026-09-19T20:00:00.000Z"
}

```

## 3. Spesifikasi API (Express.js)

Ini adalah format data yang akan dikirim antara HP (React Native) dan Server (Express.js).

### A. Otentikasi

* **1. Register (`POST /api/register`)**

  * *Kirim JSON:* `nim`, `nama`, `password`.

  * *Respons:* `{"message": "Registrasi berhasil"}`

* **2. Login (`POST /api/login`)**

  * *Kirim JSON:* `nim`, `password`.

  * *Respons:* `{"message": "Login sukses", "user": {"id": "...", "nama": "Budi"}}`

### B. Master Data

* **3. Ambil Kategori (`GET /api/categories`)**

  * *Respons:* Array JSON berisi daftar kategori.

### C. Transaksi Laporan (CRUD)

* **4. Kirim Laporan (`POST /api/reports`)**

  * *Format:* `multipart/form-data` (Karena kirim file).

  * *Kirim Form:* `userId`, `kategori`, `lokasi_ruangan`, `deskripsi`, `foto` (File).

  * *Respons:* `{"message": "Laporan berhasil dikirim!"}`

* **5. Riwayat Laporan User (`GET /api/reports/:userId`)**

  * *Respons:* Array JSON berisi riwayat laporan milik user tersebut.

* **6. Ubah Status Laporan (`PUT /api/reports/:id/status`)** -> *Nilai Tambah untuk Dosen*

  * *Kirim JSON:* `{"status": "Selesai"}`

  * *Respons:* `{"message": "Status diperbarui"}`

## 4. Rancangan Layar (UI) React Native

Kamu hanya butuh 4 layar utama:

1. **Login/Register Screen:** Form input standar.

2. **Home (Dashboard) Screen:**

   * Sapaan "Halo, Budi".

   * Daftar kartu (Card) laporan menggunakan `FlatList`.

   * Tombol *Floating Action Button* (FAB) bentuk (+) untuk menambah laporan.

3. **Form Laporan Screen:**

   * *Dropdown/Picker* untuk Kategori.

   * Input lokasi dan deskripsi.

   * **Tombol Ambil Foto** (Menggunakan `expo-image-picker`). Menampilkan gambar yang dipilih sebelum dikirim.

   * Tombol "Kirim".

4. **Detail Laporan Screen:** Menampilkan foto dalam ukuran penuh, deskripsi lengkap, dan *Badge* warna status (Merah: Menunggu, Kuning: Diproses, Hijau: Selesai).

## 5. Peta Jalan Pengerjaan (Roadmap Ringan)

Kerjakan urut dari nomor 1 agar tidak pusing:

1. **Siapkan Database:** Buat akun di *MongoDB Atlas* (Gratis), buat cluster, dan dapatkan *Connection String* (URL untuk koneksi).

2. **Buat Server API (Backend):** Buka VS Code, inisialisasi Express.js, hubungkan ke MongoDB pakai `mongoose`.

3. **Buat Endpoint Sederhana:** Buat Register, Login, dan GET Kategori (tanpa foto dulu). Test menggunakan aplikasi "Postman".

4. **Fitur Upload Foto (Backend):** Tambahkan `multer` di Express.js untuk menerima file dan menyimpannya di folder `public/uploads`.

5. **Inisialisasi Mobile:** Buat project React Native pakai `npx create-expo-app`. Install *Expo Go* di HP.

6. **Buat UI & Sambungkan:** Buat layar, lalu gunakan perintah `fetch` atau `axios` di React Native untuk "menembak" API Express.js yang sudah jalan.