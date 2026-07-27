import { Worker } from 'bullmq';
import Ioredis from 'ioredis';
import dotenv from 'dotenv';
import { OpenAIIntegration } from '../integrations/openai.client.js';
import { ProspectRepository } from '../repositories/prospect.repository.js';
import { ConversationRepository } from '../repositories/conversation.repository.js';
import { SettingsRepository } from '../repositories/settings.repository.js';
import { whatsappSessionService } from '../services/whatsapp.session.service.js';
import { PROSPECT_STATUS } from '../types/prospectStatus.js';

dotenv.config();

const connection = new Ioredis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

const prospectRepo = new ProspectRepository();
const conversationRepo = new ConversationRepository();
const settingsRepo = new SettingsRepository();

const INTENT_TO_STATUS = {
  interested: PROSPECT_STATUS.QUALIFIED,
  more_info: PROSPECT_STATUS.QUALIFIED,
  not_interested: PROSPECT_STATUS.LOST,
  unreachable: PROSPECT_STATUS.LOST,
};

async function notifyAdmin(prospect, messageContent) {
  try {
    const settings = await settingsRepo.get();
    if (!settings?.admin_phone) {
      console.log('[AIWorker] Admin notification skipped: admin_phone not configured');
      return;
    }

    const sessionId = whatsappSessionService.getFirstActiveSessionId();
    if (!sessionId) {
      console.log('[AIWorker] Admin notification skipped: no active WhatsApp session');
      return;
    }

    const text = `🔔 Prospecto interesado\nNombre: ${prospect.name || '—'}\nNegocio: ${prospect.business_name || '—'}\nTeléfono: ${prospect.phone || '—'}\nMensaje: "${messageContent}"`;

    await whatsappSessionService.sendMessage(settings.admin_phone, text, sessionId);
    console.log(`[AIWorker] Admin notified about prospect ${prospect.id}`);
  } catch (err) {
    console.error(`[AIWorker] Error notifying admin:`, err.message);
  }
}

const worker = new Worker('ai-queue', async (job) => {
  const { type, data } = job.data;

  const ai = new OpenAIIntegration();

  try {
    if (type === 'analyze-response') {
      const { prospectId, messageContent } = data;
      const analysis = await ai.analyzeResponse(messageContent);

      const existing = await conversationRepo.findByProspectId(prospectId);
      if (existing) {
        await conversationRepo.update(existing.id, {
          summary: analysis.summary,
          sentiment: analysis.sentiment,
          intent: analysis.intent,
          ai_analysis: analysis,
        });
      } else {
        await conversationRepo.create({
          prospect_id: prospectId,
          summary: analysis.summary,
          sentiment: analysis.sentiment,
          intent: analysis.intent,
          ai_analysis: analysis,
        });
      }

      const newStatus = INTENT_TO_STATUS[analysis.intent] || PROSPECT_STATUS.RESPONDED;
      await prospectRepo.update(prospectId, { status: newStatus });

      if (analysis.intent === 'interested' || analysis.intent === 'more_info') {
        const prospect = await prospectRepo.findById(prospectId);
        if (prospect) {
          notifyAdmin(prospect, messageContent);
        }
      }

      return { ...analysis, newStatus };
    }

    if (type === 'generate-message') {
      const { prospectId, template, tone } = data;
      const prospect = await prospectRepo.findById(prospectId);
      const message = await ai.generateMessage(prospect, template, tone);
      return { prospectId, message };
    }

    return null;
  } catch (error) {
    console.error(`[AIWorker] Error:`, error.message);
    throw error;
  }
}, { connection, concurrency: 3 });

worker.on('completed', (job) => {
  console.log(`[AIWorker] Job ${job.id} completed`);
});

worker.on('failed', (job, err) => {
  console.error(`[AIWorker] Job ${job.id} failed:`, err.message);
});

console.log('[AIWorker] Started');
