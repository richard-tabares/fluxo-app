import { ApifyIntegration } from '../integrations/apify.client.js';
import { ProspectRepository } from '../repositories/prospect.repository.js';
import { CampaignRepository } from '../repositories/campaign.repository.js';
import { CAMPAIGN_STATUS } from '../types/campaignStatus.js';

const prospectRepo = new ProspectRepository();
const campaignRepo = new CampaignRepository();

export class ScrapingService {
  async runGoogleMapsSearch(campaignId, apiKey) {
    const campaign = await campaignRepo.findById(campaignId);
    if (!campaign) throw new Error('Campaña no encontrada');

    const apify = new ApifyIntegration(apiKey);
    const config = campaign.search_config || {};

    const prospects = await apify.runGoogleMapsActor({
      searchStrings: config.searchStrings || [],
      maxResults: config.maxResults || 50,
      location: config.location,
    });

    const enriched = prospects.map(p => ({
      ...p,
      campaign_id: campaignId,
      status: 'new',
    }));

    const saved = await prospectRepo.bulkCreate(enriched);

    await campaignRepo.update(campaignId, { status: CAMPAIGN_STATUS.ACTIVE });

    return { count: saved.length, prospects: saved };
  }

  async runLinkedInSearch(campaignId, apiKey) {
    const campaign = await campaignRepo.findById(campaignId);
    if (!campaign) throw new Error('Campaña no encontrada');

    const apify = new ApifyIntegration(apiKey);
    const config = campaign.search_config || {};

    const prospects = await apify.runLinkedInActor({
      searchStrings: config.searchStrings || [],
      maxResults: config.maxResults || 50,
      location: config.location,
    });

    const enriched = prospects.map(p => ({
      ...p,
      campaign_id: campaignId,
      status: 'new',
    }));

    const saved = await prospectRepo.bulkCreate(enriched);
    await campaignRepo.update(campaignId, { status: CAMPAIGN_STATUS.ACTIVE });

    return { count: saved.length, prospects: saved };
  }
}
