import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  View, // Ganti SafeAreaView jadi View biasa
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import MapView, { Marker } from 'react-native-maps';
import axios from 'axios';

import ActionFooter from './components/ActionFooter';
import ScreenHeader from './components/ScreenHeader';

const paymentMethods = ['E-Wallet', 'Transfer', 'Cash'] as const;

const DEFAULT_LOCATION = 'Jakarta Pusat, Indonesia';

export default function ServiceDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const { title = 'Detail Layanan', basePrice = 75000 } = route.params || {};

  const [qty, setQty] = useState(1);
  const [location, setLocation] = useState(DEFAULT_LOCATION);
  const [landmark, setLandmark] = useState('Patokan depan minimarket 24 jam');
  const [payment, setPayment] = useState<(typeof paymentMethods)[number]>('E-Wallet');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mapRegion, setMapRegion] = useState({
    latitude: -6.2088,
    longitude: 106.8456,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
  });

  useEffect(() => {
    const loadSavedLocation = async () => {
      try {
        const saved = await AsyncStorage.getItem('beresac_user_location');
        const fallbackLocation = saved && saved.trim() ? saved.trim() : DEFAULT_LOCATION;
        setLocation(fallbackLocation);

        if (saved && saved.trim()) {
          const geocoded = await Location.geocodeAsync(saved.trim());
          const target = geocoded[0];
          if (target) {
            setMapRegion({
              latitude: target.latitude,
              longitude: target.longitude,
              latitudeDelta: 0.02,
              longitudeDelta: 0.02,
            });
            return;
          }
        }

        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          setMapRegion({
            latitude: current.coords.latitude,
            longitude: current.coords.longitude,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          });
          const geo = await Location.reverseGeocodeAsync({
            latitude: current.coords.latitude,
            longitude: current.coords.longitude,
          });
          const place: any = geo[0];
          const formatted = [place?.street, place?.district, place?.city, place?.region].filter(Boolean).join(', ');
          const resolvedLocation = formatted || DEFAULT_LOCATION;
          setLocation(resolvedLocation);
          await AsyncStorage.setItem('beresac_user_location', resolvedLocation);
        } else {
          setMapRegion({
            latitude: -6.2088,
            longitude: 106.8456,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          });
          await AsyncStorage.setItem('beresac_user_location', DEFAULT_LOCATION);
        }
      } catch (error) {
        console.log('Gagal ambil lokasi tersimpan:', error);
        setLocation(DEFAULT_LOCATION);
        await AsyncStorage.setItem('beresac_user_location', DEFAULT_LOCATION);
      }
    };

    loadSavedLocation();
  }, []);

  useEffect(() => {
    AsyncStorage.getItem('beresac_payment_method').then((savedPayment) => {
      if (savedPayment && paymentMethods.includes(savedPayment as (typeof paymentMethods)[number])) {
        setPayment(savedPayment as (typeof paymentMethods)[number]);
      }
    });
  }, []);

  const totalPrice = useMemo(() => qty * basePrice, [qty, basePrice]);

  const persistLocation = async (nextLocation: string) => {
    const value = nextLocation.trim();
    if (!value) return;
    await AsyncStorage.setItem('beresac_user_location', value);
  };

  const updateAddressFromMap = async (latitude: number, longitude: number) => {
    try {
      const geocode = await Location.reverseGeocodeAsync({ latitude, longitude });
      const place: any = geocode[0];
      const formatted = [
        place?.street,
        place?.district,
        place?.city,
        place?.region,
      ].filter(Boolean).join(', ');

      const finalAddress = formatted || `Lat ${latitude.toFixed(4)}, Long ${longitude.toFixed(4)}`;
      setLocation(finalAddress);
      await persistLocation(finalAddress);
    } catch (error) {
      console.log('Gagal format lokasi map:', error);
    }
  };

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

      const cleanedLocation = (location || '').trim() || DEFAULT_LOCATION;
      const cleanedLandmark = (landmark || '').trim() || 'Patokan rumah';

      setLocation(cleanedLocation);
      setLandmark(cleanedLandmark);
      await persistLocation(cleanedLocation);

      const response = await axios.post('http://192.168.2.4:5000/api/orders', {
        customer_id: user.id,
        service_title: title,
        qty,
        total_price: totalPrice,
        address: cleanedLocation,
        landmark: cleanedLandmark,
        payment_method: payment,
        latitude: mapRegion.latitude,
        longitude: mapRegion.longitude,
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
    <View style={styles.safeArea}>
      <ScreenHeader title={title} onBack={() => navigation.goBack()} />

      <KeyboardAvoidingView
        style={styles.keyboardArea}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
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
            <TouchableOpacity
              style={styles.locateBtn}
              onPress={async () => {
                try {
                  const saved = await AsyncStorage.getItem('beresac_user_location');
                  if (saved && saved.trim()) {
                    setLocation(saved.trim());
                    Alert.alert('Lokasi terpakai', 'Alamat dari lokasi Anda sudah dimasukkan ke form order.');
                  } else {
                    Alert.alert('Lokasi', 'Belum ada lokasi tersimpan. Silakan gunakan lokasi dari Home.');
                  }
                } catch (error) {
                  console.log('Gagal membaca lokasi tersimpan:', error);
                }
              }}
            >
              <Ionicons name="navigate" size={16} color="#007BFF" />
              <Text style={styles.locateBtnText}>Pin Lokasi</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.mapContainer}>
            <MapView
              style={styles.mapPreview}
              region={mapRegion}
              onRegionChangeComplete={(region) => {
                setMapRegion(region);
                updateAddressFromMap(region.latitude, region.longitude);
              }}
            >
              <Marker
                coordinate={{
                  latitude: mapRegion.latitude,
                  longitude: mapRegion.longitude,
                }}
                draggable
                onDragEnd={(event) => {
                  const { latitude, longitude } = event.nativeEvent.coordinate;
                  const nextRegion = {
                    latitude,
                    longitude,
                    latitudeDelta: mapRegion.latitudeDelta,
                    longitudeDelta: mapRegion.longitudeDelta,
                  };
                  setMapRegion(nextRegion);
                  updateAddressFromMap(latitude, longitude);
                }}
              />
            </MapView>
          </View>

          <Text style={styles.label}>Alamat lengkap</Text>
          <TextInput
            style={styles.input}
            value={location}
            onChangeText={(value) => {
              const nextValue = value || DEFAULT_LOCATION;
              setLocation(nextValue);
              persistLocation(nextValue);
            }}
            multiline
          />

          <Text style={styles.label}>Detail patokan rumah</Text>
          <TextInput
            style={styles.input}
            value={landmark}
            onChangeText={(value) => {
              const nextValue = value || 'Patokan rumah';
              setLandmark(nextValue);
            }}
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
      </KeyboardAvoidingView>

      <ActionFooter>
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
      </ActionFooter>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FAFAFA' },
  keyboardArea: { flex: 1 },
  container: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 140 },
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
  mapContainer: {
    height: 180,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#D9E7F5',
  },
  mapPreview: {
    flex: 1,
    backgroundColor: '#DCEEFF',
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