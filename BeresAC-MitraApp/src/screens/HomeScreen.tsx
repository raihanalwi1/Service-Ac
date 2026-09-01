import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Modal,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import axios from 'axios';

const API_BASE_URL = 'http://192.168.2.4:5000/api/mitra';

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const intervalRef = useRef<any>(null);

  const [isOnline, setIsOnline] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<any>(null);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [mitraId, setMitraId] = useState<string | null>(null);

  // Load mitra ID dari AsyncStorage
  useEffect(() => {
    const loadMitraId = async () => {
      const user = await AsyncStorage.getItem('mitra_user');
      if (user) {
        const userData = JSON.parse(user);
        setMitraId(userData.id);
      }
    };
    loadMitraId();
  }, []);

  // Saat toggle online → start polling untuk nearby orders
  const handleToggleOnline = async (value: boolean) => {
    setIsOnline(value);

    if (value) {
      // Minta location permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Oops', 'Akses lokasi diperlukan untuk mencari order.');
        setIsOnline(false);
        return;
      }

      // Start polling every 5 seconds
      pollNearbyOrders();
      intervalRef.current = setInterval(pollNearbyOrders, 5000);
    } else {
      // Stop polling
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      setCurrentOrder(null);
      setShowOfferModal(false);
    }
  };

  // Polling untuk order terdekat
  const pollNearbyOrders = async () => {
    if (!mitraId) return;

    try {
      // Get current location
      const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = location.coords;

      // Update teknisi location ke backend
      await axios.post(`${API_BASE_URL}/location`, {
        technician_id: mitraId,
        latitude,
        longitude,
      });

      // Get nearby orders
      const response = await axios.post(`${API_BASE_URL}/nearby-orders`, {
        technician_id: mitraId,
        radius: 3,
      });

      const orders = response?.data?.data || [];
      if (orders.length > 0 && !currentOrder && !showOfferModal) {
        // Pilih order terdekat
        const nearestOrder = orders[0];
        setCurrentOrder(nearestOrder);
        setShowOfferModal(true);
      }
    } catch (error) {
      console.log('Poll nearby orders error:', error);
    }
  };

  const handleAcceptOrder = async () => {
    if (!currentOrder || !mitraId) return;

    try {
      setLoading(true);
      await axios.post(`${API_BASE_URL}/accept`, {
        order_id: currentOrder.id,
        technician_id: mitraId,
      });

      setShowOfferModal(false);
      // Navigate ke order detail
      navigation.navigate('OrderDetail', {
        orderId: currentOrder.id,
        customerName: currentOrder.customer_name,
        address: currentOrder.address,
        latitude: currentOrder.latitude,
        longitude: currentOrder.longitude,
      });
    } catch (error: any) {
      Alert.alert('Gagal', error?.response?.data?.message || 'Gagal menerima order');
    } finally {
      setLoading(false);
    }
  };

  const handleRejectOrder = async () => {
    if (!currentOrder) return;

    try {
      setLoading(true);
      await axios.post(`${API_BASE_URL}/reject`, {
        order_id: currentOrder.id,
      });

      setShowOfferModal(false);
      setCurrentOrder(null);
      // Continue polling untuk order berikutnya
    } catch (error: any) {
      Alert.alert('Gagal', error?.response?.data?.message || 'Gagal tolak order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Halo, Teknisi!</Text>
          <Text style={styles.subtitle}>
            Status: <Text style={{ color: isOnline ? '#10B981' : '#EF4444', fontWeight: 'bold' }}>
              {isOnline ? 'Online (Standby)' : 'Offline'}
            </Text>
          </Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('ProfileMitra')}>
          <Ionicons name="person-circle" size={42} color="#007BFF" />
        </TouchableOpacity>
      </View>

      {/* STATUS TOGGLE */}
      <View style={styles.statusContainer}>
        <Text style={styles.statusText}>Geser ke kanan untuk status Online</Text>
        <Switch value={isOnline} onValueChange={handleToggleOnline} trackColor={{ false: '#D1D5DB', true: '#10B981' }} />
      </View>

      {/* CONTENT */}
      <ScrollView contentContainerStyle={styles.content}>
        {!isOnline ? (
          <View style={styles.centerBox}>
            <Ionicons name="power" size={60} color="#9CA3AF" />
            <Text style={styles.centerText}>Geser tombol Online di atas untuk mulai menerima pekerjaan.</Text>
          </View>
        ) : (
          <View style={styles.centerBox}>
            <Ionicons name="locate-outline" size={60} color="#007BFF" />
            <Text style={styles.centerText}>Mencari pekerjaan di sekitar Anda...</Text>
            <ActivityIndicator color="#007BFF" size="large" style={{ marginTop: 20 }} />
          </View>
        )}
      </ScrollView>

      {/* ORDER OFFER MODAL */}
      <Modal visible={showOfferModal} transparent animationType="slide" onRequestClose={() => {}}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>🎉 Ada Order Baru!</Text>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.orderCard}>
                <View style={styles.orderRow}>
                  <Ionicons name="person" size={20} color="#007BFF" />
                  <Text style={styles.orderLabel}>{currentOrder?.customer_name || 'Customer'}</Text>
                </View>

                <View style={styles.orderRow}>
                  <Ionicons name="location" size={20} color="#007BFF" />
                  <Text style={styles.orderLabel}>{currentOrder?.address || '-'}</Text>
                </View>

                <View style={styles.orderRow}>
                  <Ionicons name="construct" size={20} color="#007BFF" />
                  <Text style={styles.orderLabel}>{currentOrder?.service_title || 'Layanan'}</Text>
                </View>

                <View style={styles.orderRow}>
                  <Ionicons name="navigate" size={20} color="#007BFF" />
                  <Text style={styles.orderLabel}>Jarak: {currentOrder?.distance_km?.toFixed(2) || '0'} km</Text>
                </View>

                <View style={styles.orderRow}>
                  <Ionicons name="cash" size={20} color="#10B981" />
                  <Text style={[styles.orderLabel, { color: '#10B981', fontWeight: 'bold' }]}>
                    Rp {Number(currentOrder?.total_price || 0).toLocaleString('id-ID')}
                  </Text>
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.rejectBtn]}
                onPress={handleRejectOrder}
                disabled={loading}
              >
                <Text style={styles.rejectBtnText}>Tolak</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalBtn, styles.acceptBtn, loading && styles.acceptBtnDisabled]}
                onPress={handleAcceptOrder}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.acceptBtnText}>Terima Order</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FB' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  greeting: { fontSize: 20, fontWeight: '800', color: '#111827' },
  subtitle: { fontSize: 12, color: '#6B7280', marginTop: 4 },
  statusContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#E0F2FE' },
  statusText: { fontSize: 14, color: '#0369A1', fontWeight: '600' },
  content: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  centerBox: { alignItems: 'center', gap: 16 },
  centerText: { fontSize: 16, color: '#6B7280', textAlign: 'center', fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '80%' },
  modalHeader: { padding: 20, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#111827', textAlign: 'center' },
  modalBody: { padding: 16 },
  orderCard: { backgroundColor: '#F9FAFB', borderRadius: 12, padding: 16, gap: 12 },
  orderRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  orderLabel: { fontSize: 14, color: '#111827', fontWeight: '600', flex: 1 },
  modalFooter: { flexDirection: 'row', gap: 12, padding: 16, borderTopWidth: 1, borderTopColor: '#E5E7EB' },
  modalBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  rejectBtn: { backgroundColor: '#FEE2E2', borderWidth: 2, borderColor: '#FCA5A5' },
  rejectBtnText: { color: '#B91C1C', fontSize: 14, fontWeight: '700' },
  acceptBtn: { backgroundColor: '#10B981' },
  acceptBtnDisabled: { backgroundColor: '#A7F3D0' },
  acceptBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
});
