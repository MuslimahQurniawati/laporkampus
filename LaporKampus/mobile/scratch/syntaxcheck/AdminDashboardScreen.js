import { jsx, jsxs } from "react/jsx-runtime";
import React, { useState, useCallback, useEffect } from "react";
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
  Image
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import { getAllReports, updateReportStatus, deleteReport, getPhotoUrl } from "../api/api";
import StatusBadge from "../components/StatusBadge";
const STATUS_FILTERS = ["Semua", "Menunggu", "Diproses", "Selesai"];
const AdminDashboardScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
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
  const handleQuickStatusChange = (reportId, currentStatus) => {
    Alert.alert(
      "Ubah Status Penanganan",
      "Pilih status baru untuk laporan ini:",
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
  const updateStatus = async (reportId, newStatus) => {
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
    }
  };
  const handleDeleteReport = (reportId) => {
    Alert.alert(
      "Hapus Laporan",
      "Apakah Anda yakin ingin menghapus laporan ini secara permanen?",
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
  const stats = {
    total: reports.length,
    menunggu: reports.filter((r) => r.status === "Menunggu").length,
    diproses: reports.filter((r) => r.status === "Diproses").length,
    selesai: reports.filter((r) => r.status === "Selesai").length
  };
  const renderHeader = () => /* @__PURE__ */ jsxs(View, { children: [
    /* @__PURE__ */ jsxs(View, { style: styles.heroSection, children: [
      /* @__PURE__ */ jsxs(View, { style: styles.heroTop, children: [
        /* @__PURE__ */ jsxs(View, { children: [
          /* @__PURE__ */ jsx(View, { style: styles.adminBadge, children: /* @__PURE__ */ jsx(Text, { style: styles.adminBadgeText, children: "\u{1F6E1}\uFE0F PANEL ADMINISTRATOR" }) }),
          /* @__PURE__ */ jsx(Text, { style: styles.userName, children: user?.nama || "Petugas Kampus" }),
          /* @__PURE__ */ jsxs(Text, { style: styles.nimText, children: [
            "ID/NIM: ",
            user?.nim
          ] })
        ] }),
        /* @__PURE__ */ jsx(TouchableOpacity, { style: styles.logoutBtn, onPress: handleLogout, children: /* @__PURE__ */ jsx(Text, { style: styles.logoutText, children: "Keluar" }) })
      ] }),
      /* @__PURE__ */ jsxs(View, { style: styles.statsGrid, children: [
        /* @__PURE__ */ jsxs(View, { style: [styles.statBox, { backgroundColor: "#DBEAFE" }], children: [
          /* @__PURE__ */ jsx(Text, { style: [styles.statNum, { color: "#1D4ED8" }], children: stats.total }),
          /* @__PURE__ */ jsx(Text, { style: [styles.statTitle, { color: "#1E40AF" }], children: "Total" })
        ] }),
        /* @__PURE__ */ jsxs(View, { style: [styles.statBox, { backgroundColor: "#FEE2E2" }], children: [
          /* @__PURE__ */ jsx(Text, { style: [styles.statNum, { color: "#DC2626" }], children: stats.menunggu }),
          /* @__PURE__ */ jsx(Text, { style: [styles.statTitle, { color: "#991B1B" }], children: "Menunggu" })
        ] }),
        /* @__PURE__ */ jsxs(View, { style: [styles.statBox, { backgroundColor: "#FEF3C7" }], children: [
          /* @__PURE__ */ jsx(Text, { style: [styles.statNum, { color: "#D97706" }], children: stats.diproses }),
          /* @__PURE__ */ jsx(Text, { style: [styles.statTitle, { color: "#92400E" }], children: "Diproses" })
        ] }),
        /* @__PURE__ */ jsxs(View, { style: [styles.statBox, { backgroundColor: "#DCFCE7" }], children: [
          /* @__PURE__ */ jsx(Text, { style: [styles.statNum, { color: "#16A34A" }], children: stats.selesai }),
          /* @__PURE__ */ jsx(Text, { style: [styles.statTitle, { color: "#166534" }], children: "Selesai" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs(View, { style: styles.searchSection, children: [
      /* @__PURE__ */ jsxs(View, { style: styles.searchBar, children: [
        /* @__PURE__ */ jsx(Text, { style: styles.searchIcon, children: "\u{1F50D}" }),
        /* @__PURE__ */ jsx(
          TextInput,
          {
            style: styles.searchInput,
            placeholder: "Cari lokasi, pelapor, atau deskripsi...",
            placeholderTextColor: "#94A3B8",
            value: searchQuery,
            onChangeText: handleSearchChange
          }
        ),
        searchQuery.length > 0 && /* @__PURE__ */ jsx(TouchableOpacity, { onPress: () => handleSearchChange(""), children: /* @__PURE__ */ jsx(Text, { style: styles.clearSearch, children: "\u2715" }) })
      ] }),
      /* @__PURE__ */ jsx(View, { style: styles.filterTabs, children: STATUS_FILTERS.map((f) => /* @__PURE__ */ jsx(
        TouchableOpacity,
        {
          style: [
            styles.filterTab,
            activeFilter === f && styles.filterTabActive
          ],
          onPress: () => handleFilterChange(f),
          children: /* @__PURE__ */ jsxs(
            Text,
            {
              style: [
                styles.filterTabText,
                activeFilter === f && styles.filterTabTextActive
              ],
              children: [
                f === "Menunggu" ? "\u{1F534} " : f === "Diproses" ? "\u{1F7E1} " : f === "Selesai" ? "\u{1F7E2} " : "",
                f
              ]
            }
          )
        },
        f
      )) }),
      /* @__PURE__ */ jsx(View, { style: styles.listSubheader, children: /* @__PURE__ */ jsxs(Text, { style: styles.listSubheaderTitle, children: [
        "Semua Laporan Masuk (",
        filteredReports.length,
        ")"
      ] }) })
    ] })
  ] });
  const renderReportItem = ({ item }) => {
    const photoUrl = getPhotoUrl(item.fotoUrl);
    const studentName = item.userId?.nama || "Mahasiswa";
    const studentNim = item.userId?.nim || "-";
    const formatDate = (dateString) => {
      if (!dateString) return "";
      const d = new Date(dateString);
      return d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    };
    return /* @__PURE__ */ jsxs(View, { style: styles.reportCard, children: [
      /* @__PURE__ */ jsxs(View, { style: styles.cardHeader, children: [
        /* @__PURE__ */ jsxs(View, { style: styles.studentInfo, children: [
          /* @__PURE__ */ jsxs(Text, { style: styles.studentName, children: [
            "\u{1F464} ",
            studentName
          ] }),
          /* @__PURE__ */ jsxs(Text, { style: styles.studentNim, children: [
            "NIM: ",
            studentNim
          ] })
        ] }),
        /* @__PURE__ */ jsx(StatusBadge, { status: item.status })
      ] }),
      /* @__PURE__ */ jsxs(View, { style: styles.cardBody, children: [
        photoUrl && /* @__PURE__ */ jsx(
          Image,
          {
            source: { uri: photoUrl },
            style: styles.cardThumbnail,
            resizeMode: "cover"
          }
        ),
        /* @__PURE__ */ jsxs(View, { style: styles.cardDetails, children: [
          /* @__PURE__ */ jsx(View, { style: styles.categoryBadge, children: /* @__PURE__ */ jsx(Text, { style: styles.categoryBadgeText, children: item.kategori }) }),
          /* @__PURE__ */ jsxs(Text, { style: styles.locationText, children: [
            "\u{1F4CD} ",
            item.lokasi_ruangan
          ] }),
          /* @__PURE__ */ jsx(Text, { style: styles.descText, numberOfLines: 2, children: item.deskripsi }),
          /* @__PURE__ */ jsx(Text, { style: styles.timeText, children: formatDate(item.createdAt) })
        ] })
      ] }),
      /* @__PURE__ */ jsxs(View, { style: styles.cardFooter, children: [
        /* @__PURE__ */ jsx(
          TouchableOpacity,
          {
            style: styles.actionBtnChangeStatus,
            onPress: () => handleQuickStatusChange(item._id, item.status),
            children: /* @__PURE__ */ jsx(Text, { style: styles.actionBtnChangeStatusText, children: "\u2699\uFE0F Ganti Status" })
          }
        ),
        /* @__PURE__ */ jsx(
          TouchableOpacity,
          {
            style: styles.actionBtnDetail,
            onPress: () => navigation.navigate("DetailLaporan", { report: item }),
            children: /* @__PURE__ */ jsx(Text, { style: styles.actionBtnDetailText, children: "Lihat Detail \u2192" })
          }
        ),
        /* @__PURE__ */ jsx(
          TouchableOpacity,
          {
            style: styles.actionBtnDelete,
            onPress: () => handleDeleteReport(item._id),
            children: /* @__PURE__ */ jsx(Text, { style: styles.actionBtnDeleteText, children: "\u{1F5D1}\uFE0F" })
          }
        )
      ] })
    ] });
  };
  return /* @__PURE__ */ jsxs(View, { style: styles.container, children: [
    /* @__PURE__ */ jsx(StatusBar, { backgroundColor: "#0F172A", barStyle: "light-content" }),
    isLoading ? /* @__PURE__ */ jsxs(View, { style: styles.loadingContainer, children: [
      /* @__PURE__ */ jsx(ActivityIndicator, { size: "large", color: "#1E3A5F" }),
      /* @__PURE__ */ jsx(Text, { style: styles.loadingText, children: "Memuat panel admin..." })
    ] }) : /* @__PURE__ */ jsx(
      FlatList,
      {
        data: filteredReports,
        keyExtractor: (item) => item._id,
        renderItem: renderReportItem,
        ListHeaderComponent: renderHeader,
        ListEmptyComponent: /* @__PURE__ */ jsxs(View, { style: styles.emptyContainer, children: [
          /* @__PURE__ */ jsx(Text, { style: styles.emptyEmoji, children: "\u{1F4CB}" }),
          /* @__PURE__ */ jsx(Text, { style: styles.emptyTitle, children: "Tidak ada laporan ditemukan" }),
          /* @__PURE__ */ jsx(Text, { style: styles.emptySubtitle, children: searchQuery ? `Tidak ada hasil pencarian untuk "${searchQuery}"` : `Belum ada laporan dengan status "${activeFilter}"` })
        ] }),
        contentContainerStyle: styles.listContent,
        refreshControl: /* @__PURE__ */ jsx(
          RefreshControl,
          {
            refreshing: isRefreshing,
            onRefresh: () => fetchAllReports(true),
            colors: ["#1E3A5F"],
            tintColor: "#1E3A5F"
          }
        ),
        showsVerticalScrollIndicator: false
      }
    )
  ] });
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC"
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12
  },
  loadingText: {
    color: "#64748B",
    fontSize: 14
  },
  listContent: {
    paddingBottom: 40
  },
  heroSection: {
    backgroundColor: "#0F172A",
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 28
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20
  },
  adminBadge: {
    backgroundColor: "#3B82F6",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginBottom: 8
  },
  adminBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.5
  },
  userName: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFFFFF"
  },
  nimText: {
    fontSize: 13,
    color: "#94A3B8",
    marginTop: 2
  },
  logoutBtn: {
    borderWidth: 1.5,
    borderColor: "#475569",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7
  },
  logoutText: {
    color: "#E2E8F0",
    fontSize: 13,
    fontWeight: "600"
  },
  statsGrid: {
    flexDirection: "row",
    gap: 8
  },
  statBox: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center"
  },
  statNum: {
    fontSize: 20,
    fontWeight: "800"
  },
  statTitle: {
    fontSize: 11,
    fontWeight: "700",
    marginTop: 2
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingTop: 16
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#1E293B"
  },
  clearSearch: {
    fontSize: 16,
    color: "#94A3B8",
    padding: 4
  },
  filterTabs: {
    flexDirection: "row",
    marginTop: 14,
    gap: 8
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#E2E8F0",
    alignItems: "center"
  },
  filterTabActive: {
    backgroundColor: "#1E3A5F"
  },
  filterTabText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#475569"
  },
  filterTabTextActive: {
    color: "#FFFFFF",
    fontWeight: "700"
  },
  listSubheader: {
    marginTop: 18,
    marginBottom: 8
  },
  listSubheaderTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#334155"
  },
  reportCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9"
  },
  studentInfo: {
    flex: 1,
    marginRight: 8
  },
  studentName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A"
  },
  studentNim: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 1
  },
  cardBody: {
    flexDirection: "row",
    gap: 12
  },
  cardThumbnail: {
    width: 76,
    height: 76,
    borderRadius: 10,
    backgroundColor: "#F1F5F9"
  },
  cardDetails: {
    flex: 1
  },
  categoryBadge: {
    backgroundColor: "#EFF6FF",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: "flex-start",
    marginBottom: 4
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#2563EB"
  },
  locationText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 3
  },
  descText: {
    fontSize: 12,
    color: "#475569",
    lineHeight: 17
  },
  timeText: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 4
  },
  cardFooter: {
    flexDirection: "row",
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    gap: 8,
    alignItems: "center"
  },
  actionBtnChangeStatus: {
    backgroundColor: "#EFF6FF",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#BFDBFE"
  },
  actionBtnChangeStatusText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1D4ED8"
  },
  actionBtnDetail: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8
  },
  actionBtnDetailText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#3B82F6"
  },
  actionBtnDelete: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: "#FEE2E2",
    borderRadius: 8
  },
  actionBtnDeleteText: {
    fontSize: 14
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: "center",
    paddingHorizontal: 20
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: 8
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#334155"
  },
  emptySubtitle: {
    fontSize: 13,
    color: "#94A3B8",
    textAlign: "center",
    marginTop: 4
  }
});
export default AdminDashboardScreen;
