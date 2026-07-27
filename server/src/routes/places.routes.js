import { Router } from 'express';
import { PlacesController } from '../controllers/places.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();
const controller = new PlacesController();

router.use(authenticate);

router.get('/search', controller.search.bind(controller));

export default router;
