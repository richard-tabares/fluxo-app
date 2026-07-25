import { WhatsAppClient } from '../integrations/whatsapp.client.js';
import { MessageService } from '../services/message.service.js';
import { SettingsRepository } from '../repositories/settings.repository.js';

const messageService = new MessageService();
const settingsRepo = new SettingsRepository();

export class WebhookController {
  async verify(req, res) {
    try {
      const { 'hub.mode': mode, 'hub.verify_token': token, 'hub.challenge': challenge } = req.query;
      const settings = await settingsRepo.get();
      const waClient = new WhatsAppClient(settings.whatsapp_phone_id, settings.whatsapp_token);
      const result = waClient.verifyWebhook(mode, token, challenge);
      res.send(result);
    } catch (error) {
      res.status(403).send('Error de verificación');
    }
  }

  async handleIncoming(req, res) {
    try {
      const settings = await settingsRepo.get();
      const waClient = new WhatsAppClient(settings.whatsapp_phone_id, settings.whatsapp_token);

      const parsed = waClient.parseWebhookPayload(req.body);
      if (!parsed) {
        return res.sendStatus(200);
      }

      for (const payload of parsed) {
        if (payload.content) {
          await messageService.handleIncomingMessage(payload, waClient);
        } else if (payload.status) {
          await messageService.handleStatusUpdate(payload);
        }
      }

      res.sendStatus(200);
    } catch (error) {
      console.error('Webhook error:', error);
      res.sendStatus(200);
    }
  }
}
