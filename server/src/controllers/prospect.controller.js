import { ProspectService } from '../services/prospect.service.js';

const prospectService = new ProspectService();

export class ProspectController {
  async findAll(req, res, next) {
    try {
      const { status, campaign_id, source, search, page, limit } = req.query;
      const result = await prospectService.findAll({ status, campaign_id, source, search, page, limit });
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async findById(req, res, next) {
    try {
      const prospect = await prospectService.findById(req.params.id);
      res.json(prospect);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const prospect = await prospectService.update(req.params.id, req.body);
      res.json(prospect);
    } catch (error) {
      next(error);
    }
  }

  async bulkUpdate(req, res, next) {
    try {
      const { ids, data } = req.body;
      const prospects = await prospectService.bulkUpdate(ids, data);
      res.json(prospects);
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req, res, next) {
    try {
      const { status } = req.body;
      const prospect = await prospectService.updateStatus(req.params.id, status);
      res.json(prospect);
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      await prospectService.delete(req.params.id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const prospect = await prospectService.create(req.body);
      res.status(201).json(prospect);
    } catch (error) {
      next(error);
    }
  }

  async getStats(req, res, next) {
    try {
      const stats = await prospectService.getStats();
      res.json(stats);
    } catch (error) {
      next(error);
    }
  }
}
