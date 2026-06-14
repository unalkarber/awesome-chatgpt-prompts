import * as Location from 'expo-location';

import { isValidCoordinate } from '@/lib/validation';
import type { Coordinates } from '@/types';

export type GeocodeResult = { data: Coordinates; error?: undefined } | { data?: undefined; error: string };

/**
 * Resolves a free-text destination (e.g. "Roma, İtalya") to coordinates.
 * Returns a typed error instead of throwing so callers can show inline
 * feedback without crashing the wizard.
 */
export async function geocodeDestination(query: string): Promise<GeocodeResult> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return { error: 'Lütfen önce gidilecek yeri yazın.' };
  }

  try {
    const results = await Location.geocodeAsync(trimmed);
    const first = results[0];
    const coordinates: Coordinates | undefined = first
      ? { latitude: first.latitude, longitude: first.longitude }
      : undefined;

    if (!isValidCoordinate(coordinates)) {
      return { error: `"${trimmed}" için konum bulunamadı. Farklı bir yazım deneyin.` };
    }

    return { data: coordinates };
  } catch {
    return { error: 'Konum aranırken bir sorun oluştu. Lütfen tekrar deneyin.' };
  }
}
