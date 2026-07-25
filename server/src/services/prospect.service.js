import { ProspectRepository } from '../repositories/prospect.repository.js';
import { PROSPECT_STATUS } from '../types/prospectStatus.js';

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
    await this.findById(id);
    return prospectRepo.update(id, data);
  }

  async bulkUpdate(ids, data) {
    return prospectRepo.bulkUpdate(ids, data);
  }

  async updateStatus(id, status) {
    if (!Object.values(PROSPECT_STATUS).includes(status)) {
      throw new Error(`Estado inválido: ${status}`);
    }
    await this.findById(id);
    return prospectRepo.update(id, { status });
  }

  async delete(id) {
    await this.findById(id);
    return prospectRepo.delete(id);
  }

  async getStats() {
    const prospects = await prospectRepo.findAll();
    return {
      total: prospects.length,
      byStatus: {
        new: prospects.filter(p => p.status === PROSPECT_STATUS.NEW).length,
        contacted: prospects.filter(p => p.status === PROSPECT_STATUS.CONTACTED).length,
        responded: prospects.filter(p => p.status === PROSPECT_STATUS.RESPONDED).length,
        qualified: prospects.filter(p => p.status === PROSPECT_STATUS.QUALIFIED).length,
        lost: prospects.filter(p => p.status === PROSPECT_STATUS.LOST).length,
      },
      bySource: prospects.reduce((acc, p) => {
        acc[p.source] = (acc[p.source] || 0) + 1;
        return acc;
      }, {}),
    };
  }
}
