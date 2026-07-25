import { Worker } from 'bullmq';
import Ioredis from 'ioredis';
import dotenv from 'dotenv';
import { OpenAIIntegration } from '../integrations/openai.client.js';
import { ProspectRepository } from '../repositories/prospect.repository.js';
import { ConversationRepository } from '../repositories/conversation.repository.js';

dotenv.config();

const connection = new Ioredis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

const prospectRepo = new ProspectRepository();
const conversationRepo = new ConversationRepository();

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

      return analysis;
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
