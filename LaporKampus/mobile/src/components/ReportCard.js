// src/components/ReportCard.js
// Desain kartu laporan diadopsi dari Stitch: 2. Beranda Dashboard

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { getPhotoUrl } from '../api/api';

const ReportCard = ({ report, onPress }) => {
  const photoUrl = getPhotoUrl(report.fotoUrl);

  // Format tanggal ringkas (e.g., "Hari ini, 14:30" atau "18 Sep 2026")
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();

    if (isToday) {
      const timeStr = date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      return `Hari ini, ${timeStr}`;
    }

    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  // Kode tiket singkat (e.g. #LP-2481)
  const ticketId = report._id
    ? `LP-${report._id.slice(-4).toUpperCase()}`
    : 'LP-XXXX';

  // Badge status styling sesuai Stitch semantic tokens
  const renderStatusBadge = () => {
    switch (report.status) {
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

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {/* Top Header: Category Pill + Date + Status Pill */}
      <View style={styles.topRow}>
        <View style={styles.categoryDateRow}>
          <View style={styles.categoryChip}>
            <Text style={styles.categoryChipText}>{report.kategori}</Text>
          </View>
          <Text style={styles.bulletSeparator}>•</Text>
          <Text style={styles.dateText}>{formatDate(report.createdAt)}</Text>
        </View>
        {renderStatusBadge()}
      </View>

      {/* Middle Row: Thumbnail + Details */}
      <View style={styles.bodyRow}>
        {photoUrl ? (
          <Image
            source={{ uri: photoUrl }}
            style={styles.thumbnail}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.noThumbnail}>
            <Text style={styles.noThumbnailText}>📷</Text>
          </View>
        )}

        <View style={styles.infoContainer}>
          <Text style={styles.titleText} numberOfLines={1}>
            {report.deskripsi || 'Laporan Kerusakan'}
          </Text>
          <Text style={styles.descText} numberOfLines={2}>
            {report.deskripsi}
          </Text>
          <View style={styles.locationRow}>
            <Text style={styles.locationPin}>📍</Text>
            <Text style={styles.locationText} numberOfLines={1}>
              {report.lokasi_ruangan}
            </Text>
          </View>
        </View>
      </View>

      {/* Bottom Footer: Ticket ID + CTA Link */}
      <View style={styles.footerRow}>
        <View style={styles.ticketRow}>
          <View style={styles.ticketDot} />
          <Text style={styles.ticketText}>Nomor Laporan: {ticketId}</Text>
        </View>
        <View style={styles.ctaRow}>
          <Text style={styles.ctaText}>Detail Laporan</Text>
          <Text style={styles.ctaArrow}>→</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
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
  statusMenunggu: {
    backgroundColor: '#FEE2E2',
  },
  statusDiproses: {
    backgroundColor: '#FEF3C7',
  },
  statusSelesai: {
    backgroundColor: '#DCFCE7',
  },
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
  titleText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#191C1E',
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
});

export default ReportCard;
