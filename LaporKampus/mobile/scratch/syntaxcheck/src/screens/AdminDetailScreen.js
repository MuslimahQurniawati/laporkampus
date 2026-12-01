import { jsx, jsxs } from "react/jsx-runtime";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Modal,
  Alert,
  ActivityIndicator,
  StatusBar
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getPhotoUrl, updateReportStatus } from "../api/api";
const COLORS = {
  background: "#F8FAFC",
  surface: "#F8FAFC",
  card: "#FFFFFF",
  surfaceContainerLow: "#F1F5F9",
  surfaceContainer: "#ECEEF0",
  surfaceContainerHigh: "#E2E8F0",
  border: "#E2E8F0",
  primary: "#1E3A8A",
  // Institutional Navy
  primaryContainer: "#1E3A8A",
  primaryFixed: "#DBEAFE",
  onPrimaryFixed: "#1E3A8A",
  secondary: "#2563EB",
  // Tech Blue
  secondaryContainer: "#2563EB",
  secondaryFixed: "#EFF6FF",
  onSecondaryFixed: "#1D4ED8",
  tertiary: "#0D9488",
  tertiaryFixed: "#CCFBF1",
  onTertiaryFixed: "#0F766E",
  success: "#059669",
  // Emerald-600
  successBg: "#ECFDF5",
  // Emerald-50
  warning: "#D97706",
  // Amber-600
  warningBg: "#FFFBEB",
  // Amber-50
  error: "#DC2626",
  // Red-600
  errorContainer: "#FEF2F2",
  // Red-50
  onErrorContainer: "#991B1B",
  onSurface: "#0F172A",
  // Slate-900
  onSurfaceVariant: "#475569",
  // Slate-600
  outline: "#94A3B8",
  // Slate-400
  white: "#FFFFFF"
};
const STATUS_OPTIONS = [
  {
    key: "Menunggu",
    label: "Menunggu",
    sublabel: "Perlu respon & verifikasi tim",
    icon: "hourglass-empty",
    activeBg: "#FEF2F2",
    activeBorder: COLORS.error,
    activeText: COLORS.error,
    badgeBg: COLORS.errorContainer,
    badgeText: COLORS.onErrorContainer
  },
  {
    key: "Diproses",
    label: "Diproses",
    sublabel: "Sedang dikerjakan teknisi sarpras",
    icon: "engineering",
    activeBg: COLORS.secondaryFixed,
    activeBorder: COLORS.secondary,
    activeText: COLORS.secondary,
    badgeBg: COLORS.secondaryFixed,
    badgeText: COLORS.onSecondaryFixed
  },
  {
    key: "Selesai",
    label: "Selesai",
    sublabel: "Perbaikan tuntas terverifikasi",
    icon: "check-circle",
    activeBg: COLORS.successBg,
    activeBorder: COLORS.success,
    activeText: COLORS.success,
    badgeBg: COLORS.successBg,
    badgeText: COLORS.success
  }
];
const AdminDetailScreen = ({ route, navigation }) => {
  const insets = useSafeAreaInsets();
  const initialReport = route.params?.report || {};
  const [report, setReport] = useState(initialReport);
  const [currentStatus, setCurrentStatus] = useState(initialReport.status || "Menunggu");
  const [isUpdating, setIsUpdating] = useState(false);
  const [isPhotoModalVisible, setIsPhotoModalVisible] = useState(false);
  const photoUrl = getPhotoUrl(report.fotoUrl);
  const studentName = report.userId?.nama || "Mahasiswa Kampus";
  const studentNim = report.userId?.nim || "-";
  const reportCode = `#LP-${report._id ? report._id.slice(-4).toUpperCase() : "----"}`;
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const d = new Date(dateString);
    return d.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };
  const handleStatusChange = async (newStatus) => {
    if (newStatus === currentStatus) return;
    Alert.alert(
      "Konfirmasi Perubahan Status",
      `Ubah status laporan ${reportCode} menjadi "${newStatus}"?`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Ya, Ubah",
          onPress: async () => {
            setIsUpdating(true);
            try {
              const res = await updateReportStatus(report._id, newStatus);
              setCurrentStatus(newStatus);
              setReport((prev) => ({
                ...prev,
                status: newStatus,
                updatedAt: (/* @__PURE__ */ new Date()).toISOString()
              }));
              Alert.alert(
                "Berhasil! \u{1F389}",
                `Status penanganan fasilitas telah diperbarui menjadi "${newStatus}".`
              );
            } catch (error) {
              console.error("Update status error:", error);
              const errMsg = error.response?.data?.message || "Gagal memperbarui status laporan ke server.";
              Alert.alert("Gagal", errMsg);
            } finally {
              setIsUpdating(false);
            }
          }
        }
      ]
    );
  };
  return /* @__PURE__ */ jsxs(View, { style: styles.root, children: [
    /* @__PURE__ */ jsx(StatusBar, { backgroundColor: COLORS.card, barStyle: "dark-content" }),
    /* @__PURE__ */ jsx(View, { style: [styles.topAppBar, { paddingTop: insets.top + 8 }], children: /* @__PURE__ */ jsxs(View, { style: styles.appBarContent, children: [
      /* @__PURE__ */ jsx(
        TouchableOpacity,
        {
          style: styles.backButton,
          onPress: () => navigation.goBack(),
          activeOpacity: 0.7,
          children: /* @__PURE__ */ jsx(MaterialIcons, { name: "arrow-back", size: 22, color: COLORS.onSurface })
        }
      ),
      /* @__PURE__ */ jsxs(View, { style: styles.appBarTitleCol, children: [
        /* @__PURE__ */ jsx(Text, { style: styles.appBarCode, children: reportCode }),
        /* @__PURE__ */ jsx(Text, { style: styles.appBarTitle, children: "Manajemen Tiket Laporan" })
      ] }),
      /* @__PURE__ */ jsx(View, { style: styles.appBarRightPlaceholder })
    ] }) }),
    /* @__PURE__ */ jsxs(
      ScrollView,
      {
        contentContainerStyle: [
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + 30 }
        ],
        showsVerticalScrollIndicator: false,
        children: [
          /* @__PURE__ */ jsxs(View, { style: styles.statusBanner, children: [
            /* @__PURE__ */ jsxs(View, { style: styles.statusBannerLeft, children: [
              /* @__PURE__ */ jsx(
                View,
                {
                  style: [
                    styles.statusDot,
                    {
                      backgroundColor: currentStatus === "Menunggu" ? COLORS.error : currentStatus === "Diproses" ? COLORS.secondary : COLORS.success
                    }
                  ]
                }
              ),
              /* @__PURE__ */ jsxs(Text, { style: styles.statusBannerText, children: [
                "Status Saat Ini: ",
                /* @__PURE__ */ jsx(Text, { style: styles.statusBannerBold, children: currentStatus })
              ] })
            ] }),
            isUpdating && /* @__PURE__ */ jsxs(View, { style: styles.updatingBadge, children: [
              /* @__PURE__ */ jsx(ActivityIndicator, { size: "small", color: COLORS.primary }),
              /* @__PURE__ */ jsx(Text, { style: styles.updatingText, children: "Menyimpan..." })
            ] })
          ] }),
          /* @__PURE__ */ jsxs(View, { style: styles.sectionCard, children: [
            /* @__PURE__ */ jsxs(View, { style: styles.cardHeaderRow, children: [
              /* @__PURE__ */ jsxs(View, { style: styles.cardHeaderTitleGroup, children: [
                /* @__PURE__ */ jsx(MaterialIcons, { name: "image", size: 18, color: COLORS.primary }),
                /* @__PURE__ */ jsx(Text, { style: styles.cardHeaderTitle, children: "Foto Bukti Kerusakan" })
              ] }),
              photoUrl && /* @__PURE__ */ jsx(
                TouchableOpacity,
                {
                  onPress: () => setIsPhotoModalVisible(true),
                  activeOpacity: 0.7,
                  children: /* @__PURE__ */ jsx(Text, { style: styles.viewFullPhotoText, children: "Perbesar \u{1F50D}" })
                }
              )
            ] }),
            photoUrl ? /* @__PURE__ */ jsxs(
              TouchableOpacity,
              {
                onPress: () => setIsPhotoModalVisible(true),
                activeOpacity: 0.92,
                style: styles.photoContainer,
                children: [
                  /* @__PURE__ */ jsx(
                    Image,
                    {
                      source: { uri: photoUrl },
                      style: styles.evidenceImage,
                      resizeMode: "cover"
                    }
                  ),
                  /* @__PURE__ */ jsxs(View, { style: styles.photoOverlayBadge, children: [
                    /* @__PURE__ */ jsx(MaterialIcons, { name: "zoom-in", size: 16, color: COLORS.white }),
                    /* @__PURE__ */ jsx(Text, { style: styles.photoOverlayText, children: "Ketuk untuk perbesar" })
                  ] })
                ]
              }
            ) : /* @__PURE__ */ jsxs(View, { style: styles.noPhotoContainer, children: [
              /* @__PURE__ */ jsx(MaterialIcons, { name: "photo-camera", size: 40, color: COLORS.outline }),
              /* @__PURE__ */ jsx(Text, { style: styles.noPhotoTitle, children: "Tidak ada foto terlampir" }),
              /* @__PURE__ */ jsx(Text, { style: styles.noPhotoDesc, children: "Pelapor tidak menyertakan foto saat membuat laporan ini." })
            ] })
          ] }),
          /* @__PURE__ */ jsxs(View, { style: styles.sectionCard, children: [
            /* @__PURE__ */ jsxs(View, { style: styles.cardHeaderRow, children: [
              /* @__PURE__ */ jsxs(View, { style: styles.cardHeaderTitleGroup, children: [
                /* @__PURE__ */ jsx(MaterialIcons, { name: "published-with-changes", size: 18, color: COLORS.primary }),
                /* @__PURE__ */ jsx(Text, { style: styles.cardHeaderTitle, children: "Ubah Status Penanganan" })
              ] }),
              /* @__PURE__ */ jsx(Text, { style: styles.headerHint, children: "PUT /api/reports/:id/status" })
            ] }),
            /* @__PURE__ */ jsx(Text, { style: styles.sectionSubtext, children: "Pilih status berikut untuk memperbarui progres penanganan fasilitas kampus secara real-time:" }),
            /* @__PURE__ */ jsx(View, { style: styles.statusButtonsContainer, children: STATUS_OPTIONS.map((opt) => {
              const isSelected = currentStatus === opt.key;
              return /* @__PURE__ */ jsxs(
                TouchableOpacity,
                {
                  style: [
                    styles.statusOptionButton,
                    isSelected && {
                      backgroundColor: opt.activeBg,
                      borderColor: opt.activeBorder,
                      borderWidth: 2
                    }
                  ],
                  onPress: () => handleStatusChange(opt.key),
                  disabled: isUpdating,
                  activeOpacity: 0.8,
                  children: [
                    /* @__PURE__ */ jsxs(View, { style: styles.statusOptionLeft, children: [
                      /* @__PURE__ */ jsx(
                        View,
                        {
                          style: [
                            styles.statusOptionIconCircle,
                            isSelected && { backgroundColor: opt.activeBorder }
                          ],
                          children: /* @__PURE__ */ jsx(
                            MaterialIcons,
                            {
                              name: opt.icon,
                              size: 18,
                              color: isSelected ? COLORS.white : COLORS.outline
                            }
                          )
                        }
                      ),
                      /* @__PURE__ */ jsxs(View, { style: styles.statusOptionTextCol, children: [
                        /* @__PURE__ */ jsx(
                          Text,
                          {
                            style: [
                              styles.statusOptionTitle,
                              isSelected && { color: opt.activeText, fontWeight: "800" }
                            ],
                            children: opt.label
                          }
                        ),
                        /* @__PURE__ */ jsx(Text, { style: styles.statusOptionSub, children: opt.sublabel })
                      ] })
                    ] }),
                    /* @__PURE__ */ jsx(View, { style: styles.statusOptionRight, children: isSelected ? /* @__PURE__ */ jsx(View, { style: [styles.activeCheckCircle, { backgroundColor: opt.activeBorder }], children: /* @__PURE__ */ jsx(MaterialIcons, { name: "check", size: 14, color: COLORS.white }) }) : /* @__PURE__ */ jsx(View, { style: styles.inactiveRadioCircle }) })
                  ]
                },
                opt.key
              );
            }) })
          ] }),
          /* @__PURE__ */ jsxs(View, { style: styles.sectionCard, children: [
            /* @__PURE__ */ jsx(View, { style: styles.cardHeaderRow, children: /* @__PURE__ */ jsxs(View, { style: styles.cardHeaderTitleGroup, children: [
              /* @__PURE__ */ jsx(MaterialIcons, { name: "description", size: 18, color: COLORS.primary }),
              /* @__PURE__ */ jsx(Text, { style: styles.cardHeaderTitle, children: "Informasi Lengkap" })
            ] }) }),
            /* @__PURE__ */ jsxs(View, { style: styles.infoRowGrid, children: [
              /* @__PURE__ */ jsxs(View, { style: styles.infoCol, children: [
                /* @__PURE__ */ jsx(Text, { style: styles.infoLabel, children: "Kategori Fasilitas" }),
                /* @__PURE__ */ jsxs(View, { style: styles.categoryChip, children: [
                  /* @__PURE__ */ jsx(MaterialIcons, { name: "build", size: 14, color: COLORS.primary }),
                  /* @__PURE__ */ jsx(Text, { style: styles.categoryChipText, children: report.kategori || "-" })
                ] })
              ] }),
              /* @__PURE__ */ jsxs(View, { style: styles.infoCol, children: [
                /* @__PURE__ */ jsx(Text, { style: styles.infoLabel, children: "Lokasi Ruangan" }),
                /* @__PURE__ */ jsxs(View, { style: styles.locationChip, children: [
                  /* @__PURE__ */ jsx(MaterialIcons, { name: "location-on", size: 14, color: COLORS.secondary }),
                  /* @__PURE__ */ jsx(Text, { style: styles.locationChipText, children: report.lokasi_ruangan || "-" })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsx(View, { style: styles.divider }),
            /* @__PURE__ */ jsxs(View, { style: styles.infoBlock, children: [
              /* @__PURE__ */ jsx(Text, { style: styles.infoLabel, children: "Mahasiswa Pelapor" }),
              /* @__PURE__ */ jsxs(View, { style: styles.reporterCard, children: [
                /* @__PURE__ */ jsx(View, { style: styles.reporterAvatar, children: /* @__PURE__ */ jsx(MaterialIcons, { name: "person", size: 20, color: COLORS.primary }) }),
                /* @__PURE__ */ jsxs(View, { style: styles.reporterDetails, children: [
                  /* @__PURE__ */ jsx(Text, { style: styles.reporterNama, children: studentName }),
                  /* @__PURE__ */ jsxs(Text, { style: styles.reporterNim, children: [
                    "NIM: ",
                    studentNim,
                    " \u2022 Mahasiswa Aktif"
                  ] })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsx(View, { style: styles.divider }),
            /* @__PURE__ */ jsxs(View, { style: styles.infoBlock, children: [
              /* @__PURE__ */ jsx(Text, { style: styles.infoLabel, children: "Waktu Masuk Tiket" }),
              /* @__PURE__ */ jsxs(View, { style: styles.timeRow, children: [
                /* @__PURE__ */ jsx(MaterialIcons, { name: "schedule", size: 16, color: COLORS.outline }),
                /* @__PURE__ */ jsx(Text, { style: styles.timeValueText, children: formatDate(report.createdAt) })
              ] })
            ] }),
            /* @__PURE__ */ jsx(View, { style: styles.divider }),
            /* @__PURE__ */ jsxs(View, { style: styles.infoBlock, children: [
              /* @__PURE__ */ jsx(Text, { style: styles.infoLabel, children: "Rincian Deskripsi Kerusakan" }),
              /* @__PURE__ */ jsx(View, { style: styles.descBox, children: /* @__PURE__ */ jsx(Text, { style: styles.descText, children: report.deskripsi || "Tidak ada deskripsi rinci yang disertakan." }) })
            ] })
          ] }),
          /* @__PURE__ */ jsxs(
            TouchableOpacity,
            {
              style: styles.backToDashboardBtn,
              onPress: () => navigation.navigate("AdminDashboardScreen"),
              activeOpacity: 0.85,
              children: [
                /* @__PURE__ */ jsx(MaterialIcons, { name: "dashboard", size: 18, color: COLORS.primary }),
                /* @__PURE__ */ jsx(Text, { style: styles.backToDashboardText, children: "Kembali ke Admin Dashboard" })
              ]
            }
          )
        ]
      }
    ),
    photoUrl && /* @__PURE__ */ jsx(
      Modal,
      {
        visible: isPhotoModalVisible,
        transparent: true,
        animationType: "fade",
        onRequestClose: () => setIsPhotoModalVisible(false),
        children: /* @__PURE__ */ jsxs(View, { style: styles.modalBackdrop, children: [
          /* @__PURE__ */ jsx(
            TouchableOpacity,
            {
              style: styles.modalCloseBtn,
              onPress: () => setIsPhotoModalVisible(false),
              activeOpacity: 0.8,
              children: /* @__PURE__ */ jsx(MaterialIcons, { name: "close", size: 26, color: COLORS.white })
            }
          ),
          /* @__PURE__ */ jsx(
            Image,
            {
              source: { uri: photoUrl },
              style: styles.modalImage,
              resizeMode: "contain"
            }
          )
        ] })
      }
    )
  ] });
};
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background
  },
  topAppBar: {
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: 16,
    paddingBottom: 10,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3
  },
  appBarContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceContainerLow,
    justifyContent: "center",
    alignItems: "center"
  },
  appBarTitleCol: {
    alignItems: "center"
  },
  appBarCode: {
    fontSize: 11,
    fontWeight: "800",
    color: COLORS.secondary,
    letterSpacing: 0.5
  },
  appBarTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.onSurface
  },
  appBarRightPlaceholder: {
    width: 38
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14
  },
  /* Status Highlight Banner */
  statusBanner: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14
  },
  statusBannerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5
  },
  statusBannerText: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant
  },
  statusBannerBold: {
    fontWeight: "800",
    color: COLORS.onSurface
  },
  updatingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6
  },
  updatingText: {
    fontSize: 11.5,
    color: COLORS.primary,
    fontWeight: "600"
  },
  /* Section Card */
  sectionCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    marginBottom: 14
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12
  },
  cardHeaderTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6
  },
  cardHeaderTitle: {
    fontSize: 14.5,
    fontWeight: "700",
    color: COLORS.onSurface
  },
  headerHint: {
    fontSize: 10.5,
    color: COLORS.outline,
    fontFamily: "monospace"
  },
  viewFullPhotoText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.secondary
  },
  sectionSubtext: {
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    lineHeight: 17,
    marginBottom: 12
  },
  /* Foto Laporan */
  photoContainer: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    overflow: "hidden",
    position: "relative",
    backgroundColor: COLORS.surfaceContainerLow
  },
  evidenceImage: {
    width: "100%",
    height: "100%"
  },
  photoOverlayBadge: {
    position: "absolute",
    bottom: 8,
    right: 8,
    backgroundColor: "rgba(15, 23, 42, 0.75)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 4
  },
  photoOverlayText: {
    fontSize: 10.5,
    color: COLORS.white,
    fontWeight: "600"
  },
  noPhotoContainer: {
    paddingVertical: 28,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: "dashed",
    gap: 4
  },
  noPhotoTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.onSurface,
    marginTop: 4
  },
  noPhotoDesc: {
    fontSize: 11,
    color: COLORS.outline,
    textAlign: "center",
    maxWidth: 240
  },
  /* Status Buttons Selector */
  statusButtonsContainer: {
    gap: 8
  },
  statusOptionButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerLow,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  statusOptionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1
  },
  statusOptionIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.card,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border
  },
  statusOptionTextCol: {
    flex: 1
  },
  statusOptionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.onSurface
  },
  statusOptionSub: {
    fontSize: 11,
    color: COLORS.onSurfaceVariant,
    marginTop: 1
  },
  statusOptionRight: {
    marginLeft: 8
  },
  activeCheckCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center"
  },
  inactiveRadioCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: COLORS.outline
  },
  /* Informasi Lengkap */
  infoRowGrid: {
    flexDirection: "row",
    gap: 10
  },
  infoCol: {
    flex: 1
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.outline,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 6
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.primaryFixed,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8
  },
  categoryChipText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: COLORS.primary,
    flexShrink: 1
  },
  locationChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.secondaryFixed,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8
  },
  locationChipText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: COLORS.onSecondaryFixed,
    flexShrink: 1
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 12
  },
  infoBlock: {
    width: "100%"
  },
  reporterCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.surfaceContainerLow,
    padding: 10,
    borderRadius: 10
  },
  reporterAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.card,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border
  },
  reporterDetails: {
    flex: 1
  },
  reporterNama: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.onSurface
  },
  reporterNim: {
    fontSize: 11.5,
    color: COLORS.onSurfaceVariant
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6
  },
  timeValueText: {
    fontSize: 12.5,
    color: COLORS.onSurface,
    fontWeight: "600"
  },
  descBox: {
    backgroundColor: COLORS.surfaceContainerLow,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  descText: {
    fontSize: 13,
    color: COLORS.onSurface,
    lineHeight: 19
  },
  /* Back to Dashboard Button */
  backToDashboardBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.primaryFixed,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(30, 58, 138, 0.15)",
    marginTop: 4
  },
  backToDashboardText: {
    fontSize: 13.5,
    fontWeight: "700",
    color: COLORS.primary
  },
  /* Modal Zoom */
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.92)",
    justifyContent: "center",
    alignItems: "center",
    position: "relative"
  },
  modalCloseBtn: {
    position: "absolute",
    top: 40,
    right: 20,
    zIndex: 10,
    padding: 8
  },
  modalImage: {
    width: "94%",
    height: "80%"
  }
});
export default AdminDetailScreen;
