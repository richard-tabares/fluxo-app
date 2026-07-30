import { Worker } from 'bullmq';
import Ioredis from 'ioredis';
import dotenv from 'dotenv';
import { MessageRepository } from '../repositories/message.repository.js';
import { ProspectRepository } from '../repositories/prospect.repository.js';
import { whatsappSessionService } from '../services/whatsapp.session.service.js';
import { PROSPECT_STATUS } from '../types/prospectStatus.js';
import { MESSAGE_STATUS } from '../types/messageDirection.js';

dotenv.config();

const connection = new Ioredis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

const messageRepo = new MessageRepository();
const prospectRepo = new ProspectRepository();

async function fetchImageBuffer(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Error fetching image: ${response.statusText}`);
  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

const worker = new Worker('message-queue', async (job) => {
  const { prospectId, content, images = [] } = job.data;

  try {
    const prospect = await prospectRepo.findById(prospectId);

    if (!prospect?.phone) {
      throw new Error('Prospecto sin teléfono');
    }

    if (prospect.status !== 'new') {
      console.log(`[MessageWorker] Saltando prospecto ${prospectId}: estado actual es "${prospect.status}", no "new"`);
      return { skipped: true, prospectId, reason: `status is ${prospect.status}` };
    }

    const sessionId = whatsappSessionService.getFirstActiveSessionId();
    if (!sessionId) {
      throw new Error('No hay sesión de WhatsApp activa');
    }

    const message = await messageRepo.create({
      prospect_id: prospectId,
      campaign_id: prospect.campaign_id,
      direction: 'outbound',
      content,
      images,
      status: MESSAGE_STATUS.PENDING,
      ai_generated: true,
    });

    let imageBuffers = [];
    if (images.length > 0) {
      imageBuffers = await Promise.all(images.map(url => fetchImageBuffer(url)));
    }

    const result = await whatsappSessionService.sendMessage(prospect.phone, content, sessionId, imageBuffers);
    const waMessageId = result?.waMessageId || result?.key?.id;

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
