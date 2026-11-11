const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const User = require('../models/User');

// Folder upload (sama dengan foto laporan)
const uploadDir = path.join(__dirname, '../public/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, 'avatar-' + uniqueSuffix + ext);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    if (extname && mimetype) return cb(null, true);
    cb(new Error('Hanya gambar yang diperbolehkan (jpg, jpeg, png, webp)!'));
  },
});

const toPublicUser = (user) => ({
  id: user._id,
  nim: user.nim,
  nama: user.nama,
  role: user.role || 'mahasiswa',
  fotoProfil: user.fotoProfil || null,
});

// GET /api/users/:id (Ambil profil terbaru)
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User tidak ditemukan' });
    res.json({ user: toPublicUser(user) });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Gagal memuat profil' });
  }
});

// Handler simpan foto profil
const handleUploadPhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'File foto wajib diunggah' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      fs.unlink(req.file.path, () => {});
      return res.status(404).json({ message: 'User tidak ditemukan' });
    }

    // Hapus foto lama agar tidak menumpuk
    if (user.fotoProfil) {
      const oldPath = path.join(uploadDir, user.fotoProfil);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    user.fotoProfil = req.file.filename;
    await user.save();

    res.json({ message: 'Foto profil diperbarui', user: toPublicUser(user) });
  } catch (error) {
    console.error('Update photo error:', error);
    res.status(500).json({ message: error.message || 'Gagal memperbarui foto profil' });
  }
};

const photoUploadMiddleware = (req, res, next) => {
  upload.single('foto')(req, res, (err) => {
    if (err) {
      console.error('Upload foto error:', err);
      return res.status(400).json({ message: err.message || 'Gagal memproses file gambar' });
    }
    next();
  });
};

// POST & PUT /api/users/:id/photo (Dukungan penuh untuk Android FormData)
router.post('/users/:id/photo', photoUploadMiddleware, handleUploadPhoto);
router.put('/users/:id/photo', photoUploadMiddleware, handleUploadPhoto);

module.exports = router;
