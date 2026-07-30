import { Router } from 'express';
import { WhatsAppSessionController } from '../controllers/whatsapp.session.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();
const controller = new WhatsAppSessionController();

router.get('/qr-stream/:sessionId', controller.qrStream.bind(controller));

router.use(authenticate);

router.post('/connect', controller.connect.bind(controller));
router.get('/status', controller.status.bind(controller));
router.post('/send', controller.sendMessage.bind(controller));
router.post('/disconnect', controller.disconnect.bind(controller));
router.post('/reset', controller.reset.bind(controller));

export default router;
