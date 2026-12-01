// src/context/AuthContext.js
// Context global untuk menyimpan state user yang sedang login
// Menggunakan AsyncStorage agar session tetap ada walau app ditutup

import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Buat Context
const AuthContext = createContext(null);

// Provider — bungkus seluruh aplikasi dengan ini
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // { id, nim, nama }
  const [isLoading, setIsLoading] = useState(true); // Cek session saat app buka

  // Saat app pertama dibuka, cek apakah ada session tersimpan
  useEffect(() => {
    const checkSession = async () => {
      try {
        const savedUser = await AsyncStorage.getItem('user');
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }
      } catch (error) {
        console.error('Error membaca session:', error);
      } finally {
        setIsLoading(false);
      }
    };
    checkSession();
  }, []);

  // Fungsi login: simpan data user ke state dan AsyncStorage
  const login = async (userData) => {
    try {
      await AsyncStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    } catch (error) {
      console.error('Error menyimpan session:', error);
    }
  };

  // Fungsi updateUser: gabungkan data baru (mis. fotoProfil) dan simpan ke AsyncStorage
  const updateUser = async (partial) => {
    try {
      const merged = { ...(user || {}), ...partial };
      await AsyncStorage.setItem('user', JSON.stringify(merged));
      setUser(merged);
    } catch (error) {
      console.error('Error memperbarui session:', error);
    }
  };

  // Fungsi logout: hapus data dari state dan AsyncStorage
  const logout = async () => {
    try {
      await AsyncStorage.removeItem('user');
      setUser(null);
    } catch (error) {
      console.error('Error menghapus session:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook untuk kemudahan akses context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return context;
};
