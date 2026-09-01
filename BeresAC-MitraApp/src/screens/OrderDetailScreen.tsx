import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://192.168.2.4:5000/api/mitra';

type OrderStatus = 'confirmed' | 'on_the_way' | 'arrived' | 'in_progress' | 'completed' | 'cancelled';

export default function OrderDetailScreen({ route, navigation }: any) {
  const { orderId, customerName, address, latitude, longitude } = route.params || {};

  const [orderDetail, setOrderDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<OrderStatus>('confirmed');
  const [mitraId, setMitraId] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      const user = await AsyncStorage.getItem('mitra_user');
      if (user) {
        const userData = JSON.parse(user);
        setMitraId(userData.id);
      }
      await fetchOrderDetail();
    };
    init();
  }, []);

  const fetchOrderDetail = async () => {
    try {
      // Simulasi order detail dari backend
      // Di production, fetch dari endpoint GET /api/orders/{orderId}
      setOrderDetail({
        id: orderId,
        customer_name: customerName,
        customer_phone: '08123456789',
        address: address,
        service: 'Cuci 2 AC + Isi Freon',
        price: 150000,
        latitude,
        longitude,
      });
      setLoading(false);
    } catch (error) {
      console.log('Fetch order detail error:', error);
      setLoading(false);
    }
  };

  const openMapsNavigation = () => {
    if (latitude && longitude) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
      Linking.openURL(url);
    }
  };

  const handleStatusUpdate = async (newStatus: OrderStatus) => {
    if (!mitraId) return;

    try {
      setLoading(true);
      // Call backend untuk update status
      // await axios.patch(`${API_BASE_URL}/orders/${orderId}`, {
      //   technician_id: mitraId,
      //   status: newStatus,
      // });

      setStatus(newStatus);

      if (newStatus === 'completed') {
        Alert.alert('Selesai!', 'Pekerjaan Anda telah ditandai selesai.', [
          {
            text: 'OK',
            onPress: () => {
              navigation.goBack();
            },
          },
        ]);
      }
    } catch (error: any) {
      Alert.alert('Gagal', error?.response?.data?.message || 'Gagal update status');
    } finally {
      setLoading(false);
    }
  };

  const callCustomer = () => {
    if (orderDetail?.customer_phone) {
      Linking.openURL(`tel:${orderDetail.customer_phone}`);
    }
  };

  const statusSteps: { label: string; value: OrderStatus; icon: string }[] = [
    { label: 'Diterima', value: 'confirmed', icon: 'checkmark-circle' },
    { label: 'Di Perjalanan', value: 'on_the_way', icon: 'car' },
    { label: 'Tiba', value: 'arrived', icon: 'location' },
    { label: 'Dikerjakan', value: 'in_progress', icon: 'hammer' },
    { label: 'Selesai', value: 'completed', icon: 'checkmark-done' },
  ];

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#007BFF" style={{ marginTop: 40 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color="#007BFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Detail Order</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* CUSTOMER INFO */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>👤 Customer</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.label}>Nama:</Text>
              <Text style={styles.value}>{orderDetail?.customer_name}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>No. Telepon:</Text>
              <Text style={styles.value}>{orderDetail?.customer_phone}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.callBtn} onPress={callCustomer}>
            <Ionicons name="call" size={20} color="#fff" />
            <Text style={styles.callBtnText}>Hubungi Customer</Text>
          </TouchableOpacity>
        </View>

        {/* ORDER DETAILS */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 Alamat & Layanan</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.label}>Alamat:</Text>
              <Text style={[styles.value, { flex: 1 }]}>{orderDetail?.address}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Layanan:</Text>
              <Text style={[styles.value, { flex: 1 }]}>{orderDetail?.service}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Harga:</Text>
              <Text style={[styles.value, { color: '#10B981', fontWeight: 'bold' }]}>
                Rp {Number(orderDetail?.price || 0).toLocaleString('id-ID')}
              </Text>
            </View>
          </View>
        </View>

        {/* MAPS BUTTON */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.mapsBtn} onPress={openMapsNavigation}>
            <Ionicons name="map" size={24} color="#fff" />
            <Text style={styles.mapsBtnText}>Buka Google Maps</Text>
          </TouchableOpacity>
        </View>

        {/* STATUS PROGRESS */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 Progres Pekerjaan</Text>
          <View style={styles.statusContainer}>
            {statusSteps.map((step, index) => (
              <View key={step.value} style={styles.statusStep}>
                <TouchableOpacity
                  style={[
                    styles.statusDot,
                    status === step.value && styles.statusDotActive,
                    statusSteps.findIndex(s => s.value === status) >= index && styles.statusDotDone,
                  ]}
                  onPress={() => handleStatusUpdate(step.value)}
                >
                  <Ionicons
                    name={step.icon as any}
                    size={16}
                    color={status === step.value || statusSteps.findIndex(s => s.value === status) >= index ? '#fff' : '#D1D5DB'}
                  />
                </TouchableOpacity>
                <Text style={[styles.statusLabel, status === step.value && styles.statusLabelActive]}>
                  {step.label}
                </Text>
                {index < statusSteps.length - 1 && (
                  <View
                    style={[
                      styles.statusLine,
                      statusSteps.findIndex(s => s.value === status) > index && styles.statusLineDone,
                    ]}
                  />
                )}
              </View>
            ))}
          </View>
        </View>

        {/* ACTION BUTTONS */}
        <View style={styles.section}>
          {status !== 'completed' && (
            <TouchableOpacity
              style={styles.completeBtn}
              onPress={() => handleStatusUpdate('completed')}
            >
              <Ionicons name="checkmark-done-outline" size={20} color="#fff" />
              <Text style={styles.completeBtnText}>Tandai Pekerjaan Selesai</Text>
            </TouchableOpacity>
          )}

          {status === 'completed' && (
            <View style={styles.completedCard}>
              <Ionicons name="checkmark-circle" size={40} color="#10B981" />
              <Text style={styles.completedText}>Pekerjaan Selesai!</Text>
              <Text style={styles.completedSubtext}>Tunggu customer memberikan rating.</Text>
            </View>
          )}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FB' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  title: { fontSize: 18, fontWeight: '700', color: '#111827' },
  section: { marginHorizontal: 16, marginVertical: 12 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#111827', marginBottom: 8 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  label: { fontSize: 13, color: '#6B7280', fontWeight: '600' },
  value: { fontSize: 13, color: '#111827', fontWeight: '600', textAlign: 'right' },
  callBtn: { flexDirection: 'row', backgroundColor: '#007BFF', borderRadius: 8, paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 12 },
  callBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  mapsBtn: { flexDirection: 'row', backgroundColor: '#10B981', borderRadius: 12, paddingVertical: 16, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', gap: 12 },
  mapsBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  statusContainer: { flexDirection: 'column', gap: 12 },
  statusStep: { alignItems: 'center', marginVertical: 8 },
  statusDot: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#E5E7EB', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#D1D5DB' },
  statusDotActive: { borderColor: '#007BFF', backgroundColor: '#007BFF' },
  statusDotDone: { borderColor: '#10B981', backgroundColor: '#10B981' },
  statusLabel: { fontSize: 12, color: '#6B7280', marginTop: 8, fontWeight: '600' },
  statusLabelActive: { color: '#007BFF', fontWeight: '700' },
  statusLine: { width: 2, height: 20, backgroundColor: '#D1D5DB', marginTop: 8 },
  statusLineDone: { backgroundColor: '#10B981' },
  completeBtn: { flexDirection: 'row', backgroundColor: '#10B981', borderRadius: 12, paddingVertical: 14, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', gap: 10 },
  completeBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  completedCard: { backgroundColor: '#D1FAE5', borderRadius: 12, paddingVertical: 24, alignItems: 'center', justifyContent: 'center', gap: 8 },
  completedText: { fontSize: 16, fontWeight: '700', color: '#065F46' },
  completedSubtext: { fontSize: 13, color: '#059669' },
});
