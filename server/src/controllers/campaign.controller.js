import { CampaignService } from '../services/campaign.service.js';
import { ImportService } from '../services/import.service.js';
import { StorageService } from '../services/storage.service.js';
import { addCampaignJob } from '../queues/index.js';
import { whatsappSessionService } from '../services/whatsapp.session.service.js';
import { ProspectRepository } from '../repositories/prospect.repository.js';
import { MessageRepository } from '../repositories/message.repository.js';

const campaignService = new CampaignService();
const importService = new ImportService();
const storageService = new StorageService();
const prospectRepo = new ProspectRepository();
const messageRepo = new MessageRepository();

export class CampaignController {
  async findAll(req, res, next) {
    try {
      const { status } = req.query;
      const campaigns = await campaignService.findAll({ status });
      const campaignIds = campaigns.map((c) => c.id);
      const statsMap = await prospectRepo.getStatsByCampaigns(campaignIds);
      const campaignsWithStats = campaigns.map((c) => ({
        ...c,
        prospectStats: statsMap[c.id] || { total: 0, byStatus: { new: 0, contacted: 0, responded: 0, qualified: 0, lost: 0 } },
      }));
      res.json(campaignsWithStats);
    } catch (error) {
      next(error);
    }
  }

  async findById(req, res, next) {
    try {
      const campaign = await campaignService.findById(req.params.id);
      const prospectStats = await prospectRepo.getStatsByCampaign(req.params.id);
      res.json({ ...campaign, prospectStats });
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

  async importJson(req, res, next) {
    try {
      const { name, prospects, message_template, message_config } = req.body;

      if (!Array.isArray(prospects) || prospects.length === 0) {
        return res.status(400).json({ error: 'El campo prospects debe ser un array no vacío' });
      }

      const campaign = await campaignService.create({
        name,
        message_template: message_template || null,
        message_config: message_config || {},
      });

      const result = await importService.importFromGoogleMaps(campaign.id, prospects);

      const updatedCampaign = await campaignService.findById(campaign.id);

      res.status(201).json({
        campaign: updatedCampaign,
        importedCount: result.count,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteProspects(req, res, next) {
    try {
      const campaign = await campaignService.findById(req.params.id);
      const deleted = await prospectRepo.deleteByCampaign(req.params.id);
      res.json({ deleted: deleted.length, message: `${deleted.length} prospectos eliminados` });
    } catch (error) {
      next(error);
    }
  }

  async uploadImage(req, res, next) {
    try {
      if (!req.file) return res.status(400).json({ error: 'No se envió ninguna imagen' });

      const campaign = await campaignService.findById(req.params.id);
      const image = await storageService.uploadImage(req.file);

      const images = [...(campaign.images || []), image.url];
      await campaignService.update(req.params.id, { images });

      res.json({ images });
    } catch (error) {
      next(error);
    }
  }

  async deleteImage(req, res, next) {
    try {
      const index = parseInt(req.params.index);
      const campaign = await campaignService.findById(req.params.id);
      const images = campaign.images || [];

      if (index < 0 || index >= images.length) {
        return res.status(400).json({ error: 'Índice de imagen inválido' });
      }

      const removed = images[index];
      await storageService.deleteImage(removed);

      images.splice(index, 1);
      await campaignService.update(req.params.id, { images });

      res.json({ images });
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
