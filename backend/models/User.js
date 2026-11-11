const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    nim: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    nama: {
      type: String,
      required: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['mahasiswa', 'admin'],
      default: 'mahasiswa',
    },
    fotoProfil: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('User', userSchema);
