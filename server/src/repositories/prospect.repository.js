import { supabaseAdmin } from '../config/supabase.js';

export class ProspectRepository {
  async findAll(filters = {}) {
    const page = parseInt(filters.page, 10) || 1;
    const limit = parseInt(filters.limit, 10) || 50;
    const offset = (page - 1) * limit;

    let query = supabaseAdmin.from('prospects').select('*, campaigns(name)', { count: 'exact' });
    if (filters.campaign_id) query = query.eq('campaign_id', filters.campaign_id);
    if (filters.status) query = query.eq('status', filters.status);
    if (filters.source) query = query.eq('source', filters.source);
    if (filters.search) {
      query = query.or(
        `name.ilike.%${filters.search}%,business_name.ilike.%${filters.search}%,phone.ilike.%${filters.search}%`
      );
    }
    query = query.order('created_at', { ascending: false }).range(offset, offset + limit - 1);
    const { data, error, count } = await query;
    if (error) throw error;
    return {
      data,
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    };
  }

  async findById(id) {
    const { data, error } = await supabaseAdmin
      .from('prospects')
      .select('*, messages(count)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  }

  async findByIdWithMessages(id, limit = 50, offset = 0) {
    const { data, error } = await supabaseAdmin
      .from('prospects')
      .select(`*, messages(*)`)
      .eq('id', id)
      .single();

    if (error) throw error;

    if (data?.messages && data.messages.length > limit) {
      data.messages = data.messages
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, limit);
    }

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
    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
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
    const { data, error } = await supabaseAdmin
      .from('prospects')
      .delete()
      .eq('id', id)
      .select();
    if (error) throw error;
    return data?.length > 0;
  }

  async deleteByCampaign(campaignId) {
    const { data, error } = await supabaseAdmin
      .from('prospects')
      .delete()
      .eq('campaign_id', campaignId)
      .select();
    if (error) throw error;
    return data;
  }

  async findExistingPhonesInCampaign(campaignId, phones) {
    const validPhones = phones.filter(Boolean);
    if (validPhones.length === 0) return [];
    const { data, error } = await supabaseAdmin
      .from('prospects')
      .select('phone')
      .eq('campaign_id', campaignId)
      .in('phone', validPhones);
    if (error) throw error;
    return data.map(p => p.phone);
  }

  async getStatsByCampaign(campaignId) {
    const { data, error } = await supabaseAdmin
      .from('prospects')
      .select('status')
      .eq('campaign_id', campaignId);
    if (error) throw error;
    const byStatus = { new: 0, contacted: 0, responded: 0, qualified: 0, lost: 0 };
    data.forEach((p) => { if (byStatus[p.status] !== undefined) byStatus[p.status]++; });
    return { total: data.length, byStatus };
  }

  async getStatsByCampaigns(campaignIds) {
    if (campaignIds.length === 0) return {};
    const { data, error } = await supabaseAdmin
      .from('prospects')
      .select('campaign_id, status')
      .in('campaign_id', campaignIds);
    if (error) throw error;
    const empty = { total: 0, byStatus: { new: 0, contacted: 0, responded: 0, qualified: 0, lost: 0 } };
    const statsMap = {};
    campaignIds.forEach((id) => { statsMap[id] = { ...empty, byStatus: { ...empty.byStatus } }; });
    data.forEach((p) => {
      if (statsMap[p.campaign_id]) {
        statsMap[p.campaign_id].total++;
        if (statsMap[p.campaign_id].byStatus[p.status] !== undefined) {
          statsMap[p.campaign_id].byStatus[p.status]++;
        }
      }
    });
    return statsMap;
  }
}
