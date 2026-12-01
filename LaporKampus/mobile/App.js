// App.js
import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import FormLaporanScreen from './src/screens/FormLaporanScreen';
import DetailLaporanScreen from './src/screens/DetailLaporanScreen';
import AdminDashboardScreen from './src/screens/AdminDashboardScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import RiwayatLaporanScreen from './src/screens/RiwayatLaporanScreen';

const Stack = createNativeStackNavigator();

function AppNavigator() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1E3A5F" />
      </View>
    );
  }

  const isAdmin = user?.role === 'admin';

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        {user ? (
          // Layar saat user sudah login
          isAdmin ? (
            // Layar Khusus Admin / Petugas
            <>
              <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
              <Stack.Screen
                name="DetailLaporan"
                component={DetailLaporanScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                  headerShown: true,
                  title: 'Profil Pengguna',
                  headerStyle: { backgroundColor: '#F7F9FB' },
                  headerTintColor: '#191C1E',
                  headerTitleStyle: { fontWeight: '700' },
                }}
              />
            </>
          ) : (
            // Layar Mahasiswa
            <>
              <Stack.Screen name="Home" component={HomeScreen} />
              <Stack.Screen
                name="FormLaporan"
                component={FormLaporanScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="DetailLaporan"
                component={DetailLaporanScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="RiwayatLaporan"
                component={RiwayatLaporanScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                  headerShown: true,
                  title: 'Profil Mahasiswa',
                  headerStyle: { backgroundColor: '#F7F9FB' },
                  headerTintColor: '#191C1E',
                  headerTitleStyle: { fontWeight: '700' },
                }}
              />
            </>
          )
        ) : (
          // Layar saat user belum login
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AppNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
  },
});
