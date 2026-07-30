import { normalizePhone } from '../utils/phone.js';
import { ProspectRepository } from '../repositories/prospect.repository.js';
import { CampaignRepository } from '../repositories/campaign.repository.js';
import { CAMPAIGN_STATUS } from '../types/campaignStatus.js';

const prospectRepo = new ProspectRepository();
const campaignRepo = new CampaignRepository();

export class ImportService {
  async importFromGoogleMaps(campaignId, items) {
    const prospects = items
      .filter(item => normalizePhone(item.phone) || item.website || item.site)
      .map(item => ({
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

    const phones = prospects.map(p => p.phone).filter(Boolean);
    const existingPhones = phones.length > 0
      ? await prospectRepo.findExistingPhonesInCampaign(campaignId, phones)
      : [];

    const existingSet = new Set(existingPhones);
    const filtered = prospects.filter(p => !p.phone || !existingSet.has(p.phone));

    if (filtered.length === 0) {
      const skippedNoContact = items.length - prospects.length;
      const skippedDuplicates = prospects.length;
      await campaignRepo.update(campaignId, { status: CAMPAIGN_STATUS.ACTIVE });
      return { count: 0, skipped: { noContact: skippedNoContact, duplicates: skippedDuplicates } };
    }

    const saved = await prospectRepo.bulkCreate(filtered);
    await campaignRepo.update(campaignId, { status: CAMPAIGN_STATUS.ACTIVE });

    return {
      count: saved.length,
      skipped: {
        noContact: items.length - prospects.length,
        duplicates: prospects.length - filtered.length,
      },
    };
  }
}
