import { normalizePhone } from '../utils/phone.js';
import { ProspectRepository } from '../repositories/prospect.repository.js';
import { CampaignRepository } from '../repositories/campaign.repository.js';
import { CAMPAIGN_STATUS } from '../types/campaignStatus.js';

const prospectRepo = new ProspectRepository();
const campaignRepo = new CampaignRepository();

export class ImportService {
  async importFromGoogleMaps(campaignId, items) {
    const prospects = items.map(item => ({
      name: null,
      phone: normalizePhone(item.phone),
      email: item.email || null,
      business_name: item.title || item.name,
      address: [item.street, item.city, item.state].filter(Boolean).join(', ') || null,
      website: item.website || item.site || null,
      source_url: item.url || item.link || null,
      tags: Array.isArray(item.categories) ? item.categories : null,
      score: item.totalScore != null ? Math.round(item.totalScore) : (item.rating != null ? Math.round(item.rating) : null),
      scraped_data: item,
      source: 'apify_import',
      status: 'new',
      campaign_id: campaignId,
    }));

    const saved = await prospectRepo.bulkCreate(prospects);
    await campaignRepo.update(campaignId, { status: CAMPAIGN_STATUS.ACTIVE });

    return { count: saved.length };
  }
}
