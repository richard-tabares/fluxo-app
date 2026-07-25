import { AIService } from '../services/ai.service.js';
import { SettingsRepository } from '../repositories/settings.repository.js';

const settingsRepo = new SettingsRepository();

export class AIController {
  async generateMessage(req, res, next) {
    try {
      const { prospectId, template, tone } = req.body;
      const settings = await settingsRepo.get();
      const aiService = new AIService(settings.openai_api_key);
      const message = await aiService.generateMessage(prospectId, template, tone);
      res.json({ message });
    } catch (error) {
      next(error);
    }
  }

  async generateBulk(req, res, next) {
    try {
      const { prospectIds, template, tone } = req.body;
      const settings = await settingsRepo.get();
      const aiService = new AIService(settings.openai_api_key);

      const results = await aiService.generateBulkMessages(prospectIds, template, tone);

      res.json(results);
    } catch (error) {
      next(error);
    }
  }

  async analyzeResponse(req, res, next) {
    try {
      const { prospectId, message } = req.body;
      const settings = await settingsRepo.get();
      const aiService = new AIService(settings.openai_api_key);
      const analysis = await aiService.analyzeResponse(prospectId, message);
      res.json(analysis);
    } catch (error) {
      next(error);
    }
  }

  async variateTemplate(req, res, next) {
    try {
      const { template, count } = req.body;
      const settings = await settingsRepo.get();
      const aiService = new AIService(settings.openai_api_key);
      const variations = await aiService.variateTemplate(template, count || 3);
      res.json(variations);
    } catch (error) {
      next(error);
    }
  }

  async suggestFollowUp(req, res, next) {
    try {
      const { prospectId } = req.body;
      const settings = await settingsRepo.get();
      const aiService = new AIService(settings.openai_api_key);
      const suggestion = await aiService.suggestFollowUp(prospectId);
      res.json(suggestion);
    } catch (error) {
      next(error);
    }
  }
}
