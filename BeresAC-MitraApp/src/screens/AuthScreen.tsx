import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Alert, ActivityIndicator, ScrollView, Keyboard, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const API_BASE_URL = 'http://192.168.2.4:5000/api/mitra';
const WHATSAPP_NUMBER = '62812345678'; // Ganti dengan nomor WA

export default function AuthScreen({ navigation }: any) {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);

  const requestOtp = async () => {
    if (!phone.trim()) {
      Alert.alert('Oops', 'Nomor HP wajib diisi.');
      return;
    }

    setSendingOtp(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/auth/send-otp`, {
        phone: phone.trim(),
        mode: 'login',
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

  const handleLogin = async () => {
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
      const payload = { phone: phone.trim(), otp: otp.trim() };
      const response = await axios.post(`${API_BASE_URL}/auth/login`, payload, {
        timeout: 5000,
      });

      const responseData = response?.data;
      if (!responseData || !responseData.data || !responseData.data.user) {
        Alert.alert('Login gagal', 'Nomor HP atau OTP tidak valid.');
        return;
      }

      const user = responseData.data.user;
      const token = responseData.data.token;

      await AsyncStorage.setItem('mitra_token', token);
      await AsyncStorage.setItem('mitra_phone', user?.phone || phone.trim());
      await AsyncStorage.setItem('mitra_user', JSON.stringify(user));

      Alert.alert('Login berhasil', 'Selamat datang di BeresAC Mitra.', [
        {
          text: 'Lanjut',
          onPress: () => navigation.replace('Home'),
        },
      ]);
    } catch (error: any) {
      const message = error?.response?.data?.message || 'Terjadi kesalahan saat memproses login.';
      Alert.alert('Gagal', message);
    } finally {
      setLoading(false);
    }
  };

  const handleContactWhatsApp = () => {
    const message = 'Halo, saya ingin mendaftar sebagai teknisi di BeresAC.';
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Gagal', 'Tidak bisa membuka WhatsApp. Pastikan WhatsApp sudah terpasang.');
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          onScrollBeginDrag={() => Keyboard.dismiss()}
        >
          
          <View style={styles.header}>
            <Ionicons name="build" size={60} color="#007BFF" />
            <Text style={styles.title}>BeresAC Mitra</Text>
            <Text style={styles.subtitle}>Aplikasi khusus Teknisi AC</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.formTitle}>Masuk ke Akun Anda</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nomor Handphone</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: 081234567890"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Kode OTP</Text>
              <TextInput
                style={styles.input}
                placeholder="Masukkan kode OTP"
                keyboardType="number-pad"
                value={otp}
                onChangeText={setOtp}
              />
            </View>

            <TouchableOpacity style={styles.sendOtpBtn} onPress={requestOtp} disabled={sendingOtp}>
              <Text style={styles.sendOtpText}>{sendingOtp ? 'Mengirim...' : 'Kirim OTP'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.loginBtnText}>Masuk Sekarang</Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>atau</Text>
            <View style={styles.divider} />
          </View>

          <View style={styles.registerCard}>
            <Ionicons name="person-add" size={48} color="#10B981" style={{ marginBottom: 12 }} />
            <Text style={styles.registerTitle}>Belum punya akun?</Text>
            <Text style={styles.registerDesc}>Hubungi tim kami melalui WhatsApp untuk mendaftar sebagai teknisi.</Text>
            <TouchableOpacity style={styles.whatsappBtn} onPress={handleContactWhatsApp}>
              <Ionicons name="logo-whatsapp" size={20} color="#fff" style={{ marginRight: 8 }} />
              <Text style={styles.whatsappBtnText}>Hubungi via WhatsApp</Text>
            </TouchableOpacity>
          </View>
          
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FB' },
  keyboardView: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  header: { alignItems: 'center', marginBottom: 40 },
  title: { fontSize: 28, fontWeight: '900', color: '#111827', marginTop: 16 },
  subtitle: { fontSize: 16, color: '#6B7280', marginTop: 8 },
  form: { backgroundColor: '#fff', padding: 24, borderRadius: 20, elevation: 3, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, marginBottom: 20 },
  formTitle: { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 20 },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: 'bold', color: '#374151', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 12, padding: 14, color: '#111827', backgroundColor: '#F9FAFB' },
  sendOtpBtn: { backgroundColor: '#E0E7FF', padding: 12, borderRadius: 12, alignItems: 'center', marginBottom: 12 },
  sendOtpText: { color: '#007BFF', fontSize: 14, fontWeight: '600' },
  loginBtn: { backgroundColor: '#007BFF', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  loginBtnDisabled: { backgroundColor: '#A5B4FC' },
  loginBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 24, gap: 12 },
  divider: { flex: 1, height: 1, backgroundColor: '#E5E7EB' },
  dividerText: { fontSize: 14, color: '#9CA3AF', fontWeight: '600' },
  registerCard: { backgroundColor: '#F0FDF4', padding: 20, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: '#BBFB7D' },
  registerTitle: { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 8 },
  registerDesc: { fontSize: 14, color: '#6B7280', textAlign: 'center', marginBottom: 16 },
  whatsappBtn: { backgroundColor: '#25D366', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 12, flexDirection: 'row', alignItems: 'center' },
  whatsappBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' }
});
