import { supabaseAdmin } from '../config/supabase.js';

export class ProspectRepository {
  async findAll(filters = {}) {
    let query = supabaseAdmin.from('prospects').select('*');
    if (filters.campaign_id) query = query.eq('campaign_id', filters.campaign_id);
    if (filters.status) query = query.eq('status', filters.status);
    if (filters.source) query = query.eq('source', filters.source);
    if (filters.search) {
      query = query.or(
        `name.ilike.%${filters.search}%,business_name.ilike.%${filters.search}%,phone.ilike.%${filters.search}%`
      );
    }
    query = query.order('created_at', { ascending: false });
    const { data, error } = await query;
    if (error) throw error;
    return data;
  }

  async findById(id) {
    const { data, error } = await supabaseAdmin
      .from('prospects')
      .select('*, messages(*)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  }

  async create(prospect) {
    const { data, error } = await supabaseAdmin
      .from('prospects')
      .insert(prospect)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async bulkCreate(prospects) {
    const { data, error } = await supabaseAdmin
      .from('prospects')
      .insert(prospects)
      .select();
    if (error) throw error;
    return data;
  }

  async update(id, updates) {
    const { data, error } = await supabaseAdmin
      .from('prospects')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async bulkUpdate(ids, updates) {
    const { data, error } = await supabaseAdmin
      .from('prospects')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .in('id', ids)
      .select();
    if (error) throw error;
    return data;
  }

  async delete(id) {
    const { error } = await supabaseAdmin
      .from('prospects')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return true;
  }
}
