import { Worker } from 'bullmq';
import Ioredis from 'ioredis';
import dotenv from 'dotenv';
import { CampaignRepository } from '../repositories/campaign.repository.js';
import { ProspectRepository } from '../repositories/prospect.repository.js';
import { MessageRepository } from '../repositories/message.repository.js';
import { addMessageJob } from '../queues/index.js';

dotenv.config();

const connection = new Ioredis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

const campaignRepo = new CampaignRepository();
const prospectRepo = new ProspectRepository();
const messageRepo = new MessageRepository();

const DEFAULT_CONFIG = {
  dailyLimit: 100,
  delayMinMinutes: 3,
  delayMaxMinutes: 6,
  delayBetweenSameLead: 60000,
  aiAutoStatusChange: true,
};

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const worker = new Worker('campaign-queue', async (job) => {
  const { campaignId } = job.data;

  try {
    const campaign = await campaignRepo.findById(campaignId);
    if (!campaign) throw new Error('Campaña no encontrada');

    const config = { ...DEFAULT_CONFIG, ...(campaign.message_config || {}) };
    const template = campaign.message_template;
    if (!template) throw new Error('La campaña no tiene template de mensaje');

    const result = await prospectRepo.findAll({ campaign_id: campaignId, status: 'new' });
    const prospects = result.data;
    if (!prospects || !prospects.length) {
      console.log(`[CampaignWorker] No hay prospects nuevos para campaña "${campaign.name}"`);
      return { sent: 0, total: 0, campaignId };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayCount = await messageRepo.countByCampaignSince(campaignId, today.toISOString());

    const available = config.dailyLimit - todayCount;
    if (available <= 0) {
      console.log(`[CampaignWorker] Límite diario alcanzado para campaña "${campaign.name}" (${todayCount}/${config.dailyLimit})`);
      return { sent: 0, total: prospects.length, campaignId, dailyLimitReached: true };
    }

    const toSend = prospects.slice(0, available);
    let sent = 0;

    for (const prospect of toSend) {
      const content = template.replace(/\{\{name\}\}/g, prospect.name || '')
        .replace(/\{\{business_name\}\}/g, prospect.business_name || '')
        .replace(/\{\{location\}\}/g, prospect.address || '');

      await addMessageJob({ prospectId: prospect.id, content });
      sent++;

      console.log(`[CampaignWorker] Encolado mensaje para ${prospect.name} (${sent}/${toSend.length})`);

      if (sent < toSend.length) {
        const minMs = (config.delayMinMinutes || 3) * 60 * 1000;
        const maxMs = (config.delayMaxMinutes || 6) * 60 * 1000;
        await delay(Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs);
      }
    }

    console.log(`[CampaignWorker] Envío completado: ${sent}/${prospects.length} mensajes encolados para campaña "${campaign.name}"`);
    return { sent, total: prospects.length, campaignId, dailyLimitReached: sent < prospects.length };
  } catch (error) {
    console.error(`[CampaignWorker] Error:`, error.message);
    throw error;
  }
}, { connection, concurrency: 3 });

worker.on('completed', (job) => {
  console.log(`[CampaignWorker] Job ${job.id} completed`);
});

worker.on('failed', (job, err) => {
  console.error(`[CampaignWorker] Job ${job.id} failed:`, err.message);
});

console.log('[CampaignWorker] Started');
