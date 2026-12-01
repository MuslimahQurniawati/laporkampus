// src/api/api.js
// Konfigurasi base URL dan fungsi-fungsi pemanggil API ke server Express

import axios from 'axios';

// Ganti IP jika berpindah jaringan WiFi (cek via 'ipconfig' di CMD)
export const BASE_URL = 'http://192.168.100.10:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000, // Timeout 15 detik
  headers: {
    'Content-Type': 'application/json',
  },
});

// ==============================
// AUTH
// ==============================

export const registerUser = (nim, nama, password) =>
  api.post('/register', { nim, nama, password });

export const loginUser = (nim, password) =>
  api.post('/login', { nim, password });

// ==============================
// CATEGORIES
// ==============================

export const getCategories = () => api.get('/categories');

// ==============================
// REPORTS
// ==============================

// Helper untuk mengunggah FormData menggunakan XMLHttpRequest bawaan React Native
// Menghindari bug "Unsupported FormDataPart implementation" pada expo/fetch di Expo SDK 58
const uploadFormData = (url, method, formData) => {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.timeout = 30000;

    xhr.onload = () => {
      let resData = null;
      try {
        resData = JSON.parse(xhr.responseText);
      } catch (e) {
        resData = { message: xhr.responseText };
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve({ data: resData });
      } else {
        const error = new Error(resData?.message || `Server error (${xhr.status})`);
        error.response = { status: xhr.status, data: resData };
        reject(error);
      }
    };

    xhr.onerror = () => {
      const error = new Error('Gagal terhubung ke server. Periksa jaringan backend.');
      reject(error);
    };

    xhr.ontimeout = () => {
      const error = new Error('Waktu pengunggahan habis (timeout 30 detik).');
      reject(error);
    };

    // Jangan set header Content-Type!
    // XMLHttpRequest React Native secara otomatis menyusun multipart/form-data beserta boundary.
    xhr.send(formData);
  });
};

export const createReport = (formData) =>
  uploadFormData(`${BASE_URL}/reports`, 'POST', formData);

export const getAllReports = (params = {}) => api.get('/reports', { params });

export const getReportsByUser = (userId) => api.get(`/reports/${userId}`);

export const getReportDetail = (reportId) => api.get(`/reports/detail/${reportId}`);

export const updateReportStatus = (reportId, status) =>
  api.put(`/reports/${reportId}/status`, { status });

export const deleteReport = (reportId) => api.delete(`/reports/${reportId}`);

// ==============================
// USER / PROFIL
// ==============================

export const getUserProfile = (userId) => api.get(`/users/${userId}`);

export const uploadProfilePhoto = (userId, formData) =>
  uploadFormData(`${BASE_URL}/users/${userId}/photo`, 'POST', formData);

// ==============================
// HELPER: URL foto
// ==============================

// Mengubah nama file foto menjadi URL lengkap yang bisa diakses
export const getPhotoUrl = (fotoUrl) => {
  if (!fotoUrl) return null;
  return `${BASE_URL.replace('/api', '')}/uploads/${fotoUrl}`;
};

export default api;
