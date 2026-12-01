// src/screens/FormLaporanScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
  Platform,
  Modal,
  FlatList,
  StatusBar,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { getCategories, createReport } from '../api/api';

/* ============================================================
   Stitch Design Tokens — Screen "3. Form Laporan Kerusakan"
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
  secondaryLight: '#EBF2FF',
  primary: '#00236F',
  primaryFixed: '#DCE1FF',
  onSecondary: '#FFFFFF',
  tertiaryContainer: '#004942',
  error: '#BA1A1A',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',
  onSurface: '#191C1E',
  onSurfaceVariant: '#444651',
  outline: '#757682',
  inverseSurface: '#2D3133',
  inverseOnSurface: '#EFF1F3',
};

// Pemetaan ikon kategori fasilitas kampus
const categoryIcon = (name = '') => {
  const n = name.toLowerCase();
  if (n.includes('ac') || n.includes('elektron') || n.includes('listrik') || n.includes('lampu')) return 'ac-unit';
  if (n.includes('furnitur') || n.includes('kursi') || n.includes('meja') || n.includes('perabot')) return 'chair';
  if (n.includes('proyektor') || n.includes('audio') || n.includes('video')) return 'videocam';
  if (n.includes('sanitasi') || n.includes('toilet') || n.includes('air')) return 'water-drop';
  if (n.includes('pintu') || n.includes('jendela') || n.includes('plafon')) return 'door-front';
  return 'build';
};

const FormLaporanScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [lokasiRuangan, setLokasiRuangan] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [draftSaved, setDraftSaved] = useState(false);

  const [isLoadingCategory, setIsLoadingCategory] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await getCategories();
      setCategories(res.data);
      if (res.data.length > 0) {
        setSelectedCategory(res.data[0].nama_kategori);
      }
    } catch (err) {
      console.error('Gagal mengambil kategori:', err);
      // Fallback kategori lokal sesuai blueprint UI
      setCategories([
        { _id: '1', nama_kategori: 'Elektronik & AC' },
        { _id: '2', nama_kategori: 'Furnitur & Meja' },
        { _id: '3', nama_kategori: 'Proyektor & Audio' },
        { _id: '4', nama_kategori: 'Sanitasi & Air' },
        { _id: '5', nama_kategori: 'Pintu & Jendela' },
      ]);
      setSelectedCategory('Elektronik & AC');
    } finally {
      setIsLoadingCategory(false);
    }
  };

  // Pilih foto dari galeri
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Izin Ditolak', 'Aplikasi memerlukan izin untuk mengakses galeri foto');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setImageUri(result.assets[0].uri);
    }
  };

  // Ambil foto dengan kamera
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Izin Ditolak', 'Aplikasi memerlukan izin untuk menggunakan kamera');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setImageUri(result.assets[0].uri);
    }
  };

  // Simpan draf
  const handleSaveDraft = () => {
    setDraftSaved(true);
    Alert.alert('Draf Tersimpan', 'Laporan berhasil disimpan sebagai draf lokal.');
    setTimeout(() => setDraftSaved(false), 1500);
  };

  // Kirim Laporan
  const handleSubmit = async () => {
    if (!selectedCategory) {
      Alert.alert('Peringatan', 'Silakan pilih kategori fasilitas');
      return;
    }
    if (!lokasiRuangan.trim()) {
      Alert.alert('Peringatan', 'Lokasi ruangan wajib diisi');
      return;
    }
    if (!deskripsi.trim()) {
      Alert.alert('Peringatan', 'Deskripsi kerusakan wajib diisi');
      return;
    }

    setIsSubmitting(true);
    setSubmitSuccess(false);
    try {
      const formData = new FormData();
      formData.append('userId', user?.id || user?._id);
      formData.append('kategori', selectedCategory);
      formData.append('lokasi_ruangan', lokasiRuangan.trim());
      formData.append('deskripsi', deskripsi.trim());

      if (imageUri) {
        const uriParts = imageUri.split('.');
        const fileType = uriParts[uriParts.length - 1];
        const filename = imageUri.split('/').pop() || `photo.${fileType}`;

        formData.append('foto', {
          uri: Platform.OS === 'android' ? imageUri : imageUri.replace('file://', ''),
          name: filename,
          type: `image/${fileType === 'jpg' ? 'jpeg' : fileType}`,
        });
      }

      await createReport(formData);
      setSubmitSuccess(true);

      setTimeout(() => {
        setSubmitSuccess(false);
        Alert.alert('Berhasil! 🎉', 'Laporan kerusakan fasilitas berhasil dikirim.', [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]);
      }, 900);
    } catch (error) {
      console.error('Kirim laporan error:', error);
      const msg = error.response?.data?.message || 'Gagal mengirim laporan. Cek koneksi server.';
      Alert.alert('Gagal Mengirim', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const photoName = imageUri ? imageUri.split('/').pop() || 'IMG_Bukti_Kerusakan.jpg' : '';

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      {/* ===== Top App Header ===== */}
      <View style={[styles.header, { paddingTop: insets.top, height: 56 + insets.top }]}>
        <View style={styles.headerBrand}>
          <TouchableOpacity
            style={styles.headerBackBtn}
            onPress={() => navigation.goBack()}
            accessibilityLabel="Kembali"
          >
            <MaterialIcons name="arrow-back" size={22} color={COLORS.onSurface} />
          </TouchableOpacity>
          <View style={styles.headerBrandCol}>
            <Text style={styles.brandOverline}>LAPORKAMPUS</Text>
            <Text style={styles.headerTitle}>Buat Laporan</Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.headerIconBtn}
            accessibilityLabel="Notifikasi"
            onPress={() => Alert.alert('Notifikasi', 'Belum ada notifikasi baru.')}
          >
            <MaterialIcons name="notifications-none" size={22} color={COLORS.onSurfaceVariant} />
          </TouchableOpacity>
          <View style={styles.headerAvatar}>
            <Text style={styles.headerAvatarText}>
              {(user?.nama || 'U')
                .split(' ')
                .map((w) => w[0])
                .slice(0, 2)
                .join('')
                .toUpperCase()}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ===== Introductory Banner & Subtitle ===== */}
        <View style={styles.banner}>
          <View style={styles.bannerTitleRow}>
            <View style={styles.bannerBadge}>
              <MaterialIcons name="build" size={17} color={COLORS.secondary} />
            </View>
            <Text style={styles.bannerTitle}>Buat Laporan Kerusakan</Text>
          </View>
          <Text style={styles.bannerSubtitle}>
            Laporkan fasilitas kampus yang perlu diperbaiki
          </Text>
        </View>

        {/* ===== 1. Kategori Fasilitas ===== */}
        <View style={styles.field}>
          <View style={styles.fieldLabelRow}>
            <Text style={styles.fieldLabel}>Kategori Fasilitas</Text>
            <View style={styles.requiredDot} />
          </View>

          {isLoadingCategory ? (
            <View style={styles.dropdownTrigger}>
              <ActivityIndicator color={COLORS.secondary} />
            </View>
          ) : (
            <TouchableOpacity
              style={styles.dropdownTrigger}
              onPress={() => setModalVisible(true)}
              activeOpacity={0.8}
            >
              <View style={styles.dropdownLeft}>
                <MaterialIcons
                  name={categoryIcon(selectedCategory)}
                  size={22}
                  color={COLORS.secondary}
                />
                <Text style={styles.dropdownText} numberOfLines={1}>
                  {selectedCategory || 'Pilih Kategori'}
                </Text>
              </View>
              <MaterialIcons name="expand-more" size={22} color={COLORS.onSurfaceVariant} />
            </TouchableOpacity>
          )}
        </View>

        {/* ===== 2. Lokasi Ruangan ===== */}
        <View style={styles.field}>
          <View style={styles.fieldLabelRow}>
            <Text style={styles.fieldLabel}>Lokasi Ruangan</Text>
            <View style={styles.requiredDot} />
          </View>
          <View style={styles.inputWrap}>
            <MaterialIcons
              name="pin-drop"
              size={22}
              color={COLORS.secondary}
              style={styles.inputIconLeft}
            />
            <TextInput
              style={styles.inputWithIcon}
              placeholder="Contoh: Gedung B, Ruang 205"
              placeholderTextColor={COLORS.outline}
              value={lokasiRuangan}
              onChangeText={setLokasiRuangan}
            />
            {lokasiRuangan.length > 0 ? (
              <TouchableOpacity
                style={styles.clearBtn}
                onPress={() => setLokasiRuangan('')}
                accessibilityLabel="Bersihkan input lokasi"
              >
                <MaterialIcons name="cancel" size={18} color={COLORS.onSurfaceVariant} />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {/* ===== 3. Deskripsi Kerusakan ===== */}
        <View style={styles.field}>
          <View style={styles.fieldHeader}>
            <View style={styles.fieldLabelRow}>
              <Text style={styles.fieldLabel}>Deskripsi Kerusakan</Text>
              <View style={styles.requiredDot} />
            </View>
            <Text style={styles.charCounter}>{deskripsi.length}/300</Text>
          </View>
          <TextInput
            style={styles.textarea}
            placeholder="Jelaskan kerusakan fasilitas secara singkat..."
            placeholderTextColor={COLORS.outline}
            value={deskripsi}
            onChangeText={(t) => setDeskripsi(t.slice(0, 300))}
            multiline
            numberOfLines={3}
            maxLength={300}
            textAlignVertical="top"
          />
        </View>

        {/* ===== 4. Foto Bukti Kerusakan ===== */}
        <View style={styles.field}>
          <View style={styles.fieldLabelRow}>
            <Text style={styles.fieldLabel}>Foto Bukti Kerusakan</Text>
            <View style={styles.requiredDot} />
          </View>

          {/* Action buttons (Camera & Gallery) */}
          <View style={styles.photoBtnRow}>
            <TouchableOpacity style={styles.photoBtn} onPress={takePhoto} activeOpacity={0.8}>
              <MaterialIcons name="photo-camera" size={20} color={COLORS.secondary} />
              <Text style={styles.photoBtnText}>Dari Kamera</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.photoBtn} onPress={pickImage} activeOpacity={0.8}>
              <MaterialIcons name="photo-library" size={20} color={COLORS.secondary} />
              <Text style={styles.photoBtnText}>Dari Galeri</Text>
            </TouchableOpacity>
          </View>

          {/* Selected photo preview card */}
          {imageUri ? (
            <View style={styles.previewContainer}>
              <View style={styles.previewImageWrap}>
                <Image source={{ uri: imageUri }} style={styles.previewImage} resizeMode="cover" />

                {/* Quick actions on overlay */}
                <View style={styles.previewActions}>
                  <TouchableOpacity
                    style={styles.replaceBtn}
                    onPress={pickImage}
                    accessibilityLabel="Ganti foto bukti"
                  >
                    <MaterialIcons name="cached" size={15} color={COLORS.onSurface} />
                    <Text style={styles.replaceBtnText}>Ganti</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.removeBtn}
                    onPress={() => setImageUri(null)}
                    accessibilityLabel="Hapus foto bukti"
                  >
                    <MaterialIcons name="close" size={16} color={COLORS.onErrorContainer} />
                  </TouchableOpacity>
                </View>

                {/* Metadata tag at bottom */}
                <View style={styles.metaTag}>
                  <Text style={styles.metaTagName} numberOfLines={1}>
                    {photoName}
                  </Text>
                  <Text style={styles.metaTagSize}>1.8 MB</Text>
                </View>
              </View>
            </View>
          ) : null}
        </View>

        {/* ===== Action Buttons ===== */}
        <View style={styles.actionCol}>
          <TouchableOpacity
            style={[styles.submitBtn, submitSuccess && styles.submitBtnSuccess]}
            onPress={handleSubmit}
            disabled={isSubmitting}
            activeOpacity={0.88}
          >
            <MaterialIcons
              name={submitSuccess ? 'check-circle' : 'send'}
              size={20}
              color={COLORS.white}
            />
            <Text style={styles.submitBtnText}>
              {isSubmitting ? 'Mengirimkan...' : submitSuccess ? 'Terkirim!' : 'Kirim Laporan'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.saveDraftBtn}
            onPress={handleSaveDraft}
            activeOpacity={0.7}
          >
            <MaterialIcons
              name={draftSaved ? 'check' : 'bookmark-border'}
              size={18}
              color={COLORS.onSurfaceVariant}
            />
            <Text style={styles.saveDraftBtnText}>
              {draftSaved ? 'Draf Tersimpan' : 'Simpan sebagai Draf'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* ===== Modal Pemilih Kategori ===== */}
        <Modal
          visible={modalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setModalVisible(false)}
          >
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Pilih Kategori Fasilitas</Text>
              <FlatList
                data={categories}
                keyExtractor={(item, index) => item._id || index.toString()}
                renderItem={({ item }) => {
                  const active = selectedCategory === item.nama_kategori;
                  return (
                    <TouchableOpacity
                      style={[styles.categoryItem, active && styles.categoryItemSelected]}
                      onPress={() => {
                        setSelectedCategory(item.nama_kategori);
                        setModalVisible(false);
                      }}
                      activeOpacity={0.8}
                    >
                      <View style={styles.categoryItemLeft}>
                        <MaterialIcons
                          name={categoryIcon(item.nama_kategori)}
                          size={20}
                          color={active ? COLORS.secondary : COLORS.onSurfaceVariant}
                        />
                        <Text
                          style={[
                            styles.categoryItemText,
                            active && styles.categoryItemTextSelected,
                          ]}
                        >
                          {item.nama_kategori}
                        </Text>
                      </View>
                      {active ? (
                        <MaterialIcons name="check" size={18} color={COLORS.secondary} />
                      ) : null}
                    </TouchableOpacity>
                  );
                }}
              />
            </View>
          </TouchableOpacity>
        </Modal>
      </ScrollView>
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
    gap: 10,
    flex: 1,
  },
  headerBackBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -6,
  },
  headerBrandCol: {
    flexDirection: 'column',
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
    backgroundColor: COLORS.primaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerAvatarText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
  },
  /* ---------- Scroll ---------- */
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 40,
    gap: 20,
  },
  /* ---------- Banner ---------- */
  banner: {
    gap: 4,
    paddingTop: 4,
  },
  bannerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bannerBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 81, 213, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.2,
    color: COLORS.onSurface,
  },
  bannerSubtitle: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
  },
  /* ---------- Fields ---------- */
  field: {
    gap: 6,
  },
  fieldHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fieldLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  requiredDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.error,
  },
  charCounter: {
    fontSize: 11,
    color: COLORS.onSurfaceVariant,
    fontWeight: '500',
  },
  /* ---------- Dropdown ---------- */
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
    paddingHorizontal: 14,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 12,
  },
  dropdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  dropdownText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.onSurface,
    flexShrink: 1,
  },
  /* ---------- Input Text ---------- */
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 12,
    height: 48,
    paddingRight: 10,
  },
  inputIconLeft: {
    marginLeft: 12,
  },
  inputWithIcon: {
    flex: 1,
    height: 48,
    paddingHorizontal: 10,
    fontSize: 14,
    color: COLORS.onSurface,
  },
  clearBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textarea: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 12,
    padding: 14,
    minHeight: 88,
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.onSurface,
  },
  /* ---------- Photo Section ---------- */
  photoBtnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  photoBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLow,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  photoBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  previewContainer: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 12,
    padding: 8,
    marginTop: 2,
  },
  previewImageWrap: {
    width: '100%',
    height: 176,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceContainer,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewActions: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    gap: 6,
  },
  replaceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 28,
    paddingHorizontal: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    elevation: 2,
  },
  replaceBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  removeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.errorContainer,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  metaTag: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(45, 49, 51, 0.75)',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  metaTagName: {
    fontSize: 11,
    color: COLORS.inverseOnSurface,
    flex: 1,
  },
  metaTagSize: {
    fontSize: 11,
    color: COLORS.surfaceContainerHighest,
  },
  /* ---------- Actions ---------- */
  actionCol: {
    gap: 8,
    paddingTop: 6,
  },
  submitBtn: {
    width: '100%',
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.secondary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    elevation: 4,
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
  },
  submitBtnSuccess: {
    backgroundColor: COLORS.tertiaryContainer,
    shadowColor: COLORS.tertiaryContainer,
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
  },
  saveDraftBtn: {
    width: '100%',
    height: 44,
    borderRadius: 12,
    backgroundColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  saveDraftBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.onSurfaceVariant,
  },
  /* ---------- Modal ---------- */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(25, 28, 30, 0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    maxHeight: '70%',
    elevation: 6,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.onSurface,
    marginBottom: 12,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 4,
  },
  categoryItemSelected: {
    backgroundColor: COLORS.surfaceContainerLow,
  },
  categoryItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  categoryItemText: {
    fontSize: 14,
    color: COLORS.onSurface,
  },
  categoryItemTextSelected: {
    color: COLORS.secondary,
    fontWeight: '700',
  },
});

export default FormLaporanScreen;
