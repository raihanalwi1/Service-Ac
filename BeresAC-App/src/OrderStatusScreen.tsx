import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';

type TechnicianData = {
  id?: number | string;
  name?: string;
  full_name?: string;
  phone?: string;
  plate?: string;
  motor?: string;
  vehicle_plate?: string;
  rating?: number;
  distance_km?: number;
  distance?: number;
  avatar?: string;
};

export default function OrderStatusScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { title = 'Cuci AC', totalPrice = 75000, orderId } = route.params || {};

  const [phase, setPhase] = useState<'searching' | 'found' | 'tracking'>('searching');
  const [loading, setLoading] = useState(true);
  const [technician, setTechnician] = useState<TechnicianData | null>(null);
  const pulse = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    const fetchOrderStatus = async () => {
      try {
        const id = orderId ?? 'latest';
        const response = await axios.get(`http://192.168.2.4:5000/api/orders/${id}`);
        const payload = response.data?.data ?? response.data ?? {};

        const tech = payload.technician ?? payload.tech ?? payload.assigned_technician ?? null;
        if (tech) {
          setTechnician({
            id: tech.id ?? tech.technician_id,
            name: tech.name ?? tech.full_name ?? 'Teknisi',
            full_name: tech.full_name ?? tech.name,
            phone: tech.phone,
            plate: tech.plate ?? tech.vehicle_plate ?? tech.motor_plate,
            motor: tech.motor ?? tech.vehicle_name ?? tech.vehicle,
            vehicle_plate: tech.vehicle_plate ?? tech.plate,
            rating: tech.rating,
            distance_km: tech.distance_km ?? tech.distance,
            distance: tech.distance_km ?? tech.distance,
          });
        }

        if (payload.status === 'confirmed' || payload.status === 'assigned' || payload.status === 'in_progress') {
          setPhase('found');
        }
      } catch (error) {
        console.log('Gagal ambil status order dari backend:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrderStatus();
  }, [orderId]);

  useEffect(() => {
    const timers = {
      searching: setTimeout(() => {
        setPhase((current) => (current === 'searching' ? 'found' : current));
      }, 2800),
      found: setTimeout(() => {
        setPhase('tracking');
      }, 4200),
    };

    return () => {
      clearTimeout(timers.searching);
      clearTimeout(timers.found);
    };
  }, [orderId]);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.2, duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.8, duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, [pulse]);

  const technicianName = useMemo(
    () => technician?.name ?? technician?.full_name ?? 'Raka Teknisi',
    [technician]
  );
  const technicianMotor = useMemo(
    () => technician?.plate ?? technician?.vehicle_plate ?? 'B 1427 KTA',
    [technician]
  );
  const technicianDistance = useMemo(
    () => technician?.distance_km ?? technician?.distance ?? 4.2,
    [technician]
  );

  const isSearching = phase === 'searching';
  const isFound = phase === 'found';
  const isTracking = phase === 'tracking';

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Status Pesanan</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.resultCard}>
          <Ionicons name="checkmark-circle" size={52} color="#22C55E" />
          <Text style={styles.mainText}>Order Berhasil Dibuat!</Text>
          <Text style={styles.subText}>
            {title} · Rp {totalPrice.toLocaleString('id-ID')}
          </Text>
        </View>

        <View style={styles.radarWrap}>
          <Animated.View
            style={[
              styles.radarWave,
              {
                transform: [{ scale: pulse }],
              },
            ]}
          />
          <View style={styles.radarRing} />
          <View style={styles.radarRingInner} />
          <View style={styles.radarCenter}>
            <Ionicons name="locate" size={28} color="#007BFF" />
          </View>
        </View>

        <Text style={styles.statusText}>
          {isSearching && 'Mencari Teknisi Terdekat...'}
          {isFound && 'Teknisi Ditemukan'}
          {isTracking && 'Teknisi sedang menuju lokasi Anda'}
        </Text>

        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="small" color="#007BFF" />
            <Text style={styles.loadingText}>Mengambil data pesanan...</Text>
          </View>
        ) : null}

        {(isFound || isTracking) && (
          <View style={styles.techCard}>
            <View style={styles.techAvatar}>
              <Text style={styles.avatarText}>{technicianName.slice(0, 2).toUpperCase()}</Text>
            </View>

            <View style={styles.techInfo}>
              <Text style={styles.techName}>{technicianName}</Text>
              <Text style={styles.techMeta}>Motor: {technicianMotor}</Text>
              <Text style={styles.techMeta}>Jarak: {technicianDistance.toFixed(1)} km</Text>
            </View>

            <View style={styles.techActions}>
              <TouchableOpacity style={styles.iconBtn}>
                <Ionicons name="chatbubble-ellipses-outline" size={18} color="#007BFF" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn}>
                <Ionicons name="call-outline" size={18} color="#007BFF" />
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        {isSearching ? (
          <Text style={styles.footerText}>Sedang mencari teknisi terdekat...</Text>
        ) : (
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => navigation.navigate('Tracking', { title, totalPrice, technician: technicianName, technicianPlate: technicianMotor })}
          >
            <Text style={styles.primaryBtnText}>{isTracking ? 'Lihat Tracking' : 'Lanjut ke Tracking'}</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F5F7FB' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#111827' },
  container: { padding: 20, paddingBottom: 100 },
  resultCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  mainText: { fontSize: 22, fontWeight: '800', color: '#111827', marginTop: 10 },
  subText: { fontSize: 14, color: '#6B7280', marginTop: 6 },
  radarWrap: {
    position: 'relative',
    width: 220,
    height: 220,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 12,
  },
  radarWave: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 2,
    borderColor: '#60A5FA',
    backgroundColor: 'rgba(96, 165, 250, 0.08)',
  },
  radarRing: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 2,
    borderColor: '#DBEAFE',
  },
  radarRingInner: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 2,
    borderColor: '#BFDBFE',
  },
  radarCenter: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#E0F2FE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusText: {
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 18,
  },
  loadingWrap: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
    gap: 8,
  },
  loadingText: {
    color: '#4B5563',
    fontSize: 13,
  },
  techCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  techAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#DDEBFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: { color: '#007BFF', fontWeight: '800', fontSize: 18 },
  techInfo: { flex: 1 },
  techName: { fontSize: 17, fontWeight: '700', color: '#111827' },
  techMeta: { fontSize: 12, color: '#6B7280', marginTop: 4 },
  techActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  footerText: {
    color: '#4B5563',
    textAlign: 'center',
    fontWeight: '600',
  },
  primaryBtn: {
    backgroundColor: '#007BFF',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
