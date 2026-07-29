import { CampaignRepository } from '../repositories/campaign.repository.js';
import { ProspectRepository } from '../repositories/prospect.repository.js';
import { CAMPAIGN_STATUS } from '../types/campaignStatus.js';

const campaignRepo = new CampaignRepository();
const prospectRepo = new ProspectRepository();

export class CampaignService {
  async findAll(filters) {
    return campaignRepo.findAll(filters);
  }

  async findById(id) {
    const campaign = await campaignRepo.findById(id);
    if (!campaign) throw new Error('Campaña no encontrada');
    return campaign;
  }

  async create(data) {
    const campaign = {
      ...data,
      status: CAMPAIGN_STATUS.DRAFT,
    };
    return campaignRepo.create(campaign);
  }

  async update(id, data) {
    const updated = await campaignRepo.update(id, data);
    if (!updated) throw new Error('Campaña no encontrada');
    return updated;
  }

  async delete(id) {
    await prospectRepo.deleteByCampaign(id);
    const result = await campaignRepo.delete(id);
    if (!result) throw new Error('Campaña no encontrada');
    return result;
  }

  async updateStatus(id, status) {
    const updated = await campaignRepo.update(id, { status });
    if (!updated) throw new Error('Campaña no encontrada');
    return updated;
  }
}
