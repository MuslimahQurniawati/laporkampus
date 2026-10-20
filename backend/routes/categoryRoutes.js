const express = require('express');
const router = express.Router();
const Category = require('../models/Category');

// GET /api/categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await Category.find().sort({ nama_kategori: 1 });
    res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Gagal mengambil data kategori' });
  }
});

module.exports = router;
