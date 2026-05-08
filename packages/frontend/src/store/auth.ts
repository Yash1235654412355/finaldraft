import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/types';

interface AuthState {
  initialized: boolean;
  loading: boolean;
  user: Awaited<ReturnType<typeof supabase.auth.getUser>>['data']['user'] | null;
  session: Awaited<ReturnType<typeof supabase.auth.getSession>>['data']['session'] | null;
  profile: Profile | null;
  bootstrap: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (payload: { email: string; password: string; fullName: string; username: string }) => Promise<void>;
  signOut: () => Promise<void>;
  syncProfile: (profile: Profile | null) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  initialized: false,
  loading: false,
  user: null,
  session: null,
  profile: null,
  bootstrap: async () => {
    set({ loading: true });
    const [{ data: sessionData }, { data: userData }] = await Promise.all([supabase.auth.getSession(), supabase.auth.getUser()]);
    const session = sessionData.session;
    const user = userData.user;

    if (user) {
      const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
      set({ user, session, profile: profile || null, initialized: true, loading: false });
    } else {
      set({ user: null, session: null, profile: null, initialized: true, loading: false });
    }

    supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      const nextUser = nextSession?.user || null;
      if (nextUser) {
        const { data: profile } = await supabase.from('profiles').select('*').eq('id', nextUser.id).maybeSingle();
        set({ user: nextUser, session: nextSession, profile: profile || null, initialized: true, loading: false });
      } else {
        set({ user: null, session: null, profile: null, initialized: true, loading: false });
      }
    });
  },
  signIn: async (email, password) => {
    set({ loading: true });
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      set({ loading: false });
      throw error;
    }
    set({ loading: false });
  },
  signUp: async ({ email, password, fullName, username }) => {
    set({ loading: true });
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          username
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`
      }
    });
    set({ loading: false });
    if (error) throw error;
  },
  signOut: async () => {
    await supabase.auth.signOut();
    set({ user: null, session: null, profile: null });
  },
  syncProfile: (profile) => set({ profile })
}));
