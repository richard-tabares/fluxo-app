import { whatsappSessionService } from '../services/whatsapp.session.service.js';

export class WhatsAppSessionController {
  async connect(req, res, next) {
    try {
      const userId = req.user?.id || 'default';
      const result = await whatsappSessionService.connect(userId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async status(req, res, next) {
    try {
      const userId = req.user?.id || 'default';
      const status = whatsappSessionService.getStatusByUser(userId);
      res.json(status);
    } catch (error) {
      next(error);
    }
  }

  async qrStream(req, res) {
    const { sessionId } = req.params;

    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
    });

    const status = whatsappSessionService.getStatus(sessionId);
    res.write(`data: ${JSON.stringify({ type: 'status', connected: status.connected })}\n\n`);

    if (!status.connected) {
      const existingClient = whatsappSessionService.activeConnections.get(sessionId);
      if (!existingClient) {
        res.write(`data: ${JSON.stringify({ type: 'error', message: 'Sesión no encontrada. Conecta primero.' })}\n\n`);
        res.end();
        return;
      }
    }

    whatsappSessionService.addQRStream(sessionId, res);
  }

  async sendMessage(req, res, next) {
    try {
      const { to, text } = req.body;
      const userId = req.user?.id || 'default';
      const sessionId = whatsappSessionService.getSessionByUser(userId);
      if (!sessionId) throw new Error('WhatsApp no conectado');
      const result = await whatsappSessionService.sendMessage(to, text, sessionId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async disconnect(req, res, next) {
    try {
      const userId = req.user?.id || 'default';
      const sessionId = whatsappSessionService.getSessionByUser(userId);
      if (sessionId) await whatsappSessionService.disconnect(sessionId);
      res.json({ message: 'WhatsApp desconectado' });
    } catch (error) {
      next(error);
    }
  }

  async reset(req, res, next) {
    try {
      const userId = req.user?.id || 'default';
      await whatsappSessionService.resetByUser(userId);
      res.json({ message: 'Sesión de WhatsApp restablecida' });
    } catch (error) {
      next(error);
    }
  }
}
