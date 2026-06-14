import { isValidCoordinate } from '@/lib/validation';
import type { Coordinates, ItineraryActivity, ItineraryDay, TravelPlan, TripPreferences } from '@/types';

export type GeneratePlanResult = { data: TravelPlan; error?: undefined } | { data?: undefined; error: string };

const AI_ENDPOINT = process.env.EXPO_PUBLIC_AI_API_URL;
const REQUEST_TIMEOUT_MS = 20000;

const TIME_SLOTS = ['09:00', '13:00', '16:30', '19:30'];

/**
 * Builds a deterministic local itinerary so the wizard works without a
 * configured AI backend. Used as the default and as a fallback if the
 * remote AI call fails or returns malformed data.
 */
function buildLocalPlan(preferences: TripPreferences, coordinates: Coordinates): TravelPlan {
  const interestPool = preferences.interests.length > 0 ? preferences.interests : (['Genel'] as const);
  const activitiesPerDay = preferences.pace === 'packed' ? 4 : preferences.pace === 'relaxed' ? 2 : 3;

  const days: ItineraryDay[] = Array.from({ length: preferences.days }, (_, dayIndex) => {
    const activities: ItineraryActivity[] = Array.from({ length: activitiesPerDay }, (_, slotIndex) => {
      const category = interestPool[(dayIndex + slotIndex) % interestPool.length];
      return {
        id: `d${dayIndex + 1}-a${slotIndex + 1}`,
        time: TIME_SLOTS[slotIndex % TIME_SLOTS.length],
        title: `${preferences.destinationQuery} - ${category} aktivitesi`,
        description: `${dayIndex + 1}. gün için önerilen ${category.toLowerCase()} odaklı durak. Bütçe: ${preferences.budget}.`,
        category,
      };
    });

    return {
      day: dayIndex + 1,
      title: `${dayIndex + 1}. Gün`,
      activities,
    };
  });

  return {
    id: `local-${Date.now()}`,
    destination: preferences.destinationQuery,
    coordinates,
    summary: `${preferences.destinationQuery} için ${preferences.days} günlük, ${preferences.pace} tempolu plan.`,
    days,
    createdAt: new Date().toISOString(),
  };
}

function sanitizeRemotePlan(raw: unknown, fallbackCoordinates: Coordinates, preferences: TripPreferences): TravelPlan | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<TravelPlan>;

  if (!Array.isArray(candidate.days) || candidate.days.length === 0) return null;

  const coordinates = isValidCoordinate(candidate.coordinates ?? null) ? (candidate.coordinates as Coordinates) : fallbackCoordinates;

  return {
    id: typeof candidate.id === 'string' ? candidate.id : `remote-${Date.now()}`,
    destination: typeof candidate.destination === 'string' ? candidate.destination : preferences.destinationQuery,
    coordinates,
    summary: typeof candidate.summary === 'string' ? candidate.summary : '',
    days: candidate.days as ItineraryDay[],
    createdAt: typeof candidate.createdAt === 'string' ? candidate.createdAt : new Date().toISOString(),
  };
}

/**
 * Generates a travel plan. Calls the configured AI endpoint when present,
 * otherwise (or on any failure/invalid response) returns a local plan so
 * the user always gets a usable result instead of a stuck spinner.
 */
export async function generateTravelPlan(preferences: TripPreferences): Promise<GeneratePlanResult> {
  if (!isValidCoordinate(preferences.coordinates)) {
    return { error: 'Geçerli bir konum seçilmeden plan oluşturulamaz.' };
  }
  const coordinates = preferences.coordinates;

  if (!AI_ENDPOINT) {
    return { data: buildLocalPlan(preferences, coordinates) };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(AI_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(preferences),
      signal: controller.signal,
    });

    if (!response.ok) {
      return { data: buildLocalPlan(preferences, coordinates) };
    }

    const json = await response.json();
    const sanitized = sanitizeRemotePlan(json, coordinates, preferences);
    return { data: sanitized ?? buildLocalPlan(preferences, coordinates) };
  } catch {
    return { data: buildLocalPlan(preferences, coordinates) };
  } finally {
    clearTimeout(timeout);
  }
}
