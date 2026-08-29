import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import axios from 'axios';

import ScreenHeader from './components/ScreenHeader';

export default function HomeScreen() {
  const navigation = useNavigation<any>();

  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [userName, setUserName] = useState('Customer');
  
  const [locationText, setLocationText] = useState('Pilih lokasi layanan...');
  const [searchLocation, setSearchLocation] = useState('');
  const [locationSuggestions, setLocationSuggestions] = useState<string[]>([]);
  const [locationLoading, setLocationLoading] = useState(false);

  useEffect(() => {
    fetchServices();
    loadUserProfile();
    loadSavedLocation();
  }, []);

  const loadUserProfile = async () => {
    try {
      const rawUser = await AsyncStorage.getItem('beresac_user');
      if (rawUser) {
        const user = JSON.parse(rawUser);
        if (user?.name) {
          setUserName(user.name.split(' ')[0]);
        }
      }
    } catch (error) {
      console.log('Gagal ambil profil user:', error);
    }
  };

  const loadSavedLocation = async () => {
    try {
      const saved = await AsyncStorage.getItem('beresac_user_location');
      if (saved) {
        setLocationText(saved);
      }
    } catch (error) {
      console.log('Gagal muat lokasi tersimpan');
    }
  };

  const persistLocation = async (nextLocation: string) => {
    const value = nextLocation.trim();
    if (!value) return;
    await AsyncStorage.setItem('beresac_user_location', value);
  };

  // Logic Tarik API Nominatim (OpenStreetMap) - Seluruh Indonesia
  useEffect(() => {
    const query = searchLocation.trim();
    
    if (query.length < 3) {
      setLocationSuggestions([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      try {
        const response = await axios.get(
          `https://nominatim.openstreetmap.org/search?q=${query}&format=json&addressdetails=1&limit=6&countrycodes=id`,
          {
            headers: {
              // WAJIB ADA agar tidak kena error 403 Forbidden
              'User-Agent': 'BeresAC_App_Mobile/1.0', 
            }
          }
        );

        const collected = response.data.map((item: any) => item.display_name);
        setLocationSuggestions(collected);
      } catch (error) {
        console.log('Gagal mengambil saran lokasi dari API:', error);
        setLocationSuggestions([]);
      }
    }, 500); 

    return () => clearTimeout(delayDebounceFn);
  }, [searchLocation]);

  const getCurrentLocation = async () => {
    try {
      setLocationLoading(true);
      
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Izin Diperlukan',
          'Kami butuh izin lokasi untuk mendeteksi alamat Anda. Silakan ketik lokasi manual atau izinkan akses GPS di pengaturan HP Anda.',
          [{ text: 'Oke' }]
        );
        setLocationLoading(false);
        return;
      }

      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const geo = await Location.reverseGeocodeAsync({
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      });

      const place = geo[0];
      const resolved = [
        place?.street,
        place?.district,
        place?.subregion,
        place?.city,
        place?.region,
      ].filter(Boolean).join(', ');

      const finalLocation = resolved || 'Lokasi tidak diketahui';
      setLocationText(finalLocation);
      setSearchLocation('');
      setLocationSuggestions([]);
      await persistLocation(finalLocation);

    } catch (error) {
      Alert.alert(
        'GPS Gagal', 
        'Tidak dapat melacak lokasi saat ini. Pastikan GPS HP Anda menyala atau ketik lokasi secara manual.'
      );
    } finally {
      setLocationLoading(false);
    }
  };

  const fetchServices = async () => {
    try {
      const response = await axios.get('http://192.168.2.4:5000/api/services');
      setServices(response.data.data);
    } catch (error) {
      console.log('Gagal ambil data layanan');
    } finally {
      setLoading(false);
    }
  };

  const applySearchLocation = async (valueOverride?: string) => {
    const value = (valueOverride ?? searchLocation).trim();
    if (!value) {
      Alert.alert('Lokasi Kosong', 'Silakan ketik alamat atau pilih dari saran lokasi.');
      return;
    }

    setLocationText(value);
    setSearchLocation('');
    setLocationSuggestions([]);
    await persistLocation(value);
  };

  return (
    <View style={styles.safeArea}>
      <ScreenHeader
        title="Beranda"
        subtitle={`Halo, ${userName}! 👋`}
        right={
          <TouchableOpacity
            style={styles.profileIconBtn}
            onPress={() => navigation.navigate('Profile')}
          >
            <Text style={{ fontSize: 28 }}>●</Text>
          </TouchableOpacity>
        }
      />

      <KeyboardAvoidingView
        style={styles.keyboardArea}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          contentContainerStyle={styles.container} 
          keyboardShouldPersistTaps="handled" 
          keyboardDismissMode="on-drag"
        >
          <View style={styles.activeLocationWrap}>
            <View style={styles.activeLocationIcon}>
              <Text style={{fontSize: 16}}>📍</Text>
            </View>
            <View style={styles.activeLocationTextWrap}>
              <Text style={styles.activeLocationLabel}>Lokasi Layanan Anda</Text>
              <Text style={styles.activeLocationValue} numberOfLines={2}>{locationText}</Text>
            </View>
          </View>

          <View style={styles.locationSearchBox}>
            <View style={styles.searchRow}>
              <TextInput
                style={styles.searchInput}
                value={searchLocation}
                onChangeText={setSearchLocation}
                placeholder="Cari kota, kecamatan, atau jalan..."
                placeholderTextColor="#9AA0A6"
              />
              <TouchableOpacity style={styles.searchBtn} onPress={() => applySearchLocation()}>
                <Text style={styles.searchBtnText}>Simpan</Text>
              </TouchableOpacity>
            </View>

            {locationSuggestions.length > 0 && (
              <View style={styles.suggestionBox}>
                {locationSuggestions.map((item, index) => (
                  <TouchableOpacity
                    key={index.toString()}
                    style={styles.suggestionItem}
                    onPress={() => applySearchLocation(item)}
                  >
                    <Text style={styles.suggestionText}>{item}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <TouchableOpacity style={styles.currentLocationBtn} onPress={getCurrentLocation}>
              <Text style={styles.currentLocationBtnText}>
                {locationLoading ? 'Memproses GPS...' : '🧭 Deteksi Lokasi Otomatis'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.bannerContainer}>
            <View style={styles.bannerTextContainer}>
              <Text style={styles.bannerTitle}>AC Dingin, Hati Tenang</Text>
              <Text style={styles.bannerDesc}>Diskon 20% untuk cuci AC pertama!</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Pilih Layanan</Text>

          {loading ? (
            <ActivityIndicator size="large" color="#007BFF" style={{ marginTop: 20 }} />
          ) : (
            <View style={styles.serviceGrid}>
              {services.map((item, index) => {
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
                    <Text style={styles.serviceTitle}>{item.title || 'Layanan'}</Text>
                    <Text style={styles.serviceDesc}>{item.description || ''}</Text>
                    <Text style={styles.servicePrice}>
                      Mulai Rp {item.base_price ? Number(item.base_price).toLocaleString('id-ID') : '0'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          <View style={styles.newsSection}>
            <Text style={styles.sectionTitle}>Berita & Tips AC</Text>
            <View style={styles.newsCard}>
              <View style={styles.newsIcon}>
                <Text style={styles.newsIconText}>❄</Text>
              </View>
              <View style={styles.newsTextWrap}>
                <Text style={styles.newsTitle}>AC hemat listrik di musim panas</Text>
                <Text style={styles.newsDescription}>
                  Bersihkan filter AC secara rutin agar udara tetap dingin dan tagihan listrik lebih ringan.
                </Text>
              </View>
            </View>
            <View style={styles.newsCard}>
              <View style={styles.newsIcon}>
                <Text style={styles.newsIconText}>🔧</Text>
              </View>
              <View style={styles.newsTextWrap}>
                <Text style={styles.newsTitle}>Kapan freon perlu diisi ulang?</Text>
                <Text style={styles.newsDescription}>
                  Jika AC kurang dingin atau muncul bunga es, teknisi kami siap membantu mengeceknya.
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FAFAFA' },
  keyboardArea: { flex: 1 },
  container: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 20 },
  profileIconBtn: { padding: 2 },
  activeLocationWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2F8',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  activeLocationIcon: {
    width: 36,
    height: 36,
    backgroundColor: '#fff',
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activeLocationTextWrap: { flex: 1 },
  activeLocationLabel: { fontSize: 11, color: '#6B7280', fontWeight: '600', marginBottom: 2 },
  activeLocationValue: { fontSize: 14, color: '#1F2937', fontWeight: '700' },
  locationSearchBox: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E6EAF0',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#F4F7FB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#333',
    fontSize: 14,
  },
  searchBtn: {
    backgroundColor: '#007BFF',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  searchBtnText: {
    color: '#fff',
    fontWeight: '700',
  },
  suggestionBox: {
    marginTop: 10,
    backgroundColor: '#F9FBFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DDE7F5',
    overflow: 'hidden',
  },
  suggestionItem: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F8',
  },
  suggestionText: { color: '#1F2937', fontSize: 14 },
  currentLocationBtn: { marginTop: 12, alignSelf: 'flex-start' },
  currentLocationBtnText: { color: '#007BFF', fontWeight: '600', fontSize: 13 },
  bannerContainer: { backgroundColor: '#007BFF', borderRadius: 16, padding: 20, marginBottom: 30 },
  bannerTextContainer: { flex: 1 },
  bannerTitle: { color: 'white', fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  bannerDesc: { color: 'white', opacity: 0.9, fontSize: 14 },
  newsSection: { marginBottom: 24 },
  newsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E6EAF0',
  },
  newsIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: '#E3F2FD', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  newsIconText: { fontSize: 20 },
  newsTextWrap: { flex: 1 },
  newsTitle: { fontSize: 14, fontWeight: '700', color: '#1F2937', marginBottom: 4 },
  newsDescription: { fontSize: 12, lineHeight: 17, color: '#6B7280' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  serviceGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  serviceCard: { width: '48%', padding: 16, borderRadius: 16, marginBottom: 16 },
  iconWrapper: { backgroundColor: 'white', padding: 10, borderRadius: 12, marginBottom: 12, alignSelf: 'flex-start' },
  serviceTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  serviceDesc: { fontSize: 12, color: '#666', marginBottom: 12 },
  servicePrice: { fontSize: 13, fontWeight: '600', color: '#007BFF' },
});