import { Router } from 'express';
import { WhatsAppController } from '../controllers/whatsapp.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();
const controller = new WhatsAppController();

router.use(authenticate);

router.post('/send', controller.sendMessage.bind(controller));
router.post('/send-template', controller.sendTemplate.bind(controller));
router.get('/templates', controller.getTemplates.bind(controller));

export default router;
