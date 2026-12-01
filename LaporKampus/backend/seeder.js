require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('./models/Category');
const connectDB = require('./config/db');

const initialCategories = [
  { nama_kategori: 'Elektronik & AC' },
  { nama_kategori: 'Kelistrikan & Lampu' },
  { nama_kategori: 'Perabotan (Meja / Kursi)' },
  { nama_kategori: 'Fasilitas Toilet / Sanitasi' },
  { nama_kategori: 'Pintu, Jendela & Plafon' },
  { nama_kategori: 'Proyektor & Sound System' },
  { nama_kategori: 'Kebersihan & Lingkungan' },
  { nama_kategori: 'Lain-lain' },
];

const User = require('./models/User');
const bcrypt = require('bcrypt');

const seedData = async () => {
  try {
    await connectDB();

    console.log('🌱 Menyiapkan data kategori awal...');
    for (const cat of initialCategories) {
      await Category.findOneAndUpdate(
        { nama_kategori: cat.nama_kategori },
        cat,
        { upsert: true, new: true }
      );
    }
    console.log('✅ Kategori siap!');

    console.log('👤 Menyiapkan akun Administrator default...');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);
    await User.findOneAndUpdate(
      { nim: 'admin' },
      {
        nim: 'admin',
        nama: 'Administrator Kampus',
        password: hashedPassword,
        role: 'admin',
      },
      { upsert: true, new: true }
    );
    console.log('✅ Akun Admin siap! (NIM: admin | Password: admin123)');

    process.exit(0);
  } catch (error) {
    console.error('❌ Gagal menjalankan seeder:', error.message);
    process.exit(1);
  }
};

seedData();
