import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { ScreenContainer } from '@/components/screen-container';
import { Tag } from '@/components/tag';
import { WizardHeader } from '@/components/wizard-header';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { usePlanWizardStore } from '@/store/usePlanWizardStore';
import { INTEREST_OPTIONS, type Budget, type Pace } from '@/types';

const PACE_OPTIONS: { value: Pace; label: string }[] = [
  { value: 'relaxed', label: 'Sakin' },
  { value: 'balanced', label: 'Dengeli' },
  { value: 'packed', label: 'Yoğun' },
];

const BUDGET_OPTIONS: { value: Budget; label: string }[] = [
  { value: 'low', label: 'Ekonomik' },
  { value: 'medium', label: 'Orta' },
  { value: 'high', label: 'Lüks' },
];

export default function PlanWizardPreferencesScreen() {
  const coordinates = usePlanWizardStore((state) => state.coordinates);
  const days = usePlanWizardStore((state) => state.days);
  const setDays = usePlanWizardStore((state) => state.setDays);
  const interests = usePlanWizardStore((state) => state.interests);
  const toggleInterest = usePlanWizardStore((state) => state.toggleInterest);
  const pace = usePlanWizardStore((state) => state.pace);
  const setPace = usePlanWizardStore((state) => state.setPace);
  const budget = usePlanWizardStore((state) => state.budget);
  const setBudget = usePlanWizardStore((state) => state.setBudget);
  const generatePlan = usePlanWizardStore((state) => state.generatePlan);
  const isGenerating = usePlanWizardStore((state) => state.isGenerating);
  const error = usePlanWizardStore((state) => state.error);
  const reset = usePlanWizardStore((state) => state.reset);

  useEffect(() => {
    if (!coordinates) {
      router.replace('/plan-wizard');
    }
  }, [coordinates]);

  const handleClose = () => {
    reset();
    router.dismissTo('/(tabs)');
  };

  const handleGenerate = async () => {
    const success = await generatePlan();
    if (success) {
      router.push('/plan-wizard/result');
    }
  };

  return (
    <ScreenContainer>
      <WizardHeader step={2} totalSteps={3} title="Tercihlerini seç" onClose={handleClose} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Kaç gün kalacaksın?</Text>
        <View style={styles.daysRow}>
          <Pressable accessibilityRole="button" onPress={() => setDays(days - 1)} style={styles.stepperButton}>
            <Ionicons name="remove" size={20} color={Colors.text} />
          </Pressable>
          <Text style={styles.daysValue}>{days} gün</Text>
          <Pressable accessibilityRole="button" onPress={() => setDays(days + 1)} style={styles.stepperButton}>
            <Ionicons name="add" size={20} color={Colors.text} />
          </Pressable>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>İlgi alanların</Text>
        <View style={styles.tagWrap}>
          {INTEREST_OPTIONS.map((interest) => (
            <Tag key={interest} label={interest} selected={interests.includes(interest)} onPress={() => toggleInterest(interest)} />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tempo</Text>
        <View style={styles.tagWrap}>
          {PACE_OPTIONS.map((option) => (
            <Tag key={option.value} label={option.label} selected={pace === option.value} onPress={() => setPace(option.value)} />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Bütçe</Text>
        <View style={styles.tagWrap}>
          {BUDGET_OPTIONS.map((option) => (
            <Tag key={option.value} label={option.label} selected={budget === option.value} onPress={() => setBudget(option.value)} />
          ))}
        </View>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button label="Planı Oluştur" onPress={handleGenerate} loading={isGenerating} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.sm,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.text,
  },
  daysRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  stepperButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  daysValue: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.text,
    minWidth: 64,
    textAlign: 'center',
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  error: {
    fontSize: FontSize.sm,
    color: Colors.danger,
  },
});
