import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ProfileMitraScreen({ navigation }: any) {
  
  const handleLogout = async () => {
    Alert.alert(
      'Keluar Akun',
      'Apakah Anda yakin ingin keluar?',
      [
        { text: 'Batal', style: 'cancel' },
        { 
          text: 'Keluar', 
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem('mitra_token');
            navigation.replace('Auth');
          }
        }
      ]
    );
  };

  // Fungsi untuk menangani navigasi menu
  const handleMenuPress = (label: string) => {
    if (label === 'Riwayat Pekerjaan') {
      navigation.navigate('History');
    } else {
      Alert.alert('Info', `Fitur ${label} akan segera hadir.`);
    }
  };

  const menuItems = [
    { label: 'Dompet & Tarik Saldo', icon: 'wallet-outline', color: '#10B981' },
    { label: 'Riwayat Pekerjaan', icon: 'list-outline', color: '#007BFF' },
    { label: 'Pengaturan Akun', icon: 'settings-outline', color: '#4B5563' },
    { label: 'Pusat Bantuan', icon: 'help-circle-outline', color: '#F59E0B' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with Back Button */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profil Mitra</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Info Teknisi */}
        <View style={styles.profileCard}>
          <Ionicons name="person-circle" size={70} color="#007BFF" />
          <View style={styles.profileInfo}>
            <Text style={styles.name}>Ahmad Teknisi</Text>
            <Text style={styles.phone}>0812-3456-7890</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Mitra Aktif</Text>
            </View>
          </View>
        </View>

        {/* Statistik Performa */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Rating</Text>
            <Text style={styles.statValue}><Ionicons name="star" color="#F59E0B" /> 4.9</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Total Job</Text>
            <Text style={styles.statValue}>124</Text>
          </View>
        </View>

        {/* Saldo Saat Ini */}
        <View style={styles.walletCard}>
          <View>
            <Text style={styles.walletLabel}>Saldo Dompet</Text>
            <Text style={styles.walletAmount}>Rp 1.250.000</Text>
          </View>
          <TouchableOpacity style={styles.withdrawBtn}>
            <Text style={styles.withdrawBtnText}>Tarik</Text>
          </TouchableOpacity>
        </View>

        {/* Menu Pilihan */}
        <View style={styles.menuCard}>
          {menuItems.map((item, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.menuItem} 
              onPress={() => handleMenuPress(item.label)} // <-- Tambahkan onPress di sini
            >
              <View style={[styles.iconBox, { backgroundColor: `${item.color}15` }]}>
                <Ionicons name={item.icon as any} size={20} color={item.color} />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          ))}
          
          <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
            <View style={[styles.iconBox, { backgroundColor: '#FEE2E2' }]}>
              <Ionicons name="log-out-outline" size={20} color="#EF4444" />
            </View>
            <Text style={[styles.menuLabel, { color: '#EF4444' }]}>Keluar Akun</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FB' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, backgroundColor: '#fff' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  content: { padding: 20, paddingBottom: 40 },
  
  profileCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 20, borderRadius: 16, marginBottom: 16, elevation: 2 },
  profileInfo: { marginLeft: 16 },
  name: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  phone: { fontSize: 14, color: '#6B7280', marginTop: 4, marginBottom: 8 },
  badge: { alignSelf: 'flex-start', backgroundColor: '#DBEAFE', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  badgeText: { fontSize: 12, color: '#1D4ED8', fontWeight: 'bold' },

  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statBox: { flex: 1, backgroundColor: '#fff', padding: 16, borderRadius: 16, alignItems: 'center', elevation: 2 },
  statLabel: { fontSize: 13, color: '#6B7280', marginBottom: 8 },
  statValue: { fontSize: 18, fontWeight: 'bold', color: '#111827' },

  walletCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#111827', padding: 20, borderRadius: 16, marginBottom: 20, elevation: 3 },
  walletLabel: { color: '#9CA3AF', fontSize: 14, marginBottom: 4 },
  walletAmount: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  withdrawBtn: { backgroundColor: '#10B981', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  withdrawBtnText: { color: '#fff', fontWeight: 'bold' },

  menuCard: { backgroundColor: '#fff', borderRadius: 16, elevation: 2, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  iconBox: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: '#374151' }
});