import { Router } from 'express';
import { AIController } from '../controllers/ai.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();
const controller = new AIController();

router.use(authenticate);

router.post('/generate-message', controller.generateMessage.bind(controller));
router.post('/generate-template', controller.generateTemplate.bind(controller));
router.post('/generate-bulk', controller.generateBulk.bind(controller));
router.post('/analyze-response', controller.analyzeResponse.bind(controller));
router.post('/variate-template', controller.variateTemplate.bind(controller));
router.post('/suggest-follow-up', controller.suggestFollowUp.bind(controller));

export default router;
