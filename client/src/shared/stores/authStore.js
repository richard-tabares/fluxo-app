import { create } from 'zustand';
import { supabase } from '../services/supabase';
import api from '../services/api';

export const useAuthStore = create((set, get) => ({
  user: null,
  profile: null,
  loading: true,

  initialize: () => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        set({ user: session.user });
        get().fetchProfile(session.user.id);
      }
      set({ loading: false });
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        set({ user: session.user });
        await get().fetchProfile(session.user.id);
      } else {
        set({ user: null, profile: null });
      }
    });

    return () => subscription?.unsubscribe();
  },

  fetchProfile: async (userId) => {
    try {
      const { data } = await api.get('/auth/me');
      set({ profile: data });
    } catch {
      set({ profile: null });
    }
  },

  login: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  register: async (email, password, name) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    if (data.user) {
      await api.post('/auth/profile', { userId: data.user.id, email, name }).catch(() => {});
    }
    return data;
  },

  logout: async () => {
    await supabase.auth.signOut();
  },
}));
