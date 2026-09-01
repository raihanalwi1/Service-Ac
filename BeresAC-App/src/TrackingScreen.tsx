import React, { useCallback, useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import MapView, { Marker } from 'react-native-maps'; // TAMBAHAN: Import MapView

import ActionFooter from './components/ActionFooter';
import ScreenHeader from './components/ScreenHeader';

const statusSteps = [
  'Teknisi sedang menuju lokasi',
  'Teknisi sampai di lokasi',
  'Sedang dikerjakan',
  'Selesai',
] as const;

export default function TrackingScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const {
    title = 'Cuci AC',
    totalPrice = 75000,
    technician = 'Raka Teknisi',
    technicianPlate = 'B 1427 KTA',
    orderId,
  } = route.params || {};
  const currentOrderId = orderId ?? route.params?.id ?? null;

  const [statusIndex, setStatusIndex] = useState(0);
  const [orderStatus, setOrderStatus] = useState('pending');
  const [statusLoading, setStatusLoading] = useState(false);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');

  // TAMBAHAN: State untuk Live Tracking Maps (Bisa diupdate dari API)
  const [customerLoc, setCustomerLoc] = useState({ latitude: -6.200000, longitude: 106.816666 });
  const [techLoc, setTechLoc] = useState({ latitude: -6.210000, longitude: 106.820000 });

  const isCancelled = ['cancelled', 'canceled', 'dibatalkan'].includes(orderStatus.toLowerCase());
  const isCompleted = statusIndex === statusSteps.length - 1;
  const activeStep = isCancelled ? 'Pesanan dibatalkan' : statusSteps[statusIndex];
  const nextLabel = statusIndex === statusSteps.length - 1 ? 'Selesai' : 'Update Status';

  const progress = useMemo(
    () => ((statusIndex + 1) / statusSteps.length) * 100,
    [statusIndex]
  );

  const canSubmitRating = rating > 0 && review.trim().length > 0;

  const statusToIndex = (status?: string) => {
    const normalized = (status || '').toLowerCase();
    if (['completed', 'done', 'selesai'].includes(normalized)) return 3;
    if (['in_progress', 'technician_in_progress', 'working', 'proses', 'sedang dikerjakan'].includes(normalized)) return 2;
    if (['arrived', 'technician_arrived', 'sampai_lokasi', 'tiba', 'sampai di lokasi'].includes(normalized)) return 1;
    return 0;
  };

  const indexToStatus = ['on_the_way', 'arrived', 'in_progress', 'completed'] as const;

  const loadOrderStatus = useCallback(async () => {
    if (!currentOrderId) return;
    try {
      const response = await axios.get(`http://192.168.2.4:5000/api/orders/${currentOrderId}?t=${Date.now()}`);
      const order = response.data?.data ?? response.data;
      setOrderStatus(String(order?.status || 'pending'));
      setStatusIndex(statusToIndex(order?.status));
      
      // Catatan: Jika API kamu mengirimkan koordinat teknisi, kamu bisa update state techLoc di sini
      // contoh: if(order.tech_lat) setTechLoc({ latitude: order.tech_lat, longitude: order.tech_lng });
      
    } catch (error) {
      console.log('Gagal mengambil status tracking:', error);
    }
  }, [orderId]);

  useFocusEffect(
    useCallback(() => {
      loadOrderStatus();
      const intervalId = setInterval(loadOrderStatus, 5000);
      return () => clearInterval(intervalId);
    }, [loadOrderStatus])
  );

  const advanceStatus = async () => {
    if (!currentOrderId || statusIndex >= indexToStatus.length) return;
    try {
      setStatusLoading(true);
      await axios.patch(`http://192.168.2.4:5000/api/orders/${currentOrderId}/status`, {
        status: indexToStatus[statusIndex],
      });
      await loadOrderStatus();
    } catch (error) {
      console.log('Gagal memperbarui status tracking:', error);
    } finally {
      setStatusLoading(false);
    }
  };

  return (
    <View style={styles.safeArea}>
      <ScreenHeader title="Tracking Pesanan" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.container}>
        {!isCancelled && (
        <View style={styles.mapCard}>
          {/* BAGIAN MAPS YANG DIUBAH MENJADI LIVE */}
          <View style={styles.mapHud}>
            <MapView
              style={StyleSheet.absoluteFillObject}
              initialRegion={{
                latitude: (customerLoc.latitude + techLoc.latitude) / 2,
                longitude: (customerLoc.longitude + techLoc.longitude) / 2,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              }}
            >
              {/* Marker Lokasi Pelanggan */}
              <Marker coordinate={customerLoc} title="Lokasi Kamu">
                <View style={[styles.marker, { position: 'relative', left: 0, top: 0 }]} />
              </Marker>
              
              {/* Marker Lokasi Teknisi */}
              <Marker coordinate={techLoc} title="Teknisi">
                <View style={[styles.driverMarker, { position: 'relative', right: 0, bottom: 0 }]}>
                  <Ionicons name="bicycle" size={18} color="#fff" />
                </View>
              </Marker>
            </MapView>
          </View>
          {/* SELESAI BAGIAN MAPS */}

          <View style={styles.routeInfo}>
            <Text style={styles.routeTitle}>{title}</Text>
            <Text style={styles.routeMeta}>Estimasi: 18 menit</Text>
            <Text style={styles.routeMeta}>Total: Rp {totalPrice.toLocaleString('id-ID')}</Text>
          </View>
        </View>
        )}

        <View style={styles.techCard}>
          <View style={styles.techAvatar}>
            <Text style={styles.avatarText}>RT</Text>
          </View>
          <View style={styles.techInfo}>
            <Text style={styles.techName}>{technician}</Text>
            <Text style={styles.techMeta}>Motor: {technicianPlate}</Text>
            <Text style={styles.techMeta}>Status: {activeStep}</Text>
          </View>
        </View>

        <View style={[styles.progressCard, isCancelled && styles.cancelledCard]}>
          <Text style={styles.sectionTitle}>Progress Pekerjaan</Text>
          {isCancelled ? (
            <Text style={styles.cancelledText}>Pesanan ini dibatalkan dan tidak dilanjutkan.</Text>
          ) : (
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
            </View>
          )}

          {!isCancelled && statusSteps.map((step, index) => {
            const isDone = index <= statusIndex;
            return (
              <View key={step} style={styles.stepRow}>
                <View style={[styles.stepDot, isDone && styles.stepDotActive]}>
                  {isDone && <Ionicons name="checkmark" size={12} color="#fff" />}
                </View>
                <Text style={[styles.stepText, isDone && styles.stepTextActive]}>{step}</Text>
              </View>
            );
          })}
        </View>

        {isCompleted && !isCancelled && (
          <View style={styles.ratingCard}>
            <Text style={styles.sectionTitle}>Rating & Review</Text>
            <View style={styles.starRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => setRating(star)}>
                  <Ionicons
                    name={star <= rating ? 'star' : 'star-outline'}
                    size={28}
                    color={star <= rating ? '#FBBF24' : '#D1D5DB'}
                  />
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.reviewInput}
              placeholder="Tulis ulasan kamu tentang teknisi..."
              value={review}
              onChangeText={setReview}
              multiline
              numberOfLines={4}
            />
          </View>
        )}
      </ScrollView>

      <ActionFooter>
        {!isCancelled && statusIndex < statusSteps.length - 1 ? (
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={advanceStatus}
            disabled={statusLoading}
          >
            <Text style={styles.primaryBtnText}>{statusLoading ? 'Memperbarui...' : nextLabel}</Text>
          </TouchableOpacity>
        ) : isCancelled ? (
          <Text style={styles.footerText}>Pesanan dibatalkan</Text>
        ) : (
          <TouchableOpacity
            style={[styles.primaryBtn, !canSubmitRating && styles.primaryBtnDisabled]}
            onPress={() => navigation.navigate('MainTabs')}
            disabled={!canSubmitRating}
          >
            <Text style={styles.primaryBtnText}>Kirim Rating</Text>
          </TouchableOpacity>
        )}
      </ActionFooter>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F5F7FB' },
  container: { padding: 20, paddingBottom: 130 },
  mapCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  mapHud: {
    position: 'relative',
    height: 220,
    backgroundColor: '#D8EAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  marker: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 4,
    borderColor: '#fff',
    backgroundColor: '#007BFF',
    left: 70,
    top: 80,
  },
  routeDot: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#93C5FD',
  },
  routeDotOne: { left: 55, top: 130 },
  routeDotTwo: { left: 120, top: 70 },
  routeDotThree: { right: 70, top: 150 },
  driverMarker: {
    position: 'absolute',
    right: 110,
    bottom: 72,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1D4ED8',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  routeInfo: { padding: 16 },
  routeTitle: { fontSize: 18, fontWeight: '800', color: '#111827' },
  routeMeta: { fontSize: 13, color: '#4B5563', marginTop: 4 },
  techCard: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  techAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#DDEBFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: { color: '#007BFF', fontWeight: '800', fontSize: 18 },
  techInfo: { flex: 1 },
  techName: { fontSize: 17, fontWeight: '700', color: '#111827' },
  techMeta: { fontSize: 12, color: '#6B7280', marginTop: 4 },
  progressCard: {
    marginTop: 18,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cancelledCard: {
    backgroundColor: '#FDE7E7',
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  cancelledText: {
    color: '#B91C1C',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 12,
  },
  footerText: {
    flex: 1,
    color: '#B91C1C',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#111827' },
  progressBarBg: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 12,
    marginBottom: 18,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#22C55E',
    borderRadius: 999,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  stepDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  stepDotActive: {
    backgroundColor: '#22C55E',
  },
  stepText: { fontSize: 13, color: '#6B7280' },
  stepTextActive: { color: '#111827', fontWeight: '700' },
  ratingCard: {
    marginTop: 18,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  starRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 18,
    gap: 8,
  },
  reviewInput: {
    minHeight: 110,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 12,
    textAlignVertical: 'top',
    color: '#111827',
  },
  primaryBtn: {
    backgroundColor: '#007BFF',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    width: '100%',
  },
  primaryBtnDisabled: {
    backgroundColor: '#A5B4FC',
  },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});