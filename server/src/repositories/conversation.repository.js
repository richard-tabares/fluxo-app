import { supabaseAdmin } from '../config/supabase.js';

export class ConversationRepository {
  async findByProspectId(prospectId) {
    const { data, error } = await supabaseAdmin
      .from('conversations')
      .select('*')
      .eq('prospect_id', prospectId)
      .single();
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  async create(conversation) {
    const { data, error } = await supabaseAdmin
      .from('conversations')
      .insert(conversation)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async update(id, updates) {
    const { data, error } = await supabaseAdmin
      .from('conversations')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
}
