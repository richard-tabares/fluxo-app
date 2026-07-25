import { CampaignRepository } from '../repositories/campaign.repository.js';
import { CAMPAIGN_STATUS } from '../types/campaignStatus.js';

const campaignRepo = new CampaignRepository();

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
    await this.findById(id);
    return campaignRepo.update(id, data);
  }

  async delete(id) {
    await this.findById(id);
    return campaignRepo.delete(id);
  }

  async updateStatus(id, status) {
    await this.findById(id);
    return campaignRepo.update(id, { status });
  }
}
