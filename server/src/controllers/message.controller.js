import { MessageService } from '../services/message.service.js';
import { MessageRepository } from '../repositories/message.repository.js';
import { whatsappSessionService } from '../services/whatsapp.session.service.js';

const messageService = new MessageService();
const messageRepo = new MessageRepository();

export class MessageController {
  async send(req, res, next) {
    try {
      const { prospect_id, content } = req.body;
      const sessionId = whatsappSessionService.getSessionByUser(req.user?.id);

      const result = await messageService.sendMessage(prospect_id, content, sessionId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async sendBulk(req, res, next) {
    try {
      const { prospectIds, content } = req.body;
      const sessionId = whatsappSessionService.getSessionByUser(req.user?.id);
      const results = [];

      for (const prospectId of prospectIds) {
        try {
          const result = await messageService.sendMessage(prospectId, content, sessionId);
          results.push({ prospectId, success: true, result });
        } catch (error) {
          results.push({ prospectId, success: false, error: error.message });
        }
        await new Promise(resolve => setTimeout(resolve, 3000));
      }

      res.json({ sent: results.filter(r => r.success).length, failed: results.filter(r => !r.success).length, results });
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
