// src/screens/HomeScreen.js
// Desain UI diadopsi dari Stitch: 2. Beranda Dashboard

import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
  StatusBar,
  ScrollView,
  Platform,
  Image,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { getReportsByUser } from '../api/api';
import ReportCard from '../components/ReportCard';
import BottomTabBar from '../components/BottomTabBar';

const LOGO_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuA0ih-SV7O_ay7GRwrdc7PaHdU5h2bl-zhrlCk0AqgwfWeiiKyE2b9OWUG6NTsMMhx0o2Zh4BerORxxYGShmcSFZj35NRlYgg2TotkYZmLyYH_5a-EDRNQ8ZjtpH65wn3dG_5DKLwTJY52hQes8S2iDWn13_2WI5r7qk9Xi8haarFQG1CQAgwkOWo8Y4esUQhAfQ8hMWw_h6X5YNNQD1HtHzM_a9uCU-kbA_UXQLK8mnjrLeuEAfi2z';

const CATEGORY_PILLS = [
  { label: 'Semua', icon: '📁' },
  { label: 'Elektronik & AC', icon: '❄️' },
  { label: 'Kelistrikan & Lampu', icon: '💡' },
  { label: 'Perabotan (Meja / Kursi)', icon: '🪑' },
  { label: 'Fasilitas Toilet / Sanitasi', icon: '🚿' },
  { label: 'Pintu, Jendela & Plafon', icon: '🚪' },
  { label: 'Kebersihan & Lingkungan', icon: '🧹' },
];

const HomeScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const [reports, setReports] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Ambil laporan dari server
  const fetchReports = async (showRefresh = false) => {
    if (showRefresh) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      if (user?.id) {
        const response = await getReportsByUser(user.id);
        setReports(response.data);
      }
    } catch (error) {
      console.error('Fetch reports error:', error);
      Alert.alert('Error', 'Gagal memuat laporan. Periksa koneksi backend.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchReports();
    }, [user?.id])
  );

  const handleLogout = () => {
    Alert.alert('Konfirmasi Keluar', 'Apakah Anda yakin ingin keluar dari akun?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: logout },
    ]);
  };

  // Filter laporan berdasarkan kategori yang dipilih
  const filteredReports = useMemo(() => {
    if (selectedCategory === 'Semua') return reports;
    return reports.filter((r) =>
      r.kategori?.toLowerCase().includes(selectedCategory.toLowerCase())
    );
  }, [reports, selectedCategory]);

  // Statistik Laporan
  const stats = useMemo(
    () => ({
      total: reports.length,
      menunggu: reports.filter((r) => r.status === 'Menunggu').length,
      diproses: reports.filter((r) => r.status === 'Diproses').length,
      selesai: reports.filter((r) => r.status === 'Selesai').length,
    }),
    [reports]
  );

  const renderHeader = () => (
    <View style={styles.headerWrapper}>
      {/* Friendly Student Greeting Card (Hero Section) */}
      <View style={styles.heroCard}>
        {/* Ambient Glow */}
        <View style={styles.glowDecor} />

        <View style={styles.heroTopRow}>
          <View style={styles.nimPill}>
            <View style={styles.cyanDot} />
            <Text style={styles.nimPillText}>
              NIM {user?.nim || '12345678'} • Mahasiswa
            </Text>
          </View>
          <View style={styles.semesterBadge}>
            <Text style={styles.semesterBadgeText}>Aktif</Text>
          </View>
        </View>

        <Text style={styles.greetingTitle}>
          Halo, {user?.nama || 'Mahasiswa'} 👋
        </Text>
        <Text style={styles.greetingSubtitle}>
          Laporkan dan pantau perbaikan fasilitas di lingkungan kampusmu secara transparan.
        </Text>
      </View>

      {/* Quick Incident Stats (Bento Ribbon - 4 Grid) */}
      <View style={styles.bentoSection}>
        {/* Stat: Total */}
        <View style={[styles.bentoBox, styles.bentoTotal]}>
          <Text style={[styles.bentoNumber, { color: '#00236F' }]}>{stats.total}</Text>
          <Text style={styles.bentoLabel}>Total</Text>
        </View>

        {/* Stat: Menunggu */}
        <View style={[styles.bentoBox, styles.bentoMenunggu]}>
          <View style={styles.bentoNumRow}>
            <View style={[styles.pulseDot, { backgroundColor: '#DC2626' }]} />
            <Text style={[styles.bentoNumber, { color: '#BA1A1A' }]}>{stats.menunggu}</Text>
          </View>
          <Text style={[styles.bentoLabel, { color: '#93000A', fontWeight: '700' }]}>
            Menunggu
          </Text>
        </View>

        {/* Stat: Diproses */}
        <View style={[styles.bentoBox, styles.bentoDiproses]}>
          <View style={styles.bentoNumRow}>
            <Text style={styles.bentoMiniIcon}>🟡</Text>
            <Text style={[styles.bentoNumber, { color: '#D97706' }]}>{stats.diproses}</Text>
          </View>
          <Text style={[styles.bentoLabel, { color: '#92400E', fontWeight: '700' }]}>
            Diproses
          </Text>
        </View>

        {/* Stat: Selesai */}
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

      {/* Horizontal Scrollable Category Filter Pills */}
      <View style={styles.categorySection}>
        <View style={styles.categoryHeaderRow}>
          <Text style={styles.categorySectionTitle}>Kategori Sarpras</Text>
          <Text style={styles.categoryHintText}>Geser kategori</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {CATEGORY_PILLS.map((pill) => {
            const isSelected = selectedCategory === pill.label;
            return (
              <TouchableOpacity
                key={pill.label}
                style={[
                  styles.categoryPill,
                  isSelected && styles.categoryPillActive,
                ]}
                onPress={() => setSelectedCategory(pill.label)}
                activeOpacity={0.8}
              >
                <Text style={styles.categoryPillIcon}>{pill.icon}</Text>
                <Text
                  style={[
                    styles.categoryPillText,
                    isSelected && styles.categoryPillTextActive,
                  ]}
                >
                  {pill.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Section Header: Recent Reports */}
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionTitleGroup}>
          <Text style={styles.sectionTitle}>Laporan Kerusakan Terbaru</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>{filteredReports.length}</Text>
          </View>
        </View>
        {selectedCategory !== 'Semua' && (
          <TouchableOpacity onPress={() => setSelectedCategory('Semua')}>
            <Text style={styles.resetFilterText}>Reset Filter</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderFooter = () => (
    <View style={styles.footerWrapper}>
      {/* Campus Community Stewardship Notice Card */}
      <View style={styles.stewardshipCard}>
        <View style={styles.stewardshipIconCircle}>
          <Text style={styles.stewardshipIcon}>📢</Text>
        </View>
        <View style={styles.stewardshipContent}>
          <Text style={styles.stewardshipTitle}>Peduli Fasilitas Bersama</Text>
          <Text style={styles.stewardshipDesc}>
            Setiap laporan membantu kampus mewujudkan ruang belajar yang aman dan nyaman bagi seluruh civitas akademika.
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />

      {/* Top Navbar Header */}
      <View style={[styles.navbar, { paddingTop: insets.top + 14 }]}>
        <View style={styles.brandRow}>
          <Image
            source={{ uri: LOGO_URL }}
            defaultSource={require('../../assets/icon.png')}
            style={styles.navLogo}
            resizeMode="contain"
          />
          <View>
            <Text style={styles.brandSubtitle}>LAPORKAMPUS</Text>
            <Text style={styles.brandTitle}>Beranda</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.profileBtn}
          onPress={() => navigation.navigate('Profile')}
          activeOpacity={0.8}
        >
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {user?.nama ? user.nama.charAt(0).toUpperCase() : 'M'}
            </Text>
          </View>
          <Text style={styles.logoutLabel}>Profil</Text>
        </TouchableOpacity>
      </View>

      {/* Main List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0051D5" />
          <Text style={styles.loadingText}>Memuat riwayat laporan...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredReports}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <ReportCard
              report={item}
              onPress={() => navigation.navigate('DetailLaporan', { report: item })}
            />
          )}
          ListHeaderComponent={renderHeader}
          ListFooterComponent={filteredReports.length > 0 ? renderFooter : null}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>📭</Text>
              <Text style={styles.emptyTitle}>
                {selectedCategory === 'Semua'
                  ? 'Belum ada laporan kerusakan'
                  : `Tidak ada laporan untuk kategori "${selectedCategory}"`}
              </Text>
              <Text style={styles.emptySubtitle}>
                Ketuk tombol "Buat Laporan Baru" di bawah untuk melaporkan kerusakan fasilitas yang Anda temukan.
              </Text>
            </View>
          }
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => fetchReports(true)}
              colors={['#0051D5']}
              tintColor="#0051D5"
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Stitch Bottom Tab Bar */}
      <BottomTabBar activeTab="beranda" navigation={navigation} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FB',
  },
  navbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingTop: Platform.OS === 'android' ? 14 : 44,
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
    paddingBottom: 90,
  },
  headerWrapper: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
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
  bentoSection: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 18,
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
  bentoTotal: {
    backgroundColor: '#FFFFFF',
  },
  bentoMenunggu: {
    backgroundColor: '#FFDAD6',
  },
  bentoDiproses: {
    backgroundColor: '#FEF3C7',
  },
  bentoSelesai: {
    backgroundColor: '#DCFCE7',
  },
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
  categoryPillIcon: {
    fontSize: 13,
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
    width: 22,
    height: 22,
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
  fabPill: {
    position: 'absolute',
    bottom: 22,
    right: 18,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0051D5',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 30,
    shadowColor: '#0051D5',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.38,
    shadowRadius: 16,
    elevation: 8,
    gap: 8,
  },
  fabPlusIcon: {
    fontSize: 22,
    color: '#FFFFFF',
    fontWeight: '800',
    lineHeight: 22,
  },
  fabPillText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
});

export default HomeScreen;
