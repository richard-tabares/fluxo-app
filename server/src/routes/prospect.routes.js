import { Router } from 'express';
import { ProspectController } from '../controllers/prospect.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { PROSPECT_STATUS } from '../types/prospectStatus.js';

const router = Router();
const controller = new ProspectController();

router.use(authenticate);

router.post('/', controller.create.bind(controller));
router.get('/', controller.findAll.bind(controller));
router.get('/stats', controller.getStats.bind(controller));
router.get('/:id', controller.findById.bind(controller));
router.put('/:id', controller.update.bind(controller));
router.put('/bulk/update', controller.bulkUpdate.bind(controller));
router.patch('/:id/status', controller.updateStatus.bind(controller));
router.delete('/:id', controller.delete.bind(controller));

export default router;
