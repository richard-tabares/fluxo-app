import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

const router = Router();
const controller = new AuthController();

router.post('/register', validate({
  body: {
    email: { required: true, type: 'string' },
    password: { required: true, type: 'string', minLength: 6 },
    name: { required: true, type: 'string', minLength: 2 },
  },
}), controller.register.bind(controller));

router.post('/login', validate({
  body: {
    email: { required: true, type: 'string' },
    password: { required: true, type: 'string' },
  },
}), controller.login.bind(controller));

router.get('/me', authenticate, controller.getProfile.bind(controller));
router.post('/profile', authenticate, controller.createProfile.bind(controller));
router.post('/logout', authenticate, controller.logout.bind(controller));

export default router;
