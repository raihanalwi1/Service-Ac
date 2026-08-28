import React, { useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

const menuItems = [
  { label: 'Edit Profil', icon: 'person-outline' },
  { label: 'Alamat Saya', icon: 'location-outline' },
  { label: 'Metode Pembayaran', icon: 'wallet-outline' },
  { label: 'Bantuan', icon: 'help-circle-outline' },
  { label: 'Keluar', icon: 'log-out-outline', danger: true },
];

export default function ProfileScreen() {
  const navigation = useNavigation<any>();
  const [user, setUser] = useState({ name: 'User', phone: '-', role: 'CUSTOMER' });

  useEffect(() => {
    const loadUser = async () => {
      try {
        const savedUser = await AsyncStorage.getItem('beresac_user');
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }
      } catch (error) {
        console.log('Gagal memuat profil user:', error);
      }
    };

    loadUser();
  }, []);

  const handleLogout = async () => {
    await AsyncStorage.removeItem('beresac_user_token');
    await AsyncStorage.removeItem('beresac_user_phone');
    await AsyncStorage.removeItem('beresac_user');
    navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.headerTitle}>Profil Saya</Text>

        <View style={styles.profileCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{user.name?.charAt(0)?.toUpperCase() || 'U'}</Text>
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.nameText}>{user.name || 'User'}</Text>
            <Text style={styles.phoneText}>{user.phone || '-'}</Text>
            <Text style={styles.emailText}>{user.role || 'CUSTOMER'}</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Order</Text>
            <Text style={styles.statValue}>12</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Rating</Text>
            <Text style={styles.statValue}>4.9</Text>
          </View>
        </View>

        <View style={styles.menuCard}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.label}
              style={styles.menuItem}
              onPress={item.danger ? handleLogout : undefined}
            >
              <View style={styles.menuIconWrap}>
                <Ionicons name={item.icon as any} size={20} color={item.danger ? '#EF4444' : '#007BFF'} />
              </View>
              <Text style={[styles.menuLabel, item.danger && styles.dangerText]}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F5F7FB' },
  container: { padding: 20, paddingBottom: 80 },
  headerTitle: { fontSize: 28, fontWeight: '800', color: '#111827', marginBottom: 18 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  avatarCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#DDEBFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: '#007BFF', fontSize: 26, fontWeight: '800' },
  profileInfo: { marginLeft: 16, flex: 1 },
  nameText: { fontSize: 20, fontWeight: '800', color: '#111827' },
  phoneText: { fontSize: 13, color: '#4B5563', marginTop: 4 },
  emailText: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  statLabel: { fontSize: 12, color: '#6B7280' },
  statValue: { fontSize: 22, fontWeight: '800', color: '#111827', marginTop: 8 },
  menuCard: {
    marginTop: 20,
    backgroundColor: '#fff',
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  menuIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#E8F3FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  menuLabel: { flex: 1, fontSize: 15, color: '#111827', fontWeight: '600' },
  dangerText: { color: '#EF4444' },
});