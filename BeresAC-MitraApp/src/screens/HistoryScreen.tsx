import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

type FilterType = 'ALL' | 'DONE' | 'CANCELLED';

export default function HistoryScreen({ navigation }: any) {
  const [filter, setFilter] = useState<FilterType>('ALL');

  const historyData = [
    { id: 'AC-9901', date: '30 Aug 2026, 14:00', customer: 'Bapak Rudi', service: 'Cuci 2 Unit AC + Freon', amount: 'Rp 250.000', status: 'DONE' },
    { id: 'AC-9884', date: '29 Aug 2026, 10:30', customer: 'Ibu Sarah', service: 'Bongkar Pasang AC', amount: 'Rp 350.000', status: 'DONE' },
    { id: 'AC-9850', date: '28 Aug 2026, 16:15', customer: 'Pak Hendra', service: 'Cuci 1 Unit AC', amount: 'Rp 75.000', status: 'CANCELLED' },
  ];

  const filteredData = historyData.filter(item => {
    if (filter === 'DONE') return item.status === 'DONE';
    if (filter === 'CANCELLED') return item.status === 'CANCELLED';
    return true;
  });

  const renderItem = ({ item }: any) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.orderId}>{item.id}</Text>
        <View style={[styles.statusBadge, { backgroundColor: item.status === 'DONE' ? '#DEF7EC' : '#FDE8E8' }]}>
          <Text style={[styles.statusText, { color: item.status === 'DONE' ? '#03543F' : '#9B1C1C' }]}>
            {item.status === 'DONE' ? 'Selesai' : 'Dibatalkan'}
          </Text>
        </View>
      </View>

      <Text style={styles.dateText}>{item.date}</Text>
      <Text style={styles.customerText}><Ionicons name="person-outline" size={14} /> {item.customer}</Text>
      <Text style={styles.serviceText}><Ionicons name="build-outline" size={14} /> {item.service}</Text>

      <View style={styles.divider} />
      
      <View style={styles.cardFooter}>
        <Text style={styles.amountLabel}>Pendapatan:</Text>
        <Text style={styles.amountValue}>{item.status === 'DONE' ? item.amount : 'Rp 0'}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Riwayat Pekerjaan</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        {(['ALL', 'DONE', 'CANCELLED'] as FilterType[]).map((type) => (
          <TouchableOpacity
            key={type}
            style={[styles.filterBtn, filter === type && styles.filterBtnActive]}
            onPress={() => setFilter(type)}
          >
            <Text style={[styles.filterText, filter === type && styles.filterTextActive]}>
              {type === 'ALL' ? 'Semua' : type === 'DONE' ? 'Selesai' : 'Batal'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FB' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, backgroundColor: '#fff' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  filterContainer: { flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 12, gap: 8 },
  filterBtn: { flex: 1, paddingVertical: 8, borderRadius: 20, backgroundColor: '#E5E7EB', alignItems: 'center' },
  filterBtnActive: { backgroundColor: '#007BFF' },
  filterText: { fontSize: 13, fontWeight: '600', color: '#4B5563' },
  filterTextActive: { color: '#fff' },
  listContainer: { padding: 20, paddingTop: 8 },
  card: { backgroundColor: '#fff', padding: 16, borderRadius: 16, marginBottom: 12, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  orderId: { fontSize: 15, fontWeight: 'bold', color: '#111827' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  statusText: { fontSize: 12, fontWeight: 'bold' },
  dateText: { fontSize: 12, color: '#9CA3AF', marginBottom: 10 },
  customerText: { fontSize: 14, color: '#374151', marginBottom: 4 },
  serviceText: { fontSize: 14, color: '#4B5563', marginBottom: 10 },
  divider: { height: 1, backgroundColor: '#F3F4F6', marginVertical: 8 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  amountLabel: { fontSize: 13, color: '#6B7280' },
  amountValue: { fontSize: 16, fontWeight: 'bold', color: '#10B981' },
});