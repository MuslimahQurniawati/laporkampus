// src/screens/AdminDashboardScreen.js
// Panel Admin: memantau, memfilter, dan mengubah status seluruh laporan mahasiswa
// Gaya UI diselaraskan dengan panel mahasiswa (HomeScreen - Stitch 2. Beranda Dashboard)

import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
  StatusBar,
  ScrollView,
  Image,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { getAllReports, updateReportStatus, deleteReport, getPhotoUrl } from '../api/api';

const LOGO_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuA0ih-SV7O_ay7GRwrdc7PaHdU5h2bl-zhrlCk0AqgwfWeiiKyE2b9OWUG6NTsMMhx0o2Zh4BerORxxYGShmcSFZj35NRlYgg2TotkYZmLyYH_5a-EDRNQ8ZjtpH65wn3dG_5DKLwTJY52hQes8S2iDWn13_2WI5r7qk9Xi8haarFQG1CQAgwkOWo8Y4esUQhAfQ8hMWw_h6X5YNNQD1HtHzM_a9uCU-kbA_UXQLK8mnjrLeuEAfi2z';

const STATUS_FILTERS = [
  { key: 'Semua', icon: 'apps' },
  { key: 'Menunggu', icon: 'hourglass-empty' },
  { key: 'Diproses', icon: 'engineering' },
  { key: 'Selesai', icon: 'check-circle' },
];

const AdminDashboardScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  // Ambil semua laporan dari server
  const fetchAllReports = async (showRefresh = false) => {
    if (showRefresh) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const response = await getAllReports();
      setReports(response.data);
    } catch (error) {
      console.error('Fetch all reports error:', error);
      Alert.alert('Error', 'Gagal memuat daftar laporan mahasiswa.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchAllReports();
    }, [])
  );

  // Filter dan pencarian
  const filteredReports = useMemo(() => {
    let result = [...reports];

    if (activeFilter !== 'Semua') {
      result = result.filter((item) => item.status === activeFilter);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter((item) => {
        const fields = [
          item.userId?.nama,
          item.userId?.nim,
          item.lokasi_ruangan,
          item.deskripsi,
          item.kategori,
        ];
        return fields.some((f) => (f || '').toLowerCase().includes(query));
      });
    }

    return result;
  }, [reports, activeFilter, searchQuery]);

  // Statistik
  const stats = useMemo(
    () => ({
      total: reports.length,
      menunggu: reports.filter((r) => r.status === 'Menunggu').length,
      diproses: reports.filter((r) => r.status === 'Diproses').length,
      selesai: reports.filter((r) => r.status === 'Selesai').length,
    }),
    [reports]
  );

  const updateStatus = async (reportId, newStatus) => {
    try {
      await updateReportStatus(reportId, newStatus);
      setReports((prev) =>
        prev.map((r) => (r._id === reportId ? { ...r, status: newStatus } : r))
      );
      Alert.alert('Sukses', `Status berhasil diperbarui menjadi ${newStatus}`);
    } catch (err) {
      Alert.alert('Gagal', 'Tidak dapat mengubah status');
    }
  };

  // Ubah status cepat dari kartu
  const handleQuickStatusChange = (reportId) => {
    Alert.alert('Ubah Status Penanganan', 'Pilih status baru untuk laporan ini:', [
      { text: '🔴 Menunggu', onPress: () => updateStatus(reportId, 'Menunggu') },
      { text: '🟡 Diproses', onPress: () => updateStatus(reportId, 'Diproses') },
      { text: '🟢 Selesai', onPress: () => updateStatus(reportId, 'Selesai') },
      { text: 'Batal', style: 'cancel' },
    ]);
  };

  // Hapus laporan
  const handleDeleteReport = (reportId) => {
    Alert.alert(
      'Hapus Laporan',
      'Apakah Anda yakin ingin menghapus laporan ini secara permanen?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteReport(reportId);
              setReports((prev) => prev.filter((r) => r._id !== reportId));
              Alert.alert('Sukses', 'Laporan berhasil dihapus');
            } catch (err) {
              Alert.alert('Gagal', 'Gagal menghapus laporan');
            }
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert('Konfirmasi Keluar', 'Keluar dari sesi Administrator?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: logout },
    ]);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    if (date.toDateString() === now.toDateString()) {
      const timeStr = date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      return `Hari ini, ${timeStr}`;
    }
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const renderStatusBadge = (status) => {
    switch (status) {
      case 'Diproses':
        return (
          <View style={[styles.statusPill, styles.statusDiproses]}>
            <View style={[styles.statusDot, { backgroundColor: '#D97706' }]} />
            <Text style={[styles.statusText, { color: '#B45309' }]}>Diproses</Text>
          </View>
        );
      case 'Selesai':
        return (
          <View style={[styles.statusPill, styles.statusSelesai]}>
            <Text style={[styles.statusIcon, { color: '#16A34A' }]}>✓</Text>
            <Text style={[styles.statusText, { color: '#15803D' }]}>Selesai</Text>
          </View>
        );
      default:
        return (
          <View style={[styles.statusPill, styles.statusMenunggu]}>
            <View style={[styles.statusDot, { backgroundColor: '#DC2626' }]} />
            <Text style={[styles.statusText, { color: '#B91C1C' }]}>Menunggu</Text>
          </View>
        );
    }
  };

  const renderHeader = () => (
    <View style={styles.headerWrapper}>
      {/* Hero Card Admin */}
      <View style={styles.heroCard}>
        <View style={styles.glowDecor} />

        <View style={styles.heroTopRow}>
          <View style={styles.nimPill}>
            <View style={styles.cyanDot} />
            <Text style={styles.nimPillText}>
              ID {user?.nim || 'admin'} • Administrator
            </Text>
          </View>
          <View style={styles.semesterBadge}>
            <Text style={styles.semesterBadgeText}>Sarpras</Text>
          </View>
        </View>

        <Text style={styles.greetingTitle}>Halo, {user?.nama || 'Admin'} 🛡️</Text>
        <Text style={styles.greetingSubtitle}>
          Pantau, verifikasi, dan perbarui status seluruh laporan kerusakan fasilitas kampus.
        </Text>
      </View>

      {/* Bento Statistik */}
      <View style={styles.bentoSection}>
        <View style={[styles.bentoBox, styles.bentoTotal]}>
          <Text style={[styles.bentoNumber, { color: '#00236F' }]}>{stats.total}</Text>
          <Text style={styles.bentoLabel}>Total</Text>
        </View>

        <View style={[styles.bentoBox, styles.bentoMenunggu]}>
          <View style={styles.bentoNumRow}>
            <View style={[styles.pulseDot, { backgroundColor: '#DC2626' }]} />
            <Text style={[styles.bentoNumber, { color: '#BA1A1A' }]}>{stats.menunggu}</Text>
          </View>
          <Text style={[styles.bentoLabel, { color: '#93000A', fontWeight: '700' }]}>
            Menunggu
          </Text>
        </View>

        <View style={[styles.bentoBox, styles.bentoDiproses]}>
          <View style={styles.bentoNumRow}>
            <Text style={styles.bentoMiniIcon}>🟡</Text>
            <Text style={[styles.bentoNumber, { color: '#D97706' }]}>{stats.diproses}</Text>
          </View>
          <Text style={[styles.bentoLabel, { color: '#92400E', fontWeight: '700' }]}>
            Diproses
          </Text>
        </View>

        <View style={[styles.bentoBox, styles.bentoSelesai]}>
          <View style={styles.bentoNumRow}>
            <Text style={styles.bentoMiniIcon}>🟢</Text>
            <Text style={[styles.bentoNumber, { color: '#16A34A' }]}>{stats.selesai}</Text>
          </View>
          <Text style={[styles.bentoLabel, { color: '#166534', fontWeight: '700' }]}>
            Selesai
          </Text>
        </View>
      </View>

      {/* Pencarian */}
      <View style={styles.searchBar}>
        <MaterialIcons name="search" size={20} color="#757682" />
        <TextInput
          style={styles.searchInput}
          placeholder="Cari lokasi, pelapor, NIM, atau deskripsi..."
          placeholderTextColor="#94A3B8"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <MaterialIcons name="close" size={18} color="#757682" />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Status */}
      <View style={styles.categorySection}>
        <View style={styles.categoryHeaderRow}>
          <Text style={styles.categorySectionTitle}>Status Penanganan</Text>
          <Text style={styles.categoryHintText}>Geser filter</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {STATUS_FILTERS.map((f) => {
            const isSelected = activeFilter === f.key;
            return (
              <TouchableOpacity
                key={f.key}
                style={[styles.categoryPill, isSelected && styles.categoryPillActive]}
                onPress={() => setActiveFilter(f.key)}
                activeOpacity={0.8}
              >
                <MaterialIcons
                  name={f.icon}
                  size={15}
                  color={isSelected ? '#FFFFFF' : '#444651'}
                />
                <Text
                  style={[styles.categoryPillText, isSelected && styles.categoryPillTextActive]}
                >
                  {f.key}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Section Header */}
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionTitleGroup}>
          <Text style={styles.sectionTitle}>Semua Laporan Masuk</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>{filteredReports.length}</Text>
          </View>
        </View>
        {(activeFilter !== 'Semua' || searchQuery.length > 0) && (
          <TouchableOpacity
            onPress={() => {
              setActiveFilter('Semua');
              setSearchQuery('');
            }}
          >
            <Text style={styles.resetFilterText}>Reset Filter</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderReportItem = ({ item }) => {
    const photoUrl = getPhotoUrl(item.fotoUrl);
    const studentName = item.userId?.nama || 'Mahasiswa';
    const studentNim = item.userId?.nim || '-';
    const ticketId = item._id ? `LP-${item._id.slice(-4).toUpperCase()}` : 'LP-XXXX';

    return (
      <View style={styles.card}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation.navigate('DetailLaporan', { report: item })}
        >
          {/* Top: Kategori + Tanggal + Status */}
          <View style={styles.topRow}>
            <View style={styles.categoryDateRow}>
              <View style={styles.categoryChip}>
                <Text style={styles.categoryChipText} numberOfLines={1}>
                  {item.kategori}
                </Text>
              </View>
              <Text style={styles.bulletSeparator}>•</Text>
              <Text style={styles.dateText}>{formatDate(item.createdAt)}</Text>
            </View>
            {renderStatusBadge(item.status)}
          </View>

          {/* Body: Foto + Info */}
          <View style={styles.bodyRow}>
            {photoUrl ? (
              <Image source={{ uri: photoUrl }} style={styles.thumbnail} resizeMode="cover" />
            ) : (
              <View style={styles.noThumbnail}>
                <Text style={styles.noThumbnailText}>📷</Text>
              </View>
            )}

            <View style={styles.infoContainer}>
              <View style={styles.reporterRow}>
                <MaterialIcons name="account-circle" size={15} color="#00236F" />
                <Text style={styles.reporterText} numberOfLines={1}>
                  {studentName} <Text style={styles.reporterNim}>• {studentNim}</Text>
                </Text>
              </View>
              <Text style={styles.descText} numberOfLines={2}>
                {item.deskripsi}
              </Text>
              <View style={styles.locationRow}>
                <Text style={styles.locationPin}>📍</Text>
                <Text style={styles.locationText} numberOfLines={1}>
                  {item.lokasi_ruangan}
                </Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>

        {/* Footer: Nomor Laporan + Aksi Admin */}
        <View style={styles.footerRow}>
          <View style={styles.ticketRow}>
            <View style={styles.ticketDot} />
            <Text style={styles.ticketText}>{ticketId}</Text>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.actionStatusBtn}
              onPress={() => handleQuickStatusChange(item._id)}
              activeOpacity={0.8}
            >
              <MaterialIcons name="tune" size={14} color="#0051D5" />
              <Text style={styles.actionStatusText}>Status</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionDeleteBtn}
              onPress={() => handleDeleteReport(item._id)}
              activeOpacity={0.8}
            >
              <MaterialIcons name="delete-outline" size={16} color="#BA1A1A" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.ctaRow}
              onPress={() => navigation.navigate('DetailLaporan', { report: item })}
            >
              <Text style={styles.ctaText}>Detail</Text>
              <Text style={styles.ctaArrow}>→</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const renderFooter = () => (
    <View style={styles.footerWrapper}>
      <View style={styles.stewardshipCard}>
        <View style={styles.stewardshipIconCircle}>
          <Text style={styles.stewardshipIcon}>🛠️</Text>
        </View>
        <View style={styles.stewardshipContent}>
          <Text style={styles.stewardshipTitle}>Respon Cepat, Kampus Nyaman</Text>
          <Text style={styles.stewardshipDesc}>
            Perbarui status laporan secara berkala agar mahasiswa dapat memantau progres perbaikan
            fasilitas dengan transparan.
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />

      {/* Top Navbar */}
      <View style={[styles.navbar, { paddingTop: insets.top + 14 }]}>
        <View style={styles.brandRow}>
          <Image
            source={{ uri: LOGO_URL }}
            defaultSource={require('../../assets/icon.png')}
            style={styles.navLogo}
            resizeMode="contain"
          />
          <View>
            <Text style={styles.brandSubtitle}>LAPORKAMPUS ADMIN</Text>
            <Text style={styles.brandTitle}>Panel Admin</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.profileBtn} onPress={handleLogout} activeOpacity={0.8}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {user?.nama ? user.nama.charAt(0).toUpperCase() : 'A'}
            </Text>
          </View>
          <Text style={styles.logoutLabel}>Keluar</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0051D5" />
          <Text style={styles.loadingText}>Memuat panel admin...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredReports}
          keyExtractor={(item) => item._id}
          renderItem={renderReportItem}
          ListHeaderComponent={renderHeader()}
          ListFooterComponent={filteredReports.length > 0 ? renderFooter : null}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>📭</Text>
              <Text style={styles.emptyTitle}>Tidak ada laporan ditemukan</Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery
                  ? `Tidak ada hasil pencarian untuk "${searchQuery}"`
                  : `Belum ada laporan dengan status "${activeFilter}"`}
              </Text>
            </View>
          }
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: Math.max(insets.bottom, 16) + 24 },
          ]}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => fetchAllReports(true)}
              colors={['#0051D5']}
              tintColor="#0051D5"
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FB',
  },
  /* Navbar */
  navbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#ECEEF0',
    shadowColor: '#00236F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 3,
    zIndex: 10,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  navLogo: {
    width: 34,
    height: 34,
  },
  brandSubtitle: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0051D5',
    letterSpacing: 0.8,
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#191C1E',
  },
  profileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F2F4F6',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  avatarCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#316BF3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  logoutLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#444651',
  },
  listContent: {
    flexGrow: 1,
  },
  headerWrapper: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  /* Hero */
  heroCard: {
    backgroundColor: '#1E3A8A',
    borderRadius: 20,
    padding: 18,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 5,
    marginBottom: 16,
  },
  glowDecor: {
    position: 'absolute',
    right: -20,
    bottom: -20,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(0, 81, 213, 0.4)',
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  nimPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    gap: 6,
  },
  cyanDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#6BD8CB',
  },
  nimPillText: {
    fontSize: 11,
    color: '#DCE1FF',
    fontWeight: '700',
  },
  semesterBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  semesterBadgeText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  greetingTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  greetingSubtitle: {
    fontSize: 12.5,
    color: '#B6C4FF',
    lineHeight: 18,
    maxWidth: '92%',
  },
  /* Bento */
  bentoSection: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  bentoBox: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  bentoTotal: { backgroundColor: '#FFFFFF' },
  bentoMenunggu: { backgroundColor: '#FFDAD6' },
  bentoDiproses: { backgroundColor: '#FEF3C7' },
  bentoSelesai: { backgroundColor: '#DCFCE7' },
  bentoNumRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pulseDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  bentoMiniIcon: {
    fontSize: 10,
  },
  bentoNumber: {
    fontSize: 19,
    fontWeight: '800',
  },
  bentoLabel: {
    fontSize: 11,
    color: '#444651',
    marginTop: 2,
  },
  /* Search */
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 46,
    borderWidth: 1,
    borderColor: '#ECEEF0',
    gap: 8,
    marginBottom: 16,
    shadowColor: '#00236F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#191C1E',
  },
  /* Filter Pills */
  categorySection: {
    marginBottom: 16,
  },
  categoryHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  categorySectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#191C1E',
  },
  categoryHintText: {
    fontSize: 11,
    color: '#757682',
  },
  categoryScroll: {
    gap: 8,
    paddingRight: 16,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECEEF0',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  categoryPillActive: {
    backgroundColor: '#0051D5',
    shadowColor: '#0051D5',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.28,
    shadowRadius: 6,
    elevation: 3,
  },
  categoryPillText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#444651',
  },
  categoryPillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  /* Section Header */
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 4,
  },
  sectionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#191C1E',
  },
  countBadge: {
    backgroundColor: '#E0E3E5',
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#444651',
  },
  resetFilterText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0051D5',
  },
  /* Report Card (selaras ReportCard mahasiswa) */
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: '#ECEEF0',
    shadowColor: '#00236F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  categoryChip: {
    backgroundColor: '#DCE1FF',
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 3,
    flexShrink: 1,
  },
  categoryChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#00164E',
  },
  bulletSeparator: {
    fontSize: 12,
    color: '#94A3B8',
    marginHorizontal: 6,
  },
  dateText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 20,
    gap: 5,
  },
  statusMenunggu: { backgroundColor: '#FEE2E2' },
  statusDiproses: { backgroundColor: '#FEF3C7' },
  statusSelesai: { backgroundColor: '#DCFCE7' },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusIcon: {
    fontSize: 11,
    fontWeight: '800',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  bodyRow: {
    flexDirection: 'row',
    gap: 12,
  },
  thumbnail: {
    width: 76,
    height: 76,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  noThumbnail: {
    width: 76,
    height: 76,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noThumbnailText: {
    fontSize: 22,
    opacity: 0.5,
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  reporterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  reporterText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: '#191C1E',
  },
  reporterNim: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
  },
  descText: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 16,
    marginTop: 2,
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationPin: {
    fontSize: 12,
    marginRight: 4,
  },
  locationText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0051D5',
    flex: 1,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  ticketRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ticketDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#CBD5E1',
  },
  ticketText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionStatusBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCE1FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  actionStatusText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0051D5',
  },
  actionDeleteBtn: {
    backgroundColor: '#FFDAD6',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ctaText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0051D5',
  },
  ctaArrow: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0051D5',
  },
  /* Footer */
  footerWrapper: {
    paddingHorizontal: 16,
    marginTop: 14,
    marginBottom: 10,
  },
  stewardshipCard: {
    flexDirection: 'row',
    backgroundColor: '#F2F4F6',
    borderRadius: 16,
    padding: 14,
    gap: 12,
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: '#ECEEF0',
  },
  stewardshipIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#DBE1FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stewardshipIcon: {
    fontSize: 17,
  },
  stewardshipContent: {
    flex: 1,
  },
  stewardshipTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#191C1E',
    marginBottom: 2,
  },
  stewardshipDesc: {
    fontSize: 11.5,
    color: '#444651',
    lineHeight: 16,
  },
  /* Loading & Empty */
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#64748B',
    fontSize: 13,
  },
  emptyContainer: {
    paddingVertical: 44,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  emptyEmoji: {
    fontSize: 44,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#191C1E',
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#757682',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
});

export default AdminDashboardScreen;
