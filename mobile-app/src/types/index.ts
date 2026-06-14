export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type Pace = 'relaxed' | 'balanced' | 'packed';
export type Budget = 'low' | 'medium' | 'high';

export const INTEREST_OPTIONS = [
  'Tarih & Kültür',
  'Doğa & Macera',
  'Gastronomi',
  'Sanat & Müze',
  'Gece Hayatı',
  'Alışveriş',
  'Plaj & Deniz',
  'Aile Dostu',
] as const;

export type Interest = (typeof INTEREST_OPTIONS)[number];

export type TripPreferences = {
  destinationQuery: string;
  coordinates: Coordinates | null;
  days: number;
  interests: Interest[];
  pace: Pace;
  budget: Budget;
};

export type ItineraryActivity = {
  id: string;
  time: string;
  title: string;
  description: string;
  category: Interest | 'Genel';
};

export type ItineraryDay = {
  day: number;
  title: string;
  activities: ItineraryActivity[];
};

export type TravelPlan = {
  id: string;
  destination: string;
  coordinates: Coordinates;
  summary: string;
  days: ItineraryDay[];
  createdAt: string;
};

export type Trip = {
  id: string;
  title: string;
  plan: TravelPlan;
  createdAt: string;
};

export type ChatRole = 'user' | 'assistant';

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
};

export type UserProfile = {
  id: string;
  fullName: string;
  email: string | null;
  isGuest: boolean;
};
