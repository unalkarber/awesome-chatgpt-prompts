import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ActivityItem } from '@/components/activity-item';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { MapPreview } from '@/components/map-preview';
import { ScreenContainer } from '@/components/screen-container';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useTripsStore } from '@/store/useTripsStore';

export default function TripDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trips = useTripsStore((state) => state.trips);
  const loadTrips = useTripsStore((state) => state.loadTrips);
  const removeTrip = useTripsStore((state) => state.removeTrip);

  useFocusEffect(
    useCallback(() => {
      loadTrips();
    }, [loadTrips])
  );

  const trip = trips.find((item) => item.id === id);

  if (!trip) {
    return (
      <ScreenContainer>
        <Text style={styles.notFound}>Bu plan bulunamadı.</Text>
        <Button label="Geri dön" onPress={() => router.back()} variant="outline" />
      </ScreenContainer>
    );
  }

  const handleDelete = async () => {
    await removeTrip(trip.id);
    router.back();
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={20} color={Colors.text} />
        </Pressable>
        <Text style={styles.title}>{trip.title}</Text>
      </View>

      <Text style={styles.summary}>{trip.plan.summary}</Text>

      <MapPreview coordinates={trip.plan.coordinates} title={trip.plan.destination} />

      {trip.plan.days.map((day) => (
        <Card key={day.day} style={styles.dayCard}>
          <Text style={styles.dayTitle}>{day.title}</Text>
          <View style={styles.activities}>
            {day.activities.map((activity) => (
              <ActivityItem key={activity.id} activity={activity} />
            ))}
          </View>
        </Card>
      ))}

      <Button label="Planı Sil" onPress={handleDelete} variant="outline" />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: '800',
    color: Colors.text,
    flexShrink: 1,
  },
  summary: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  notFound: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  dayCard: {
    gap: Spacing.md,
  },
  dayTitle: {
    fontSize: FontSize.md,
    fontWeight: '800',
    color: Colors.text,
  },
  activities: {
    gap: Spacing.md,
  },
});
