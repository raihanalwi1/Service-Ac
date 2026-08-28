import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Ambil data layanan dari Backend Express lu
  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      // Catatan: Kalau pakai HP fisik, ganti localhost dengan IP Laptop (misal: http://192.168.1.5:5000/api/services)
      // Kalau pakai Emulator Android bawaan Android Studio, biarkan http://10.0.2.2:5000/api/services atau localhost
      const response = await axios.get('http://192.168.2.4:5000/api/services');
      setServices(response.data.data);
    } catch (error) {
      console.error('Gagal ambil data layanan:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        
        {/* Header - Sapaan User */}
        <View style={styles.headerContainer}>
          <View>
            <Text style={styles.greetingText}>Halo, Raihan! 👋</Text>
            <Text style={styles.locationText}>📍 Jakarta Timur</Text>
          </View>
          <TouchableOpacity style={styles.profileIconBtn}>
            <Text style={{ fontSize: 28 }}>●</Text>
          </TouchableOpacity>
        </View>

        {/* Banner Promo */}
        <View style={styles.bannerContainer}>
          <View style={styles.bannerTextContainer}>
            <Text style={styles.bannerTitle}>AC Dingin, Hati Tenang</Text>
            <Text style={styles.bannerDesc}>Diskon 20% untuk cuci AC pertama!</Text>
          </View>
        </View>

        {/* Judul Section Layanan */}
        <Text style={styles.sectionTitle}>Pilih Layanan</Text>

        {/* Loading Indicator / Grid Card */}
        {loading ? (
          <ActivityIndicator size="large" color="#007BFF" style={{ marginTop: 20 }} />
        ) : (
          <View style={styles.serviceGrid}>
            {services.map((item, index) => {
              // Warna card bergantian biar cantik
              const colors = ['#E3F2FD', '#FFF3E0', '#FCE4EC', '#E8F5E9'];
              const cardColor = colors[index % colors.length];

              return (
                <TouchableOpacity 
                  key={item.id} 
                  style={[styles.serviceCard, { backgroundColor: cardColor }]}
                  onPress={() => navigation.navigate('ServiceDetail', { title: item.title, basePrice: item.base_price })}
                >
                  <View style={styles.iconWrapper}>
                    <Text style={{ fontSize: 24 }}>❄️</Text>
                  </View>
                  <Text style={styles.serviceTitle}>{item.title}</Text>
                  <Text style={styles.serviceDesc}>{item.description}</Text>
                  <Text style={styles.servicePrice}>Mulai Rp {item.base_price.toLocaleString('id-ID')}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FAFAFA' },
  container: { padding: 20, paddingTop: 40 },
  headerContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24' as any },
  greetingText: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  locationText: { fontSize: 14, color: 'gray', marginTop: 4 },
  profileIconBtn: { padding: 2 },
  bannerContainer: { backgroundColor: '#007BFF', borderRadius: 16, padding: 20, marginBottom: 30 },
  bannerTextContainer: { flex: 1 },
  bannerTitle: { color: 'white', fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  bannerDesc: { color: 'white', opacity: 0.9, fontSize: 14 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  serviceGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  serviceCard: { width: '48%', padding: 16, borderRadius: 16, marginBottom: 16 },
  iconWrapper: { backgroundColor: 'white', padding: 10, borderRadius: 12, marginBottom: 12, alignSelf: 'flex-start' },
  serviceTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  serviceDesc: { fontSize: 12, color: '#666', marginBottom: 12 },
  servicePrice: { fontSize: 13, fontWeight: '600', color: '#007BFF' }
});