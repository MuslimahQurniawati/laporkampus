const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const User = require('../models/User');

// POST /api/register
router.post('/register', async (req, res) => {
  try {
    const { nim, nama, password } = req.body;

    if (!nim || !nama || !password) {
      return res.status(400).json({ message: 'NIM, Nama, dan Password wajib diisi' });
    }

    const existingUser = await User.findOne({ nim: nim.trim() });
    if (existingUser) {
      return res.status(400).json({ message: 'NIM sudah terdaftar' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      nim: nim.trim(),
      nama: nama.trim(),
      password: hashedPassword,
    });

    res.status(201).json({
      message: 'Registrasi berhasil',
      user: {
        id: newUser._id,
        nim: newUser.nim,
        nama: newUser.nama,
        role: newUser.role || 'mahasiswa',
        fotoProfil: newUser.fotoProfil || null,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
});

// POST /api/login
router.post('/login', async (req, res) => {
  try {
    const { nim, password } = req.body;

    if (!nim || !password) {
      return res.status(400).json({ message: 'NIM dan Password wajib diisi' });
    }

    const user = await User.findOne({ nim: nim.trim() });
    if (!user) {
      return res.status(400).json({ message: 'NIM atau Password salah' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'NIM atau Password salah' });
    }

    res.json({
      message: 'Login sukses',
      user: {
        id: user._id,
        nim: user.nim,
        nama: user.nama,
        role: user.role || 'mahasiswa',
        fotoProfil: user.fotoProfil || null,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
});

module.exports = router;
