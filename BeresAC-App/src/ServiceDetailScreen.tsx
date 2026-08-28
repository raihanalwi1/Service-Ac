import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const paymentMethods = ['E-Wallet', 'Transfer', 'Cash'] as const;

export default function ServiceDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const { title = 'Detail Layanan', basePrice = 75000 } = route.params || {};

  const [qty, setQty] = useState(1);
  const [location, setLocation] = useState('Jl. Raya Cakung No. 88, Jakarta Timur');
  const [landmark, setLandmark] = useState('Patokan depan minimarket 24 jam');
  const [payment, setPayment] = useState<(typeof paymentMethods)[number]>('E-Wallet');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalPrice = useMemo(() => qty * basePrice, [qty, basePrice]);

  const handleCreateOrder = async () => {
    try {
      setIsSubmitting(true);

      const storedUser = await AsyncStorage.getItem('beresac_user');
      const user = storedUser ? JSON.parse(storedUser) : null;

      if (!user || !user.id) {
        Alert.alert('Belum login', 'Silakan login terlebih dahulu.');
        navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
        return;
      }

      const response = await axios.post('http://192.168.2.4:5000/api/orders', {
        customer_id: user.id,
        service_title: title,
        qty,
        total_price: totalPrice,
        address: location,
        landmark,
        payment_method: payment,
      });

      if (response?.data?.status === 'success') {
        navigation.navigate('OrderStatus', {
          title,
          totalPrice,
          orderId: response.data.data.id,
          qty,
          location,
          landmark,
          payment,
        });
        return;
      }

      Alert.alert('Gagal', response?.data?.message || 'Order gagal dibuat.');
    } catch (error: any) {
      const message = error?.response?.data?.message || 'Terjadi kesalahan saat membuat order.';
      Alert.alert('Gagal', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title}</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Jumlah Unit AC</Text>
          <Text style={styles.cardSub}>Pilih berapa unit AC yang mau dikerjakan</Text>

          <View style={styles.qtyCounter}>
            <TouchableOpacity
              style={[styles.qtyBtn, qty <= 1 && styles.qtyBtnDisabled]}
              onPress={() => setQty((value) => Math.max(1, value - 1))}
              disabled={qty <= 1}
            >
              <Ionicons name="remove" size={20} color={qty <= 1 ? '#ccc' : '#007BFF'} />
            </TouchableOpacity>

            <Text style={styles.qtyText}>{qty} Unit</Text>

            <TouchableOpacity style={styles.qtyBtn} onPress={() => setQty((value) => value + 1)}>
              <Ionicons name="add" size={20} color="#007BFF" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.locationHeader}>
            <Text style={styles.cardTitle}>Alamat</Text>
            <TouchableOpacity style={styles.locateBtn}>
              <Ionicons name="navigate" size={16} color="#007BFF" />
              <Text style={styles.locateBtnText}>Pin Lokasi</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.mapPreview}>
            <View style={styles.mapMarker} />
            <View style={styles.mapDot} />
            <View style={styles.mapDotTwo} />
          </View>

          <Text style={styles.label}>Alamat lengkap</Text>
          <TextInput
            style={styles.input}
            value={location}
            onChangeText={setLocation}
            multiline
          />

          <Text style={styles.label}>Detail patokan rumah</Text>
          <TextInput
            style={styles.input}
            value={landmark}
            onChangeText={setLandmark}
            multiline
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Pembayaran</Text>
          <View style={styles.paymentRow}>
            {paymentMethods.map((method) => (
              <TouchableOpacity
                key={method}
                style={[styles.paymentOption, payment === method && styles.paymentOptionActive]}
                onPress={() => setPayment(method)}
              >
                <Text style={[styles.paymentText, payment === method && styles.paymentTextActive]}>
                  {method}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.infoBox}>
          <Ionicons name="information-circle-outline" size={20} color="#007BFF" />
          <Text style={styles.infoText}>
            Harga sudah termasuk garansi pengerjaan selama 30 hari.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View>
          <Text style={styles.totalLabel}>Estimasi Biaya</Text>
          <Text style={styles.totalPrice}>Rp {totalPrice.toLocaleString('id-ID')}</Text>
        </View>
        <TouchableOpacity
          style={[styles.nextBtn, isSubmitting && styles.nextBtnDisabled]}
          onPress={handleCreateOrder}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.nextBtnText}>Pesan Sekarang</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FAFAFA' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  container: { padding: 20, paddingBottom: 120 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    marginBottom: 20,
  },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  cardSub: { fontSize: 13, color: '#666', marginTop: 4, marginBottom: 16 },
  qtyCounter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  qtyBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyBtnDisabled: { backgroundColor: '#F0F0F0' },
  qtyText: { fontSize: 18, fontWeight: 'bold', marginHorizontal: 24, color: '#333' },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  locateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F3FF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  locateBtnText: { color: '#007BFF', fontWeight: '600', marginLeft: 4 },
  mapPreview: {
    height: 120,
    backgroundColor: '#DCEEFF',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    position: 'relative',
  },
  mapMarker: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#007BFF',
    borderWidth: 4,
    borderColor: '#fff',
    left: 120,
    top: 34,
  },
  mapDot: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#93C5FD',
    left: 60,
    top: 86,
  },
  mapDotTwo: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#93C5FD',
    right: 70,
    bottom: 24,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4B5563',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 44,
    marginBottom: 14,
    color: '#111827',
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 12,
  },
  paymentOption: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  paymentOptionActive: {
    backgroundColor: '#E0F2FE',
    borderColor: '#BAE6FD',
  },
  paymentText: { color: '#374151', fontWeight: '600' },
  paymentTextActive: { color: '#007BFF' },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 12,
  },
  infoText: { fontSize: 13, color: '#007BFF', marginLeft: 8, flex: 1 },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 16,
    paddingBottom: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  totalLabel: { fontSize: 12, color: 'gray' },
  totalPrice: { fontSize: 18, fontWeight: 'bold', color: '#007BFF' },
  nextBtn: {
    backgroundColor: '#007BFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    minWidth: 150,
    alignItems: 'center',
  },
  nextBtnDisabled: {
    opacity: 0.8,
  },
  nextBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
});