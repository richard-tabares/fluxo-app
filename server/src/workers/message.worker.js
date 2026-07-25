import { Worker } from 'bullmq';
import Ioredis from 'ioredis';
import dotenv from 'dotenv';
import { WhatsAppClient } from '../integrations/whatsapp.client.js';
import { SettingsRepository } from '../repositories/settings.repository.js';
import { MessageRepository } from '../repositories/message.repository.js';
import { ProspectRepository } from '../repositories/prospect.repository.js';
import { PROSPECT_STATUS } from '../types/prospectStatus.js';
import { MESSAGE_STATUS } from '../types/messageDirection.js';

dotenv.config();

const connection = new Ioredis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

const settingsRepo = new SettingsRepository();
const messageRepo = new MessageRepository();
const prospectRepo = new ProspectRepository();

const worker = new Worker('message-queue', async (job) => {
  const { prospectId, content } = job.data;

  try {
    const settings = await settingsRepo.get();
    const waClient = new WhatsAppClient(settings.whatsapp_phone_id, settings.whatsapp_token);
    const prospect = await prospectRepo.findById(prospectId);

    if (!prospect?.phone) {
      throw new Error('Prospecto sin teléfono');
    }

    if (prospect.status !== 'new') {
      console.log(`[MessageWorker] Saltando prospecto ${prospectId}: estado actual es "${prospect.status}", no "new"`);
      return { skipped: true, prospectId, reason: `status is ${prospect.status}` };
    }

    const message = await messageRepo.create({
      prospect_id: prospectId,
      campaign_id: prospect.campaign_id,
      direction: 'outbound',
      content,
      status: MESSAGE_STATUS.PENDING,
      ai_generated: true,
    });

    const result = await waClient.sendMessage(prospect.phone, content);
    const waMessageId = result?.messages?.[0]?.id;

    await messageRepo.updateStatus(message.id, MESSAGE_STATUS.SENT, waMessageId);
    await prospectRepo.update(prospectId, {
      status: PROSPECT_STATUS.CONTACTED,
      last_contacted_at: new Date().toISOString(),
    });

    return { success: true, prospectId, waMessageId };
  } catch (error) {
    console.error(`[MessageWorker] Error sending to ${prospectId}:`, error.message);
    throw error;
  }
}, { connection, concurrency: 5 });

worker.on('completed', (job) => {
  console.log(`[MessageWorker] Job ${job.id} completed`);
});

worker.on('failed', (job, err) => {
  console.error(`[MessageWorker] Job ${job.id} failed:`, err.message);
});

console.log('[MessageWorker] Started');
