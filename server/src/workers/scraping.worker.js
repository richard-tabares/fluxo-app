import { Worker } from 'bullmq';
import Ioredis from 'ioredis';
import dotenv from 'dotenv';
import { ApifyIntegration } from '../integrations/apify.client.js';
import { CampaignRepository } from '../repositories/campaign.repository.js';
import { ProspectRepository } from '../repositories/prospect.repository.js';
import { CAMPAIGN_STATUS } from '../types/campaignStatus.js';

dotenv.config();

const connection = new Ioredis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

const campaignRepo = new CampaignRepository();
const prospectRepo = new ProspectRepository();

const worker = new Worker('scraping-queue', async (job) => {
  const { campaignId, apiKey, actor } = job.data;

  try {
    const campaign = await campaignRepo.findById(campaignId);
    if (!campaign) throw new Error('Campaña no encontrada');

    const apify = new ApifyIntegration(apiKey);
    const config = campaign.search_config || {};

    let prospects;
    if (actor === 'google_maps') {
      prospects = await apify.runGoogleMapsActor({
        searchStrings: config.searchStrings || [],
        maxResults: config.maxResults || 50,
        location: config.location,
      });
    } else if (actor === 'linkedin') {
      prospects = await apify.runLinkedInActor({
        searchStrings: config.searchStrings || [],
        maxResults: config.maxResults || 50,
        location: config.location,
      });
    } else {
      throw new Error(`Actor desconocido: ${actor}`);
    }

    const enriched = prospects.map(p => ({
      ...p,
      campaign_id: campaignId,
      status: 'new',
    }));

    const saved = await prospectRepo.bulkCreate(enriched);
    await campaignRepo.update(campaignId, { status: CAMPAIGN_STATUS.ACTIVE });

    return { count: saved.length, campaignId };
  } catch (error) {
    console.error(`[ScrapingWorker] Error:`, error.message);
    throw error;
  }
}, { connection, concurrency: 2 });

worker.on('completed', (job) => {
  console.log(`[ScrapingWorker] Job ${job.id} completed - ${job.returnvalue?.count} prospects`);
});

worker.on('failed', (job, err) => {
  console.error(`[ScrapingWorker] Job ${job.id} failed:`, err.message);
});

console.log('[ScrapingWorker] Started');
