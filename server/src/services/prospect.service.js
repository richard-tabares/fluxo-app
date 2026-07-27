import { supabaseAdmin } from '../config/supabase.js';
import { ProspectRepository } from '../repositories/prospect.repository.js';
import { PROSPECT_STATUS } from '../types/prospectStatus.js';
import { normalizePhone } from '../utils/phone.js';

const prospectRepo = new ProspectRepository();

export class ProspectService {
  async findAll(filters) {
    return prospectRepo.findAll(filters);
  }

  async findById(id) {
    const prospect = await prospectRepo.findById(id);
    if (!prospect) throw new Error('Prospecto no encontrado');
    return prospect;
  }

  async update(id, data) {
    const normalized = { ...data };
    if (normalized.phone) normalized.phone = normalizePhone(normalized.phone);
    const updated = await prospectRepo.update(id, normalized);
    if (!updated) throw new Error('Prospecto no encontrado');
    return updated;
  }

  async bulkUpdate(ids, data) {
    return prospectRepo.bulkUpdate(ids, data);
  }

  async updateStatus(id, status) {
    if (!Object.values(PROSPECT_STATUS).includes(status)) {
      throw new Error(`Estado inválido: ${status}`);
    }
    const updated = await prospectRepo.update(id, { status });
    if (!updated) throw new Error('Prospecto no encontrado');
    return updated;
  }

  async delete(id) {
    const result = await prospectRepo.delete(id);
    if (!result) throw new Error('Prospecto no encontrado');
    return result;
  }

  async create(data) {
    const normalized = { ...data };
    if (normalized.phone) normalized.phone = normalizePhone(normalized.phone);
    return prospectRepo.create(normalized);
  }

  async getStats() {
    const { data, error } = await supabaseAdmin
      .from('prospects')
      .select('status, source');

    if (error) throw error;

    const total = data.length;
    const byStatus = {};
    const bySource = {};

    for (const p of data) {
      byStatus[p.status] = (byStatus[p.status] || 0) + 1;
      bySource[p.source] = (bySource[p.source] || 0) + 1;
    }

    return {
      total,
      byStatus: {
        new: byStatus[PROSPECT_STATUS.NEW] || 0,
        contacted: byStatus[PROSPECT_STATUS.CONTACTED] || 0,
        responded: byStatus[PROSPECT_STATUS.RESPONDED] || 0,
        qualified: byStatus[PROSPECT_STATUS.QUALIFIED] || 0,
        lost: byStatus[PROSPECT_STATUS.LOST] || 0,
      },
      bySource,
    };
  }
}
