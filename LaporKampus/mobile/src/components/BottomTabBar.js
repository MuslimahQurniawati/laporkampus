// src/components/BottomTabBar.js
// Desain UI Bottom Tab Bar diadopsi dari Stitch: 2. Beranda Dashboard (ID: 5a2fd13bac2f46c583c06cba3f036371)

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/* ============================================================
   Stitch Design Tokens: Colors
   ============================================================ */
const COLORS = {
  white: '#FFFFFF',
  secondary: '#0051D5',
  onSurface: '#191C1E',
  onSurfaceVariant: '#444651',
  outline: '#757682',
  surfaceContainer: '#ECEEF0',
};

const BottomTabBar = ({ activeTab = 'beranda', navigation, onTabPress }) => {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 8);

  const handleTab = (tabName, route) => {
    if (onTabPress && onTabPress(tabName)) {
      return;
    }
    if (activeTab === tabName) return;

    if (route && navigation) {
      navigation.navigate(route);
    }
  };

  return (
    <View style={[styles.navContainer, { paddingBottom: bottomPadding }]}>
      <View style={styles.navRow}>
        {/* Tab 1: Beranda */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => handleTab('beranda', 'Home')}
          activeOpacity={0.7}
          accessibilityRole="tab"
          accessibilityLabel="Beranda"
        >
          <MaterialIcons
            name="home"
            size={24}
            color={activeTab === 'beranda' ? COLORS.secondary : COLORS.outline}
          />
          <Text
            style={[
              styles.tabLabel,
              activeTab === 'beranda' && styles.tabLabelActive,
            ]}
          >
            Beranda
          </Text>
        </TouchableOpacity>

        {/* Tab 2: Lapor (Seragam dengan style tab lainnya) */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => handleTab('lapor', 'FormLaporan')}
          activeOpacity={0.7}
          accessibilityRole="tab"
          accessibilityLabel="Buat Laporan Baru"
        >
          <MaterialIcons
            name="add-a-photo"
            size={24}
            color={activeTab === 'lapor' ? COLORS.secondary : COLORS.outline}
          />
          <Text
            style={[
              styles.tabLabel,
              activeTab === 'lapor' && styles.tabLabelActive,
            ]}
          >
            Lapor
          </Text>
        </TouchableOpacity>

        {/* Tab 3: Riwayat */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => handleTab('riwayat', 'RiwayatLaporan')}
          activeOpacity={0.7}
          accessibilityRole="tab"
          accessibilityLabel="Riwayat Laporan"
        >
          <MaterialIcons
            name="assignment"
            size={24}
            color={activeTab === 'riwayat' ? COLORS.secondary : COLORS.outline}
          />
          <Text
            style={[
              styles.tabLabel,
              activeTab === 'riwayat' && styles.tabLabelActive,
            ]}
          >
            Riwayat
          </Text>
        </TouchableOpacity>

        {/* Tab 4: Profil */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => handleTab('profil', 'Profile')}
          activeOpacity={0.7}
          accessibilityRole="tab"
          accessibilityLabel="Profil Mahasiswa"
        >
          <MaterialIcons
            name="person"
            size={24}
            color={activeTab === 'profil' ? COLORS.secondary : COLORS.outline}
          />
          <Text
            style={[
              styles.tabLabel,
              activeTab === 'profil' && styles.tabLabelActive,
            ]}
          >
            Profil
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  navContainer: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceContainer,
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 10,
    width: '100%',
    zIndex: 50,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 60,
    paddingHorizontal: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    minWidth: 56,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.onSurfaceVariant,
    marginTop: 3,
    letterSpacing: 0.2,
  },
  tabLabelActive: {
    color: COLORS.secondary,
    fontWeight: '800',
  },
});

export default BottomTabBar;
