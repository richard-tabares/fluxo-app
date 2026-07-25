import { ScrapingService } from '../services/scraping.service.js';
import { SettingsRepository } from '../repositories/settings.repository.js';

const scrapingService = new ScrapingService();
const settingsRepo = new SettingsRepository();

export class ScrapingController {
  async runGoogleMaps(req, res, next) {
    try {
      const { campaignId } = req.params;
      const settings = await settingsRepo.get();
      const result = await scrapingService.runGoogleMapsSearch(campaignId, settings.apify_api_key);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async runLinkedIn(req, res, next) {
    try {
      const { campaignId } = req.params;
      const settings = await settingsRepo.get();
      const result = await scrapingService.runLinkedInSearch(campaignId, settings.apify_api_key);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}
