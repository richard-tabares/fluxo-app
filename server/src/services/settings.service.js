import dotenv from 'dotenv';
import { SettingsRepository } from '../repositories/settings.repository.js';

dotenv.config();

const settingsRepo = new SettingsRepository();

export class SettingsService {
  async get() {
    let settings = await settingsRepo.get();
    if (!settings) {
      settings = {
        apify_api_key: process.env.APIFY_API_KEY || '',
        openai_api_key: process.env.OPENAI_API_KEY || '',
        admin_phone: '',
      };
    }
    return this.sanitize(settings);
  }

  async update(updates) {
    const sanitized = {};
    if (updates.apify_api_key) sanitized.apify_api_key = updates.apify_api_key;
    if (updates.openai_api_key) sanitized.openai_api_key = updates.openai_api_key;
    if (updates.admin_phone !== undefined) sanitized.admin_phone = updates.admin_phone;

    const settings = await settingsRepo.upsert(sanitized);
    return this.sanitize(settings);
  }

  sanitize(settings) {
    return {
      ...settings,
      apify_api_key: settings.apify_api_key ? '••••' + settings.apify_api_key.slice(-4) : '',
      openai_api_key: settings.openai_api_key ? '••••' + settings.openai_api_key.slice(-4) : '',
      admin_phone: settings.admin_phone || '',
    };
  }

  getRawKeys() {
    return settingsRepo.get();
  }
}
