import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import React, { useState, useCallback, useMemo } from "react";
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
  Image,
  ScrollView
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import {
  getAllReports,
  updateReportStatus,
  deleteReport,
  getPhotoUrl
} from "../api/api";
const COLORS = {
  background: "#F8FAFC",
  surface: "#F8FAFC",
  card: "#FFFFFF",
  surfaceContainerLow: "#F1F5F9",
  surfaceContainer: "#ECEEF0",
  surfaceContainerHigh: "#E2E8F0",
  border: "#E2E8F0",
  borderFocus: "#2563EB",
  primary: "#1E3A8A",
  // Institutional Navy
  primaryContainer: "#1E3A8A",
  primaryFixed: "#DBEAFE",
  // Soft Navy/Blue Badge
  onPrimaryFixed: "#1E3A8A",
  secondary: "#2563EB",
  // Tech Blue
  secondaryContainer: "#2563EB",
  secondaryFixed: "#EFF6FF",
  onSecondaryFixed: "#1D4ED8",
  tertiary: "#0D9488",
  // Teal-600 (Verified markers)
  tertiaryContainer: "#004942",
  tertiaryFixed: "#CCFBF1",
  tertiaryFixedDim: "#89F5E7",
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
  // Red-800
  onSurface: "#0F172A",
  // Slate-900 (High contrast text)
  onSurfaceVariant: "#475569",
  // Slate-600 (Readable secondary text)
  outline: "#94A3B8",
  // Slate-400
  outlineLight: "#CBD5E1",
  // Slate-300
  white: "#FFFFFF"
};
const LOGO_URL = "https://lh3.googleusercontent.com/aida-public/AB6AXuA0ih-SV7O_ay7GRwrdc7PaHdU5h2bl-zhrlCk0AqgwfWeiiKyE2b9OWUG6NTsMMhx0o2Zh4BerORxxYGShmcSFZj35NRlYgg2TotkYZmLyYH_5a-EDRNQ8ZjtpH65wn3dG_5DKLwTJY52hQes8S2iDWn13_2WI5r7qk9Xi8haarFQG1CQAgwkOWo8Y4esUQhAfQ8hMWw_h6X5YNNQD1HtHzM_a9uCU-kbA_UXQLK8mnjrLeuEAfi2z";
const STATUS_FILTERS = [
  { key: "Semua", label: "Semua" },
  { key: "Menunggu", label: "Perlu Tindakan" },
  { key: "Diproses", label: "Sedang Proses" },
  { key: "Selesai", label: "Selesai" }
];
const AdminDashboardScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const fetchAllReports = async (showRefresh = false) => {
    if (showRefresh) setIsRefreshing(true);
    else setIsLoading(true);
    try {
      const response = await getAllReports();
      setReports(response.data);
      applyFilterAndSearch(response.data, activeFilter, searchQuery);
    } catch (error) {
      console.error("Fetch all reports error:", error);
      Alert.alert("Error", "Gagal memuat daftar laporan mahasiswa.");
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
  const applyFilterAndSearch = (data, filter, search) => {
    let result = [...data];
    if (filter !== "Semua") {
      result = result.filter((item) => item.status === filter);
    }
    if (search.trim()) {
      const query = search.toLowerCase();
      result = result.filter((item) => {
        const studentName = item.userId?.nama ? item.userId.nama.toLowerCase() : "";
        const studentNim = item.userId?.nim ? item.userId.nim.toLowerCase() : "";
        const location = item.lokasi_ruangan ? item.lokasi_ruangan.toLowerCase() : "";
        const desc = item.deskripsi ? item.deskripsi.toLowerCase() : "";
        const cat = item.kategori ? item.kategori.toLowerCase() : "";
        return studentName.includes(query) || studentNim.includes(query) || location.includes(query) || desc.includes(query) || cat.includes(query);
      });
    }
    setFilteredReports(result);
  };
  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    applyFilterAndSearch(reports, filter, searchQuery);
  };
  const handleSearchChange = (text) => {
    setSearchQuery(text);
    applyFilterAndSearch(reports, activeFilter, text);
  };
  const updateStatus = async (reportId, newStatus) => {
    setUpdatingId(reportId);
    try {
      await updateReportStatus(reportId, newStatus);
      const updated = reports.map(
        (r) => r._id === reportId ? { ...r, status: newStatus } : r
      );
      setReports(updated);
      applyFilterAndSearch(updated, activeFilter, searchQuery);
      Alert.alert("Sukses", `Status berhasil diperbarui menjadi ${newStatus}`);
    } catch (err) {
      Alert.alert("Gagal", "Tidak dapat mengubah status");
    } finally {
      setUpdatingId(null);
    }
  };
  const handleQuickStatusChange = (reportId, currentStatus) => {
    Alert.alert(
      "Ubah Status Penanganan",
      `Status saat ini: ${currentStatus}
Pilih status baru untuk laporan ini:`,
      [
        {
          text: "\u{1F534} Menunggu",
          onPress: () => updateStatus(reportId, "Menunggu")
        },
        {
          text: "\u{1F7E1} Diproses",
          onPress: () => updateStatus(reportId, "Diproses")
        },
        {
          text: "\u{1F7E2} Selesai",
          onPress: () => updateStatus(reportId, "Selesai")
        },
        { text: "Batal", style: "cancel" }
      ]
    );
  };
  const handleDeleteReport = (reportId) => {
    Alert.alert(
      "Hapus Laporan",
      "Apakah Anda yakin ingin menghapus laporan ini secara permanen dari basis data kampus?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteReport(reportId);
              const updated = reports.filter((r) => r._id !== reportId);
              setReports(updated);
              applyFilterAndSearch(updated, activeFilter, searchQuery);
              Alert.alert("Sukses", "Laporan berhasil dihapus");
            } catch (err) {
              Alert.alert("Gagal", "Gagal menghapus laporan");
            }
          }
        }
      ]
    );
  };
  const handleLogout = () => {
    Alert.alert("Konfirmasi Logout", "Keluar dari sesi Administrator?", [
      { text: "Batal", style: "cancel" },
      { text: "Keluar", style: "destructive", onPress: logout }
    ]);
  };
  const stats = useMemo(() => {
    return {
      total: reports.length,
      menunggu: reports.filter((r) => r.status === "Menunggu").length,
      diproses: reports.filter((r) => r.status === "Diproses").length,
      selesai: reports.filter((r) => r.status === "Selesai").length
    };
  }, [reports]);
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const d = new Date(dateString);
    const now = /* @__PURE__ */ new Date();
    const diffMs = now - d;
    const diffMinutes = Math.floor(diffMs / (1e3 * 60));
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffMinutes < 60) {
      return `${Math.max(diffMinutes, 1)} mnt lalu`;
    }
    if (diffHours < 24) {
      return `${diffHours} jam lalu`;
    }
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit"
    });
  };
  const currentDateText = useMemo(() => {
    const today = /* @__PURE__ */ new Date();
    return today.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "short"
    });
  }, []);
  const renderHeader = () => /* @__PURE__ */ jsxs(View, { style: styles.headerWrapper, children: [
    /* @__PURE__ */ jsxs(View, { style: styles.heroBanner, children: [
      /* @__PURE__ */ jsx(View, { style: styles.heroCircleLarge, pointerEvents: "none" }),
      /* @__PURE__ */ jsx(View, { style: styles.heroCircleSmall, pointerEvents: "none" }),
      /* @__PURE__ */ jsxs(View, { style: styles.heroContent, children: [
        /* @__PURE__ */ jsxs(View, { style: styles.heroTopRow, children: [
          /* @__PURE__ */ jsxs(View, { style: styles.shiftBadge, children: [
            /* @__PURE__ */ jsxs(View, { style: styles.pulseDotWrapper, children: [
              /* @__PURE__ */ jsx(View, { style: styles.pulseDot }),
              /* @__PURE__ */ jsx(View, { style: styles.pulseDotCenter })
            ] }),
            /* @__PURE__ */ jsx(Text, { style: styles.shiftBadgeText, children: "Siap Bertugas \u2022 Shift Aktif" })
          ] }),
          /* @__PURE__ */ jsx(Text, { style: styles.heroDateText, children: currentDateText })
        ] }),
        /* @__PURE__ */ jsxs(View, { style: styles.heroUserSection, children: [
          /* @__PURE__ */ jsxs(Text, { style: styles.heroGreeting, children: [
            "Halo, ",
            user?.nama || "Petugas Kampus",
            " \u{1F527}"
          ] }),
          /* @__PURE__ */ jsxs(Text, { style: styles.heroSubInfo, children: [
            "NIP. ",
            user?.nim || "198204152008121002",
            " \u2022 Tim Sarpras Elektro & Mekanikal"
          ] })
        ] }),
        /* @__PURE__ */ jsxs(View, { style: styles.teamRow, children: [
          /* @__PURE__ */ jsxs(View, { style: styles.avatarPillGroup, children: [
            /* @__PURE__ */ jsx(View, { style: [styles.avatarPill, { backgroundColor: COLORS.secondary }], children: /* @__PURE__ */ jsx(Text, { style: styles.avatarPillText, children: "AG" }) }),
            /* @__PURE__ */ jsx(View, { style: [styles.avatarPill, { backgroundColor: COLORS.primary }], children: /* @__PURE__ */ jsx(Text, { style: styles.avatarPillText, children: "RH" }) })
          ] }),
          /* @__PURE__ */ jsx(Text, { style: styles.teamStatusText, children: "Tim Sarpras Aktif & Siap Terjun di Zona Kampus" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs(View, { style: styles.bentoGrid, children: [
      /* @__PURE__ */ jsxs(View, { style: styles.bentoCard, children: [
        /* @__PURE__ */ jsxs(View, { style: styles.bentoCardTop, children: [
          /* @__PURE__ */ jsx(Text, { style: styles.bentoLabel, children: "Total Tiket Masuk" }),
          /* @__PURE__ */ jsx(View, { style: [styles.bentoIconBox, { backgroundColor: COLORS.surfaceContainerLow }], children: /* @__PURE__ */ jsx(MaterialIcons, { name: "inventory-2", size: 17, color: COLORS.primary }) })
        ] }),
        /* @__PURE__ */ jsxs(View, { style: styles.bentoNumberRow, children: [
          /* @__PURE__ */ jsx(Text, { style: styles.bentoNumber, children: stats.total }),
          /* @__PURE__ */ jsx(Text, { style: styles.bentoUnit, children: "laporan" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs(View, { style: [styles.bentoCard, { backgroundColor: "#FEF2F2" }], children: [
        /* @__PURE__ */ jsxs(View, { style: styles.bentoCardTop, children: [
          /* @__PURE__ */ jsx(Text, { style: [styles.bentoLabel, { color: COLORS.error, fontWeight: "700" }], children: "Perlu Tindakan" }),
          /* @__PURE__ */ jsx(View, { style: [styles.bentoIconBox, { backgroundColor: COLORS.errorContainer }], children: /* @__PURE__ */ jsx(MaterialIcons, { name: "warning", size: 17, color: COLORS.error }) })
        ] }),
        /* @__PURE__ */ jsxs(View, { style: styles.bentoNumberRow, children: [
          /* @__PURE__ */ jsx(Text, { style: [styles.bentoNumber, { color: COLORS.onErrorContainer }], children: stats.menunggu }),
          /* @__PURE__ */ jsx(Text, { style: [styles.bentoUnit, { color: COLORS.error }], children: "butuh respon" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs(View, { style: [styles.bentoCard, { backgroundColor: COLORS.secondaryFixed }], children: [
        /* @__PURE__ */ jsxs(View, { style: styles.bentoCardTop, children: [
          /* @__PURE__ */ jsx(Text, { style: [styles.bentoLabel, { color: COLORS.secondary, fontWeight: "700" }], children: "Sedang Diproses" }),
          /* @__PURE__ */ jsx(View, { style: [styles.bentoIconBox, { backgroundColor: "#DBEAFE" }], children: /* @__PURE__ */ jsx(MaterialIcons, { name: "engineering", size: 17, color: COLORS.secondary }) })
        ] }),
        /* @__PURE__ */ jsxs(View, { style: styles.bentoNumberRow, children: [
          /* @__PURE__ */ jsx(Text, { style: [styles.bentoNumber, { color: COLORS.onSecondaryFixed }], children: stats.diproses }),
          /* @__PURE__ */ jsx(Text, { style: [styles.bentoUnit, { color: COLORS.secondary }], children: "on-progress" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs(View, { style: [styles.bentoCard, { backgroundColor: COLORS.successBg }], children: [
        /* @__PURE__ */ jsxs(View, { style: styles.bentoCardTop, children: [
          /* @__PURE__ */ jsx(Text, { style: [styles.bentoLabel, { color: COLORS.success, fontWeight: "700" }], children: "Selesai Hari Ini" }),
          /* @__PURE__ */ jsx(View, { style: [styles.bentoIconBox, { backgroundColor: "#D1FAE5" }], children: /* @__PURE__ */ jsx(MaterialIcons, { name: "check-circle", size: 17, color: COLORS.success }) })
        ] }),
        /* @__PURE__ */ jsxs(View, { style: styles.bentoNumberRow, children: [
          /* @__PURE__ */ jsx(Text, { style: [styles.bentoNumber, { color: COLORS.success }], children: stats.selesai }),
          /* @__PURE__ */ jsx(Text, { style: [styles.bentoUnit, { color: COLORS.success }], children: "telah tuntas" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsx(View, { style: styles.searchContainer, children: /* @__PURE__ */ jsxs(View, { style: styles.searchBar, children: [
      /* @__PURE__ */ jsx(MaterialIcons, { name: "search", size: 20, color: COLORS.outline, style: styles.searchIcon }),
      /* @__PURE__ */ jsx(
        TextInput,
        {
          style: styles.searchInput,
          placeholder: "Cari lokasi, pelapor, atau fasilitas...",
          placeholderTextColor: COLORS.outline,
          value: searchQuery,
          onChangeText: handleSearchChange
        }
      ),
      searchQuery.length > 0 && /* @__PURE__ */ jsx(TouchableOpacity, { onPress: () => handleSearchChange(""), hitSlop: { top: 8, bottom: 8, left: 8, right: 8 }, children: /* @__PURE__ */ jsx(MaterialIcons, { name: "close", size: 18, color: COLORS.outline }) })
    ] }) }),
    /* @__PURE__ */ jsx(
      ScrollView,
      {
        horizontal: true,
        showsHorizontalScrollIndicator: false,
        contentContainerStyle: styles.filterChipScroll,
        children: STATUS_FILTERS.map((f) => {
          const isActive = activeFilter === f.key;
          const count = f.key === "Semua" ? stats.total : f.key === "Menunggu" ? stats.menunggu : f.key === "Diproses" ? stats.diproses : stats.selesai;
          return /* @__PURE__ */ jsx(
            TouchableOpacity,
            {
              style: [styles.filterChip, isActive && styles.filterChipActive],
              onPress: () => handleFilterChange(f.key),
              activeOpacity: 0.8,
              children: /* @__PURE__ */ jsxs(Text, { style: [styles.filterChipText, isActive && styles.filterChipTextActive], children: [
                f.label,
                " (",
                count,
                ")"
              ] })
            },
            f.key
          );
        })
      }
    ),
    /* @__PURE__ */ jsxs(View, { style: styles.listSubheader, children: [
      /* @__PURE__ */ jsxs(View, { style: styles.listSubheaderLeft, children: [
        /* @__PURE__ */ jsx(Text, { style: styles.listSubheaderTitle, children: "Antrean Tugas Aktif" }),
        /* @__PURE__ */ jsx(View, { style: styles.countBadge, children: /* @__PURE__ */ jsx(Text, { style: styles.countBadgeText, children: filteredReports.length }) })
      ] }),
      /* @__PURE__ */ jsx(Text, { style: styles.listSubheaderRight, children: activeFilter !== "Semua" ? `Filter: ${activeFilter}` : "Semua Laporan" })
    ] })
  ] });
  const renderReportItem = ({ item }) => {
    const photoUrl = getPhotoUrl(item.fotoUrl);
    const studentName = item.userId?.nama || "Mahasiswa";
    const studentNim = item.userId?.nim || "-";
    const isUpdating = updatingId === item._id;
    const isMenunggu = item.status === "Menunggu";
    const isDiproses = item.status === "Diproses";
    const isSelesai = item.status === "Selesai";
    return /* @__PURE__ */ jsxs(View, { style: styles.taskCard, children: [
      /* @__PURE__ */ jsxs(View, { style: styles.cardTopRow, children: [
        /* @__PURE__ */ jsxs(View, { style: styles.categoryRow, children: [
          /* @__PURE__ */ jsx(View, { style: styles.categoryChip, children: /* @__PURE__ */ jsx(Text, { style: styles.categoryChipText, children: item.kategori || "Fasilitas Kampus" }) }),
          /* @__PURE__ */ jsxs(Text, { style: styles.reportIdText, children: [
            "#LP-",
            item._id ? item._id.slice(-4).toUpperCase() : "----"
          ] })
        ] }),
        isMenunggu && /* @__PURE__ */ jsxs(View, { style: styles.badgeMenunggu, children: [
          /* @__PURE__ */ jsx(View, { style: styles.badgeDotRed }),
          /* @__PURE__ */ jsx(Text, { style: styles.badgeTextRed, children: "Menunggu Tindakan" })
        ] }),
        isDiproses && /* @__PURE__ */ jsxs(View, { style: styles.badgeDiproses, children: [
          /* @__PURE__ */ jsx(View, { style: styles.badgeDotBlue }),
          /* @__PURE__ */ jsx(Text, { style: styles.badgeTextBlue, children: "Sedang Diproses" })
        ] }),
        isSelesai && /* @__PURE__ */ jsxs(View, { style: styles.badgeSelesai, children: [
          /* @__PURE__ */ jsx(MaterialIcons, { name: "check", size: 13, color: COLORS.success }),
          /* @__PURE__ */ jsx(Text, { style: styles.badgeTextGreen, children: "Selesai" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs(
        TouchableOpacity,
        {
          onPress: () => navigation.navigate("DetailLaporan", { report: item }),
          activeOpacity: 0.88,
          children: [
            /* @__PURE__ */ jsxs(View, { style: styles.cardBodyRow, children: [
              /* @__PURE__ */ jsxs(View, { style: styles.cardTextContent, children: [
                /* @__PURE__ */ jsxs(Text, { style: styles.cardTitle, numberOfLines: 1, children: [
                  item.lokasi_ruangan,
                  " \u2014 ",
                  item.kategori
                ] }),
                /* @__PURE__ */ jsx(Text, { style: styles.cardDesc, numberOfLines: 2, children: item.deskripsi })
              ] }),
              photoUrl ? /* @__PURE__ */ jsx(
                Image,
                {
                  source: { uri: photoUrl },
                  style: styles.cardThumbnail,
                  resizeMode: "cover"
                }
              ) : /* @__PURE__ */ jsx(View, { style: styles.placeholderThumbnail, children: /* @__PURE__ */ jsx(MaterialIcons, { name: "photo-camera", size: 24, color: COLORS.outline }) })
            ] }),
            /* @__PURE__ */ jsxs(View, { style: styles.metaContainer, children: [
              /* @__PURE__ */ jsxs(View, { style: styles.locationRow, children: [
                /* @__PURE__ */ jsx(MaterialIcons, { name: "location-on", size: 16, color: COLORS.secondary }),
                /* @__PURE__ */ jsx(Text, { style: styles.locationTitle, children: item.lokasi_ruangan })
              ] }),
              /* @__PURE__ */ jsxs(View, { style: styles.metaBottomRow, children: [
                /* @__PURE__ */ jsxs(View, { style: styles.reporterInfo, children: [
                  /* @__PURE__ */ jsx(MaterialIcons, { name: "account-circle", size: 14, color: COLORS.outline }),
                  /* @__PURE__ */ jsxs(Text, { style: styles.reporterName, children: [
                    studentName,
                    " (",
                    studentNim,
                    ")"
                  ] })
                ] }),
                /* @__PURE__ */ jsx(Text, { style: styles.reportTime, children: formatDate(item.createdAt) })
              ] })
            ] })
          ]
        }
      ),
      /* @__PURE__ */ jsxs(View, { style: styles.actionButtonGroup, children: [
        isMenunggu && /* @__PURE__ */ jsx(
          TouchableOpacity,
          {
            style: [styles.primaryActionBtn, styles.btnStartTask],
            onPress: () => updateStatus(item._id, "Diproses"),
            disabled: isUpdating,
            activeOpacity: 0.88,
            children: isUpdating ? /* @__PURE__ */ jsx(ActivityIndicator, { size: "small", color: COLORS.white }) : /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx(MaterialIcons, { name: "handyman", size: 17, color: COLORS.white }),
              /* @__PURE__ */ jsx(Text, { style: styles.primaryActionBtnText, children: "Ambil Tugas (Mulai)" })
            ] })
          }
        ),
        isDiproses && /* @__PURE__ */ jsx(
          TouchableOpacity,
          {
            style: [styles.primaryActionBtn, styles.btnCompleteTask],
            onPress: () => updateStatus(item._id, "Selesai"),
            disabled: isUpdating,
            activeOpacity: 0.88,
            children: isUpdating ? /* @__PURE__ */ jsx(ActivityIndicator, { size: "small", color: COLORS.white }) : /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx(MaterialIcons, { name: "verified", size: 17, color: COLORS.white }),
              /* @__PURE__ */ jsx(Text, { style: styles.primaryActionBtnText, children: "Update Selesai" })
            ] })
          }
        ),
        isSelesai && /* @__PURE__ */ jsxs(View, { style: styles.completedPill, children: [
          /* @__PURE__ */ jsx(MaterialIcons, { name: "check-circle", size: 16, color: COLORS.success }),
          /* @__PURE__ */ jsx(Text, { style: styles.completedPillText, children: "Terselesaikan" })
        ] }),
        /* @__PURE__ */ jsx(
          TouchableOpacity,
          {
            style: styles.iconActionBtn,
            onPress: () => handleQuickStatusChange(item._id, item.status),
            activeOpacity: 0.7,
            accessibilityLabel: "Ganti Status",
            children: /* @__PURE__ */ jsx(MaterialIcons, { name: "tune", size: 18, color: COLORS.primary })
          }
        ),
        /* @__PURE__ */ jsx(
          TouchableOpacity,
          {
            style: styles.iconActionBtn,
            onPress: () => navigation.navigate("DetailLaporan", { report: item }),
            activeOpacity: 0.7,
            accessibilityLabel: "Detail Laporan",
            children: /* @__PURE__ */ jsx(MaterialIcons, { name: "info-outline", size: 18, color: COLORS.onSurfaceVariant })
          }
        ),
        /* @__PURE__ */ jsx(
          TouchableOpacity,
          {
            style: [styles.iconActionBtn, styles.btnDelete],
            onPress: () => handleDeleteReport(item._id),
            activeOpacity: 0.7,
            accessibilityLabel: "Hapus Laporan",
            children: /* @__PURE__ */ jsx(MaterialIcons, { name: "delete-outline", size: 18, color: COLORS.error })
          }
        )
      ] })
    ] });
  };
  const renderFooter = () => /* @__PURE__ */ jsx(View, { style: styles.footerSection, children: /* @__PURE__ */ jsxs(View, { style: styles.briefingBanner, children: [
    /* @__PURE__ */ jsx(View, { style: styles.briefingIconBox, children: /* @__PURE__ */ jsx(MaterialIcons, { name: "campaign", size: 22, color: COLORS.white }) }),
    /* @__PURE__ */ jsxs(View, { style: styles.briefingContent, children: [
      /* @__PURE__ */ jsxs(View, { style: styles.briefingHeader, children: [
        /* @__PURE__ */ jsx(Text, { style: styles.briefingTitle, children: "Briefing Operasional Sarpras" }),
        /* @__PURE__ */ jsx(View, { style: styles.timeTag, children: /* @__PURE__ */ jsx(Text, { style: styles.timeTagText, children: "15:00 WIB" }) })
      ] }),
      /* @__PURE__ */ jsx(Text, { style: styles.briefingDesc, children: "Audit ketersediaan suku cadang HVAC dan evaluasi berkala bersama Tim Unit Sarpras Gedung Rektorat." })
    ] })
  ] }) });
  return /* @__PURE__ */ jsxs(View, { style: styles.root, children: [
    /* @__PURE__ */ jsx(StatusBar, { backgroundColor: COLORS.card, barStyle: "dark-content" }),
    /* @__PURE__ */ jsx(View, { style: [styles.topAppBar, { paddingTop: insets.top + 8 }], children: /* @__PURE__ */ jsxs(View, { style: styles.appBarContent, children: [
      /* @__PURE__ */ jsxs(View, { style: styles.appBarBrand, children: [
        /* @__PURE__ */ jsx(
          Image,
          {
            source: { uri: LOGO_URL },
            defaultSource: require("../../assets/icon.png"),
            style: styles.appBarLogo,
            resizeMode: "contain"
          }
        ),
        /* @__PURE__ */ jsxs(View, { style: styles.appBarTitleCol, children: [
          /* @__PURE__ */ jsxs(View, { style: styles.sarprasTag, children: [
            /* @__PURE__ */ jsx(Text, { style: styles.sarprasTagText, children: "SARPRAS ADMIN" }),
            /* @__PURE__ */ jsx(View, { style: styles.sarprasDot })
          ] }),
          /* @__PURE__ */ jsx(Text, { style: styles.appBarTitle, children: "Admin Dashboard" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs(View, { style: styles.appBarActions, children: [
        /* @__PURE__ */ jsxs(
          TouchableOpacity,
          {
            style: styles.notifBtn,
            onPress: () => Alert.alert(
              "Notifikasi Sistem",
              `Terdapat ${stats.menunggu} laporan kerusakan baru membutuhkan penanganan teknisi.`
            ),
            activeOpacity: 0.7,
            children: [
              /* @__PURE__ */ jsx(MaterialIcons, { name: "notifications", size: 22, color: COLORS.onSurfaceVariant }),
              stats.menunggu > 0 && /* @__PURE__ */ jsx(View, { style: styles.notifBadgeDot })
            ]
          }
        ),
        /* @__PURE__ */ jsx(
          TouchableOpacity,
          {
            style: styles.avatarBtn,
            onPress: () => navigation.navigate("Profile"),
            activeOpacity: 0.8,
            children: /* @__PURE__ */ jsx(MaterialIcons, { name: "person", size: 18, color: COLORS.white })
          }
        )
      ] })
    ] }) }),
    isLoading ? /* @__PURE__ */ jsxs(View, { style: styles.loadingContainer, children: [
      /* @__PURE__ */ jsx(ActivityIndicator, { size: "large", color: COLORS.primary }),
      /* @__PURE__ */ jsx(Text, { style: styles.loadingText, children: "Memuat dasbor sarpras admin..." })
    ] }) : /* @__PURE__ */ jsx(
      FlatList,
      {
        data: filteredReports,
        keyExtractor: (item) => item._id,
        renderItem: renderReportItem,
        ListHeaderComponent: renderHeader,
        ListFooterComponent: renderFooter,
        ListEmptyComponent: /* @__PURE__ */ jsxs(View, { style: styles.emptyContainer, children: [
          /* @__PURE__ */ jsx(MaterialIcons, { name: "assignment-late", size: 48, color: COLORS.outline }),
          /* @__PURE__ */ jsx(Text, { style: styles.emptyTitle, children: "Tidak ada tugas perbaikan" }),
          /* @__PURE__ */ jsx(Text, { style: styles.emptySubtitle, children: searchQuery ? `Tidak ada hasil pencarian untuk "${searchQuery}"` : `Belum ada laporan dengan status "${activeFilter}"` })
        ] }),
        contentContainerStyle: [
          styles.listContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 70 }
        ],
        refreshControl: /* @__PURE__ */ jsx(
          RefreshControl,
          {
            refreshing: isRefreshing,
            onRefresh: () => fetchAllReports(true),
            colors: [COLORS.primary],
            tintColor: COLORS.primary
          }
        ),
        showsVerticalScrollIndicator: false
      }
    ),
    /* @__PURE__ */ jsxs(
      View,
      {
        style: [
          styles.bottomNavDock,
          { paddingBottom: Math.max(insets.bottom, 8) }
        ],
        children: [
          /* @__PURE__ */ jsxs(
            TouchableOpacity,
            {
              style: styles.bottomNavItem,
              activeOpacity: 0.7,
              onPress: () => {
              },
              children: [
                /* @__PURE__ */ jsx(MaterialIcons, { name: "assignment", size: 24, color: COLORS.secondary }),
                /* @__PURE__ */ jsx(Text, { style: [styles.bottomNavLabel, styles.bottomNavLabelActive], children: "Tugas" })
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            TouchableOpacity,
            {
              style: styles.bottomNavItem,
              activeOpacity: 0.7,
              onPress: () => navigation.navigate("Profile"),
              children: [
                /* @__PURE__ */ jsx(MaterialIcons, { name: "account-circle", size: 24, color: COLORS.outline }),
                /* @__PURE__ */ jsx(Text, { style: styles.bottomNavLabel, children: "Profil" })
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            TouchableOpacity,
            {
              style: styles.bottomNavItem,
              activeOpacity: 0.7,
              onPress: handleLogout,
              children: [
                /* @__PURE__ */ jsx(MaterialIcons, { name: "logout", size: 22, color: COLORS.outline }),
                /* @__PURE__ */ jsx(Text, { style: styles.bottomNavLabel, children: "Keluar" })
              ]
            }
          )
        ]
      }
    )
  ] });
};
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background
  },
  /* Top App Bar */
  topAppBar: {
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: 16,
    paddingBottom: 10,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    zIndex: 10
  },
  appBarContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  appBarBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  appBarLogo: {
    width: 34,
    height: 34
  },
  appBarTitleCol: {
    flexDirection: "col"
  },
  sarprasTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5
  },
  sarprasTagText: {
    fontSize: 10,
    fontWeight: "800",
    color: COLORS.primary,
    letterSpacing: 0.6
  },
  sarprasDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.secondary
  },
  appBarTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.onSurface
  },
  appBarActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  notifBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceContainerLow,
    justifyContent: "center",
    alignItems: "center",
    position: "relative"
  },
  notifBadgeDot: {
    position: "absolute",
    top: 7,
    right: 7,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.error,
    borderWidth: 1.5,
    borderColor: COLORS.card
  },
  avatarBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center"
  },
  /* Header Wrapper */
  headerWrapper: {
    paddingHorizontal: 16,
    paddingTop: 14
  },
  /* Hero Banner */
  heroBanner: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    padding: 18,
    position: "relative",
    overflow: "hidden",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 4,
    marginBottom: 14
  },
  heroCircleLarge: {
    position: "absolute",
    right: -24,
    bottom: -24,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(255, 255, 255, 0.08)"
  },
  heroCircleSmall: {
    position: "absolute",
    right: 50,
    top: -10,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(37, 99, 235, 0.3)"
  },
  heroContent: {
    position: "relative",
    zIndex: 1
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10
  },
  shiftBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    gap: 6
  },
  pulseDotWrapper: {
    width: 8,
    height: 8,
    position: "relative",
    justifyContent: "center",
    alignItems: "center"
  },
  pulseDot: {
    position: "absolute",
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.tertiaryFixedDim,
    opacity: 0.6
  },
  pulseDotCenter: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: COLORS.tertiaryFixedDim
  },
  shiftBadgeText: {
    fontSize: 11,
    color: COLORS.tertiaryFixed,
    fontWeight: "700"
  },
  heroDateText: {
    fontSize: 11.5,
    color: "rgba(255, 255, 255, 0.75)",
    fontWeight: "600"
  },
  heroUserSection: {
    marginBottom: 12
  },
  heroGreeting: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.white,
    letterSpacing: -0.3
  },
  heroSubInfo: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.8)",
    marginTop: 2
  },
  teamRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.15)",
    paddingTop: 10
  },
  avatarPillGroup: {
    flexDirection: "row"
  },
  avatarPill: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: COLORS.white,
    marginRight: -6
  },
  avatarPillText: {
    fontSize: 9,
    color: COLORS.white,
    fontWeight: "800"
  },
  teamStatusText: {
    fontSize: 11,
    color: "rgba(255, 255, 255, 0.85)",
    fontWeight: "500"
  },
  /* Bento Grid 2x2 */
  bentoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 14
  },
  bentoCard: {
    width: "48.5%",
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2
  },
  bentoCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start"
  },
  bentoLabel: {
    fontSize: 11.5,
    color: COLORS.onSurfaceVariant,
    fontWeight: "600",
    flex: 1,
    marginRight: 4
  },
  bentoIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center"
  },
  bentoNumberRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 5,
    marginTop: 8
  },
  bentoNumber: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.onSurface
  },
  bentoUnit: {
    fontSize: 11,
    color: COLORS.onSurfaceVariant,
    fontWeight: "500"
  },
  /* Search Container */
  searchContainer: {
    marginBottom: 12
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1
  },
  searchIcon: {
    marginRight: 8
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: COLORS.onSurface
  },
  /* Horizontal Filter Chip Scroll */
  filterChipScroll: {
    flexDirection: "row",
    gap: 8,
    paddingBottom: 4
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceContainerLow,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2
  },
  filterChipText: {
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    fontWeight: "600"
  },
  filterChipTextActive: {
    color: COLORS.white,
    fontWeight: "700"
  },
  /* Subheader */
  listSubheader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
    marginBottom: 4
  },
  listSubheaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6
  },
  listSubheaderTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.primary,
    letterSpacing: 0.4,
    textTransform: "uppercase"
  },
  countBadge: {
    backgroundColor: COLORS.primaryFixed,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 8
  },
  countBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.primary
  },
  listSubheaderRight: {
    fontSize: 11.5,
    color: COLORS.onSurfaceVariant,
    fontWeight: "500"
  },
  /* Task Work Order Card */
  taskCard: {
    backgroundColor: COLORS.card,
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10
  },
  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 1
  },
  categoryChip: {
    backgroundColor: COLORS.secondaryFixed,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6
  },
  categoryChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.onSecondaryFixed
  },
  reportIdText: {
    fontSize: 11,
    color: COLORS.outline,
    fontWeight: "600"
  },
  /* Status Badges */
  badgeMenunggu: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.errorContainer,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    gap: 4
  },
  badgeDotRed: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.error
  },
  badgeTextRed: {
    fontSize: 10.5,
    fontWeight: "700",
    color: COLORS.onErrorContainer
  },
  badgeDiproses: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.secondaryFixed,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    gap: 4
  },
  badgeDotBlue: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.secondary
  },
  badgeTextBlue: {
    fontSize: 10.5,
    fontWeight: "700",
    color: COLORS.onSecondaryFixed
  },
  badgeSelesai: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.successBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    gap: 3
  },
  badgeTextGreen: {
    fontSize: 10.5,
    fontWeight: "700",
    color: COLORS.success
  },
  /* Card Middle Content */
  cardBodyRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10
  },
  cardTextContent: {
    flex: 1
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.onSurface,
    marginBottom: 2
  },
  cardDesc: {
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    lineHeight: 17
  },
  cardThumbnail: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceContainerLow
  },
  placeholderThumbnail: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceContainerLow,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border
  },
  /* Location & Reporter Meta Box */
  metaContainer: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
    gap: 4
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5
  },
  locationTitle: {
    fontSize: 12.5,
    fontWeight: "700",
    color: COLORS.onSurface
  },
  metaBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 2
  },
  reporterInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4
  },
  reporterName: {
    fontSize: 11,
    color: COLORS.onSurfaceVariant
  },
  reportTime: {
    fontSize: 10.5,
    color: COLORS.outline,
    fontWeight: "600"
  },
  /* Action Buttons */
  actionButtonGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7
  },
  primaryActionBtn: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 4,
    elevation: 2
  },
  btnStartTask: {
    backgroundColor: COLORS.primary
  },
  btnCompleteTask: {
    backgroundColor: COLORS.secondary
  },
  primaryActionBtnText: {
    color: COLORS.white,
    fontSize: 12.5,
    fontWeight: "700"
  },
  completedPill: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.successBg,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderColor: "#A7F3D0"
  },
  completedPillText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: COLORS.success
  },
  iconActionBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceContainerLow,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border
  },
  btnDelete: {
    backgroundColor: COLORS.errorContainer,
    borderColor: "#FECACA"
  },
  /* Footer / Operational Briefing Banner */
  footerSection: {
    paddingHorizontal: 16,
    paddingTop: 10
  },
  briefingBanner: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2
  },
  briefingIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center"
  },
  briefingContent: {
    flex: 1
  },
  briefingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4
  },
  briefingTitle: {
    fontSize: 12.5,
    fontWeight: "700",
    color: COLORS.onSurface
  },
  timeTag: {
    backgroundColor: COLORS.primaryFixed,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4
  },
  timeTagText: {
    fontSize: 10,
    fontWeight: "800",
    color: COLORS.primary
  },
  briefingDesc: {
    fontSize: 11.5,
    color: COLORS.onSurfaceVariant,
    lineHeight: 16
  },
  /* Bottom Floating Nav Dock */
  bottomNavDock: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingTop: 8,
    elevation: 10,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.08,
    shadowRadius: 10
  },
  bottomNavItem: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 2,
    minWidth: 60
  },
  bottomNavLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.outline,
    marginTop: 2
  },
  bottomNavLabelActive: {
    color: COLORS.secondary,
    fontWeight: "700"
  },
  /* Loading & Empty States */
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    paddingVertical: 60
  },
  loadingText: {
    color: COLORS.onSurfaceVariant,
    fontSize: 13
  },
  emptyContainer: {
    paddingVertical: 50,
    alignItems: "center",
    paddingHorizontal: 20,
    gap: 8
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.onSurface
  },
  emptySubtitle: {
    fontSize: 12.5,
    color: COLORS.outline,
    textAlign: "center",
    maxWidth: 260
  },
  listContent: {
    flexGrow: 1
  }
});
export default AdminDashboardScreen;
