import React, { useEffect, useState } from 'react';
import {
  Alert,
  Keyboard,
  Modal,
  View,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

import ScreenHeader from './components/ScreenHeader';

const menuItems = [
  { label: 'Edit Profil', icon: 'person-outline' },
  { label: 'Alamat Saya', icon: 'location-outline' },
  { label: 'Metode Pembayaran', icon: 'wallet-outline' },
  { label: 'Bantuan', icon: 'help-circle-outline' },
  { label: 'Keluar', icon: 'log-out-outline', danger: true },
];

interface UserData {
  name: string;
  phone: string;
  role: string;
  rating?: number | string;
  orderCount?: number;
}

export default function ProfileScreen() {
  const navigation = useNavigation<any>();
  const [user, setUser] = useState<UserData>({ name: 'User', phone: '-', role: 'CUSTOMER', rating: '-' });
  const [orderCount, setOrderCount] = useState<number>(0);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [addressInput, setAddressInput] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('E-Wallet');

  useEffect(() => {
    const loadProfileData = async () => {
      try {
        // 1. Load Data User & Rating
        const savedUser = await AsyncStorage.getItem('beresac_user');
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);
          setUser(parsedUser);
        }

        // 2. Load Jumlah Order (dari list pesanan tersimpan / beresac_orders)
        const savedOrders = await AsyncStorage.getItem('beresac_orders');
        if (savedOrders) {
          const orders = JSON.parse(savedOrders);
          setOrderCount(Array.isArray(orders) ? orders.length : 0);
        } else if (user.orderCount !== undefined) {
          setOrderCount(user.orderCount);
        }
      } catch (error) {
        console.log('Gagal memuat profil user:', error);
      }
    };

    loadProfileData();

    AsyncStorage.getItem('beresac_user_location').then((value) =>
      setAddressInput(value || 'Jakarta Pusat, Indonesia')
    );
    AsyncStorage.getItem('beresac_payment_method').then((value) =>
      setPaymentMethod(value || 'E-Wallet')
    );
  }, []);

  const saveProfile = async () => {
    const name = nameInput.trim();
    if (!name) {
      Alert.alert('Nama belum diisi', 'Silakan isi nama terlebih dahulu.');
      return;
    }
    const nextUser = { ...user, name };
    await AsyncStorage.setItem('beresac_user', JSON.stringify(nextUser));
    setUser(nextUser);
    setActiveMenu(null);
  };

  const saveAddress = async () => {
    const address = addressInput.trim();
    if (!address) {
      Alert.alert('Alamat belum diisi', 'Silakan isi alamat terlebih dahulu.');
      return;
    }
    await AsyncStorage.setItem('beresac_user_location', address);
    setAddressInput(address);
    setActiveMenu(null);
  };

  const savePayment = async () => {
    await AsyncStorage.setItem('beresac_payment_method', paymentMethod);
    setActiveMenu(null);
  };

  const handleMenuPress = (label: string, danger?: boolean) => {
    if (danger) {
      handleLogout();
      return;
    }
    if (label === 'Bantuan') {
      Alert.alert('Bantuan BeresAC', 'Hubungi customer service untuk bantuan pesanan.');
      return;
    }
    if (label === 'Edit Profil') setNameInput(user.name || '');
    setActiveMenu(label);
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('beresac_user_token');
    await AsyncStorage.removeItem('beresac_user_phone');
    await AsyncStorage.removeItem('beresac_user');
    navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
  };

  return (
    <View style={styles.safeArea}>
      <ScreenHeader title="Profil Saya" />

      <ScrollView contentContainerStyle={styles.container}>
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

        {/* Dynamic Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Order</Text>
            <Text style={styles.statValue}>{orderCount}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Rating</Text>
            <Text style={styles.statValue}>{user.rating ?? '-'}</Text>
          </View>
        </View>

        <View style={styles.menuCard}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.label}
              style={styles.menuItem}
              onPress={() => handleMenuPress(item.label, item.danger)}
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

      <Modal
        visible={Boolean(activeMenu)}
        transparent
        animationType="slide"
        onRequestClose={() => setActiveMenu(null)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          onStartShouldSetResponder={() => {
            Keyboard.dismiss();
            return false;
          }}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{activeMenu}</Text>
            {activeMenu === 'Edit Profil' && (
              <>
                <TextInput style={styles.modalInput} value={nameInput} onChangeText={setNameInput} placeholder="Nama lengkap" />
                <TouchableOpacity style={styles.modalButton} onPress={saveProfile}>
                  <Text style={styles.modalButtonText}>Simpan Profil</Text>
                </TouchableOpacity>
              </>
            )}
            {activeMenu === 'Alamat Saya' && (
              <>
                <TextInput style={[styles.modalInput, styles.multilineInput]} value={addressInput} onChangeText={setAddressInput} placeholder="Alamat lengkap" multiline />
                <TouchableOpacity style={styles.modalButton} onPress={saveAddress}>
                  <Text style={styles.modalButtonText}>Simpan Alamat</Text>
                </TouchableOpacity>
              </>
            )}
            {activeMenu === 'Metode Pembayaran' && (
              <>
                {['E-Wallet', 'Transfer', 'Cash'].map((method) => (
                  <TouchableOpacity
                    key={method}
                    style={[styles.paymentChoice, paymentMethod === method && styles.paymentChoiceActive]}
                    onPress={() => setPaymentMethod(method)}
                  >
                    <Text style={paymentMethod === method ? styles.paymentChoiceTextActive : styles.paymentChoiceText}>{method}</Text>
                  </TouchableOpacity>
                ))}
                <TouchableOpacity style={styles.modalButton} onPress={savePayment}>
                  <Text style={styles.modalButtonText}>Simpan Pembayaran</Text>
                </TouchableOpacity>
              </>
            )}
            <TouchableOpacity onPress={() => setActiveMenu(null)}>
              <Text style={styles.cancelText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F5F7FB' },
  container: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 80 },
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
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.35)' },
  modalCard: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 22 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#111827', marginBottom: 16 },
  modalInput: { borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 12, padding: 12, marginBottom: 14, color: '#111827' },
  multilineInput: { minHeight: 90, textAlignVertical: 'top' },
  modalButton: { backgroundColor: '#007BFF', borderRadius: 12, padding: 14, alignItems: 'center', marginBottom: 14 },
  modalButtonText: { color: '#fff', fontWeight: '700' },
  paymentChoice: { borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 12, padding: 13, marginBottom: 8 },
  paymentChoiceActive: { backgroundColor: '#E0F2FE', borderColor: '#007BFF' },
  paymentChoiceText: { color: '#374151', fontWeight: '600' },
  paymentChoiceTextActive: { color: '#007BFF', fontWeight: '700' },
  cancelText: { textAlign: 'center', color: '#6B7280', paddingVertical: 8 },
});