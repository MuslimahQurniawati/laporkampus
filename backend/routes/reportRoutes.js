const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Report = require('../models/Report');

// Pastikan folder upload ada
const uploadDir = path.join(__dirname, '../public/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Konfigurasi Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, 'report-' + uniqueSuffix + ext);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Hanya gambar yang diperbolehkan (jpg, jpeg, png, webp)!'));
  },
});

// POST /api/reports (Kirim Laporan Baru)
router.post('/reports', upload.single('foto'), async (req, res) => {
  try {
    const { userId, kategori, lokasi_ruangan, deskripsi } = req.body;

    if (!userId || !kategori || !lokasi_ruangan || !deskripsi) {
      return res.status(400).json({ message: 'Semua field wajib diisi' });
    }

    const fotoUrl = req.file ? req.file.filename : null;

    const newReport = await Report.create({
      userId,
      kategori,
      lokasi_ruangan,
      deskripsi,
      fotoUrl,
      status: 'Menunggu',
    });

    res.status(201).json({
      message: 'Laporan berhasil dikirim!',
      report: newReport,
    });
  } catch (error) {
    console.error('Create report error:', error);
    res.status(500).json({ message: error.message || 'Gagal mengirim laporan' });
  }
});

// GET /api/reports (Semua Laporan untuk Admin)
router.get('/reports', async (req, res) => {
  try {
    const { status, kategori, search } = req.query;
    const filter = {};

    if (status && status !== 'Semua') {
      filter.status = status;
    }
    if (kategori && kategori !== 'Semua') {
      filter.kategori = kategori;
    }
    if (search) {
      filter.$or = [
        { lokasi_ruangan: { $regex: search, $options: 'i' } },
        { deskripsi: { $regex: search, $options: 'i' } },
      ];
    }

    const reports = await Report.find(filter)
      .populate('userId', 'nama nim')
      .sort({ createdAt: -1 });

    res.json(reports);
  } catch (error) {
    console.error('Get all reports error:', error);
    res.status(500).json({ message: 'Gagal memuat seluruh laporan' });
  }
});

// GET /api/reports/:userId (Riwayat Laporan User Tertentu)
router.get('/reports/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const reports = await Report.find({ userId }).sort({ createdAt: -1 });
    res.json(reports);
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({ message: 'Gagal memuat laporan' });
  }
});

// GET /api/reports/detail/:id (Detail Satu Laporan)
router.get('/reports/detail/:id', async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: 'Laporan tidak ditemukan' });
    }
    res.json(report);
  } catch (error) {
    console.error('Get report detail error:', error);
    res.status(500).json({ message: 'Gagal memuat detail laporan' });
  }
});

// PUT /api/reports/:id/status (Ubah Status Laporan)
router.put('/reports/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Menunggu', 'Diproses', 'Selesai'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Status tidak valid' });
    }

    const updatedReport = await Report.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!updatedReport) {
      return res.status(404).json({ message: 'Laporan tidak ditemukan' });
    }

    res.json({
      message: 'Status diperbarui',
      report: updatedReport,
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ message: 'Gagal memperbarui status' });
  }
});

// DELETE /api/reports/:id (Hapus Laporan - Khusus Admin)
router.delete('/reports/:id', async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: 'Laporan tidak ditemukan' });
    }

    // Hapus file gambar jika ada
    if (report.fotoUrl) {
      const filePath = path.join(uploadDir, report.fotoUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await Report.findByIdAndDelete(req.params.id);

    res.json({ message: 'Laporan berhasil dihapus' });
  } catch (error) {
    console.error('Delete report error:', error);
    res.status(500).json({ message: 'Gagal menghapus laporan' });
  }
});

module.exports = router;
