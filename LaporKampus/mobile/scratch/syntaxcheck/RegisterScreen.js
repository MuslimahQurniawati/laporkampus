import { jsx, jsxs } from "react/jsx-runtime";
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
  StatusBar,
  Image
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { registerUser } from "../api/api";
const COLORS = {
  // Canvases & Surface Tier
  background: "#F8FAFC",
  surface: "#F8FAFC",
  card: "#FFFFFF",
  surfaceContainerLow: "#F1F5F9",
  surfaceContainer: "#F1F5F9",
  surfaceContainerHigh: "#E2E8F0",
  border: "#E2E8F0",
  borderFocus: "#2563EB",
  // Brand & Action Scales
  primary: "#1E3A8A",
  // Institutional Navy
  primaryContainer: "#1E3A8A",
  primaryFixed: "#DBEAFE",
  // Soft Navy/Blue Badge
  onPrimaryFixed: "#1E3A8A",
  // Deep Navy Text
  secondary: "#2563EB",
  // Tech Blue (Action/Focus)
  secondaryContainer: "#2563EB",
  secondaryFixed: "#EFF6FF",
  // Light Tech Blue Tint
  onSecondaryFixed: "#1D4ED8",
  // Blue-700
  tertiary: "#0D9488",
  // Teal-600 (Verified markers)
  tertiaryFixed: "#CCFBF1",
  onTertiaryFixed: "#0F766E",
  // Semantic
  success: "#059669",
  // Emerald-600
  successBg: "#ECFDF5",
  // Emerald-50
  error: "#DC2626",
  // Red-600
  errorContainer: "#FEF2F2",
  // Red-50
  onErrorContainer: "#991B1B",
  // Red-800
  // Neutrals & Typography
  onSurface: "#0F172A",
  // Slate-900 (High contrast text)
  onSurfaceVariant: "#475569",
  // Slate-600 (Readable secondary text)
  outline: "#94A3B8",
  // Slate-400 (Icons & placeholders)
  outlineLight: "#CBD5E1",
  // Slate-300
  white: "#FFFFFF"
};
const LOGO_URL = "https://lh3.googleusercontent.com/aida-public/AB6AXuA0ih-SV7O_ay7GRwrdc7PaHdU5h2bl-zhrlCk0AqgwfWeiiKyE2b9OWUG6NTsMMhx0o2Zh4BerORxxYGShmcSFZj35NRlYgg2TotkYZmLyYH_5a-EDRNQ8ZjtpH65wn3dG_5DKLwTJY52hQes8S2iDWn13_2WI5r7qk9Xi8haarFQG1CQAgwkOWo8Y4esUQhAfQ8hMWw_h6X5YNNQD1HtHzM_a9uCU-kbA_UXQLK8mnjrLeuEAfi2z";
const RegisterScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [nim, setNim] = useState("");
  const [nama, setNama] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const hasMinLength = password.length >= 6;
  const hasMix = /[a-zA-Z]/.test(password) && /[0-9]/.test(password);
  const isMatch = confirmPassword.length > 0 && confirmPassword === password;
  const handleRegister = async () => {
    if (!nim.trim() || !nama.trim() || !password.trim()) {
      Alert.alert("Perhatian", "Nama lengkap, NIM, dan kata sandi wajib diisi");
      return;
    }
    if (!hasMinLength) {
      Alert.alert("Perhatian", "Kata sandi minimal 6 karakter");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Perhatian", "Konfirmasi kata sandi tidak cocok");
      return;
    }
    if (!termsAccepted) {
      Alert.alert("Perhatian", "Silakan setujui Ketentuan Penggunaan dan Kebijakan Privasi");
      return;
    }
    setIsLoading(true);
    try {
      await registerUser(nim.trim(), nama.trim(), password);
      Alert.alert(
        "Pendaftaran Berhasil! \u{1F389}",
        "Akun mahasiswa Anda berhasil dibuat. Silakan masuk untuk mulai membuat laporan.",
        [
          {
            text: "Masuk Sekarang",
            onPress: () => navigation.navigate("Login")
          }
        ]
      );
    } catch (error) {
      const message = error.response?.data?.message || "Gagal terhubung ke server. Periksa koneksi backend.";
      Alert.alert("Registrasi Gagal", message);
    } finally {
      setIsLoading(false);
    }
  };
  return /* @__PURE__ */ jsxs(View, { style: styles.root, children: [
    /* @__PURE__ */ jsx(StatusBar, { backgroundColor: COLORS.background, barStyle: "dark-content" }),
    /* @__PURE__ */ jsx(View, { style: styles.ambientTopRight, pointerEvents: "none" }),
    /* @__PURE__ */ jsx(View, { style: styles.ambientTopLeft, pointerEvents: "none" }),
    /* @__PURE__ */ jsx(
      KeyboardAvoidingView,
      {
        style: styles.container,
        behavior: Platform.OS === "ios" ? "padding" : void 0,
        children: /* @__PURE__ */ jsxs(
          ScrollView,
          {
            contentContainerStyle: [
              styles.scrollContent,
              {
                paddingTop: insets.top + 16,
                paddingBottom: Math.max(insets.bottom, 24) + 20
              }
            ],
            keyboardShouldPersistTaps: "handled",
            showsVerticalScrollIndicator: false,
            children: [
              /* @__PURE__ */ jsxs(View, { style: styles.headerSection, children: [
                /* @__PURE__ */ jsx(View, { style: styles.logoContainer, children: /* @__PURE__ */ jsx(
                  Image,
                  {
                    source: { uri: LOGO_URL },
                    defaultSource: require("../../assets/icon.png"),
                    style: styles.logoImage,
                    resizeMode: "contain"
                  }
                ) }),
                /* @__PURE__ */ jsxs(View, { style: styles.officialBadge, children: [
                  /* @__PURE__ */ jsx(
                    MaterialIcons,
                    {
                      name: "domain-verification",
                      size: 15,
                      color: COLORS.onPrimaryFixed
                    }
                  ),
                  /* @__PURE__ */ jsx(Text, { style: styles.officialBadgeText, children: "APLIKASI RESMI KAMPUS" })
                ] }),
                /* @__PURE__ */ jsx(Text, { style: styles.mainTitle, children: "Daftar Akun Baru" }),
                /* @__PURE__ */ jsx(Text, { style: styles.mainSubtitle, children: "Registrasi akun mahasiswa untuk pelaporan & pemantauan fasilitas kampus secara transparan" })
              ] }),
              /* @__PURE__ */ jsxs(View, { style: styles.card, children: [
                /* @__PURE__ */ jsxs(View, { style: styles.tabContainer, children: [
                  /* @__PURE__ */ jsxs(
                    TouchableOpacity,
                    {
                      style: styles.tabButtonInactive,
                      onPress: () => navigation.navigate("Login"),
                      activeOpacity: 0.8,
                      children: [
                        /* @__PURE__ */ jsx(
                          MaterialIcons,
                          {
                            name: "lock-open",
                            size: 17,
                            color: COLORS.onSurfaceVariant
                          }
                        ),
                        /* @__PURE__ */ jsx(Text, { style: styles.tabTextInactive, children: "Masuk" })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxs(View, { style: styles.tabButtonActive, children: [
                    /* @__PURE__ */ jsx(MaterialIcons, { name: "person-add", size: 17, color: COLORS.white }),
                    /* @__PURE__ */ jsx(Text, { style: styles.tabTextActive, children: "Daftar" })
                  ] })
                ] }),
                /* @__PURE__ */ jsxs(View, { style: styles.inputGroup, children: [
                  /* @__PURE__ */ jsxs(View, { style: styles.labelRow, children: [
                    /* @__PURE__ */ jsxs(Text, { style: styles.inputLabel, children: [
                      "Nama Lengkap Mahasiswa ",
                      /* @__PURE__ */ jsx(Text, { style: styles.requiredStar, children: "*" })
                    ] }),
                    /* @__PURE__ */ jsx(Text, { style: styles.subLabelHint, children: "Sesuai KTM" })
                  ] }),
                  /* @__PURE__ */ jsxs(
                    View,
                    {
                      style: [
                        styles.inputWrapper,
                        focusedField === "nama" && styles.inputWrapperFocused
                      ],
                      children: [
                        /* @__PURE__ */ jsx(
                          MaterialIcons,
                          {
                            name: "person",
                            size: 20,
                            color: focusedField === "nama" ? COLORS.secondary : COLORS.outline,
                            style: styles.inputIcon
                          }
                        ),
                        /* @__PURE__ */ jsx(
                          TextInput,
                          {
                            style: styles.input,
                            placeholder: "Contoh: Budi Santoso",
                            placeholderTextColor: COLORS.outline,
                            value: nama,
                            onChangeText: setNama,
                            onFocus: () => setFocusedField("nama"),
                            onBlur: () => setFocusedField(null),
                            autoCapitalize: "words",
                            returnKeyType: "next"
                          }
                        )
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs(View, { style: styles.inputGroup, children: [
                  /* @__PURE__ */ jsxs(View, { style: styles.labelRow, children: [
                    /* @__PURE__ */ jsxs(Text, { style: styles.inputLabel, children: [
                      "Nomor Induk Mahasiswa (NIM) ",
                      /* @__PURE__ */ jsx(Text, { style: styles.requiredStar, children: "*" })
                    ] }),
                    /* @__PURE__ */ jsx(View, { style: styles.hintChip, children: /* @__PURE__ */ jsx(Text, { style: styles.hintChipText, children: "8-12 Digit" }) })
                  ] }),
                  /* @__PURE__ */ jsxs(
                    View,
                    {
                      style: [
                        styles.inputWrapper,
                        focusedField === "nim" && styles.inputWrapperFocused
                      ],
                      children: [
                        /* @__PURE__ */ jsx(
                          MaterialIcons,
                          {
                            name: "badge",
                            size: 20,
                            color: focusedField === "nim" ? COLORS.secondary : COLORS.outline,
                            style: styles.inputIcon
                          }
                        ),
                        /* @__PURE__ */ jsx(
                          TextInput,
                          {
                            style: styles.input,
                            placeholder: "Masukkan NIM (contoh: 12345678)",
                            placeholderTextColor: COLORS.outline,
                            value: nim,
                            onChangeText: setNim,
                            onFocus: () => setFocusedField("nim"),
                            onBlur: () => setFocusedField(null),
                            keyboardType: "numeric",
                            autoCapitalize: "none",
                            returnKeyType: "next"
                          }
                        )
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs(View, { style: styles.inputGroup, children: [
                  /* @__PURE__ */ jsx(View, { style: styles.labelRow, children: /* @__PURE__ */ jsxs(Text, { style: styles.inputLabel, children: [
                    "Kata Sandi ",
                    /* @__PURE__ */ jsx(Text, { style: styles.requiredStar, children: "*" })
                  ] }) }),
                  /* @__PURE__ */ jsxs(
                    View,
                    {
                      style: [
                        styles.inputWrapper,
                        focusedField === "password" && styles.inputWrapperFocused
                      ],
                      children: [
                        /* @__PURE__ */ jsx(
                          MaterialIcons,
                          {
                            name: "lock",
                            size: 20,
                            color: focusedField === "password" ? COLORS.secondary : COLORS.outline,
                            style: styles.inputIcon
                          }
                        ),
                        /* @__PURE__ */ jsx(
                          TextInput,
                          {
                            style: styles.input,
                            placeholder: "Minimal 6 karakter",
                            placeholderTextColor: COLORS.outline,
                            value: password,
                            onChangeText: setPassword,
                            onFocus: () => setFocusedField("password"),
                            onBlur: () => setFocusedField(null),
                            secureTextEntry: !showPassword,
                            returnKeyType: "next"
                          }
                        ),
                        /* @__PURE__ */ jsx(
                          TouchableOpacity,
                          {
                            style: styles.eyeBtn,
                            onPress: () => setShowPassword(!showPassword),
                            activeOpacity: 0.7,
                            children: /* @__PURE__ */ jsx(
                              MaterialIcons,
                              {
                                name: showPassword ? "visibility-off" : "visibility",
                                size: 20,
                                color: COLORS.outline
                              }
                            )
                          }
                        )
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs(View, { style: styles.inputGroup, children: [
                  /* @__PURE__ */ jsxs(View, { style: styles.labelRow, children: [
                    /* @__PURE__ */ jsxs(Text, { style: styles.inputLabel, children: [
                      "Konfirmasi Kata Sandi ",
                      /* @__PURE__ */ jsx(Text, { style: styles.requiredStar, children: "*" })
                    ] }),
                    confirmPassword.length > 0 && /* @__PURE__ */ jsxs(
                      View,
                      {
                        style: [
                          styles.matchBadge,
                          {
                            backgroundColor: isMatch ? COLORS.successBg : COLORS.errorContainer
                          }
                        ],
                        children: [
                          /* @__PURE__ */ jsx(
                            MaterialIcons,
                            {
                              name: isMatch ? "check-circle" : "cancel",
                              size: 13,
                              color: isMatch ? COLORS.success : COLORS.error
                            }
                          ),
                          /* @__PURE__ */ jsx(
                            Text,
                            {
                              style: [
                                styles.matchText,
                                { color: isMatch ? COLORS.success : COLORS.error }
                              ],
                              children: isMatch ? "Cocok" : "Tidak cocok"
                            }
                          )
                        ]
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxs(
                    View,
                    {
                      style: [
                        styles.inputWrapper,
                        focusedField === "confirm" && styles.inputWrapperFocused,
                        confirmPassword.length > 0 && !isMatch && styles.inputWrapperError
                      ],
                      children: [
                        /* @__PURE__ */ jsx(
                          MaterialIcons,
                          {
                            name: "lock-person",
                            size: 20,
                            color: confirmPassword.length > 0 && !isMatch ? COLORS.error : focusedField === "confirm" ? COLORS.secondary : COLORS.outline,
                            style: styles.inputIcon
                          }
                        ),
                        /* @__PURE__ */ jsx(
                          TextInput,
                          {
                            style: styles.input,
                            placeholder: "Ulangi kata sandi",
                            placeholderTextColor: COLORS.outline,
                            value: confirmPassword,
                            onChangeText: setConfirmPassword,
                            onFocus: () => setFocusedField("confirm"),
                            onBlur: () => setFocusedField(null),
                            secureTextEntry: !showConfirmPassword,
                            returnKeyType: "done",
                            onSubmitEditing: handleRegister
                          }
                        ),
                        /* @__PURE__ */ jsx(
                          TouchableOpacity,
                          {
                            style: styles.eyeBtn,
                            onPress: () => setShowConfirmPassword(!showConfirmPassword),
                            activeOpacity: 0.7,
                            children: /* @__PURE__ */ jsx(
                              MaterialIcons,
                              {
                                name: showConfirmPassword ? "visibility-off" : "visibility",
                                size: 20,
                                color: COLORS.outline
                              }
                            )
                          }
                        )
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs(View, { style: styles.validationBox, children: [
                  /* @__PURE__ */ jsxs(View, { style: styles.valRow, children: [
                    /* @__PURE__ */ jsx(
                      MaterialIcons,
                      {
                        name: hasMinLength ? "check-circle" : "radio-button-unchecked",
                        size: 16,
                        color: hasMinLength ? COLORS.success : COLORS.outline
                      }
                    ),
                    /* @__PURE__ */ jsx(Text, { style: [styles.valText, hasMinLength && styles.valTextSuccess], children: "Minimal 6 karakter" })
                  ] }),
                  /* @__PURE__ */ jsxs(View, { style: styles.valRow, children: [
                    /* @__PURE__ */ jsx(
                      MaterialIcons,
                      {
                        name: hasMix ? "check-circle" : "radio-button-unchecked",
                        size: 16,
                        color: hasMix ? COLORS.success : COLORS.outline
                      }
                    ),
                    /* @__PURE__ */ jsx(Text, { style: [styles.valText, hasMix && styles.valTextSuccess], children: "Kombinasi huruf dan angka" })
                  ] })
                ] }),
                /* @__PURE__ */ jsxs(
                  TouchableOpacity,
                  {
                    style: styles.termsRow,
                    onPress: () => setTermsAccepted(!termsAccepted),
                    activeOpacity: 0.8,
                    children: [
                      /* @__PURE__ */ jsx(
                        MaterialIcons,
                        {
                          name: termsAccepted ? "check-box" : "check-box-outline-blank",
                          size: 22,
                          color: termsAccepted ? COLORS.secondary : COLORS.outline
                        }
                      ),
                      /* @__PURE__ */ jsxs(Text, { style: styles.termsText, children: [
                        "Saya menyetujui",
                        " ",
                        /* @__PURE__ */ jsx(Text, { style: styles.termsLink, children: "Ketentuan Penggunaan" }),
                        " &",
                        " ",
                        /* @__PURE__ */ jsx(Text, { style: styles.termsLink, children: "Kebijakan Privasi" }),
                        " Fasilitas Kampus."
                      ] })
                    ]
                  }
                ),
                /* @__PURE__ */ jsx(
                  TouchableOpacity,
                  {
                    style: [styles.submitButton, isLoading && styles.buttonDisabled],
                    onPress: handleRegister,
                    disabled: isLoading,
                    activeOpacity: 0.88,
                    children: isLoading ? /* @__PURE__ */ jsx(ActivityIndicator, { color: COLORS.white }) : /* @__PURE__ */ jsxs(View, { style: styles.submitBtnContent, children: [
                      /* @__PURE__ */ jsx(Text, { style: styles.submitButtonText, children: "Daftar Sekarang" }),
                      /* @__PURE__ */ jsx(MaterialIcons, { name: "arrow-forward", size: 18, color: COLORS.white })
                    ] })
                  }
                ),
                /* @__PURE__ */ jsxs(View, { style: styles.switchModeRow, children: [
                  /* @__PURE__ */ jsx(Text, { style: styles.switchModeText, children: "Sudah punya akun? " }),
                  /* @__PURE__ */ jsxs(
                    TouchableOpacity,
                    {
                      onPress: () => navigation.navigate("Login"),
                      style: styles.switchModeTouchable,
                      activeOpacity: 0.7,
                      children: [
                        /* @__PURE__ */ jsx(Text, { style: styles.switchModeLink, children: "Masuk sekarang" }),
                        /* @__PURE__ */ jsx(MaterialIcons, { name: "chevron-right", size: 16, color: COLORS.secondary })
                      ]
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxs(View, { style: styles.educativeCard, children: [
                /* @__PURE__ */ jsx(View, { style: styles.educativeIconWrapper, children: /* @__PURE__ */ jsx(MaterialIcons, { name: "cloud-sync", size: 20, color: COLORS.secondary }) }),
                /* @__PURE__ */ jsxs(View, { style: styles.educativeContent, children: [
                  /* @__PURE__ */ jsx(Text, { style: styles.educativeTitle, children: "Sinkronisasi Otomatis Data Mahasiswa" }),
                  /* @__PURE__ */ jsx(Text, { style: styles.educativeDesc, children: "Data pendaftar baru langsung disinkronisasi & divalidasi dengan basis data resmi kampus secara terenkripsi dan aman." })
                ] })
              ] })
            ]
          }
        )
      }
    )
  ] });
};
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
    position: "relative"
  },
  container: {
    flex: 1
  },
  /* Ambient vector glows */
  ambientTopRight: {
    position: "absolute",
    top: -40,
    right: -40,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: COLORS.primaryFixed,
    opacity: 0.5
  },
  ambientTopLeft: {
    position: "absolute",
    top: 70,
    left: -50,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: COLORS.secondaryFixed,
    opacity: 0.6
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    alignItems: "center"
  },
  headerSection: {
    alignItems: "center",
    marginBottom: 20,
    width: "100%"
  },
  logoContainer: {
    width: 76,
    height: 76,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
    marginBottom: 12,
    padding: 8,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  logoImage: {
    width: "100%",
    height: "100%"
  },
  officialBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primaryFixed,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: "rgba(30, 58, 138, 0.12)"
  },
  officialBadgeText: {
    fontSize: 10.5,
    fontWeight: "800",
    color: COLORS.onPrimaryFixed,
    letterSpacing: 0.8
  },
  mainTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: COLORS.primary,
    letterSpacing: -0.5,
    marginBottom: 4,
    textAlign: "center"
  },
  mainSubtitle: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
    textAlign: "center",
    maxWidth: 290,
    lineHeight: 18
  },
  card: {
    width: "100%",
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 16,
    elevation: 3,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  tabButtonInactive: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 9,
    borderRadius: 9,
    gap: 6
  },
  tabTextInactive: {
    fontSize: 13.5,
    fontWeight: "600",
    color: COLORS.onSurfaceVariant
  },
  tabButtonActive: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 9,
    borderRadius: 9,
    backgroundColor: COLORS.secondary,
    gap: 6,
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2
  },
  tabTextActive: {
    fontSize: 13.5,
    fontWeight: "700",
    color: COLORS.white
  },
  inputGroup: {
    marginBottom: 14
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.onSurface
  },
  requiredStar: {
    color: COLORS.error
  },
  subLabelHint: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.secondary
  },
  hintChip: {
    backgroundColor: COLORS.surfaceContainerLow,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  hintChipText: {
    fontSize: 11,
    color: COLORS.onSurfaceVariant,
    fontWeight: "600"
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  inputWrapperFocused: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.secondary,
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 1
  },
  inputWrapperError: {
    borderColor: COLORS.error,
    backgroundColor: COLORS.errorContainer
  },
  inputIcon: {
    marginRight: 8
  },
  input: {
    flex: 1,
    fontSize: 13.5,
    color: COLORS.onSurface
  },
  eyeBtn: {
    padding: 6
  },
  matchBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 4
  },
  matchText: {
    fontSize: 11,
    fontWeight: "700"
  },
  validationBox: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  valRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  valText: {
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    fontWeight: "500"
  },
  valTextSuccess: {
    color: COLORS.success,
    fontWeight: "600"
  },
  termsRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 18,
    marginTop: 2
  },
  termsText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    lineHeight: 17
  },
  termsLink: {
    color: COLORS.secondary,
    fontWeight: "700"
  },
  submitButton: {
    backgroundColor: COLORS.secondary,
    height: 50,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 3
  },
  buttonDisabled: {
    opacity: 0.7
  },
  submitBtnContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: 14.5,
    fontWeight: "700"
  },
  switchModeRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 18
  },
  switchModeTouchable: {
    flexDirection: "row",
    alignItems: "center"
  },
  switchModeText: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant
  },
  switchModeLink: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.secondary,
    textDecorationLine: "underline"
  },
  educativeCard: {
    flexDirection: "row",
    backgroundColor: COLORS.secondaryFixed,
    borderRadius: 14,
    padding: 14,
    gap: 12,
    alignItems: "flex-start",
    marginTop: 18,
    width: "100%",
    borderWidth: 1,
    borderColor: COLORS.primaryFixed
  },
  educativeIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.card,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border
  },
  educativeContent: {
    flex: 1
  },
  educativeTitle: {
    fontSize: 12.5,
    fontWeight: "700",
    color: COLORS.primary,
    marginBottom: 2
  },
  educativeDesc: {
    fontSize: 11.5,
    color: COLORS.onSurfaceVariant,
    lineHeight: 16
  }
});
export default RegisterScreen;
