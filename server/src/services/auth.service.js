import { supabase, supabaseAdmin } from '../config/supabase.js';

export class AuthService {
  async register(email, password, name) {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) throw authError;

    if (authData.user) {
      const { error: profileError } = await supabaseAdmin
        .from('users')
        .insert({
          id: authData.user.id,
          email,
          name,
          role: 'admin',
        });

      if (profileError) throw profileError;
    }

    return authData;
  }

  async login(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return data;
  }

  async getProfile(userId) {
    const { data, error } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('id', userId);

    if (error) throw error;

    if (data && data.length > 0) return data[0];

    const { data: userData } = await supabase.auth.admin.getUserById(userId);
    if (userData?.user) {
      const profile = {
        id: userId,
        email: userData.user.email,
        name: userData.user.email?.split('@')[0] || 'Usuario',
        role: 'admin',
      };
      await supabaseAdmin.from('users').insert(profile);
      return profile;
    }

    return { id: userId, email: '', name: 'Usuario', role: 'admin' };
  }

  async createProfile(userId, email, name) {
    const { data, error } = await supabaseAdmin
      .from('users')
      .insert({ id: userId, email, name, role: 'admin' })
      .select()
      .single();

    if (error && error.code === '23505') {
      return { id: userId, email, name, role: 'admin' };
    }
    if (error) throw error;
    return data;
  }

  async logout() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }
}
