import { supabaseAdmin } from '../config/supabase.js';

export class SettingsRepository {
  async get() {
    const { data, error } = await supabaseAdmin
      .from('settings')
      .select('*')
      .single();
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  async upsert(settings) {
    const existing = await this.get();
    if (existing) {
      const { data, error } = await supabaseAdmin
        .from('settings')
        .update({ ...settings, updated_at: new Date().toISOString() })
        .eq('id', existing.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    }
    const { data, error } = await supabaseAdmin
      .from('settings')
      .insert(settings)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
}
