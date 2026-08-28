import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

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
  } = route.params || {};

  const [statusIndex, setStatusIndex] = useState(0);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');

  const activeStep = statusSteps[statusIndex];
  const nextLabel = statusIndex === statusSteps.length - 1 ? 'Selesai' : 'Update Status';

  const progress = useMemo(
    () => ((statusIndex + 1) / statusSteps.length) * 100,
    [statusIndex]
  );

  const canSubmitRating = rating > 0 && review.trim().length > 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tracking Pesanan</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.mapCard}>
          <View style={styles.mapHud}>
            <View style={styles.marker} />
            <View style={[styles.routeDot, styles.routeDotOne]} />
            <View style={[styles.routeDot, styles.routeDotTwo]} />
            <View style={[styles.routeDot, styles.routeDotThree]} />
            <View style={styles.driverMarker}>
              <Ionicons name="bicycle" size={18} color="#fff" />
            </View>
          </View>

          <View style={styles.routeInfo}>
            <Text style={styles.routeTitle}>{title}</Text>
            <Text style={styles.routeMeta}>Estimasi: 18 menit</Text>
            <Text style={styles.routeMeta}>Total: Rp {totalPrice.toLocaleString('id-ID')}</Text>
          </View>
        </View>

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

        <View style={styles.progressCard}>
          <Text style={styles.sectionTitle}>Progress Pekerjaan</Text>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
          </View>

          {statusSteps.map((step, index) => {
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

        {statusIndex === statusSteps.length - 1 && (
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

      <View style={styles.footer}>
        {statusIndex < statusSteps.length - 1 ? (
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => setStatusIndex((index) => Math.min(index + 1, statusSteps.length - 1))}
          >
            <Text style={styles.primaryBtnText}>{nextLabel}</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.primaryBtn, !canSubmitRating && styles.primaryBtnDisabled]}
            onPress={() => navigation.navigate('MainTabs')}
            disabled={!canSubmitRating}
          >
            <Text style={styles.primaryBtnText}>Kirim Rating</Text>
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
  container: { padding: 20, paddingBottom: 110 },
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
  primaryBtn: {
    backgroundColor: '#007BFF',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnDisabled: {
    backgroundColor: '#A5B4FC',
  },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
