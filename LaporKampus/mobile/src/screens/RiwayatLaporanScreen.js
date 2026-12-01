// src/screens/RiwayatLaporanScreen.js
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  ActivityIndicator,
  RefreshControl,
  Alert,
  StatusBar,
  Linking,
  Modal,
  Platform,
  ScrollView,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { getReportsByUser, deleteReport, getPhotoUrl } from '../api/api';
import BottomTabBar from '../components/BottomTabBar';

/* ============================================================
   Stitch Design Tokens — Screen "Riwayat Laporan"
   ============================================================ */
const COLORS = {
  surface: '#F7F9FB',
  white: '#FFFFFF',
  surfaceContainerLow: '#F2F4F6',
  surfaceContainer: '#ECEEF0',
  surfaceContainerHigh: '#E6E8EA',
  surfaceContainerHighest: '#E0E3E5',
  secondary: '#0051D5',
  secondaryContainer: '#316BF3',
  secondaryFixed: '#DBE1FF',
  onSecondaryFixed: '#00174B',
  primary: '#00236F',
  primaryFixedDim: '#B6C4FF',
  tertiaryContainer: '#004942',
  tertiaryFixed: '#89F5E7',
  error: '#BA1A1A',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',
  onSurface: '#191C1E',
  onSurfaceVariant: '#444651',
  outline: '#757682',
  inverseSurface: '#2D3133',
  inverseOnSurface: '#EFF1F3',
  amber: '#F59E0B',
};

const RiwayatLaporanScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all'); // all | Menunggu | Diproses | Selesai
  const [sortOrder, setSortOrder] = useState('desc'); // desc | asc
  const [ratingModalReport, setRatingModalReport] = useState(null);
  const [ratingScore, setRatingScore] = useState(5);

  const userId = user?.id || user?._id;

  const fetchReports = useCallback(
    async (refresh = false) => {
      if (!userId) {
        setIsLoading(false);
        return;
      }
      if (refresh) setIsRefreshing(true);
      try {
        const res = await getReportsByUser(userId);
        setReports(res.data || []);
      } catch (err) {
        console.error('Fetch user reports error:', err);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [userId]
  );

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // Hitung metrik status untuk strip KPI
  const stats = useMemo(() => {
    const pending = reports.filter((r) => r.status === 'Menunggu').length;
    const processing = reports.filter((r) => r.status === 'Diproses').length;
    const completed = reports.filter((r) => r.status === 'Selesai').length;

    return {
      all: reports.length,
      pending,
      processing,
      completed,
    };
  }, [reports]);

  // Filter & Search & Sort
  const filteredReports = useMemo(() => {
    let result = [...reports];

    // Status filter
    if (selectedFilter !== 'all') {
      result = result.filter((r) => r.status === selectedFilter);
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((r) => {
        const ticket = `#LP-${(r._id || '').slice(-4)}`.toLowerCase();
        const loc = (r.lokasi_ruangan || '').toLowerCase();
        const kat = (r.kategori || '').toLowerCase();
        const desc = (r.deskripsi || '').toLowerCase();
        return (
          ticket.includes(q) || loc.includes(q) || kat.includes(q) || desc.includes(q)
        );
      });
    }

    // Sorting
    result.sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [reports, selectedFilter, searchQuery, sortOrder]);

  // Batalkan laporan
  const handleCancelReport = (reportItem) => {
    Alert.alert(
      'Batalkan Laporan',
      `Yakin ingin membatalkan laporan "${reportItem.kategori}" di ${reportItem.lokasi_ruangan}?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Ya, Batalkan',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteReport(reportItem._id);
              Alert.alert('Sukses', 'Laporan berhasil dibatalkan');
              setReports((prev) => prev.filter((r) => r._id !== reportItem._id));
            } catch (err) {
              console.error('Cancel report error:', err);
              Alert.alert('Gagal', 'Tidak dapat membatalkan laporan.');
            }
          },
        },
      ]
    );
  };

  const handleCallTechnician = () => {
    Linking.openURL('tel:08123456789').catch(() => {
      Alert.alert('Info', 'Hubungi teknisi di nomor: 0812-3456-789');
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const d = new Date(dateString);
    const now = new Date();
    const isToday =
      d.getDate() === now.getDate() &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear();

    const hh = d.getHours();
    const mm = d.getMinutes() < 10 ? `0${d.getMinutes()}` : d.getMinutes();
    const timeStr = `${hh}:${mm} WIB`;

    if (isToday) return `Hari ini, ${timeStr}`;
    return `${d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}, ${timeStr}`;
  };

  const renderStatusBadge = (status) => {
    if (status === 'Diproses') {
      return (
        <View style={styles.badgeProcessing}>
          <View style={styles.pingDotWrapper}>
            <View style={styles.pingDot} />
            <View style={styles.centerDot} />
          </View>
          <Text style={styles.badgeProcessingText}>Diproses Teknisi</Text>
        </View>
      );
    }
    if (status === 'Selesai') {
      return (
        <View style={styles.badgeCompleted}>
          <MaterialIcons name="verified" size={13} color={COLORS.tertiaryContainer} />
          <Text style={styles.badgeCompletedText}>Selesai</Text>
        </View>
      );
    }
    return (
      <View style={styles.badgePending}>
        <View style={styles.redDot} />
        <Text style={styles.badgePendingText}>Menunggu</Text>
      </View>
    );
  };

  const renderCard = ({ item }) => {
    const photoUrl = getPhotoUrl(item.fotoUrl);
    const ticketId = `#LP-${(item._id || '0000').slice(-4).toUpperCase()}`;

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.92}
        onPress={() => navigation.navigate('DetailLaporan', { report: item })}
      >
        {/* Header row: Category & Status */}
        <View style={styles.cardHeaderRow}>
          <View style={styles.cardCategoryGroup}>
            <View style={styles.categoryChip}>
              <Text style={styles.categoryChipText}>{item.kategori || 'Fasilitas'}</Text>
            </View>
            <Text style={styles.ticketText}>{ticketId}</Text>
          </View>
          {renderStatusBadge(item.status)}
        </View>

        {/* Main Info: Excerpt & Thumbnail */}
        <View style={styles.cardBodyRow}>
          <View style={styles.cardTextCol}>
            <Text style={styles.cardTitle} numberOfLines={2}>
              {item.deskripsi || 'Laporan Kerusakan'}
            </Text>
            <Text style={styles.cardExcerpt} numberOfLines={2}>
              {item.deskripsi}
            </Text>
          </View>

          {photoUrl ? (
            <View style={styles.thumbWrapper}>
              <Image source={{ uri: photoUrl }} style={styles.thumbImage} resizeMode="cover" />
              <View
                style={[
                  styles.thumbBadge,
                  item.status === 'Selesai' && styles.thumbBadgeSolved,
                ]}
              >
                {item.status === 'Selesai' ? (
                  <>
                    <MaterialIcons name="check" size={10} color={COLORS.white} />
                    <Text style={styles.thumbBadgeText}>Solved</Text>
                  </>
                ) : (
                  <>
                    <MaterialIcons name="photo-camera" size={10} color={COLORS.white} />
                    <Text style={styles.thumbBadgeText}>1</Text>
                  </>
                )}
              </View>
            </View>
          ) : (
            <View style={styles.thumbEmpty}>
              <MaterialIcons name="image" size={24} color={COLORS.outline} />
            </View>
          )}
        </View>

        {/* Location & Metadata Bar */}
        <View style={styles.cardMetaRow}>
          <View style={styles.metaLocation}>
            <MaterialIcons name="pin-drop" size={16} color={COLORS.secondary} />
            <Text style={styles.metaLocationText} numberOfLines={1}>
              {item.lokasi_ruangan || '-'}
            </Text>
          </View>
          <View style={styles.metaTime}>
            <MaterialIcons
              name={item.status === 'Selesai' ? 'check-circle' : 'schedule'}
              size={14}
              color={item.status === 'Selesai' ? COLORS.tertiaryContainer : COLORS.outline}
            />
            <Text
              style={[
                styles.metaTimeText,
                item.status === 'Selesai' && styles.metaTimeTextSolved,
              ]}
            >
              {formatDate(item.createdAt)}
            </Text>
          </View>
        </View>

        {/* Live Technician Assignment Sub-Banner (Khusus Diproses) */}
        {item.status === 'Diproses' ? (
          <View style={styles.techBanner}>
            <View style={styles.techAvatar}>
              <MaterialIcons name="engineering" size={18} color={COLORS.secondary} />
            </View>
            <View style={styles.techInfo}>
              <Text style={styles.techName}>Pak Agus Gunawan</Text>
              <Text style={styles.techSub}>Teknisi Sarpras • Menuju lokasi</Text>
            </View>
            <TouchableOpacity
              style={styles.techCallBtn}
              onPress={handleCallTechnician}
              accessibilityLabel="Hubungi Teknisi"
            >
              <MaterialIcons name="call" size={15} color={COLORS.secondary} />
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Action Footer per status */}
        <View style={styles.cardFooter}>
          {item.status === 'Menunggu' ? (
            <>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => handleCancelReport(item)}
                activeOpacity={0.8}
              >
                <MaterialIcons name="cancel" size={16} color={COLORS.error} />
                <Text style={styles.cancelBtnText}>Batalkan</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.detailBtnPrimary}
                onPress={() => navigation.navigate('DetailLaporan', { report: item })}
                activeOpacity={0.8}
              >
                <Text style={styles.detailBtnPrimaryText}>Lihat Detail</Text>
                <MaterialIcons name="arrow-forward" size={16} color={COLORS.onSecondaryFixed} />
              </TouchableOpacity>
            </>
          ) : item.status === 'Diproses' ? (
            <>
              <View style={styles.estimateRow}>
                <MaterialIcons name="sync" size={15} color={COLORS.secondary} />
                <Text style={styles.estimateText}>Estimasi: 2 jam lagi</Text>
              </View>
              <TouchableOpacity
                style={styles.trackBtn}
                onPress={() => navigation.navigate('DetailLaporan', { report: item })}
                activeOpacity={0.85}
              >
                <MaterialIcons name="timeline" size={16} color={COLORS.white} />
                <Text style={styles.trackBtnText}>Lacak Progres</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity
                style={styles.ratingBtn}
                onPress={() => setRatingModalReport(item)}
                activeOpacity={0.8}
              >
                <MaterialIcons name="star" size={16} color={COLORS.amber} />
                <Text style={styles.ratingBtnText}>Beri Rating</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.detailBtnSubtle}
                onPress={() => navigation.navigate('DetailLaporan', { report: item })}
                activeOpacity={0.8}
              >
                <Text style={styles.detailBtnSubtleText}>Detail Hasil</Text>
                <MaterialIcons name="chevron-right" size={18} color={COLORS.onSurface} />
              </TouchableOpacity>
            </>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <View style={styles.listHeaderContainer}>
      {/* Sub-header User Context */}
      <View style={styles.subHeader}>
        <View style={styles.subHeaderLeft}>
          <Text style={styles.subHeaderTitle}>Riwayat Laporan</Text>
          <Text style={styles.subHeaderSubtitle}>
            Semua aduan Anda tercatat real-time{' '}
            <Text style={styles.nimHighlight}>• NIM: {user?.nim || '-'}</Text>
          </Text>
        </View>
        <View style={styles.subHeaderIconBox}>
          <MaterialIcons name="history-edu" size={22} color={COLORS.secondary} />
        </View>
      </View>

      {/* Search & Sort Bar */}
      <View style={styles.searchBarRow}>
        <View style={styles.searchBox}>
          <MaterialIcons name="search" size={20} color={COLORS.outline} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari Laporan, lokasi, fasilitas..."
            placeholderTextColor={COLORS.outline}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <MaterialIcons name="cancel" size={18} color={COLORS.outline} />
            </TouchableOpacity>
          ) : null}
        </View>

        <TouchableOpacity
          style={styles.sortBtn}
          onPress={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
          accessibilityLabel="Filter Urutan"
        >
          <MaterialIcons
            name={sortOrder === 'desc' ? 'sort' : 'swap-vert'}
            size={20}
            color={COLORS.onSurfaceVariant}
          />
        </TouchableOpacity>
      </View>

      {/* Quick KPI Counters Strip (3 Cards) */}
      <View style={styles.kpiRow}>
        <View style={styles.kpiCard}>
          <View style={styles.kpiHeader}>
            <Text style={styles.kpiLabel}>Menunggu</Text>
            <View style={styles.redDot} />
          </View>
          <View style={styles.kpiValueRow}>
            <Text style={styles.kpiValue}>{stats.pending}</Text>
            <Text style={[styles.kpiSub, { color: COLORS.error }]}>Perlu review</Text>
          </View>
        </View>

        <View style={styles.kpiCard}>
          <View style={styles.kpiHeader}>
            <Text style={styles.kpiLabel}>Diproses</Text>
            <View style={styles.blueDot} />
          </View>
          <View style={styles.kpiValueRow}>
            <Text style={styles.kpiValue}>{stats.processing}</Text>
            <Text style={[styles.kpiSub, { color: COLORS.secondary }]}>Teknisi jalan</Text>
          </View>
        </View>

        <View style={styles.kpiCard}>
          <View style={styles.kpiHeader}>
            <Text style={styles.kpiLabel}>Terselesaikan</Text>
            <MaterialIcons name="task-alt" size={13} color={COLORS.tertiaryContainer} />
          </View>
          <View style={styles.kpiValueRow}>
            <Text style={styles.kpiValue}>{stats.completed}</Text>
            <Text style={[styles.kpiSub, { color: COLORS.tertiaryContainer }]}>Tutup kasus</Text>
          </View>
        </View>
      </View>

      {/* Filter Pills Bar (Horizontal) */}
      <View style={styles.pillsRow}>
        {/* Semua */}
        <TouchableOpacity
          style={[styles.pill, selectedFilter === 'all' && styles.pillActive]}
          onPress={() => setSelectedFilter('all')}
        >
          <Text style={[styles.pillText, selectedFilter === 'all' && styles.pillTextActive]}>
            Semua
          </Text>
          <View
            style={[
              styles.pillCounter,
              selectedFilter === 'all' && styles.pillCounterActive,
            ]}
          >
            <Text
              style={[
                styles.pillCounterText,
                selectedFilter === 'all' && styles.pillCounterTextActive,
              ]}
            >
              {stats.all}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Menunggu */}
        <TouchableOpacity
          style={[styles.pill, selectedFilter === 'Menunggu' && styles.pillActive]}
          onPress={() => setSelectedFilter('Menunggu')}
        >
          <View style={styles.redDot} />
          <Text style={[styles.pillText, selectedFilter === 'Menunggu' && styles.pillTextActive]}>
            Menunggu
          </Text>
          <View
            style={[
              styles.pillCounter,
              selectedFilter === 'Menunggu' && styles.pillCounterActive,
            ]}
          >
            <Text
              style={[
                styles.pillCounterText,
                selectedFilter === 'Menunggu' && styles.pillCounterTextActive,
              ]}
            >
              {stats.pending}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Diproses */}
        <TouchableOpacity
          style={[styles.pill, selectedFilter === 'Diproses' && styles.pillActive]}
          onPress={() => setSelectedFilter('Diproses')}
        >
          <View style={styles.blueDot} />
          <Text style={[styles.pillText, selectedFilter === 'Diproses' && styles.pillTextActive]}>
            Diproses
          </Text>
          <View
            style={[
              styles.pillCounter,
              selectedFilter === 'Diproses' && styles.pillCounterActive,
            ]}
          >
            <Text
              style={[
                styles.pillCounterText,
                selectedFilter === 'Diproses' && styles.pillCounterTextActive,
              ]}
            >
              {stats.processing}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Selesai */}
        <TouchableOpacity
          style={[styles.pill, selectedFilter === 'Selesai' && styles.pillActive]}
          onPress={() => setSelectedFilter('Selesai')}
        >
          <MaterialIcons
            name="done"
            size={13}
            color={selectedFilter === 'Selesai' ? COLORS.white : COLORS.tertiaryContainer}
          />
          <Text style={[styles.pillText, selectedFilter === 'Selesai' && styles.pillTextActive]}>
            Selesai
          </Text>
          <View
            style={[
              styles.pillCounter,
              selectedFilter === 'Selesai' && styles.pillCounterActive,
            ]}
          >
            <Text
              style={[
                styles.pillCounterText,
                selectedFilter === 'Selesai' && styles.pillCounterTextActive,
              ]}
            >
              {stats.completed}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderFooter = () => (
    <View style={styles.listFooterContainer}>
      {/* Fast Action Banner (Temukan Kerusakan Baru) */}
      <View style={styles.actionBanner}>
        <View style={styles.actionBannerTextCol}>
          <Text style={styles.actionBannerTitle}>Temukan Kerusakan Baru?</Text>
          <Text style={styles.actionBannerSub}>Bantu rawat sarana kampus kita hari ini</Text>
        </View>
        <TouchableOpacity
          style={styles.actionBannerBtn}
          onPress={() => navigation.navigate('FormLaporan')}
          activeOpacity={0.88}
        >
          <MaterialIcons name="add" size={18} color={COLORS.primary} />
          <Text style={styles.actionBannerBtnText}>Lapor</Text>
        </TouchableOpacity>
      </View>

      {/* Sync Stamp */}
      <View style={styles.syncStamp}>
        <View style={styles.syncDot} />
        <Text style={styles.syncStampText}>
          Tersinkronisasi otomatis • GET /api/reports/:userId
        </Text>
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIconBox}>
        <MaterialIcons name="folder-off" size={32} color={COLORS.outline} />
      </View>
      <Text style={styles.emptyTitle}>Laporan Tidak Ditemukan</Text>
      <Text style={styles.emptyDesc}>
        Tidak ada aduan yang cocok dengan filter atau kata kunci pencarian Anda saat ini.
      </Text>
      <TouchableOpacity
        style={styles.emptyResetBtn}
        onPress={() => {
          setSelectedFilter('all');
          setSearchQuery('');
        }}
      >
        <Text style={styles.emptyResetBtnText}>Tampilkan Semua Laporan</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      {/* ===== Sticky Header ===== */}
      <View style={[styles.header, { paddingTop: insets.top, height: 56 + insets.top }]}>
        <View style={styles.headerBrand}>
          <View style={styles.brandMark}>
            <MaterialIcons name="campaign" size={15} color={COLORS.white} />
          </View>
          <View>
            <Text style={styles.brandOverline}>LAPORKAMPUS</Text>
            <Text style={styles.headerTitle}>Riwayat</Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={() =>
              Alert.alert(
                'Urutan Data',
                `Urutan saat ini: ${sortOrder === 'desc' ? 'Terbaru' : 'Terlama'}. Ingin mengubah?`,
                [
                  { text: 'Batal', style: 'cancel' },
                  {
                    text: 'Ubah Urutan',
                    onPress: () => setSortOrder((p) => (p === 'desc' ? 'asc' : 'desc')),
                  },
                ]
              )
            }
            accessibilityLabel="Filter dan Urutan"
          >
            <MaterialIcons name="tune" size={22} color={COLORS.onSurfaceVariant} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={() => Alert.alert('Notifikasi', 'Belum ada notifikasi baru.')}
            accessibilityLabel="Notifikasi"
          >
            <MaterialIcons name="notifications-none" size={22} color={COLORS.onSurfaceVariant} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerAvatar}
            onPress={() => navigation.navigate('Profile')}
            accessibilityLabel="Profil"
          >
            <Text style={styles.headerAvatarText}>
              {(user?.nama || 'U')
                .split(' ')
                .map((w) => w[0])
                .slice(0, 2)
                .join('')
                .toUpperCase()}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ===== Main Feed List ===== */}
      {isLoading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={COLORS.secondary} />
          <Text style={styles.loadingText}>Memuat riwayat laporan Anda...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredReports}
          keyExtractor={(item) => item._id}
          renderItem={renderCard}
          ListHeaderComponent={renderHeader}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={renderEmptyState}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => fetchReports(true)}
              colors={[COLORS.secondary]}
              tintColor={COLORS.secondary}
            />
          }
        />
      )}

      {/* ===== Bottom Tab Bar ===== */}
      <BottomTabBar activeTab="riwayat" navigation={navigation} />

      {/* ===== Rating Modal (Interaktif) ===== */}
      <Modal
        visible={!!ratingModalReport}
        transparent
        animationType="fade"
        onRequestClose={() => setRatingModalReport(null)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setRatingModalReport(null)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Beri Penilaian Penanganan</Text>
            <Text style={styles.modalSubtitle}>
              Bagaimana kepuasan Anda terhadap perbaikan fasilitas{' '}
              {ratingModalReport?.kategori}?
            </Text>

            <View style={styles.ratingStarsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity
                  key={star}
                  onPress={() => setRatingScore(star)}
                  style={{ padding: 6 }}
                >
                  <MaterialIcons
                    name="star"
                    size={36}
                    color={star <= ratingScore ? COLORS.amber : COLORS.surfaceContainerHighest}
                  />
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.submitRatingBtn}
              onPress={() => {
                Alert.alert(
                  'Terima Kasih! ⭐',
                  `Rating ${ratingScore}/5 berhasil disimpan. Masukan Anda membantu sarpras lebih baik.`
                );
                setRatingModalReport(null);
              }}
            >
              <Text style={styles.submitRatingBtnText}>Kirim Penilaian</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.closeRatingBtn}
              onPress={() => setRatingModalReport(null)}
            >
              <Text style={styles.closeRatingBtnText}>Batal</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  /* ---------- Header ---------- */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 56,
    paddingHorizontal: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.surfaceContainerHigh,
    elevation: 2,
    zIndex: 10,
  },
  headerBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandMark: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandOverline: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: COLORS.secondary,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.onSurface,
    lineHeight: 20,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
  },
  headerAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.secondaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  headerAvatarText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.secondary,
  },
  /* ---------- List Header & Sub-header ---------- */
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
  },
  listHeaderContainer: {
    gap: 12,
    marginBottom: 14,
  },
  subHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  subHeaderLeft: {
    flex: 1,
  },
  subHeaderTitle: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: COLORS.primary,
  },
  subHeaderSubtitle: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
    marginTop: 2,
  },
  nimHighlight: {
    fontWeight: '600',
    color: COLORS.secondary,
  },
  subHeaderIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.secondaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  /* ---------- Search & Sort Bar ---------- */
  searchBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchBox: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLow,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 13,
    color: COLORS.onSurface,
  },
  sortBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  /* ---------- KPI Counters Strip ---------- */
  kpiRow: {
    flexDirection: 'row',
    gap: 8,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 10,
    elevation: 1,
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    justifyContent: 'space-between',
  },
  kpiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  kpiLabel: {
    fontSize: 11,
    color: COLORS.onSurfaceVariant,
    fontWeight: '500',
  },
  redDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: COLORS.error,
  },
  blueDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: COLORS.secondary,
  },
  kpiValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    flexWrap: 'wrap',
  },
  kpiValue: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  kpiSub: {
    fontSize: 9.5,
    fontWeight: '600',
  },
  /* ---------- Filter Pills ---------- */
  pillsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  pill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceContainerLow,
  },
  pillActive: {
    backgroundColor: COLORS.secondary,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.onSurfaceVariant,
  },
  pillTextActive: {
    color: COLORS.white,
    fontWeight: '700',
  },
  pillCounter: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceContainerHigh,
  },
  pillCounterActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  pillCounterText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  pillCounterTextActive: {
    color: COLORS.white,
  },
  /* ---------- Card ---------- */
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    marginBottom: 14,
    elevation: 2,
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    gap: 10,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  cardCategoryGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  categoryChip: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: COLORS.surfaceContainerLow,
  },
  categoryChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.onSurfaceVariant,
  },
  ticketText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.outline,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  /* Badges */
  badgePending: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: COLORS.errorContainer,
  },
  badgePendingText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.error,
  },
  badgeProcessing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: COLORS.secondaryFixed,
  },
  pingDotWrapper: {
    width: 8,
    height: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pingDot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.secondary,
    opacity: 0.4,
  },
  centerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.secondary,
  },
  badgeProcessingText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  badgeCompleted: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: COLORS.tertiaryFixed,
  },
  badgeCompletedText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.tertiaryContainer,
  },
  /* Card Body */
  cardBodyRow: {
    flexDirection: 'row',
    gap: 12,
  },
  cardTextCol: {
    flex: 1,
    minWidth: 0,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.onSurface,
    lineHeight: 20,
  },
  cardExcerpt: {
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    lineHeight: 17,
    marginTop: 4,
  },
  thumbWrapper: {
    width: 76,
    height: 76,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceContainerHigh,
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  thumbBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: 'rgba(45, 49, 51, 0.78)',
  },
  thumbBadgeSolved: {
    backgroundColor: 'rgba(0, 73, 66, 0.88)',
  },
  thumbBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.white,
  },
  thumbEmpty: {
    width: 76,
    height: 76,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  /* Card Meta */
  cardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 2,
    flexWrap: 'wrap',
    gap: 6,
  },
  metaLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
    minWidth: 120,
  },
  metaLocationText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  metaTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaTimeText: {
    fontSize: 11,
    color: COLORS.outline,
  },
  metaTimeTextSolved: {
    color: COLORS.tertiaryContainer,
    fontWeight: '600',
  },
  /* Technician Sub-Banner */
  techBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 12,
    padding: 10,
  },
  techAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0, 81, 213, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  techInfo: {
    flex: 1,
    minWidth: 0,
  },
  techName: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  techSub: {
    fontSize: 11,
    color: COLORS.onSurfaceVariant,
    marginTop: 1,
  },
  techCallBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 1,
  },
  /* Footer Actions */
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
    gap: 8,
  },
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 38,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 218, 214, 0.6)',
  },
  cancelBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.error,
  },
  detailBtnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: COLORS.secondaryFixed,
    marginLeft: 'auto',
  },
  detailBtnPrimaryText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.onSecondaryFixed,
  },
  estimateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  estimateText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  trackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: COLORS.secondary,
    elevation: 2,
    marginLeft: 'auto',
  },
  trackBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
  },
  ratingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 38,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceContainerLow,
  },
  ratingBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  detailBtnSubtle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceContainerHighest,
    marginLeft: 'auto',
  },
  detailBtnSubtleText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  /* ---------- Empty State ---------- */
  emptyState: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
    gap: 6,
  },
  emptyIconBox: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  emptyDesc: {
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 17,
    maxWidth: 240,
  },
  emptyResetBtn: {
    marginTop: 10,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: COLORS.secondaryFixed,
  },
  emptyResetBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.onSecondaryFixed,
  },
  /* ---------- List Footer ---------- */
  listFooterContainer: {
    gap: 12,
    marginTop: 6,
    paddingBottom: 20,
  },
  actionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.secondary,
    borderRadius: 16,
    padding: 14,
    elevation: 3,
  },
  actionBannerTextCol: {
    flex: 1,
    paddingRight: 8,
  },
  actionBannerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
  },
  actionBannerSub: {
    fontSize: 12,
    color: COLORS.primaryFixedDim,
    marginTop: 2,
  },
  actionBannerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: COLORS.white,
  },
  actionBannerBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  syncStamp: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  syncDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.secondary,
  },
  syncStampText: {
    fontSize: 11,
    color: COLORS.outline,
    fontWeight: '500',
  },
  /* ---------- Loading ---------- */
  loadingBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
  },
  /* ---------- Modal Rating ---------- */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(45, 49, 51, 0.45)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  modalHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.surfaceContainerHigh,
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  modalSubtitle: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
    maxWidth: 280,
  },
  ratingStarsRow: {
    flexDirection: 'row',
    gap: 4,
    marginVertical: 12,
  },
  submitRatingBtn: {
    width: '100%',
    height: 46,
    borderRadius: 12,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitRatingBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
  closeRatingBtn: {
    width: '100%',
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeRatingBtnText: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
    fontWeight: '600',
  },
});

export default RiwayatLaporanScreen;
