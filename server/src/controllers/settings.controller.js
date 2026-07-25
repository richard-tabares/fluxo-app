import { SettingsService } from '../services/settings.service.js';

const settingsService = new SettingsService();

export class SettingsController {
  async get(req, res, next) {
    try {
      const settings = await settingsService.get();
      res.json(settings);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const settings = await settingsService.update(req.body);
      res.json(settings);
    } catch (error) {
      next(error);
    }
  }
}
