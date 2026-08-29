import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const AUTH_BASE_URL = 'http://192.168.2.4:5000';

export default function AuthScreen() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);

  const isRegister = mode === 'register';

  const persistAuthSession = async (user: any, token: string) => {
    await AsyncStorage.setItem('beresac_user_token', token);
    await AsyncStorage.setItem('beresac_user_phone', user?.phone || phone.trim());
    await AsyncStorage.setItem('beresac_user', JSON.stringify(user));
  };

  const requestOtp = async () => {
    if (!phone.trim()) {
      Alert.alert('Oops', 'Nomor HP wajib diisi.');
      return;
    }

    setSendingOtp(true);

    try {
      const response = await axios.post(`${AUTH_BASE_URL}/api/auth/send-otp`, {
        phone: phone.trim(),
        mode: isRegister ? 'register' : 'login',
      }, {
        timeout: 5000,
      });

      const otpCode = response?.data?.data?.otp;
      if (otpCode) {
        setOtp(String(otpCode));
        Alert.alert('OTP terkirim', `Kode OTP Anda: ${otpCode}`);
      } else {
        Alert.alert('OTP terkirim', 'Silakan cek kotak masuk Anda.');
      }
    } catch (error: any) {
      const message = error?.response?.data?.message || 'Gagal mengirim OTP.';
      Alert.alert('Gagal', message);
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSubmit = async () => {
    if (!phone.trim()) {
      Alert.alert('Oops', 'Nomor HP wajib diisi.');
      return;
    }

    if (!otp.trim() || otp.trim().length < 4) {
      Alert.alert('Oops', 'Kode OTP wajib diisi dengan benar.');
      return;
    }

    setLoading(true);

    try {
      const payload = isRegister
        ? { name: name.trim() || 'User', phone: phone.trim(), otp: otp.trim() }
        : { phone: phone.trim(), otp: otp.trim() };

      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
      const response = await axios.post(`${AUTH_BASE_URL}${endpoint}`, payload, {
        timeout: 5000,
      });

      const responseData = response?.data;
      if (!responseData || !responseData.data || !responseData.data.user) {
        Alert.alert('Login gagal', 'Nomor HP atau OTP tidak valid.');
        return;
      }

      const user = responseData.data.user;
      const token = responseData.data.token;

      await persistAuthSession(user, token);

      Alert.alert(isRegister ? 'Akun berhasil dibuat' : 'Login berhasil', 'Selamat datang di BeresAC.', [
        {
          text: 'Lanjut',
          onPress: () => navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] }),
        },
      ]);
    } catch (error: any) {
      const message = error?.response?.data?.message || 'Terjadi kesalahan saat memproses autentikasi.';
      Alert.alert('Gagal', message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    const googleUser = {
      id: 'google-user',
      name: 'Google User',
      phone: phone.trim() || 'google-user',
      role: 'CUSTOMER',
    };

    await AsyncStorage.setItem('beresac_user_token', 'google-demo-session-token');
    await AsyncStorage.setItem('beresac_user_phone', googleUser.phone);
    await AsyncStorage.setItem('beresac_user', JSON.stringify(googleUser));

    Alert.alert('Masuk dengan Google', 'Fitur login Google siap dikoneksi backend.', [
      {
        text: 'Lanjut',
        onPress: () => navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] }),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={[styles.container, { paddingTop: Platform.OS === 'ios' ? insets.top + 12 : 16 }]}>
        <View style={styles.logoWrap}>
          <View style={styles.logoCircle}>
            <Ionicons name="snow-outline" size={32} color="#fff" />
          </View>
          <Text style={styles.brandText}>BeresAC</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tab, mode === 'login' && styles.tabActive]}
              onPress={() => setMode('login')}
            >
              <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>Masuk</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, mode === 'register' && styles.tabActive]}
              onPress={() => setMode('register')}
            >
              <Text style={[styles.tabText, mode === 'register' && styles.tabTextActive]}>Daftar</Text>
            </TouchableOpacity>
          </View>

          {isRegister && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nama lengkap</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Masukkan nama lengkap"
              />
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nomor HP</Text>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              placeholder="08xxxxxxxxxx"
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>{isRegister ? 'Kode OTP' : 'OTP / Kode Verifikasi'}</Text>
            <TextInput
              style={styles.input}
              value={otp}
              onChangeText={setOtp}
              placeholder="Masukkan kode OTP"
              keyboardType="number-pad"
            />
          </View>

          <TouchableOpacity style={styles.sendOtpBtn} onPress={requestOtp} disabled={sendingOtp}>
            <Text style={styles.sendOtpText}>{sendingOtp ? 'Mengirim...' : 'Kirim OTP'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.primaryBtn, loading && styles.primaryBtnDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryBtnText}>{isRegister ? 'Daftar Sekarang' : 'Masuk Sekarang'}</Text>
            )}
          </TouchableOpacity>

          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>atau</Text>
            <View style={styles.divider} />
          </View>

          <TouchableOpacity style={styles.googleBtn} onPress={handleGoogleLogin}>
            <Ionicons name="logo-google" size={20} color="#EA4335" />
            <Text style={styles.googleBtnText}>Masuk dengan Google</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingTop: 40,
  },
  logoWrap: {
    alignItems: 'center',
    marginBottom: 22,
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 18,
    backgroundColor: '#007BFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  brandText: {
    fontSize: 30,
    fontWeight: '800',
    color: '#111827',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 22,
    padding: 22,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 10,
  },
  tabActive: {
    backgroundColor: '#007BFF',
  },
  tabText: {
    fontWeight: '700',
    color: '#374151',
  },
  tabTextActive: {
    color: '#fff',
  },
  inputGroup: {
    marginBottom: 14,
  },
  label: {
    marginBottom: 8,
    fontSize: 12,
    fontWeight: '700',
    color: '#4B5563',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#111827',
  },
  sendOtpBtn: {
    alignSelf: 'flex-end',
    marginBottom: 18,
  },
  sendOtpText: {
    color: '#007BFF',
    fontWeight: '700',
    fontSize: 12,
  },
  primaryBtn: {
    backgroundColor: '#007BFF',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 20,
  },
  primaryBtnDisabled: {
    opacity: 0.8,
  },
  primaryBtnText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 15,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  dividerText: {
    marginHorizontal: 12,
    color: '#6B7280',
    fontSize: 12,
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingVertical: 12,
  },
  googleBtnText: {
    marginLeft: 8,
    fontWeight: '700',
    color: '#374151',
  },
});
