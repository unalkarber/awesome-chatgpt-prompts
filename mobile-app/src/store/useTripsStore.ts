import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import type { TravelPlan, Trip } from '@/types';

const TRIPS_STORAGE_KEY = '@travel-app/trips';

type TripsState = {
  trips: Trip[];
  isLoading: boolean;
  error: string | null;
  loadTrips: () => Promise<void>;
  saveTrip: (plan: TravelPlan) => Promise<boolean>;
  removeTrip: (tripId: string) => Promise<void>;
};

async function persist(trips: Trip[]) {
  await AsyncStorage.setItem(TRIPS_STORAGE_KEY, JSON.stringify(trips));
}

export const useTripsStore = create<TripsState>((set, get) => ({
  trips: [],
  isLoading: false,
  error: null,

  loadTrips: async () => {
    set({ isLoading: true, error: null });
    try {
      const stored = await AsyncStorage.getItem(TRIPS_STORAGE_KEY);
      const trips = stored ? (JSON.parse(stored) as Trip[]) : [];
      set({ trips: Array.isArray(trips) ? trips : [] });
    } catch {
      set({ trips: [], error: 'Kayıtlı planlar okunamadı.' });
    } finally {
      set({ isLoading: false });
    }
  },

  saveTrip: async (plan) => {
    const trip: Trip = {
      id: plan.id,
      title: plan.destination,
      plan,
      createdAt: plan.createdAt,
    };
    const nextTrips = [trip, ...get().trips.filter((existing) => existing.id !== trip.id)];

    try {
      await persist(nextTrips);
      set({ trips: nextTrips, error: null });
      return true;
    } catch {
      set({ error: 'Plan kaydedilemedi.' });
      return false;
    }
  },

  removeTrip: async (tripId) => {
    const nextTrips = get().trips.filter((trip) => trip.id !== tripId);
    try {
      await persist(nextTrips);
      set({ trips: nextTrips });
    } catch {
      set({ error: 'Plan silinemedi.' });
    }
  },
}));
