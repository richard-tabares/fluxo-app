import { WhatsAppClient } from '../integrations/whatsapp.client.js';
import { MessageService } from '../services/message.service.js';
import { SettingsRepository } from '../repositories/settings.repository.js';

const messageService = new MessageService();
const settingsRepo = new SettingsRepository();

export class WhatsAppController {
  async sendMessage(req, res, next) {
    try {
      const { to, body } = req.body;
      const settings = await settingsRepo.get();
      const waClient = new WhatsAppClient(settings.whatsapp_phone_id, settings.whatsapp_token);
      const result = await waClient.sendMessage(to, body);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async sendTemplate(req, res, next) {
    try {
      const { to, templateName, language, components } = req.body;
      const settings = await settingsRepo.get();
      const waClient = new WhatsAppClient(settings.whatsapp_phone_id, settings.whatsapp_token);
      const result = await waClient.sendTemplate(to, templateName, language, components);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getTemplates(req, res, next) {
    try {
      const settings = await settingsRepo.get();
      const waClient = new WhatsAppClient(settings.whatsapp_phone_id, settings.whatsapp_token);
      const templates = await waClient.getTemplates();
      res.json(templates);
    } catch (error) {
      next(error);
    }
  }
}
