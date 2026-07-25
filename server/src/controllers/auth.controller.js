import { AuthService } from '../services/auth.service.js';

const authService = new AuthService();

export class AuthController {
  async register(req, res, next) {
    try {
      const { email, password, name } = req.body;
      const result = await authService.register(email, password, name);
      res.status(201).json({
        message: 'Usuario registrado exitosamente',
        user: result.user,
        session: result.session,
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      res.json({
        message: 'Inicio de sesión exitoso',
        user: result.user,
        session: result.session,
      });
    } catch (error) {
      next(error);
    }
  }

  async getProfile(req, res, next) {
    try {
      const profile = await authService.getProfile(req.user.id);
      res.json(profile);
    } catch (error) {
      next(error);
    }
  }

  async createProfile(req, res, next) {
    try {
      const { userId, email, name } = req.body;
      const profile = await authService.createProfile(userId, email, name);
      res.status(201).json(profile);
    } catch (error) {
      next(error);
    }
  }

  async logout(req, res, next) {
    try {
      await authService.logout();
      res.json({ message: 'Sesión cerrada' });
    } catch (error) {
      next(error);
    }
  }
}
