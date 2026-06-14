import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ActivityItem } from '@/components/activity-item';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { MapPreview } from '@/components/map-preview';
import { ScreenContainer } from '@/components/screen-container';
import { WizardHeader } from '@/components/wizard-header';
import { Colors, FontSize, Spacing } from '@/constants/theme';
import { usePlanWizardStore } from '@/store/usePlanWizardStore';
import { useTripsStore } from '@/store/useTripsStore';

export default function PlanWizardResultScreen() {
  const plan = usePlanWizardStore((state) => state.plan);
  const error = usePlanWizardStore((state) => state.error);
  const isGenerating = usePlanWizardStore((state) => state.isGenerating);
  const generatePlan = usePlanWizardStore((state) => state.generatePlan);
  const reset = usePlanWizardStore((state) => state.reset);
  const saveTrip = useTripsStore((state) => state.saveTrip);

  useEffect(() => {
    if (!plan) {
      router.replace('/plan-wizard');
    }
  }, [plan]);

  const handleClose = () => {
    reset();
    router.dismissTo('/(tabs)');
  };

  const handleSave = async () => {
    if (!plan) return;
    const success = await saveTrip(plan);
    if (success) {
      reset();
      router.dismissTo('/(tabs)/plans');
    }
  };

  if (!plan) {
    return null;
  }

  return (
    <ScreenContainer>
      <WizardHeader step={3} totalSteps={3} title={plan.destination} onClose={handleClose} />

      <Text style={styles.summary}>{plan.summary}</Text>

      <MapPreview coordinates={plan.coordinates} title={plan.destination} />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {plan.days.map((day) => (
        <Card key={day.day} style={styles.dayCard}>
          <Text style={styles.dayTitle}>{day.title}</Text>
          <View style={styles.activities}>
            {day.activities.map((activity) => (
              <ActivityItem key={activity.id} activity={activity} />
            ))}
          </View>
        </Card>
      ))}

      <View style={styles.actions}>
        <Button label="Yeniden Oluştur" onPress={() => generatePlan()} variant="outline" loading={isGenerating} />
        <Button label="Planı Kaydet" onPress={handleSave} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  summary: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  error: {
    fontSize: FontSize.sm,
    color: Colors.danger,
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
  actions: {
    gap: Spacing.sm,
  },
});
