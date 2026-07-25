import { Router } from 'express';
import { WebhookController } from '../controllers/webhook.controller.js';

const router = Router();
const controller = new WebhookController();

router.get('/', controller.verify.bind(controller));
router.post('/', controller.handleIncoming.bind(controller));

export default router;
