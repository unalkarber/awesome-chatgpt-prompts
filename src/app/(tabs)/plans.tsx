import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/card';
import { EmptyState } from '@/components/empty-state';
import { ScreenContainer } from '@/components/screen-container';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useTripsStore } from '@/store/useTripsStore';

export default function MyPlansScreen() {
  const trips = useTripsStore((state) => state.trips);
  const loadTrips = useTripsStore((state) => state.loadTrips);

  useFocusEffect(
    useCallback(() => {
      loadTrips();
    }, [loadTrips])
  );

  return (
    <ScreenContainer>
      <Text style={styles.title}>Planlarım</Text>

      {trips.length === 0 ? (
        <EmptyState
          icon="map-outline"
          title="Henüz bir planın yok"
          description="AI Plan Sihirbazı ile ilk gezi planını oluştur, burada görünecek."
          actionLabel="Plan oluştur"
          onAction={() => router.push('/plan-wizard')}
        />
      ) : (
        trips.map((trip) => (
          <Pressable key={trip.id} onPress={() => router.push({ pathname: '/trip/[id]', params: { id: trip.id } })}>
            <Card style={styles.tripCard}>
              <View style={styles.tripIcon}>
                <Ionicons name="map" size={20} color={Colors.primary} />
              </View>
              <View style={styles.tripContent}>
                <Text style={styles.tripTitle}>{trip.title}</Text>
                <Text style={styles.tripMeta}>{trip.plan.days.length} günlük plan</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={Colors.textSecondary} />
            </Card>
          </Pressable>
        ))
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: FontSize.xxl,
    fontWeight: '800',
    color: Colors.text,
  },
  tripCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  tripIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tripContent: {
    flex: 1,
    gap: 2,
  },
  tripTitle: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.text,
  },
  tripMeta: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
});
