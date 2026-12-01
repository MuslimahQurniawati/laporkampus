// src/components/StatusBadge.js
// Komponen badge warna untuk menampilkan status laporan

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const statusConfig = {
  Menunggu: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5',
    textColor: '#DC2626',
    emoji: '🔴',
  },
  Diproses: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FCD34D',
    textColor: '#D97706',
    emoji: '🟡',
  },
  Selesai: {
    backgroundColor: '#F0FDF4',
    borderColor: '#86EFAC',
    textColor: '#16A34A',
    emoji: '🟢',
  },
};

const StatusBadge = ({ status }) => {
  const config = statusConfig[status] || statusConfig['Menunggu'];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: config.backgroundColor,
          borderColor: config.borderColor,
        },
      ]}
    >
      <Text style={[styles.text, { color: config.textColor }]}>
        {config.emoji} {status}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});

export default StatusBadge;
