import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { UserProfile } from '@/types';

const GUEST_STORAGE_KEY = '@travel-app/guest-profile';

type AuthState = {
  profile: UserProfile | null;
  isInitializing: boolean;
  isSubmitting: boolean;
  error: string | null;
  initialize: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<boolean>;
  signUpWithEmail: (email: string, password: string, fullName: string) => Promise<boolean>;
  continueAsGuest: () => Promise<void>;
  signOut: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  profile: null,
  isInitializing: true,
  isSubmitting: false,
  error: null,

  initialize: async () => {
    if (!isSupabaseConfigured || !supabase) {
      try {
        const stored = await AsyncStorage.getItem(GUEST_STORAGE_KEY);
        if (stored) {
          set({ profile: JSON.parse(stored) as UserProfile });
        }
      } catch {
        // Corrupted local profile is non-fatal; user can continue as guest again.
      } finally {
        set({ isInitializing: false });
      }
      return;
    }

    try {
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;
      if (user) {
        set({
          profile: {
            id: user.id,
            fullName: (user.user_metadata?.full_name as string) ?? user.email ?? 'Gezgin',
            email: user.email ?? null,
            isGuest: false,
          },
        });
      }
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Oturum kontrol edilemedi.' });
    } finally {
      set({ isInitializing: false });
    }
  },

  signInWithEmail: async (email, password) => {
    if (!isSupabaseConfigured || !supabase) {
      set({ error: 'Supabase yapılandırılmadı. Lütfen misafir olarak devam edin.' });
      return false;
    }

    set({ isSubmitting: true, error: null });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        set({ error: error.message });
        return false;
      }
      const user = data.user;
      set({
        profile: {
          id: user.id,
          fullName: (user.user_metadata?.full_name as string) ?? email,
          email: user.email ?? email,
          isGuest: false,
        },
      });
      return true;
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Giriş yapılamadı.' });
      return false;
    } finally {
      set({ isSubmitting: false });
    }
  },

  signUpWithEmail: async (email, password, fullName) => {
    if (!isSupabaseConfigured || !supabase) {
      set({ error: 'Supabase yapılandırılmadı. Lütfen misafir olarak devam edin.' });
      return false;
    }

    set({ isSubmitting: true, error: null });
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      if (error) {
        set({ error: error.message });
        return false;
      }
      const user = data.user;
      if (user) {
        set({ profile: { id: user.id, fullName, email: user.email ?? email, isGuest: false } });
      }
      return true;
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Kayıt oluşturulamadı.' });
      return false;
    } finally {
      set({ isSubmitting: false });
    }
  },

  continueAsGuest: async () => {
    const profile: UserProfile = { id: 'guest', fullName: 'Misafir Gezgin', email: null, isGuest: true };
    try {
      await AsyncStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Persisting the guest flag is best-effort; proceed regardless.
    }
    set({ profile, error: null });
  },

  signOut: async () => {
    const { profile } = get();
    if (profile?.isGuest) {
      try {
        await AsyncStorage.removeItem(GUEST_STORAGE_KEY);
      } catch {
        // Ignore - falling back to clearing in-memory state below.
      }
    } else if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        // Ignore - clear local state regardless so the user isn't stuck.
      }
    }
    set({ profile: null, error: null });
  },
}));
