import React, { useMemo, useState, useCallback } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

import ScreenHeader from './components/ScreenHeader';
import Skeleton from './components/Skeleton'; // Import Skeleton

// 1. TAMBAHKAN PENGECEKAN STATUS BARU DI SINI
const getStatusLabel = (status?: string) => {
  const normalized = (status || '').toLowerCase();

  if (['completed', 'done', 'selesai'].includes(normalized)) return 'Selesai';
  if (['on_the_way', 'technician_on_the_way', 'menuju_lokasi', 'otw', 'menuju lokasi'].includes(normalized)) return 'Menuju Lokasi';
  if (['arrived', 'technician_arrived', 'sampai_lokasi', 'tiba', 'sampai di lokasi'].includes(normalized)) return 'Teknisi Tiba';
  if (['in_progress', 'technician_in_progress', 'assigned', 'confirmed', 'proses', 'sedang dikerjakan', 'working'].includes(normalized))
    return 'Sedang dikerjakan';
  if (['cancelled', 'canceled', 'dibatalkan'].includes(normalized)) return 'Dibatalkan';
  
  return 'Menunggu'; // Default jika tidak ada yang cocok
};

// 2. KELOMPOKKAN WARNA UNTUK STATUS PROSES
const getStatusColor = (status?: string) => {
  const label = getStatusLabel(status);
  if (label === 'Selesai') return '#22C55E';
  if (['Sedang dikerjakan', 'Menuju Lokasi', 'Teknisi Tiba'].includes(label)) return '#F59E0B';
  if (label === 'Dibatalkan') return '#EF4444';
  return '#3B82F6'; // Menunggu
};

const getCardColor = (status?: string) => {
  const label = getStatusLabel(status);
  if (label === 'Selesai') return '#BBF7D0';
  if (['Sedang dikerjakan', 'Menuju Lokasi', 'Teknisi Tiba'].includes(label)) return '#FFF3E0'; // Orange muda
  if (label === 'Dibatalkan') return '#FDE7E7'; // Merah muda
  return '#E0F2FE'; // Biru muda untuk Menunggu
};

export default function HistoryScreen() {
  const navigation = useNavigation<any>();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('Semua');
  const [visibleCount, setVisibleCount] = useState(10);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadOrders = async () => {
        try {
          const savedUser = await AsyncStorage.getItem('beresac_user');
          const user = savedUser ? JSON.parse(savedUser) : null;

          if (!user?.id) {
            if (isActive) setOrders([]);
            return;
          }

          const timestamp = new Date().getTime();
          const response = await axios.get(
            `http://192.168.2.4:5000/api/orders/customer/${user.id}?t=${timestamp}`
          );
          
          if (isActive) {
            setOrders(response?.data?.data || []);
          }
        } catch (error) {
          console.log('Gagal ambil riwayat order:', error);
        } finally {
          if (isActive) setLoading(false);
        }
      };

      loadOrders();

      const intervalId = setInterval(() => {
        loadOrders();
      }, 5000); 

      return () => {
        isActive = false;
        clearInterval(intervalId);
      };
    }, [])
  );

  const summary = useMemo(() => {
    const selesai = orders.filter((item) => getStatusLabel(item.status) === 'Selesai').length;
    
    // 3. TAMBAHKAN STATUS BARU KE DALAM HITUNGAN "PROSES"
    const proses = orders.filter((item) => {
      const label = getStatusLabel(item.status);
      return ['Sedang dikerjakan', 'Menuju Lokasi', 'Teknisi Tiba'].includes(label);
    }).length;
    
    const total = orders.reduce((sum, item) => sum + Number(item.total_price || 0), 0);

    return { selesai, proses, total };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (selectedFilter === 'Semua') return orders;
    return orders.filter((item) => getStatusLabel(item.status) === selectedFilter);
  }, [orders, selectedFilter]);

  const visibleOrders = filteredOrders.slice(0, visibleCount);
  const loadMoreOrders = () => {
    if (visibleCount < filteredOrders.length) {
      setVisibleCount((count) => Math.min(count + 10, filteredOrders.length));
    }
  };

  return (
    <View style={styles.safeArea}>
      <ScreenHeader
        title="Riwayat Order"
        subtitle={`${filteredOrders.length} transaksi`}
        right={
          <TouchableOpacity style={styles.filterBtn} onPress={() => setFilterOpen((value) => !value)}>
            <Ionicons name="filter" size={18} color="#007BFF" />
          </TouchableOpacity>
        }
      />

      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: 18 }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        onScroll={({ nativeEvent }) => {
          const nearBottom =
            nativeEvent.layoutMeasurement.height + nativeEvent.contentOffset.y >=
            nativeEvent.contentSize.height - 120;
          if (nearBottom) loadMoreOrders();
        }}
        scrollEventThrottle={250}
      >
        {filterOpen && (
          <View style={styles.filterPanel}>
            {['Semua', 'Menunggu', 'Menuju Lokasi', 'Teknisi Tiba', 'Sedang dikerjakan', 'Selesai', 'Dibatalkan'].map((filter) => (
              <TouchableOpacity
                key={filter}
                style={[styles.filterChip, selectedFilter === filter && styles.filterChipActive]}
                onPress={() => {
                  setSelectedFilter(filter);
                  setFilterOpen(false);
                }}
              >
                <Text style={[styles.filterChipText, selectedFilter === filter && styles.filterChipTextActive]}>
                  {filter}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Selesai</Text>
            <Text style={styles.summaryValue}>{summary.selesai}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Proses</Text>
            <Text style={styles.summaryValue}>{summary.proses}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total</Text>
            <Text style={styles.summaryValue}>Rp {summary.total.toLocaleString('id-ID')}</Text>
          </View>
        </View>

        {loading ? (
          <View style={styles.loadingWrap}>
            {[1, 2, 3].map((item) => (
              <View key={item} style={styles.skeletonCard}>
                <View style={styles.orderTopRow}>
                  <View style={{ gap: 6 }}>
                    <Skeleton width={80} height={12} />
                    <Skeleton width={150} height={18} />
                  </View>
                  <Skeleton width={60} height={20} borderRadius={12} />
                </View>
                <View style={styles.orderMeta}>
                  <Skeleton width={100} height={12} />
                </View>
                <View style={styles.orderBottomRow}>
                  <Skeleton width={120} height={20} />
                </View>
              </View>
            ))}
          </View>
        ) : filteredOrders.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyText}>Belum ada order terbaru.</Text>
          </View>
        ) : (
          visibleOrders.map((item) => {
            const status = getStatusLabel(item.status);
            const statusColor = getStatusColor(item.status);
            const date = item.created_at ? new Date(item.created_at) : new Date();
            const orderLabel = `ORD-${item.id}`;
            const title = item.service_title || 'Layanan AC';
            const amount = Number(item.total_price || 0);

            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.orderCard, { backgroundColor: getCardColor(item.status) }]}
                onPress={() =>
                  navigation.navigate('Tracking', {
                    title,
                    totalPrice: amount,
                    orderId: item.id,
                    technician: item.technician_name || item.technician || 'Raka Teknisi',
                    technicianPlate: item.technician_plate || item.vehicle_plate || 'B 1427 KTA',
                  })
                }
              >
                <View style={styles.orderTopRow}>
                  <View>
                    <Text style={styles.orderId}>{orderLabel}</Text>
                    <Text style={styles.orderTitle}>{title}</Text>
                  </View>
                  <Text style={[styles.statusBadge, { color: statusColor }]}>{status}</Text>
                </View>

                <View style={styles.orderMeta}>
                  <Text style={styles.metaText}>{date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}</Text>
                  <Text style={styles.metaText}>{date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</Text>
                </View>

                <View style={styles.orderBottomRow}>
                  <Text style={styles.amountText}>Rp {amount.toLocaleString('id-ID')}</Text>
                  <Ionicons name="chevron-forward" size={18} color="#374151" />
                </View>
              </TouchableOpacity>
            );
          })
        )}
        {!loading && visibleCount < filteredOrders.length && (
          <Text style={styles.loadMoreText}>Geser ke bawah untuk memuat order berikutnya...</Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F5F7FB' },
  filterBtn: {
    backgroundColor: '#E8F3FF',
    borderRadius: 12,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterPanel: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
  },
  filterChip: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  filterChipActive: {
    backgroundColor: '#007BFF',
    borderColor: '#007BFF',
  },
  filterChipText: { color: '#4B5563', fontSize: 12, fontWeight: '600' },
  filterChipTextActive: { color: '#fff' },
  container: { padding: 20, paddingBottom: 100 },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  summaryLabel: { fontSize: 12, color: '#6B7280' },
  summaryValue: { fontSize: 16, fontWeight: '800', color: '#111827', marginTop: 6 },
  loadingWrap: { gap: 14, paddingBottom: 20 },
  skeletonCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  emptyWrap: { paddingVertical: 28, alignItems: 'center' },
  emptyText: { color: '#6B7280', fontSize: 14 },
  loadMoreText: { color: '#6B7280', fontSize: 12, textAlign: 'center', paddingVertical: 12 },
  orderCard: {
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  orderTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderId: { fontSize: 12, color: '#6B7280', marginBottom: 6 },
  orderTitle: { fontSize: 18, fontWeight: '800', color: '#111827' },
  statusBadge: { fontSize: 12, fontWeight: '700', marginLeft: 12 },
  orderMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
    marginBottom: 12,
  },
  metaText: { fontSize: 12, color: '#4B5563' },
  orderBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  amountText: { fontSize: 16, fontWeight: '800', color: '#111827' },
});