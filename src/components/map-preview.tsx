import { AppleMaps, GoogleMaps } from 'expo-maps';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { isValidCoordinate } from '@/lib/validation';
import type { Coordinates } from '@/types';

type MapPreviewProps = {
  coordinates: Coordinates | null | undefined;
  title?: string;
  height?: number;
};

/**
 * Renders a native map centered on `coordinates`. Falls back to a simple
 * placeholder on web (expo-maps is iOS/Android only) or when the
 * coordinates are missing/invalid, instead of crashing the screen.
 */
export function MapPreview({ coordinates, title, height = 220 }: MapPreviewProps) {
  if (!isValidCoordinate(coordinates)) {
    return (
      <View style={[styles.fallback, { height }]}>
        <Text style={styles.fallbackText}>Harita için konum bilgisi bulunamadı.</Text>
      </View>
    );
  }

  const camera = { coordinates, zoom: 12 };
  const markers = [{ coordinates, title }];

  if (Platform.OS === 'ios') {
    return (
      <View style={[styles.mapWrapper, { height }]}>
        <AppleMaps.View style={styles.map} cameraPosition={camera} markers={markers} />
      </View>
    );
  }

  if (Platform.OS === 'android') {
    return (
      <View style={[styles.mapWrapper, { height }]}>
        <GoogleMaps.View style={styles.map} cameraPosition={camera} markers={markers} />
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
  mapWrapper: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  map: {
    flex: 1,
  },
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
