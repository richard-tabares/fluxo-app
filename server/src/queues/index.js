import { Queue } from 'bullmq';
import Ioredis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

const connection = new Ioredis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

export const messageQueue = new Queue('message-queue', { connection });
export const scrapingQueue = new Queue('scraping-queue', { connection });
export const aiQueue = new Queue('ai-queue', { connection });

export async function addMessageJob(data) {
  return messageQueue.add('send-message', data, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: 100,
    removeOnFail: 50,
  });
}

export async function addScrapingJob(data) {
  return scrapingQueue.add('run-scraping', data, {
    attempts: 2,
    backoff: { type: 'fixed', delay: 10000 },
    removeOnComplete: 50,
  });
}

export async function addAIJob(data) {
  return aiQueue.add('process-ai', data, {
    attempts: 2,
    backoff: { type: 'fixed', delay: 3000 },
    removeOnComplete: 100,
  });
}
