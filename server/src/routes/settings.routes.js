import { Router } from 'express';
import { SettingsController } from '../controllers/settings.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();
const controller = new SettingsController();

router.use(authenticate);

router.get('/', controller.get.bind(controller));
router.put('/', controller.update.bind(controller));

export default router;
