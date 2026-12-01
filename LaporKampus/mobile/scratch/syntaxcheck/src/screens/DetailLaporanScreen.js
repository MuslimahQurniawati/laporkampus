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
  Share,
  StatusBar
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getPhotoUrl, updateReportStatus } from "../api/api";
const COLORS = {
  surface: "#F7F9FB",
  white: "#FFFFFF",
  surfaceContainerLow: "#F2F4F6",
  surfaceContainer: "#ECEEF0",
  surfaceContainerHigh: "#E6E8EA",
  surfaceContainerHighest: "#E0E3E5",
  secondary: "#0051D5",
  secondaryContainer: "#316BF3",
  primary: "#00236F",
  primaryFixed: "#DCE1FF",
  onPrimaryFixed: "#00164E",
  secondaryFixed: "#DBE1FF",
  onSecondaryFixed: "#00174B",
  tertiaryFixed: "#89F5E7",
  onTertiaryFixed: "#00201D",
  tertiaryContainer: "#004942",
  tertiaryFixedDim: "#6BD8CB",
  error: "#BA1A1A",
  errorContainer: "#FFDAD6",
  onErrorContainer: "#93000A",
  onSurface: "#191C1E",
  onSurfaceVariant: "#444651",
  outline: "#757682",
  inverseSurface: "#2D3133",
  inverseOnSurface: "#EFF1F3"
};
const STATUS_FLOW = ["Menunggu", "Diproses", "Selesai"];
const STATUS_META = {
  Menunggu: {
    label: "Menunggu Verifikasi",
    badgeBg: COLORS.errorContainer,
    badgeText: COLORS.onErrorContainer,
    dot: COLORS.error
  },
  Diproses: {
    label: "Diproses Teknisi",
    badgeBg: COLORS.secondaryFixed,
    badgeText: COLORS.onSecondaryFixed,
    dot: COLORS.secondary
  },
  Selesai: {
    label: "Selesai Diperbaiki",
    badgeBg: COLORS.tertiaryFixed,
    badgeText: COLORS.onTertiaryFixed,
    dot: COLORS.tertiaryContainer
  }
};
const STEP_META = [
  { label: "1. Menunggu", icon: "schedule" },
  { label: "2. Diproses", icon: "build" },
  { label: "3. Selesai", icon: "check" }
];
const CHIP_META = [
  { key: "Menunggu", label: "Menunggu", icon: "schedule" },
  { key: "Diproses", label: "Diproses", icon: "engineering" },
  { key: "Selesai", label: "Selesai", icon: "check-circle" }
];
const LOG_COPY = {
  Diproses: {
    title: "Status Berubah: Sedang Dikerjakan",
    desc: "Teknisi kampus telah menerima laporan dan melakukan inspeksi fisik di lokasi."
  },
  Selesai: {
    title: "Status Berubah: Penanganan Selesai",
    desc: "Fasilitas berhasil diperbaiki dan diverifikasi oleh supervisor sarpras."
  },
  Menunggu: {
    title: "Status Dikembalikan: Menunggu Verifikasi",
    desc: "Laporan dikembalikan ke antrean verifikasi petugas sarpras."
  }
};
const DetailLaporanScreen = ({ route, navigation }) => {
  const insets = useSafeAreaInsets();
  const initialReport = route.params?.report || {};
  const [report, setReport] = useState(initialReport);
  const [selectedStatus, setSelectedStatus] = useState(
    initialReport.status || "Menunggu"
  );
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [dynamicLog, setDynamicLog] = useState(null);
  const photoUrl = getPhotoUrl(report.fotoUrl);
  const currentStatus = report.status || "Menunggu";
  const statusMeta = STATUS_META[currentStatus] || STATUS_META.Menunggu;
  const statusIndex = STATUS_FLOW.indexOf(currentStatus);
  const year = report.createdAt ? new Date(report.createdAt).getFullYear() : (/* @__PURE__ */ new Date()).getFullYear();
  const ticketId = `LP-${year}-${(report._id || "0000").slice(-4).toUpperCase()}`;
  const reporterName = report.userId?.nama || "Pelapor";
  const reporterInitials = reporterName.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };
  const formatTime = (dateString) => {
    if (!dateString) return "-";
    const d = new Date(dateString);
    const hh = d.getHours();
    const mm = d.getMinutes() < 10 ? `0${d.getMinutes()}` : d.getMinutes();
    return `${hh}:${mm} WIB`;
  };
  const handleShare = async () => {
    try {
      await Share.share({
        message: `Laporan ${ticketId}
${report.kategori || "-"} \u2014 ${report.lokasi_ruangan || "-"}
Status: ${statusMeta.label}
${report.deskripsi || ""}`
      });
    } catch (err) {
      console.error("Share error:", err);
    }
  };
  const handlePrint = () => {
    Alert.alert(
      "Cetak Laporan",
      `Laporan ${ticketId} siap dicetak (fitur print menyusul).`
    );
  };
  const handleStatusUpdate = async () => {
    if (selectedStatus === currentStatus) {
      Alert.alert("Info", `Status sudah "${currentStatus}".`);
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
        time: `Hari Ini, ${formatTime((/* @__PURE__ */ new Date()).toISOString())}`
      });
      setTimeout(() => setUpdateSuccess(false), 2e3);
    } catch (err) {
      console.error("Update status error:", err);
      Alert.alert("Gagal", "Gagal memperbarui status laporan. Cek koneksi.");
    } finally {
      setIsUpdating(false);
    }
  };
  const renderStep = (step, index) => {
    const isActive = index === statusIndex;
    const isCompleted = index < statusIndex;
    const isDoneStep = index === 2 && (isActive || isCompleted);
    const highlighted = isActive || isCompleted;
    return /* @__PURE__ */ jsxs(View, { style: styles.stepCol, children: [
      /* @__PURE__ */ jsx(
        View,
        {
          style: [
            styles.stepNode,
            highlighted && styles.stepNodeActive,
            isDoneStep && styles.stepNodeDone,
            highlighted && styles.stepNodeRing
          ],
          children: /* @__PURE__ */ jsx(
            MaterialIcons,
            {
              name: isCompleted ? "check" : step.icon,
              size: 16,
              color: highlighted ? COLORS.white : COLORS.onSurfaceVariant
            }
          )
        }
      ),
      /* @__PURE__ */ jsx(Text, { style: [styles.stepLabel, highlighted && styles.stepLabelActive], children: step.label })
    ] }, step.label);
  };
  const renderChip = (chip) => {
    const isSelected = selectedStatus === chip.key;
    let chipStyle = styles.chipIdle;
    let chipTextStyle = styles.chipIdleText;
    let iconColor = COLORS.onSurfaceVariant;
    if (isSelected) {
      if (chip.key === "Menunggu") {
        chipStyle = styles.chipSelectedMenunggu;
        chipTextStyle = styles.chipTextMenunggu;
        iconColor = COLORS.onErrorContainer;
      } else if (chip.key === "Diproses") {
        chipStyle = styles.chipSelectedDiproses;
        chipTextStyle = styles.chipTextOnBlue;
        iconColor = COLORS.white;
      } else {
        chipStyle = styles.chipSelectedSelesai;
        chipTextStyle = styles.chipTextSelesai;
        iconColor = COLORS.onTertiaryFixed;
      }
    }
    return /* @__PURE__ */ jsxs(
      TouchableOpacity,
      {
        style: [styles.chip, chipStyle],
        onPress: () => setSelectedStatus(chip.key),
        activeOpacity: 0.8,
        children: [
          /* @__PURE__ */ jsx(
            MaterialIcons,
            {
              name: chip.icon,
              size: 18,
              color: iconColor,
              style: styles.chipIcon
            }
          ),
          /* @__PURE__ */ jsx(Text, { style: [styles.chipText, chipTextStyle], children: chip.label })
        ]
      },
      chip.key
    );
  };
  const renderTimelineItem = (item, dotColor, key) => /* @__PURE__ */ jsxs(View, { style: styles.timelineItem, children: [
    /* @__PURE__ */ jsx(
      View,
      {
        style: [
          styles.timelineDot,
          { backgroundColor: dotColor },
          styles.timelineDotRing
        ]
      }
    ),
    /* @__PURE__ */ jsxs(View, { style: styles.timelineBody, children: [
      /* @__PURE__ */ jsx(Text, { style: styles.timelineTitle, children: item.title }),
      /* @__PURE__ */ jsx(Text, { style: styles.timelineDesc, children: item.desc }),
      /* @__PURE__ */ jsx(Text, { style: styles.timelineTime, children: item.time })
    ] })
  ] }, key);
  return /* @__PURE__ */ jsxs(View, { style: styles.root, children: [
    /* @__PURE__ */ jsx(StatusBar, { barStyle: "dark-content", backgroundColor: COLORS.white }),
    /* @__PURE__ */ jsxs(View, { style: [styles.header, { paddingTop: insets.top, height: 56 + insets.top }], children: [
      /* @__PURE__ */ jsxs(View, { style: styles.headerLeft, children: [
        /* @__PURE__ */ jsx(
          TouchableOpacity,
          {
            style: styles.headerBackBtn,
            onPress: () => navigation.goBack(),
            accessibilityLabel: "Kembali",
            children: /* @__PURE__ */ jsx(MaterialIcons, { name: "chevron-left", size: 24, color: COLORS.onSurface })
          }
        ),
        /* @__PURE__ */ jsx(View, { style: styles.headerAvatar, children: /* @__PURE__ */ jsx(Text, { style: styles.headerAvatarText, children: reporterInitials }) }),
        /* @__PURE__ */ jsx(Text, { style: styles.headerTitle, numberOfLines: 1, children: "Detail Laporan" })
      ] }),
      /* @__PURE__ */ jsx(View, { style: styles.headerAvatarSmall, children: /* @__PURE__ */ jsx(Text, { style: styles.headerAvatarSmallText, children: reporterInitials }) })
    ] }),
    /* @__PURE__ */ jsxs(
      ScrollView,
      {
        style: styles.scrollView,
        contentContainerStyle: styles.content,
        showsVerticalScrollIndicator: false,
        children: [
          /* @__PURE__ */ jsxs(View, { style: styles.subHeader, children: [
            /* @__PURE__ */ jsxs(
              TouchableOpacity,
              {
                style: styles.backLink,
                onPress: () => navigation.goBack(),
                activeOpacity: 0.7,
                children: [
                  /* @__PURE__ */ jsx(MaterialIcons, { name: "arrow-back", size: 18, color: COLORS.secondary }),
                  /* @__PURE__ */ jsx(Text, { style: styles.backLinkText, children: "Kembali ke Beranda" })
                ]
              }
            ),
            /* @__PURE__ */ jsxs(View, { style: styles.subHeaderActions, children: [
              /* @__PURE__ */ jsx(
                TouchableOpacity,
                {
                  style: styles.roundBtn,
                  onPress: handleShare,
                  accessibilityLabel: "Bagikan Laporan",
                  children: /* @__PURE__ */ jsx(MaterialIcons, { name: "share", size: 18, color: COLORS.onSurfaceVariant })
                }
              ),
              /* @__PURE__ */ jsx(
                TouchableOpacity,
                {
                  style: styles.roundBtn,
                  onPress: handlePrint,
                  accessibilityLabel: "Cetak Laporan",
                  children: /* @__PURE__ */ jsx(MaterialIcons, { name: "print", size: 18, color: COLORS.onSurfaceVariant })
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxs(View, { style: styles.heroCard, children: [
            photoUrl ? /* @__PURE__ */ jsx(
              Image,
              {
                source: { uri: photoUrl },
                style: styles.heroImage,
                resizeMode: "cover"
              }
            ) : /* @__PURE__ */ jsxs(View, { style: styles.heroEmpty, children: [
              /* @__PURE__ */ jsx(MaterialIcons, { name: "image", size: 40, color: COLORS.outline }),
              /* @__PURE__ */ jsx(Text, { style: styles.heroEmptyText, children: "Tidak ada bukti foto" })
            ] }),
            /* @__PURE__ */ jsx(View, { style: styles.ticketChip, children: /* @__PURE__ */ jsxs(Text, { style: styles.ticketChipText, children: [
              "#",
              ticketId
            ] }) }),
            photoUrl ? /* @__PURE__ */ jsxs(
              TouchableOpacity,
              {
                style: styles.zoomBtn,
                onPress: () => setModalVisible(true),
                activeOpacity: 0.85,
                children: [
                  /* @__PURE__ */ jsx(MaterialIcons, { name: "zoom-in", size: 16, color: COLORS.inverseOnSurface }),
                  /* @__PURE__ */ jsx(Text, { style: styles.zoomBtnText, children: "Perbesar Foto" })
                ]
              }
            ) : null
          ] }),
          /* @__PURE__ */ jsxs(View, { style: styles.card, children: [
            /* @__PURE__ */ jsxs(View, { style: styles.statusHeaderRow, children: [
              /* @__PURE__ */ jsx(Text, { style: styles.cardOverline, children: "STATUS TERKINI" }),
              /* @__PURE__ */ jsxs(View, { style: [styles.statusBadge, { backgroundColor: statusMeta.badgeBg }], children: [
                /* @__PURE__ */ jsxs(View, { style: styles.pulseWrap, children: [
                  /* @__PURE__ */ jsx(View, { style: [styles.pulsePing, { backgroundColor: statusMeta.dot }] }),
                  /* @__PURE__ */ jsx(View, { style: [styles.pulseDot, { backgroundColor: statusMeta.dot }] })
                ] }),
                /* @__PURE__ */ jsx(Text, { style: [styles.statusBadgeText, { color: statusMeta.badgeText }], children: statusMeta.label })
              ] })
            ] }),
            /* @__PURE__ */ jsx(View, { style: styles.stepRow, children: STEP_META.map(renderStep) })
          ] }),
          /* @__PURE__ */ jsxs(View, { style: styles.card, children: [
            /* @__PURE__ */ jsx(Text, { style: styles.cardTitle, children: "Informasi Laporan" }),
            /* @__PURE__ */ jsxs(View, { style: styles.infoRow, children: [
              /* @__PURE__ */ jsx(View, { style: [styles.infoIconBox, { backgroundColor: COLORS.primaryFixed }], children: /* @__PURE__ */ jsx(MaterialIcons, { name: "memory", size: 20, color: COLORS.onPrimaryFixed }) }),
              /* @__PURE__ */ jsxs(View, { style: styles.infoTextBox, children: [
                /* @__PURE__ */ jsx(Text, { style: styles.infoLabel, children: "Kategori Fasilitas" }),
                /* @__PURE__ */ jsx(Text, { style: styles.infoValue, numberOfLines: 1, children: report.kategori || "-" })
              ] })
            ] }),
            /* @__PURE__ */ jsxs(View, { style: styles.infoRow, children: [
              /* @__PURE__ */ jsx(View, { style: [styles.infoIconBox, { backgroundColor: COLORS.secondaryFixed }], children: /* @__PURE__ */ jsx(MaterialIcons, { name: "location-on", size: 20, color: COLORS.onSecondaryFixed }) }),
              /* @__PURE__ */ jsxs(View, { style: styles.infoTextBox, children: [
                /* @__PURE__ */ jsx(Text, { style: styles.infoLabel, children: "Lokasi Spesifik" }),
                /* @__PURE__ */ jsx(Text, { style: styles.infoValue, children: report.lokasi_ruangan || "-" })
              ] })
            ] }),
            /* @__PURE__ */ jsxs(View, { style: styles.infoGrid2, children: [
              /* @__PURE__ */ jsxs(View, { style: styles.infoMiniCard, children: [
                /* @__PURE__ */ jsxs(View, { style: styles.infoMiniHeader, children: [
                  /* @__PURE__ */ jsx(MaterialIcons, { name: "person", size: 14, color: COLORS.onSurfaceVariant }),
                  /* @__PURE__ */ jsx(Text, { style: styles.infoMiniLabel, children: "Pelapor" })
                ] }),
                /* @__PURE__ */ jsx(Text, { style: styles.infoMiniValue, numberOfLines: 1, children: reporterName }),
                /* @__PURE__ */ jsxs(Text, { style: styles.infoMiniSub, numberOfLines: 1, children: [
                  "NIM: ",
                  report.userId?.nim || "-"
                ] })
              ] }),
              /* @__PURE__ */ jsxs(View, { style: styles.infoMiniCard, children: [
                /* @__PURE__ */ jsxs(View, { style: styles.infoMiniHeader, children: [
                  /* @__PURE__ */ jsx(MaterialIcons, { name: "schedule", size: 14, color: COLORS.onSurfaceVariant }),
                  /* @__PURE__ */ jsx(Text, { style: styles.infoMiniLabel, children: "Waktu Kirim" })
                ] }),
                /* @__PURE__ */ jsx(Text, { style: styles.infoMiniValue, numberOfLines: 1, children: formatDate(report.createdAt) }),
                /* @__PURE__ */ jsx(Text, { style: styles.infoMiniSub, numberOfLines: 1, children: formatTime(report.createdAt) })
              ] })
            ] }),
            /* @__PURE__ */ jsxs(View, { style: styles.descBox, children: [
              /* @__PURE__ */ jsxs(View, { style: styles.descHeader, children: [
                /* @__PURE__ */ jsx(MaterialIcons, { name: "notes", size: 16, color: COLORS.onSurfaceVariant }),
                /* @__PURE__ */ jsx(Text, { style: styles.descHeaderText, children: "Deskripsi Kerusakan Lengkap" })
              ] }),
              /* @__PURE__ */ jsx(Text, { style: styles.descText, children: report.deskripsi || "-" })
            ] })
          ] }),
          /* @__PURE__ */ jsxs(View, { style: styles.card, children: [
            /* @__PURE__ */ jsxs(View, { style: styles.authorityHeader, children: [
              /* @__PURE__ */ jsx(View, { style: styles.authorityAvatar, children: /* @__PURE__ */ jsx(MaterialIcons, { name: "verified-user", size: 16, color: COLORS.white }) }),
              /* @__PURE__ */ jsxs(View, { style: styles.authorityTextBox, children: [
                /* @__PURE__ */ jsx(Text, { style: [styles.cardTitle, { marginBottom: 0 }], children: "Update Status Laporan" }),
                /* @__PURE__ */ jsx(Text, { style: styles.authoritySubtitle, children: "Panel Otoritas Dosen & Petugas Sarpras" })
              ] })
            ] }),
            /* @__PURE__ */ jsx(View, { style: styles.chipRow, children: CHIP_META.map(renderChip) }),
            /* @__PURE__ */ jsxs(
              TouchableOpacity,
              {
                style: [styles.submitBtn, updateSuccess && styles.submitBtnSuccess],
                onPress: handleStatusUpdate,
                disabled: isUpdating,
                activeOpacity: 0.85,
                children: [
                  /* @__PURE__ */ jsx(
                    MaterialIcons,
                    {
                      name: updateSuccess ? "done" : "sync",
                      size: 18,
                      color: COLORS.white
                    }
                  ),
                  /* @__PURE__ */ jsx(Text, { style: styles.submitBtnText, children: isUpdating ? "Memproses..." : updateSuccess ? "Berhasil Diperbarui!" : "Perbarui Status" })
                ]
              }
            ),
            /* @__PURE__ */ jsxs(Text, { style: styles.endpointText, children: [
              "Endpoint: PUT /api/reports/",
              report._id || ticketId,
              "/status"
            ] })
          ] }),
          /* @__PURE__ */ jsxs(View, { style: styles.card, children: [
            /* @__PURE__ */ jsxs(View, { style: styles.timelineHeader, children: [
              /* @__PURE__ */ jsx(Text, { style: styles.cardTitle, children: "Log Aktivitas" }),
              /* @__PURE__ */ jsx(Text, { style: styles.timelineHeaderTag, children: "Terkini" })
            ] }),
            /* @__PURE__ */ jsxs(View, { style: styles.timelineWrap, children: [
              /* @__PURE__ */ jsx(View, { style: styles.timelineTrack }),
              renderTimelineItem(
                {
                  title: "Laporan Berhasil Dibuat",
                  desc: `Laporan dikirimkan oleh ${reporterName} (Mahasiswa).`,
                  time: `${formatDate(report.createdAt)}, ${formatTime(report.createdAt)}`
                },
                COLORS.primary,
                "log-1"
              ),
              renderTimelineItem(
                {
                  title: "Disposisi Penugasan Teknisi",
                  desc: "Notifikasi diteruskan otomatis ke Tim Teknisi terkait.",
                  time: `${formatDate(report.createdAt)}, ${formatTime(report.createdAt)}`
                },
                COLORS.secondary,
                "log-2"
              ),
              dynamicLog ? renderTimelineItem(dynamicLog, COLORS.tertiaryFixedDim, "log-3") : null
            ] })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsx(
      Modal,
      {
        visible: modalVisible,
        transparent: true,
        animationType: "fade",
        onRequestClose: () => setModalVisible(false),
        children: /* @__PURE__ */ jsx(View, { style: styles.modalBackdrop, children: /* @__PURE__ */ jsxs(View, { style: styles.modalContent, children: [
          /* @__PURE__ */ jsx(
            TouchableOpacity,
            {
              style: styles.modalCloseBtn,
              onPress: () => setModalVisible(false),
              children: /* @__PURE__ */ jsx(MaterialIcons, { name: "close", size: 22, color: COLORS.inverseOnSurface })
            }
          ),
          photoUrl ? /* @__PURE__ */ jsx(
            Image,
            {
              source: { uri: photoUrl },
              style: styles.modalImage,
              resizeMode: "contain"
            }
          ) : null,
          /* @__PURE__ */ jsxs(Text, { style: styles.modalCaption, children: [
            report.lokasi_ruangan || "-",
            " (",
            report.kategori || "Bukti Foto",
            ")"
          ] })
        ] }) })
      }
    )
  ] });
};
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.surface
  },
  /* ---------- Header ---------- */
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 56,
    paddingHorizontal: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.surfaceContainerHigh,
    elevation: 2,
    zIndex: 10
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    minWidth: 0
  },
  headerBackBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: -10
  },
  headerAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.primaryFixed,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 6
  },
  headerAvatarText: {
    fontSize: 11,
    fontWeight: "800",
    color: COLORS.primary
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.onSurface,
    flexShrink: 1
  },
  headerAvatarSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.secondaryFixed,
    alignItems: "center",
    justifyContent: "center"
  },
  headerAvatarSmallText: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.secondary
  },
  /* ---------- Scroll ---------- */
  scrollView: {
    flex: 1
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 40
  },
  /* ---------- Sub-header ---------- */
  subHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    marginBottom: 8
  },
  backLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4
  },
  backLinkText: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.secondary
  },
  subHeaderActions: {
    flexDirection: "row",
    gap: 8
  },
  roundBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceContainerHigh,
    alignItems: "center",
    justifyContent: "center"
  },
  /* ---------- Hero ---------- */
  heroCard: {
    width: "100%",
    height: 240,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: COLORS.white,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#1E3A8A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6
  },
  heroImage: {
    width: "100%",
    height: "100%"
  },
  heroEmpty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.surfaceContainerLow,
    gap: 6
  },
  heroEmptyText: {
    fontSize: 13,
    color: COLORS.outline,
    fontWeight: "600"
  },
  ticketChip: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: "rgba(45,49,51,0.72)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999
  },
  ticketChipText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
    color: COLORS.inverseOnSurface
  },
  zoomBtn: {
    position: "absolute",
    bottom: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(45,49,51,0.82)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    elevation: 3
  },
  zoomBtnText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.4,
    color: COLORS.inverseOnSurface
  },
  /* ---------- Cards ---------- */
  card: {
    width: "100%",
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#1E3A8A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.onSurface,
    marginBottom: 12
  },
  cardOverline: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    color: COLORS.onSurfaceVariant
  },
  /* ---------- Status badge ---------- */
  statusHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999
  },
  pulseWrap: {
    width: 10,
    height: 10,
    alignItems: "center",
    justifyContent: "center"
  },
  pulsePing: {
    position: "absolute",
    width: 10,
    height: 10,
    borderRadius: 5,
    opacity: 0.4
  },
  pulseDot: {
    width: 10,
    height: 10,
    borderRadius: 5
  },
  statusBadgeText: {
    fontSize: 13,
    fontWeight: "700"
  },
  /* ---------- Step tracker ---------- */
  stepRow: {
    flexDirection: "row",
    marginTop: 16,
    gap: 8
  },
  stepCol: {
    flex: 1,
    alignItems: "center",
    gap: 6
  },
  stepNode: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surfaceContainerHigh,
    alignItems: "center",
    justifyContent: "center"
  },
  stepNodeActive: {
    backgroundColor: COLORS.secondaryContainer
  },
  stepNodeDone: {
    backgroundColor: COLORS.tertiaryContainer
  },
  stepNodeRing: {
    borderWidth: 2,
    borderColor: COLORS.secondaryContainer
  },
  stepLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.onSurfaceVariant,
    textAlign: "center"
  },
  stepLabelActive: {
    color: COLORS.secondary
  },
  /* ---------- Info grid ---------- */
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10
  },
  infoIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center"
  },
  infoTextBox: {
    flex: 1,
    minWidth: 0
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.4,
    color: COLORS.onSurfaceVariant,
    marginBottom: 2
  },
  infoValue: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.onSurface
  },
  infoGrid2: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10
  },
  infoMiniCard: {
    flex: 1,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 14,
    padding: 12,
    gap: 2
  },
  infoMiniHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 2
  },
  infoMiniLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.onSurfaceVariant
  },
  infoMiniValue: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.onSurface
  },
  infoMiniSub: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant
  },
  descBox: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 14,
    padding: 14,
    gap: 8
  },
  descHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6
  },
  descHeaderText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.4,
    color: COLORS.onSurfaceVariant
  },
  descText: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.onSurface
  },
  /* ---------- Authority panel ---------- */
  authorityHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14
  },
  authorityAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center"
  },
  authorityTextBox: {
    flex: 1
  },
  authoritySubtitle: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
    marginTop: 2
  },
  chipRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14
  },
  chip: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 16
  },
  chipIdle: {
    backgroundColor: COLORS.surfaceContainerHigh
  },
  chipSelectedMenunggu: {
    backgroundColor: COLORS.errorContainer
  },
  chipSelectedDiproses: {
    backgroundColor: COLORS.secondaryContainer
  },
  chipSelectedSelesai: {
    backgroundColor: COLORS.tertiaryFixed
  },
  chipIcon: {
    marginBottom: 4
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600"
  },
  chipIdleText: {
    color: COLORS.onSurfaceVariant
  },
  chipTextMenunggu: {
    color: COLORS.onErrorContainer,
    fontWeight: "700"
  },
  chipTextOnBlue: {
    color: COLORS.white,
    fontWeight: "700"
  },
  chipTextSelesai: {
    color: COLORS.onTertiaryFixed,
    fontWeight: "700"
  },
  submitBtn: {
    width: "100%",
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.secondary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    elevation: 3
  },
  submitBtnSuccess: {
    backgroundColor: COLORS.tertiaryContainer
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.white
  },
  endpointText: {
    textAlign: "center",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.3,
    color: COLORS.onSurfaceVariant,
    opacity: 0.75,
    marginTop: 10
  },
  /* ---------- Timeline ---------- */
  timelineHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  timelineHeaderTag: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.secondary,
    letterSpacing: 0.4,
    marginBottom: 12
  },
  timelineWrap: {
    paddingLeft: 24
  },
  timelineTrack: {
    position: "absolute",
    left: 6,
    top: 8,
    bottom: 8,
    width: 2,
    backgroundColor: COLORS.surfaceContainerHigh
  },
  timelineItem: {
    marginBottom: 22
  },
  timelineDot: {
    position: "absolute",
    left: -24,
    top: 3,
    width: 14,
    height: 14,
    borderRadius: 7
  },
  timelineDotRing: {
    borderWidth: 4,
    borderColor: COLORS.white
  },
  timelineBody: {
    gap: 2
  },
  timelineTitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.3,
    color: COLORS.onSurface
  },
  timelineDesc: {
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.onSurfaceVariant
  },
  timelineTime: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.outline
  },
  /* ---------- Modal ---------- */
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(45,49,51,0.94)",
    alignItems: "center",
    justifyContent: "center",
    padding: 16
  },
  modalContent: {
    width: "100%",
    maxWidth: 360,
    alignItems: "center"
  },
  modalCloseBtn: {
    alignSelf: "flex-end",
    padding: 8,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.14)",
    marginBottom: 12
  },
  modalImage: {
    width: "100%",
    height: 420,
    borderRadius: 18
  },
  modalCaption: {
    marginTop: 14,
    fontSize: 13,
    color: COLORS.inverseOnSurface,
    textAlign: "center"
  }
});
export default DetailLaporanScreen;
