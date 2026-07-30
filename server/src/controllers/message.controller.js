import { MessageService } from '../services/message.service.js';
import { MessageRepository } from '../repositories/message.repository.js';
import { StorageService } from '../services/storage.service.js';
import { whatsappSessionService } from '../services/whatsapp.session.service.js';
import { addMessageJob } from '../queues/index.js';

const messageService = new MessageService();
const messageRepo = new MessageRepository();
const storageService = new StorageService();

export class MessageController {
  async send(req, res, next) {
    try {
      const { prospect_id, content, ai_generated, images } = req.body;
      const sessionId = whatsappSessionService.getSessionByUser(req.user?.id);

      if (!sessionId) {
        return res.status(400).json({ message: 'WhatsApp no conectado. Escanea el código QR primero.' });
      }

      const status = whatsappSessionService.getStatus(sessionId);
      if (!status?.connected) {
        return res.status(400).json({ message: 'WhatsApp no conectado. Escanea el código QR primero.' });
      }

      const result = await messageService.sendMessage(prospect_id, content, sessionId, ai_generated, images || []);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async sendBulk(req, res, next) {
    try {
      const { prospectIds, content } = req.body;

      res.json({ queued: prospectIds.length, message: 'Procesando envío masivo...' });

      for (const prospectId of prospectIds) {
        try {
          await addMessageJob({ prospectId, content });
        } catch (error) {
          console.error(`[sendBulk] Error queueing ${prospectId}:`, error.message);
        }
      }
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const message = await messageRepo.findById(req.params.id);
      if (!message) return res.status(404).json({ message: 'Mensaje no encontrado' });

      const images = message.images || [];
      for (const url of images) {
        try { await storageService.deleteImage(url); } catch (e) { /* ignorar fallo de storage */ }
      }

      await messageRepo.delete(req.params.id);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  }

  async getConversation(req, res, next) {
    try {
      const messages = await messageService.getConversation(req.params.prospectId);
      res.json(messages);
    } catch (error) {
      next(error);
    }
  }

  async getLeadsWithMessages(req, res, next) {
    try {
      const leads = await messageRepo.getProspectsWithMessages();
      res.json(leads);
    } catch (error) {
      next(error);
    }
  }

  async getMessages(req, res, next) {
    try {
      const { prospect_id, campaign_id, status } = req.query;
      const messages = await messageRepo.findAll({ prospect_id, campaign_id, status });
      res.json(messages);
    } catch (error) {
      next(error);
    }
  }
}
