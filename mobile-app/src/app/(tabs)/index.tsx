import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ScreenContainer } from '@/components/screen-container';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useAuthStore } from '@/store/useAuthStore';

const INSPIRATION = [
  { id: 'roma', title: 'Roma, İtalya', description: 'Tarih ve gastronomi dolu kısa kaçamak', icon: 'pricetags-outline' as const },
  { id: 'kapadokya', title: 'Kapadokya, Türkiye', description: 'Balon turları ve eşsiz manzaralar', icon: 'balloon-outline' as const },
  { id: 'lizbon', title: 'Lizbon, Portekiz', description: 'Sahil, sokak müziği ve renkli mahalleler', icon: 'sunny-outline' as const },
];

export default function DiscoverScreen() {
  const profile = useAuthStore((state) => state.profile);

  return (
    <ScreenContainer>
      <View>
        <Text style={styles.greeting}>Merhaba, {profile?.fullName ?? 'Gezgin'} 👋</Text>
        <Text style={styles.subtitle}>Bir sonraki gezini birlikte planlayalım.</Text>
      </View>

      <Card style={styles.wizardCard}>
        <View style={styles.wizardIcon}>
          <Ionicons name="sparkles" size={24} color={Colors.onPrimary} />
        </View>
        <Text style={styles.wizardTitle}>AI Plan Sihirbazı</Text>
        <Text style={styles.wizardDescription}>
          Gitmek istediğin yeri ve gün sayısını söyle, senin için kişisel bir gezi planı oluşturalım.
        </Text>
        <Button label="Plan oluştur" onPress={() => router.push('/plan-wizard')} />
      </Card>

      <Text style={styles.sectionTitle}>İlham almak için</Text>
      {INSPIRATION.map((item) => (
        <Card key={item.id} style={styles.inspirationCard}>
          <View style={styles.inspirationIcon}>
            <Ionicons name={item.icon} size={20} color={Colors.primary} />
          </View>
          <View style={styles.inspirationContent}>
            <Text style={styles.inspirationTitle}>{item.title}</Text>
            <Text style={styles.inspirationDescription}>{item.description}</Text>
          </View>
        </Card>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  greeting: {
    fontSize: FontSize.xxl,
    fontWeight: '800',
    color: Colors.text,
  },
  subtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  wizardCard: {
    backgroundColor: Colors.surfaceAlt,
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  wizardIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wizardTitle: {
    fontSize: FontSize.lg,
    fontWeight: '800',
    color: Colors.text,
  },
  wizardDescription: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.text,
    marginTop: Spacing.sm,
  },
  inspirationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  inspirationIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inspirationContent: {
    flex: 1,
    gap: 2,
  },
  inspirationTitle: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.text,
  },
  inspirationDescription: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
});
