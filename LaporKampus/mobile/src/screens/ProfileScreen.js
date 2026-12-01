// src/screens/ProfileScreen.js
// Desain UI diadopsi dari Stitch: 7. Profil Pengguna (Mahasiswa)

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Switch,
  Alert,
  StatusBar,
  Platform,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';
import { getReportsByUser, getUserProfile, uploadProfilePhoto, getPhotoUrl } from '../api/api';
import BottomTabBar from '../components/BottomTabBar';

const DEFAULT_AVATAR =
  'https://lh3.googleusercontent.com/aida/AEtjO1U6imba4r4DNI6QtLl0kfgf4PHKZiSDRUMAJDQU1v1rIgsXwAGQqBI430ClGsCTIlIQxwM3Vm6ZczGHeGmTlO4p5FR3lYMNiQrT2U8n0COywv4mU1HBHiwkrSj20ChqaLvnuDNekWWznpKiM6HvzhbuWVVCjDvrkLieJ2HX5QUf4Tam2h-VA9MfezKeL6nF9YJnTwcPFKGk9ajRcRZkhrFRaAfbiZlhfnbRlW9hjKt9xS363sPqiZ3oM5M';

const ProfileScreen = ({ navigation }) => {
  const { user, logout, updateUser } = useAuth();
  const [localPreview, setLocalPreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [reportsCount, setReportsCount] = useState({ total: 0, selesai: 0 });
  const [notifEnabled, setNotifEnabled] = useState(true);

  const userId = user?.id || user?._id;
  const profileImage =
    localPreview || (user?.fotoProfil ? getPhotoUrl(user.fotoProfil) : DEFAULT_AVATAR);

  // Sinkronkan foto profil terbaru dari server
  useEffect(() => {
    const syncProfile = async () => {
      if (!userId) return;
      try {
        const res = await getUserProfile(userId);
        const serverFoto = res.data?.user?.fotoProfil || null;
        if (serverFoto !== (user?.fotoProfil || null)) {
          await updateUser({ fotoProfil: serverFoto });
        }
      } catch (err) {
        console.error('Error sync profile:', err);
      }
    };
    syncProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // Ambil jumlah laporan milik user
  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (userId) {
          const res = await getReportsByUser(userId);
          const data = res.data || [];
          setReportsCount({
            total: data.length,
            selesai: data.filter((r) => r.status === 'Selesai').length,
          });
        }
      } catch (err) {
        console.error('Error fetching profile stats:', err);
      }
    };
    fetchStats();
  }, [userId]);

  // Ganti Foto Profil (upload ke server agar tersimpan permanen)
  const handlePickAvatar = async () => {
    if (isUploading) return;
    if (!userId) {
      Alert.alert('Perhatian', 'Sesi login tidak valid. Silakan masuk kembali.');
      return;
    }

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Izin Ditolak', 'Aplikasi memerlukan izin untuk mengakses galeri');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) return;

    const asset = result.assets[0];
    const imageUri = asset.uri;
    const uriParts = imageUri.split('.');
    const fileType = uriParts[uriParts.length - 1] || 'jpg';
    const filename = imageUri.split('/').pop() || `avatar.${fileType}`;

    const formData = new FormData();
    formData.append('foto', {
      uri: Platform.OS === 'android' ? imageUri : imageUri.replace('file://', ''),
      name: filename,
      type: `image/${fileType === 'jpg' ? 'jpeg' : fileType}`,
    });

    setLocalPreview(imageUri);
    setIsUploading(true);
    try {
      const res = await uploadProfilePhoto(userId, formData);
      await updateUser({ fotoProfil: res.data?.user?.fotoProfil || null });
      setLocalPreview(null);
      Alert.alert('Berhasil', 'Foto profil berhasil disimpan.');
    } catch (err) {
      console.error('Upload foto profil error:', err);
      setLocalPreview(null);
      Alert.alert(
        'Gagal',
        err.response?.data?.message || err.message || 'Foto profil gagal disimpan. Periksa koneksi ke server.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  // Konfirmasi Logout
  const handleLogout = () => {
    Alert.alert('Keluar Akun?', 'Anda harus login kembali untuk memantau status tiket laporan Anda.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Ya, Keluar', style: 'destructive', onPress: logout },
    ]);
  };

  const civilPoints = reportsCount.total * 50;
  const targetPoints = 250;
  const progressRatio = Math.min(civilPoints / targetPoints, 1);

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#F7F9FB" barStyle="dark-content" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Summary Card */}
        <View style={styles.profileCard}>
          <View style={styles.ambientGlow} />

          <View style={styles.profileCenter}>
            {/* Avatar with Camera Trigger Button */}
            <View style={styles.avatarWrapper}>
              <View style={styles.avatarCircle}>
                <Image
                  source={{ uri: profileImage }}
                  style={styles.avatarImg}
                  resizeMode="cover"
                />
              </View>
              <TouchableOpacity
                style={[styles.cameraBtn, isUploading && { opacity: 0.6 }]}
                onPress={handlePickAvatar}
                activeOpacity={0.85}
                disabled={isUploading}
              >
                {isUploading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.cameraBtnText}>📷</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Name & Verified Badge */}
            <View style={styles.nameRow}>
              <Text style={styles.userName}>{user?.nama || 'Budi Santoso'}</Text>
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedIcon}>✓</Text>
              </View>
            </View>

            {/* Role Status Pill */}
            <View style={styles.rolePill}>
              <View style={styles.roleDot} />
              <Text style={styles.roleText}>
                {user?.role === 'admin' ? 'Administrator Kampus' : 'Mahasiswa Aktif'}
              </Text>
            </View>

            {/* NIM */}
            <Text style={styles.nimText}>NIM {user?.nim || '12345678'}</Text>
          </View>
        </View>

        {/* Contribution & Stats Bento Card */}
        <View style={styles.statsCard}>
          <View style={styles.statsCardHeader}>
            <View style={styles.statsTitleRow}>
              <Text style={styles.starIcon}>⭐</Text>
              <Text style={styles.statsTitle}>Kontribusi Sarpras</Text>
            </View>
            <View style={styles.contributorBadge}>
              <Text style={styles.contributorBadgeText}>Warga Kampus Peduli</Text>
            </View>
          </View>

          {/* 3 Columns Grid */}
          <View style={styles.gridRow}>
            {/* Dilaporkan */}
            <View style={styles.gridBox}>
              <Text style={[styles.gridNum, { color: '#00236F' }]}>{reportsCount.total}</Text>
              <Text style={styles.gridLabel}>Dilaporkan</Text>
            </View>

            {/* Terselesaikan */}
            <View style={styles.gridBox}>
              <View style={styles.gridNumWithIcon}>
                <Text style={[styles.gridNum, { color: '#004942' }]}>{reportsCount.selesai}</Text>
                <Text style={styles.greenCheck}>✓</Text>
              </View>
              <Text style={styles.gridLabel}>Terselesaikan</Text>
            </View>

            {/* Poin Sipil */}
            <View style={styles.gridBox}>
              <Text style={[styles.gridNum, { color: '#0051D5' }]}>{civilPoints}</Text>
              <Text style={styles.gridLabel}>Poin Sipil</Text>
            </View>
          </View>

          {/* Micro Civic Progress Level */}
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressTitle}>Menuju Status "Duta Fasilitas"</Text>
              <Text style={styles.progressScore}>
                {civilPoints} / {targetPoints} XP
              </Text>
            </View>
            <View style={styles.progressBarTrack}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${Math.round(progressRatio * 100)}%` },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Section: Preferensi & Notifikasi */}
        <View style={styles.sectionWrapper}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionHeaderIcon}>⚙️</Text>
            <Text style={styles.sectionHeaderText}>PREFERENSI & NOTIFIKASI</Text>
          </View>

          <View style={styles.cardSettings}>
            {/* Toggle Notifikasi Tiket */}
            <View style={styles.settingRow}>
              <View style={styles.settingIconCircle}>
                <Text style={styles.settingIcon}>🔔</Text>
              </View>
              <View style={styles.settingTextGroup}>
                <Text style={styles.settingTitle}>Notifikasi Tiket</Text>
                <Text style={styles.settingSub}>Pembaruan status laporan berkala</Text>
              </View>
              <Switch
                value={notifEnabled}
                onValueChange={setNotifEnabled}
                trackColor={{ false: '#ECEEF0', true: '#316BF3' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.divider} />

            {/* Tema Tampilan */}
            <TouchableOpacity
              style={styles.settingRow}
              onPress={() =>
                Alert.alert('Tema Tampilan', 'Tema saat ini adalah Terang (Default Sistem Kampus)')
              }
              activeOpacity={0.7}
            >
              <View style={styles.settingIconCircle}>
                <Text style={styles.settingIcon}>☀️</Text>
              </View>
              <View style={styles.settingTextGroup}>
                <Text style={styles.settingTitle}>Tema Tampilan</Text>
                <Text style={styles.settingSub}>Terang (Default Sistem)</Text>
              </View>
              <Text style={styles.chevronArrow}>›</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Section: Pusat Bantuan & Kontak IT */}
        <View style={styles.sectionWrapper}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionHeaderIcon}>ℹ️</Text>
            <Text style={styles.sectionHeaderText}>BANTUAN & LEGAL</Text>
          </View>

          <View style={styles.cardSettings}>
            <TouchableOpacity
              style={styles.settingRow}
              onPress={() =>
                Alert.alert(
                  'Pusat Bantuan IT',
                  'Lokasi: Gedung Rektorat Lantai 2\nTelepon: ext. 104\nEmail: sarpras@kampus.ac.id'
                )
              }
              activeOpacity={0.7}
            >
              <View style={styles.settingIconCircle}>
                <Text style={styles.settingIcon}>🏢</Text>
              </View>
              <View style={styles.settingTextGroup}>
                <Text style={styles.settingTitle}>Helpdesk Sarana Prasarana</Text>
                <Text style={styles.settingSub}>Gedung Rektorat Lt. 2 • ext. 104</Text>
              </View>
              <Text style={styles.chevronArrow}>›</Text>
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.settingRow}
              onPress={() =>
                Alert.alert(
                  'Kebijakan Privasi',
                  'LaporKampus menjaga kerahasiaan data mahasiswa sesuai ketentuan regulasi kampus terpadu.'
                )
              }
              activeOpacity={0.7}
            >
              <View style={styles.settingIconCircle}>
                <Text style={styles.settingIcon}>🔒</Text>
              </View>
              <View style={styles.settingTextGroup}>
                <Text style={styles.settingTitle}>Kebijakan Privasi & Ketentuan</Text>
                <Text style={styles.settingSub}>Enkripsi & otentikasi resmi</Text>
              </View>
              <Text style={styles.chevronArrow}>›</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Tombol Keluar dari Akun */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.88}
        >
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={styles.logoutButtonText}>Keluar dari Akun</Text>
        </TouchableOpacity>

        {/* App Version Info Footer */}
        <View style={styles.footerVersion}>
          <Text style={styles.versionText}>LaporKampus v1.2.0 (Build 2026.09)</Text>
          <Text style={styles.versionSub}>Sistem Aspirasi & Fasilitas Terpadu Mahasiswa</Text>
        </View>
      </ScrollView>

      {/* Stitch Bottom Tab Bar */}
      <BottomTabBar activeTab="profil" navigation={navigation} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FB',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 88,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 24,
    shadowColor: '#00236F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
    marginBottom: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  ambientGlow: {
    position: 'absolute',
    right: -24,
    top: -24,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(0, 81, 213, 0.08)',
  },
  profileCenter: {
    alignItems: 'center',
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 14,
  },
  avatarCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    padding: 3,
    backgroundColor: '#F2F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: 45,
  },
  cameraBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#0051D5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#0051D5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  cameraBtnText: {
    fontSize: 14,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#191C1E',
  },
  verifiedBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#0051D5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  verifiedIcon: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 81, 213, 0.08)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    gap: 6,
    marginBottom: 6,
  },
  roleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#0051D5',
  },
  roleText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0051D5',
  },
  nimText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
  },
  statsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    shadowColor: '#00236F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
    marginBottom: 16,
  },
  statsCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  statsTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  starIcon: {
    fontSize: 16,
  },
  statsTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#191C1E',
  },
  contributorBadge: {
    backgroundColor: 'rgba(0, 73, 66, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  contributorBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#004942',
  },
  gridRow: {
    flexDirection: 'row',
    gap: 8,
  },
  gridBox: {
    flex: 1,
    backgroundColor: '#F2F4F6',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridNum: {
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 26,
  },
  gridNumWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  greenCheck: {
    color: '#16A34A',
    fontSize: 14,
    fontWeight: '800',
  },
  gridLabel: {
    fontSize: 11,
    color: '#757682',
    marginTop: 2,
    fontWeight: '600',
  },
  progressSection: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  progressTitle: {
    fontSize: 11.5,
    color: '#444651',
  },
  progressScore: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0051D5',
  },
  progressBarTrack: {
    height: 7,
    backgroundColor: '#E6E8EA',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#0051D5',
    borderRadius: 4,
  },
  sectionWrapper: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
    paddingLeft: 4,
  },
  sectionHeaderIcon: {
    fontSize: 13,
  },
  sectionHeaderText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#757682',
    letterSpacing: 0.8,
  },
  cardSettings: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 4,
    paddingHorizontal: 16,
    shadowColor: '#00236F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  settingIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F2F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingIcon: {
    fontSize: 16,
  },
  settingTextGroup: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#191C1E',
  },
  settingSub: {
    fontSize: 11.5,
    color: '#757682',
    marginTop: 1,
  },
  chevronArrow: {
    fontSize: 20,
    color: '#757682',
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  logoutButton: {
    flexDirection: 'row',
    backgroundColor: '#FEE2E2',
    borderRadius: 14,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    marginBottom: 16,
  },
  logoutIcon: {
    fontSize: 16,
  },
  logoutButtonText: {
    color: '#BA1A1A',
    fontSize: 14,
    fontWeight: '700',
  },
  footerVersion: {
    alignItems: 'center',
    gap: 2,
    paddingBottom: 10,
  },
  versionText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#757682',
  },
  versionSub: {
    fontSize: 10,
    color: '#94A3B8',
  },
});

export default ProfileScreen;
