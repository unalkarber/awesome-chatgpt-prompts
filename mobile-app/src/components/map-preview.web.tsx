import { StyleSheet, Text, View } from 'react-native';

import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { isValidCoordinate } from '@/lib/validation';
import type { Coordinates } from '@/types';

type MapPreviewProps = {
  coordinates: Coordinates | null | undefined;
  title?: string;
  height?: number;
};

/**
 * expo-maps only supports iOS/Android, so the web build renders a simple
 * coordinate summary instead of crashing on the native-only module.
 */
export function MapPreview({ coordinates, title, height = 220 }: MapPreviewProps) {
  if (!isValidCoordinate(coordinates)) {
    return (
      <View style={[styles.fallback, { height }]}>
        <Text style={styles.fallbackText}>Harita için konum bilgisi bulunamadı.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.fallback, { height }]}>
      <Text style={styles.fallbackText}>
        {title ?? 'Konum'} · {coordinates.latitude.toFixed(3)}, {coordinates.longitude.toFixed(3)}
      </Text>
      <Text style={styles.fallbackHint}>Harita önizlemesi mobil cihazlarda gösterilir.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    padding: Spacing.md,
  },
  fallbackText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.text,
    textAlign: 'center',
  },
  fallbackHint: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
});
