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
      console.log(`[AIController] generateMessage result length: ${message?.length}, preview: "${message?.slice(0, 80)}..."`);
      if (!message) {
        console.warn('[AIController] AI returned empty message');
      }
      res.json({ message });
    } catch (error) {
      console.error(`[AIController] generateMessage error:`, error.message);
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

  async generateTemplate(req, res, next) {
    try {
      const { instructions, tone } = req.body;
      if (!instructions) return res.status(400).json({ error: 'Instrucciones requeridas' });
      const settings = await settingsRepo.get();
      const aiService = new AIService(settings.openai_api_key);
      const template = await aiService.generateTemplate(instructions, tone);
      res.json({ template });
    } catch (error) {
      console.error('[AIController] generateTemplate error:', error.message);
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
