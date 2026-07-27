import { Queue } from 'bullmq';
import Ioredis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

let connection = null;

function getConnection() {
  if (!connection) {
    connection = new Ioredis(REDIS_URL, {
      maxRetriesPerRequest: null,
      lazyConnect: true,
    });
  }
  return connection;
}

export async function addMessageJob(data) {
  const queue = new Queue('message-queue', { connection: getConnection() });
  return queue.add('send-message', data, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: 100,
    removeOnFail: 50,
  });
}

export async function addScrapingJob(data) {
  const queue = new Queue('scraping-queue', { connection: getConnection() });
  return queue.add('run-scraping', data, {
    attempts: 2,
    backoff: { type: 'fixed', delay: 10000 },
    removeOnComplete: 50,
  });
}

export async function addAIJob(data) {
  const queue = new Queue('ai-queue', { connection: getConnection() });
  return queue.add('process-ai', data, {
    attempts: 2,
    backoff: { type: 'fixed', delay: 3000 },
    removeOnComplete: 100,
  });
}

export async function addCampaignJob(data) {
  const queue = new Queue('campaign-queue', { connection: getConnection() });
  return queue.add('send-campaign', data, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: 10,
    removeOnFail: 5,
  });
}
