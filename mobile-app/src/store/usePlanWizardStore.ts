import { create } from 'zustand';

import { generateTravelPlan } from '@/lib/ai';
import { geocodeDestination } from '@/lib/geocode';
import { clampTripDays, isValidDestination } from '@/lib/validation';
import type { Budget, Coordinates, Interest, Pace, TravelPlan } from '@/types';

type WizardStep = 1 | 2 | 3;

type PlanWizardState = {
  step: WizardStep;
  destinationQuery: string;
  coordinates: Coordinates | null;
  days: number;
  interests: Interest[];
  pace: Pace;
  budget: Budget;
  plan: TravelPlan | null;
  isResolvingDestination: boolean;
  isGenerating: boolean;
  error: string | null;
  setDestinationQuery: (value: string) => void;
  setDays: (value: number) => void;
  toggleInterest: (interest: Interest) => void;
  setPace: (pace: Pace) => void;
  setBudget: (budget: Budget) => void;
  resolveDestination: () => Promise<boolean>;
  generatePlan: () => Promise<boolean>;
  reset: () => void;
};

const initialState = {
  step: 1 as WizardStep,
  destinationQuery: '',
  coordinates: null as Coordinates | null,
  days: 3,
  interests: [] as Interest[],
  pace: 'balanced' as Pace,
  budget: 'medium' as Budget,
  plan: null as TravelPlan | null,
  isResolvingDestination: false,
  isGenerating: false,
  error: null as string | null,
};

export const usePlanWizardStore = create<PlanWizardState>((set, get) => ({
  ...initialState,

  setDestinationQuery: (value) => set({ destinationQuery: value, error: null }),
  setDays: (value) => set({ days: clampTripDays(value) }),
  toggleInterest: (interest) =>
    set((state) => ({
      interests: state.interests.includes(interest)
        ? state.interests.filter((item) => item !== interest)
        : [...state.interests, interest],
    })),
  setPace: (pace) => set({ pace }),
  setBudget: (budget) => set({ budget }),

  resolveDestination: async () => {
    const { destinationQuery } = get();
    if (!isValidDestination(destinationQuery)) {
      set({ error: 'Lütfen en az 2 karakter girin.' });
      return false;
    }

    set({ isResolvingDestination: true, error: null });
    const result = await geocodeDestination(destinationQuery);
    set({ isResolvingDestination: false });

    if (result.error) {
      set({ error: result.error });
      return false;
    }

    set({ coordinates: result.data, step: 2 });
    return true;
  },

  generatePlan: async () => {
    const { destinationQuery, coordinates, days, interests, pace, budget } = get();
    set({ isGenerating: true, error: null });

    const result = await generateTravelPlan({
      destinationQuery,
      coordinates,
      days,
      interests,
      pace,
      budget,
    });
    set({ isGenerating: false });

    if (result.error) {
      set({ error: result.error });
      return false;
    }

    set({ plan: result.data, step: 3 });
    return true;
  },

  reset: () => set({ ...initialState }),
}));
