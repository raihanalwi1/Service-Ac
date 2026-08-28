import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

const orderHistory = [
  {
    id: 'ORD-1024',
    title: 'Cuci AC',
    date: '12 Agu 2026',
    time: '09:30',
    status: 'Selesai',
    amount: 'Rp 150.000',
    color: '#E3F2FD',
  },
  {
    id: 'ORD-1023',
    title: 'Perbaikan Bocor',
    date: '08 Agu 2026',
    time: '14:10',
    status: 'Sedang dikerjakan',
    amount: 'Rp 320.000',
    color: '#FFF3E0',
  },
  {
    id: 'ORD-1019',
    title: 'Isi Freon',
    date: '03 Agu 2026',
    time: '11:00',
    status: 'Dibatalkan',
    amount: 'Rp 200.000',
    color: '#FDE7E7',
  },
];

export default function HistoryScreen() {
  const navigation = useNavigation<any>();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Riwayat Order</Text>
          <Text style={styles.headerSubtitle}>3 transaksi terakhir</Text>
        </View>
        <TouchableOpacity style={styles.filterBtn}>
          <Ionicons name="filter" size={18} color="#007BFF" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Selesai</Text>
            <Text style={styles.summaryValue}>1</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Proses</Text>
            <Text style={styles.summaryValue}>1</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total</Text>
            <Text style={styles.summaryValue}>Rp 670k</Text>
          </View>
        </View>

        {orderHistory.map((item) => {
          const statusColor =
            item.status === 'Selesai'
              ? '#22C55E'
              : item.status === 'Sedang dikerjakan'
                ? '#F59E0B'
                : '#EF4444';

          return (
            <TouchableOpacity
              key={item.id}
              style={[styles.orderCard, { backgroundColor: item.color }]}
              onPress={() => navigation.navigate('Tracking', { title: item.title, totalPrice: 150000 })}
            >
              <View style={styles.orderTopRow}>
                <View>
                  <Text style={styles.orderId}>{item.id}</Text>
                  <Text style={styles.orderTitle}>{item.title}</Text>
                </View>
                <Text style={[styles.statusBadge, { color: statusColor }]}>{item.status}</Text>
              </View>

              <View style={styles.orderMeta}>
                <Text style={styles.metaText}>{item.date}</Text>
                <Text style={styles.metaText}>{item.time}</Text>
              </View>

              <View style={styles.orderBottomRow}>
                <Text style={styles.amountText}>{item.amount}</Text>
                <Ionicons name="chevron-forward" size={18} color="#374151" />
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F5F7FB' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 8,
    backgroundColor: '#fff',
  },
  headerTitle: { fontSize: 26, fontWeight: '800', color: '#111827' },
  headerSubtitle: { fontSize: 13, color: '#6B7280', marginTop: 4 },
  filterBtn: {
    backgroundColor: '#E8F3FF',
    borderRadius: 12,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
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