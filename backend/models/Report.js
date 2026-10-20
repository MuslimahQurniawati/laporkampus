const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    kategori: {
      type: String,
      required: true,
    },
    lokasi_ruangan: {
      type: String,
      required: true,
      trim: true,
    },
    deskripsi: {
      type: String,
      required: true,
      trim: true,
    },
    fotoUrl: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ['Menunggu', 'Diproses', 'Selesai'],
      default: 'Menunggu',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Report', reportSchema);
