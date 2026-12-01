// src/screens/DetailLaporanScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Modal,
  Alert,
  Share,
  StatusBar,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getPhotoUrl, updateReportStatus } from '../api/api';

/* ============================================================
   Stitch Design Tokens — "Blueprint UI UX Design"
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
  primary: '#00236F',
  primaryFixed: '#DCE1FF',
  onPrimaryFixed: '#00164E',
  secondaryFixed: '#DBE1FF',
  onSecondaryFixed: '#00174B',
  tertiaryFixed: '#89F5E7',
  onTertiaryFixed: '#00201D',
  tertiaryContainer: '#004942',
  tertiaryFixedDim: '#6BD8CB',
  error: '#BA1A1A',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',
  onSurface: '#191C1E',
  onSurfaceVariant: '#444651',
  outline: '#757682',
  inverseSurface: '#2D3133',
  inverseOnSurface: '#EFF1F3',
};

const STATUS_FLOW = ['Menunggu', 'Diproses', 'Selesai'];

const STATUS_META = {
  Menunggu: {
    label: 'Menunggu Verifikasi',
    badgeBg: COLORS.errorContainer,
    badgeText: COLORS.onErrorContainer,
    dot: COLORS.error,
  },
  Diproses: {
    label: 'Diproses Teknisi',
    badgeBg: COLORS.secondaryFixed,
    badgeText: COLORS.onSecondaryFixed,
    dot: COLORS.secondary,
  },
  Selesai: {
    label: 'Selesai Diperbaiki',
    badgeBg: COLORS.tertiaryFixed,
    badgeText: COLORS.onTertiaryFixed,
    dot: COLORS.tertiaryContainer,
  },
};

const STEP_META = [
  { label: '1. Menunggu', icon: 'schedule' },
  { label: '2. Diproses', icon: 'build' },
  { label: '3. Selesai', icon: 'check' },
];

const CHIP_META = [
  { key: 'Menunggu', label: 'Menunggu', icon: 'schedule' },
  { key: 'Diproses', label: 'Diproses', icon: 'engineering' },
  { key: 'Selesai', label: 'Selesai', icon: 'check-circle' },
];

const LOG_COPY = {
  Diproses: {
    title: 'Status Berubah: Sedang Dikerjakan',
    desc: 'Teknisi kampus telah menerima laporan dan melakukan inspeksi fisik di lokasi.',
  },
  Selesai: {
    title: 'Status Berubah: Penanganan Selesai',
    desc: 'Fasilitas berhasil diperbaiki dan diverifikasi oleh supervisor sarpras.',
  },
  Menunggu: {
    title: 'Status Dikembalikan: Menunggu Verifikasi',
    desc: 'Laporan dikembalikan ke antrean verifikasi petugas sarpras.',
  },
};

const DetailLaporanScreen = ({ route, navigation }) => {
  const insets = useSafeAreaInsets();
  const initialReport = route.params?.report || {};
  const [report, setReport] = useState(initialReport);
  const [selectedStatus, setSelectedStatus] = useState(
    initialReport.status || 'Menunggu'
  );
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [dynamicLog, setDynamicLog] = useState(null);

  const photoUrl = getPhotoUrl(report.fotoUrl);
  const currentStatus = report.status || 'Menunggu';
  const statusMeta = STATUS_META[currentStatus] || STATUS_META.Menunggu;
  const statusIndex = STATUS_FLOW.indexOf(currentStatus);
  const year = report.createdAt
    ? new Date(report.createdAt).getFullYear()
    : new Date().getFullYear();
  const ticketId = `LP-${year}-${(report._id || '0000').slice(-4).toUpperCase()}`;
  const reporterName = report.userId?.nama || 'Pelapor';
  const reporterInitials = reporterName
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatTime = (dateString) => {
    if (!dateString) return '-';
    const d = new Date(dateString);
    const hh = d.getHours();
    const mm = d.getMinutes() < 10 ? `0${d.getMinutes()}` : d.getMinutes();
    return `${hh}:${mm} WIB`;
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message:
          `Laporan ${ticketId}\n` +
          `${report.kategori || '-'} — ${report.lokasi_ruangan || '-'}\n` +
          `Status: ${statusMeta.label}\n` +
          `${report.deskripsi || ''}`,
      });
    } catch (err) {
      console.error('Share error:', err);
    }
  };

  const handlePrint = () => {
    Alert.alert(
      'Cetak Laporan',
      `Laporan ${ticketId} siap dicetak (fitur print menyusul).`
    );
  };

  // Ubah status laporan (panel otoritas dosen & petugas sarpras)
  const handleStatusUpdate = async () => {
    if (selectedStatus === currentStatus) {
      Alert.alert('Info', `Status sudah "${currentStatus}".`);
      return;
    }
    setIsUpdating(true);
    setUpdateSuccess(false);
    try {
      const res = await updateReportStatus(report._id, selectedStatus);
      const updated = res.data.report || { ...report, status: selectedStatus };
      setReport(updated);
      setUpdateSuccess(true);

      const copy = LOG_COPY[selectedStatus];
      setDynamicLog({
        title: copy.title,
        desc: copy.desc,
        time: `Hari Ini, ${formatTime(new Date().toISOString())}`,
      });

      setTimeout(() => setUpdateSuccess(false), 2000);
    } catch (err) {
      console.error('Update status error:', err);
      Alert.alert('Gagal', 'Gagal memperbarui status laporan. Cek koneksi.');
    } finally {
      setIsUpdating(false);
    }
  };

  const renderStep = (step, index) => {
    const isActive = index === statusIndex;
    const isCompleted = index < statusIndex;
    const isDoneStep = index === 2 && (isActive || isCompleted);
    const highlighted = isActive || isCompleted;

    return (
      <View key={step.label} style={styles.stepCol}>
        <View
          style={[
            styles.stepNode,
            highlighted && styles.stepNodeActive,
            isDoneStep && styles.stepNodeDone,
            highlighted && styles.stepNodeRing,
          ]}
        >
          <MaterialIcons
            name={isCompleted ? 'check' : step.icon}
            size={16}
            color={highlighted ? COLORS.white : COLORS.onSurfaceVariant}
          />
        </View>
        <Text style={[styles.stepLabel, highlighted && styles.stepLabelActive]}>
          {step.label}
        </Text>
      </View>
    );
  };

  const renderChip = (chip) => {
    const isSelected = selectedStatus === chip.key;
    let chipStyle = styles.chipIdle;
    let chipTextStyle = styles.chipIdleText;
    let iconColor = COLORS.onSurfaceVariant;
    if (isSelected) {
      if (chip.key === 'Menunggu') {
        chipStyle = styles.chipSelectedMenunggu;
        chipTextStyle = styles.chipTextMenunggu;
        iconColor = COLORS.onErrorContainer;
      } else if (chip.key === 'Diproses') {
        chipStyle = styles.chipSelectedDiproses;
        chipTextStyle = styles.chipTextOnBlue;
        iconColor = COLORS.white;
      } else {
        chipStyle = styles.chipSelectedSelesai;
        chipTextStyle = styles.chipTextSelesai;
        iconColor = COLORS.onTertiaryFixed;
      }
    }
    return (
      <TouchableOpacity
        key={chip.key}
        style={[styles.chip, chipStyle]}
        onPress={() => setSelectedStatus(chip.key)}
        activeOpacity={0.8}
      >
        <MaterialIcons
          name={chip.icon}
          size={18}
          color={iconColor}
          style={styles.chipIcon}
        />
        <Text style={[styles.chipText, chipTextStyle]}>{chip.label}</Text>
      </TouchableOpacity>
    );
  };

  const renderTimelineItem = (item, dotColor, key) => (
    <View key={key} style={styles.timelineItem}>
      <View
        style={[
          styles.timelineDot,
          { backgroundColor: dotColor },
          styles.timelineDotRing,
        ]}
      />
      <View style={styles.timelineBody}>
        <Text style={styles.timelineTitle}>{item.title}</Text>
        <Text style={styles.timelineDesc}>{item.desc}</Text>
        <Text style={styles.timelineTime}>{item.time}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      {/* ===== Sticky Header ===== */}
      <View style={[styles.header, { paddingTop: insets.top, height: 56 + insets.top }]}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.headerBackBtn}
            onPress={() => navigation.goBack()}
            accessibilityLabel="Kembali"
          >
            <MaterialIcons name="chevron-left" size={24} color={COLORS.onSurface} />
          </TouchableOpacity>
          <View style={styles.headerAvatar}>
            <Text style={styles.headerAvatarText}>{reporterInitials}</Text>
          </View>
          <Text style={styles.headerTitle} numberOfLines={1}>
            Detail Laporan
          </Text>
        </View>
        <View style={styles.headerAvatarSmall}>
          <Text style={styles.headerAvatarSmallText}>{reporterInitials}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ===== Sub-Header Navigation & Actions ===== */}
        <View style={styles.subHeader}>
          <TouchableOpacity
            style={styles.backLink}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <MaterialIcons name="arrow-back" size={18} color={COLORS.secondary} />
            <Text style={styles.backLinkText}>Kembali ke Beranda</Text>
          </TouchableOpacity>
          <View style={styles.subHeaderActions}>
            <TouchableOpacity
              style={styles.roundBtn}
              onPress={handleShare}
              accessibilityLabel="Bagikan Laporan"
            >
              <MaterialIcons name="share" size={18} color={COLORS.onSurfaceVariant} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.roundBtn}
              onPress={handlePrint}
              accessibilityLabel="Cetak Laporan"
            >
              <MaterialIcons name="print" size={18} color={COLORS.onSurfaceVariant} />
            </TouchableOpacity>
          </View>
        </View>

        {/* ===== Incident Evidence Hero Visual ===== */}
        <View style={styles.heroCard}>
          {photoUrl ? (
            <Image
              source={{ uri: photoUrl }}
              style={styles.heroImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.heroEmpty}>
              <MaterialIcons name="image" size={40} color={COLORS.outline} />
              <Text style={styles.heroEmptyText}>Tidak ada bukti foto</Text>
            </View>
          )}

          {/* Ticket chip */}
          <View style={styles.ticketChip}>
            <Text style={styles.ticketChipText}>#{ticketId}</Text>
          </View>

          {/* Zoom indicator */}
          {photoUrl ? (
            <TouchableOpacity
              style={styles.zoomBtn}
              onPress={() => setModalVisible(true)}
              activeOpacity={0.85}
            >
              <MaterialIcons name="zoom-in" size={16} color={COLORS.inverseOnSurface} />
              <Text style={styles.zoomBtnText}>Perbesar Foto</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* ===== Live Status Card & Step Tracker ===== */}
        <View style={styles.card}>
          <View style={styles.statusHeaderRow}>
            <Text style={styles.cardOverline}>STATUS TERKINI</Text>
            <View style={[styles.statusBadge, { backgroundColor: statusMeta.badgeBg }]}>
              <View style={styles.pulseWrap}>
                <View style={[styles.pulsePing, { backgroundColor: statusMeta.dot }]} />
                <View style={[styles.pulseDot, { backgroundColor: statusMeta.dot }]} />
              </View>
              <Text style={[styles.statusBadgeText, { color: statusMeta.badgeText }]}>
                {statusMeta.label}
              </Text>
            </View>
          </View>

          {/* Step Progress Tracker */}
          <View style={styles.stepRow}>{STEP_META.map(renderStep)}</View>
        </View>

        {/* ===== Report Detail Metadata Grid ===== */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Informasi Laporan</Text>

          {/* Kategori */}
          <View style={styles.infoRow}>
            <View style={[styles.infoIconBox, { backgroundColor: COLORS.primaryFixed }]}>
              <MaterialIcons name="memory" size={20} color={COLORS.onPrimaryFixed} />
            </View>
            <View style={styles.infoTextBox}>
              <Text style={styles.infoLabel}>Kategori Fasilitas</Text>
              <Text style={styles.infoValue} numberOfLines={1}>
                {report.kategori || '-'}
              </Text>
            </View>
          </View>

          {/* Lokasi */}
          <View style={styles.infoRow}>
            <View style={[styles.infoIconBox, { backgroundColor: COLORS.secondaryFixed }]}>
              <MaterialIcons name="location-on" size={20} color={COLORS.onSecondaryFixed} />
            </View>
            <View style={styles.infoTextBox}>
              <Text style={styles.infoLabel}>Lokasi Spesifik</Text>
              <Text style={styles.infoValue}>{report.lokasi_ruangan || '-'}</Text>
            </View>
          </View>

          {/* Pelapor & Waktu */}
          <View style={styles.infoGrid2}>
            <View style={styles.infoMiniCard}>
              <View style={styles.infoMiniHeader}>
                <MaterialIcons name="person" size={14} color={COLORS.onSurfaceVariant} />
                <Text style={styles.infoMiniLabel}>Pelapor</Text>
              </View>
              <Text style={styles.infoMiniValue} numberOfLines={1}>
                {reporterName}
              </Text>
              <Text style={styles.infoMiniSub} numberOfLines={1}>
                NIM: {report.userId?.nim || '-'}
              </Text>
            </View>
            <View style={styles.infoMiniCard}>
              <View style={styles.infoMiniHeader}>
                <MaterialIcons name="schedule" size={14} color={COLORS.onSurfaceVariant} />
                <Text style={styles.infoMiniLabel}>Waktu Kirim</Text>
              </View>
              <Text style={styles.infoMiniValue} numberOfLines={1}>
                {formatDate(report.createdAt)}
              </Text>
              <Text style={styles.infoMiniSub} numberOfLines={1}>
                {formatTime(report.createdAt)}
              </Text>
            </View>
          </View>

          {/* Deskripsi lengkap */}
          <View style={styles.descBox}>
            <View style={styles.descHeader}>
              <MaterialIcons name="notes" size={16} color={COLORS.onSurfaceVariant} />
              <Text style={styles.descHeaderText}>Deskripsi Kerusakan Lengkap</Text>
            </View>
            <Text style={styles.descText}>{report.deskripsi || '-'}</Text>
          </View>
        </View>

        {/* ===== Admin & Lecturer Authority Panel ===== */}
        <View style={styles.card}>
          <View style={styles.authorityHeader}>
            <View style={styles.authorityAvatar}>
              <MaterialIcons name="verified-user" size={16} color={COLORS.white} />
            </View>
            <View style={styles.authorityTextBox}>
              <Text style={[styles.cardTitle, { marginBottom: 0 }]}>
                Update Status Laporan
              </Text>
              <Text style={styles.authoritySubtitle}>
                Panel Otoritas Dosen &amp; Petugas Sarpras
              </Text>
            </View>
          </View>

          {/* Status Selector Chips */}
          <View style={styles.chipRow}>{CHIP_META.map(renderChip)}</View>

          {/* Submit Action Button */}
          <TouchableOpacity
            style={[styles.submitBtn, updateSuccess && styles.submitBtnSuccess]}
            onPress={handleStatusUpdate}
            disabled={isUpdating}
            activeOpacity={0.85}
          >
            <MaterialIcons
              name={updateSuccess ? 'done' : 'sync'}
              size={18}
              color={COLORS.white}
            />
            <Text style={styles.submitBtnText}>
              {isUpdating
                ? 'Memproses...'
                : updateSuccess
                ? 'Berhasil Diperbarui!'
                : 'Perbarui Status'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.endpointText}>
            Endpoint: PUT /api/reports/{report._id || ticketId}/status
          </Text>
        </View>

        {/* ===== Timeline / Log Aktivitas ===== */}
        <View style={styles.card}>
          <View style={styles.timelineHeader}>
            <Text style={styles.cardTitle}>Log Aktivitas</Text>
            <Text style={styles.timelineHeaderTag}>Terkini</Text>
          </View>

          <View style={styles.timelineWrap}>
            <View style={styles.timelineTrack} />

            {renderTimelineItem(
              {
                title: 'Laporan Berhasil Dibuat',
                desc: `Laporan dikirimkan oleh ${reporterName} (Mahasiswa).`,
                time: `${formatDate(report.createdAt)}, ${formatTime(report.createdAt)}`,
              },
              COLORS.primary,
              'log-1'
            )}

            {renderTimelineItem(
              {
                title: 'Disposisi Penugasan Teknisi',
                desc: 'Notifikasi diteruskan otomatis ke Tim Teknisi terkait.',
                time: `${formatDate(report.createdAt)}, ${formatTime(report.createdAt)}`,
              },
              COLORS.secondary,
              'log-2'
            )}

            {dynamicLog
              ? renderTimelineItem(dynamicLog, COLORS.tertiaryFixedDim, 'log-3')
              : null}
          </View>
        </View>
      </ScrollView>

      {/* ===== Modal Zoom Image ===== */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setModalVisible(false)}
            >
              <MaterialIcons name="close" size={22} color={COLORS.inverseOnSurface} />
            </TouchableOpacity>
            {photoUrl ? (
              <Image
                source={{ uri: photoUrl }}
                style={styles.modalImage}
                resizeMode="contain"
              />
            ) : null}
            <Text style={styles.modalCaption}>
              {report.lokasi_ruangan || '-'} ({report.kategori || 'Bukti Foto'})
            </Text>
          </View>
        </View>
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  headerBackBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -10,
  },
  headerAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.primaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  headerAvatarText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.onSurface,
    flexShrink: 1,
  },
  headerAvatarSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.secondaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerAvatarSmallText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.secondary,
  },
  /* ---------- Scroll ---------- */
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 40,
  },
  /* ---------- Sub-header ---------- */
  subHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    marginBottom: 8,
  },
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  backLinkText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  subHeaderActions: {
    flexDirection: 'row',
    gap: 8,
  },
  roundBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  /* ---------- Hero ---------- */
  heroCard: {
    width: '100%',
    height: 240,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: COLORS.white,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceContainerLow,
    gap: 6,
  },
  heroEmptyText: {
    fontSize: 13,
    color: COLORS.outline,
    fontWeight: '600',
  },
  ticketChip: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(45,49,51,0.72)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  ticketChipText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: COLORS.inverseOnSurface,
  },
  zoomBtn: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(45,49,51,0.82)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    elevation: 3,
  },
  zoomBtnText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
    color: COLORS.inverseOnSurface,
  },
  /* ---------- Cards ---------- */
  card: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.onSurface,
    marginBottom: 12,
  },
  cardOverline: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: COLORS.onSurfaceVariant,
  },
  /* ---------- Status badge ---------- */
  statusHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  pulseWrap: {
    width: 10,
    height: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulsePing: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    opacity: 0.4,
  },
  pulseDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  statusBadgeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  /* ---------- Step tracker ---------- */
  stepRow: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 8,
  },
  stepCol: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  stepNode: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNodeActive: {
    backgroundColor: COLORS.secondaryContainer,
  },
  stepNodeDone: {
    backgroundColor: COLORS.tertiaryContainer,
  },
  stepNodeRing: {
    borderWidth: 2,
    borderColor: COLORS.secondaryContainer,
  },
  stepLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
  },
  stepLabelActive: {
    color: COLORS.secondary,
  },
  /* ---------- Info grid ---------- */
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  infoIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTextBox: {
    flex: 1,
    minWidth: 0,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
    color: COLORS.onSurfaceVariant,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  infoGrid2: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  infoMiniCard: {
    flex: 1,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 14,
    padding: 12,
    gap: 2,
  },
  infoMiniHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 2,
  },
  infoMiniLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  infoMiniValue: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  infoMiniSub: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
  },
  descBox: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  descHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  descHeaderText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
    color: COLORS.onSurfaceVariant,
  },
  descText: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.onSurface,
  },
  /* ---------- Authority panel ---------- */
  authorityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  authorityAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorityTextBox: {
    flex: 1,
  },
  authoritySubtitle: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
    marginTop: 2,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  chip: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 16,
  },
  chipIdle: {
    backgroundColor: COLORS.surfaceContainerHigh,
  },
  chipSelectedMenunggu: {
    backgroundColor: COLORS.errorContainer,
  },
  chipSelectedDiproses: {
    backgroundColor: COLORS.secondaryContainer,
  },
  chipSelectedSelesai: {
    backgroundColor: COLORS.tertiaryFixed,
  },
  chipIcon: {
    marginBottom: 4,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  chipIdleText: {
    color: COLORS.onSurfaceVariant,
  },
  chipTextMenunggu: {
    color: COLORS.onErrorContainer,
    fontWeight: '700',
  },
  chipTextOnBlue: {
    color: COLORS.white,
    fontWeight: '700',
  },
  chipTextSelesai: {
    color: COLORS.onTertiaryFixed,
    fontWeight: '700',
  },
  submitBtn: {
    width: '100%',
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.secondary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    elevation: 3,
  },
  submitBtnSuccess: {
    backgroundColor: COLORS.tertiaryContainer,
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
  },
  endpointText: {
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
    color: COLORS.onSurfaceVariant,
    opacity: 0.75,
    marginTop: 10,
  },
  /* ---------- Timeline ---------- */
  timelineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timelineHeaderTag: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.secondary,
    letterSpacing: 0.4,
    marginBottom: 12,
  },
  timelineWrap: {
    paddingLeft: 24,
  },
  timelineTrack: {
    position: 'absolute',
    left: 6,
    top: 8,
    bottom: 8,
    width: 2,
    backgroundColor: COLORS.surfaceContainerHigh,
  },
  timelineItem: {
    marginBottom: 22,
  },
  timelineDot: {
    position: 'absolute',
    left: -24,
    top: 3,
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  timelineDotRing: {
    borderWidth: 4,
    borderColor: COLORS.white,
  },
  timelineBody: {
    gap: 2,
  },
  timelineTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
    color: COLORS.onSurface,
  },
  timelineDesc: {
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.onSurfaceVariant,
  },
  timelineTime: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.outline,
  },
  /* ---------- Modal ---------- */
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(45,49,51,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  modalContent: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
  },
  modalCloseBtn: {
    alignSelf: 'flex-end',
    padding: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.14)',
    marginBottom: 12,
  },
  modalImage: {
    width: '100%',
    height: 420,
    borderRadius: 18,
  },
  modalCaption: {
    marginTop: 14,
    fontSize: 13,
    color: COLORS.inverseOnSurface,
    textAlign: 'center',
  },
});

export default DetailLaporanScreen;
