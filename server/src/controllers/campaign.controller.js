import { CampaignService } from '../services/campaign.service.js';
import { addCampaignJob } from '../queues/index.js';
import { whatsappSessionService } from '../services/whatsapp.session.service.js';
import { ProspectRepository } from '../repositories/prospect.repository.js';
import { MessageRepository } from '../repositories/message.repository.js';

const campaignService = new CampaignService();
const prospectRepo = new ProspectRepository();
const messageRepo = new MessageRepository();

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

  async sendMessages(req, res, next) {
    try {
      const campaign = await campaignService.findById(req.params.id);
      if (campaign.status !== 'active') {
        return res.status(400).json({ error: 'La campaña debe estar activa para enviar mensajes' });
      }
      const sessionId = whatsappSessionService.getFirstActiveSessionId();
      if (!sessionId) {
        return res.status(400).json({ error: 'No hay sesión de WhatsApp activa. Escanea el QR primero.' });
      }

      const { total: newProspects } = await prospectRepo.findAll({
        campaign_id: req.params.id,
        status: 'new',
        page: 1,
        limit: 1,
      });

      if (newProspects === 0) {
        return res.status(400).json({ error: 'No hay prospectos nuevos para enviar mensajes' });
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const sentToday = await messageRepo.countByCampaignSince(req.params.id, today.toISOString());
      const dailyLimit = campaign.message_config?.dailyLimit ?? 100;
      const available = dailyLimit - sentToday;

      if (available <= 0) {
        return res.status(400).json({
          error: `Límite diario alcanzado (${sentToday}/${dailyLimit}). Intenta de nuevo mañana.`,
        });
      }

      const toSend = Math.min(newProspects, available);
      await addCampaignJob({ campaignId: req.params.id });

      res.json({
        queued: true,
        campaignId: req.params.id,
        totalNew: newProspects,
        toSend,
        sentToday,
        dailyLimit,
      });
    } catch (error) {
      next(error);
    }
  }
}
