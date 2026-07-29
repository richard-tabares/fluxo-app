import { Router } from 'express';
import { CampaignController } from '../controllers/campaign.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { CAMPAIGN_STATUS } from '../types/campaignStatus.js';

const router = Router();
const controller = new CampaignController();

router.use(authenticate);

router.get('/', controller.findAll.bind(controller));
router.get('/:id', controller.findById.bind(controller));
router.post('/', validate({
  body: {
    name: { required: true, type: 'string', minLength: 2 },
  },
}), controller.create.bind(controller));
router.put('/:id', controller.update.bind(controller));
router.delete('/:id', controller.delete.bind(controller));
router.patch('/:id/status', validate({
  body: {
    status: { required: true, type: 'string', enum: Object.values(CAMPAIGN_STATUS) },
  },
}), controller.updateStatus.bind(controller));

router.post('/import', validate({
  body: {
    name: { required: true, type: 'string', minLength: 2 },
  },
}), controller.importJson.bind(controller));

router.delete('/:id/prospects', controller.deleteProspects.bind(controller));
router.post('/:id/send-messages', controller.sendMessages.bind(controller));

export default router;
