import { supabaseAdmin } from '../config/supabase.js';

export class CampaignRepository {
  async findAll(filters = {}) {
    let query = supabaseAdmin.from('campaigns').select('*');
    if (filters.status) query = query.eq('status', filters.status);
    query = query.order('created_at', { ascending: false });
    const { data, error } = await query;
    if (error) throw error;
    return data;
  }

  async findById(id) {
    const { data, error } = await supabaseAdmin
      .from('campaigns')
      .select('*')
      .eq('id', id)
      .single();
    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data;
  }

  async create(campaign) {
    const { data, error } = await supabaseAdmin
      .from('campaigns')
      .insert(campaign)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async update(id, updates) {
    const { data, error } = await supabaseAdmin
      .from('campaigns')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data;
  }

  async delete(id) {
    const { data, error } = await supabaseAdmin
      .from('campaigns')
      .delete()
      .eq('id', id)
      .select();
    if (error) throw error;
    return data?.length > 0;
  }
}
