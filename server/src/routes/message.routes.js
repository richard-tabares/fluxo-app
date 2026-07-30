import { Router } from 'express';
import { MessageController } from '../controllers/message.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

const router = Router();
const controller = new MessageController();

router.use(authenticate);

router.post('/send', validate({
  body: {
    prospect_id: { required: true, type: 'string' },
    content: { type: 'string' },
  },
}), controller.send.bind(controller));

router.post('/send-bulk', validate({
  body: {
    prospectIds: { required: true, type: 'array' },
    content: { required: true, type: 'string', minLength: 1 },
  },
}), controller.sendBulk.bind(controller));

router.get('/', controller.getMessages.bind(controller));
router.get('/conversation/:prospectId', controller.getConversation.bind(controller));
router.get('/leads', controller.getLeadsWithMessages.bind(controller));
router.delete('/:id', controller.delete.bind(controller));

export default router;
