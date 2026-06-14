import type { Coordinates } from '@/types';

export const MIN_TRIP_DAYS = 1;
export const MAX_TRIP_DAYS = 14;

export function isValidDestination(value: string): boolean {
  return value.trim().length >= 2;
}

/**
 * Guards map/marker rendering against malformed AI or geocoding output
 * (NaN, out-of-range, swapped lat/lng, null island, etc.).
 */
export function isValidCoordinate(value: Coordinates | null | undefined): value is Coordinates {
  if (!value) return false;
  const { latitude, longitude } = value;
  if (typeof latitude !== 'number' || typeof longitude !== 'number') return false;
  if (Number.isNaN(latitude) || Number.isNaN(longitude)) return false;
  if (latitude === 0 && longitude === 0) return false;
  return latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180;
}

export function clampTripDays(value: number): number {
  if (Number.isNaN(value)) return MIN_TRIP_DAYS;
  return Math.min(MAX_TRIP_DAYS, Math.max(MIN_TRIP_DAYS, Math.round(value)));
}
