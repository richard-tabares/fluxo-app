import { supabaseAdmin } from '../config/supabase.js';

export class MessageRepository {
  async findAll(filters = {}) {
    let query = supabaseAdmin.from('messages').select('*');
    if (filters.prospect_id) query = query.eq('prospect_id', filters.prospect_id);
    if (filters.campaign_id) query = query.eq('campaign_id', filters.campaign_id);
    if (filters.status) query = query.eq('status', filters.status);
    query = query.order('created_at', { ascending: false });
    const { data, error } = await query;
    if (error) throw error;
    return data;
  }

  async findById(id) {
    const { data, error } = await supabaseAdmin
      .from('messages')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  }

  async create(message) {
    const { data, error } = await supabaseAdmin
      .from('messages')
      .insert(message)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async updateStatus(id, status, waMessageId) {
    const updates = { status };
    if (waMessageId) updates.wa_message_id = waMessageId;
    if (status === 'sent') updates.sent_at = new Date().toISOString();
    if (status === 'delivered') updates.delivered_at = new Date().toISOString();

    const { data, error } = await supabaseAdmin
      .from('messages')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async getConversation(prospectId) {
    const { data, error } = await supabaseAdmin
      .from('messages')
      .select('*')
      .eq('prospect_id', prospectId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data;
  }

  async getProspectsWithMessages() {
    const { data: msgProspectIds, error: msgError } = await supabaseAdmin
      .from('messages')
      .select('prospect_id');

    if (msgError) throw msgError;

    const uniqueIds = [...new Set(msgProspectIds.map(m => m.prospect_id))];
    if (uniqueIds.length === 0) return [];

    const { data, error } = await supabaseAdmin
      .from('prospects')
      .select('*, campaigns(name)')
      .in('id', uniqueIds)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async delete(id) {
    const { error } = await supabaseAdmin
      .from('messages')
      .delete()
      .eq('id', id);
    if (error) throw error;
  }

  async countByCampaignSince(campaignId, since) {
    const { count, error } = await supabaseAdmin
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .eq('campaign_id', campaignId)
      .eq('direction', 'outbound')
      .gte('created_at', since);
    if (error) throw error;
    return count || 0;
  }
}
