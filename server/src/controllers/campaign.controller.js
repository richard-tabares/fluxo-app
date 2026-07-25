import { CampaignService } from '../services/campaign.service.js';

const campaignService = new CampaignService();

export class CampaignController {
  async findAll(req, res, next) {
    try {
      const { status } = req.query;
      const campaigns = await campaignService.findAll({ status });
      res.json(campaigns);
    } catch (error) {
      next(error);
    }
  }

  async findById(req, res, next) {
    try {
      const campaign = await campaignService.findById(req.params.id);
      res.json(campaign);
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const campaign = await campaignService.create(req.body);
      res.status(201).json(campaign);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const campaign = await campaignService.update(req.params.id, req.body);
      res.json(campaign);
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      await campaignService.delete(req.params.id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req, res, next) {
    try {
      const { status } = req.body;
      const campaign = await campaignService.updateStatus(req.params.id, status);
      res.json(campaign);
    } catch (error) {
      next(error);
    }
  }
}
