import { Router } from 'express';
import { ScrapingController } from '../controllers/scraping.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();
const controller = new ScrapingController();

router.use(authenticate);

router.post('/google-maps/:campaignId', controller.runGoogleMaps.bind(controller));
router.post('/linkedin/:campaignId', controller.runLinkedIn.bind(controller));

export default router;
