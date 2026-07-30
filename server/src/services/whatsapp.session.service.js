import { WhatsAppBaileys } from '../integrations/whatsapp.baileys.js';
import { v4 as uuidv4 } from 'uuid';
import { supabaseAdmin } from '../config/supabase.js';

class WhatsAppSessionService {
  constructor() {
    this.activeConnections = new Map();
    this.qrStreams = new Map();
    this.userSessions = new Map();
    this.qrBuffer = new Map();
  }

  async connect(userId) {
    let sessionId = this.userSessions.get(userId);

    if (!sessionId) {
      const { data: existing } = await supabaseAdmin
        .from('whatsapp_sessions')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle();
      if (existing) {
        sessionId = existing.id;
      }
    }

    if (!sessionId) {
      sessionId = uuidv4();
    }

    this.userSessions.set(userId, sessionId);
    const client = new WhatsAppBaileys(sessionId, userId);
    this.activeConnections.set(sessionId, client);

    client.onQR((qr) => {
      this.qrBuffer.set(sessionId, qr);
      const streams = this.qrStreams.get(sessionId) || [];
      for (const res of streams) {
        try {
          res.write(`data: ${JSON.stringify({ type: 'qr', qr })}\n\n`);
        } catch {}
      }
    });

    client.onMessage(async (msg) => {
      const streams = this.qrStreams.get(sessionId) || [];
      for (const res of streams) {
        try {
          res.write(`data: ${JSON.stringify({ type: 'message', message: msg })}\n\n`);
        } catch {}
      }
      try {
        const { MessageService } = await import('./message.service.js');
        const msgService = new MessageService();
        await msgService.handleIncomingMessage(msg);
      } catch (err) {
        console.error('[WhatsApp] Error processing incoming message:', err);
      }
    });

    client.onConnectionUpdate((update) => {
      const streams = this.qrStreams.get(sessionId) || [];
      for (const res of streams) {
        try {
          if (update.connected) {
            res.write(`data: ${JSON.stringify({ type: 'status', connected: true })}\n\n`);
          } else {
            res.write(`data: ${JSON.stringify({ type: 'error', message: update.error || 'Conexión perdida' })}\n\n`);
          }
        } catch {}
      }
    });

    const result = await client.connect();
    return { ...result, sessionId };
  }

  getStatusByUser(userId) {
    const sessionId = this.userSessions.get(userId);
    if (!sessionId) return { connected: false, user: null };
    return this.getStatus(sessionId);
  }

  getStatus(sessionId) {
    const client = this.activeConnections.get(sessionId);
    if (!client) return { connected: false, user: null };
    return client.getConnectionStatus();
  }

  getSessionByUser(userId) {
    return this.userSessions.get(userId);
  }

  getFirstActiveSessionId() {
    const sessions = Array.from(this.activeConnections.keys());
    return sessions.length > 0 ? sessions[0] : null;
  }

  addQRStream(sessionId, res) {
    if (!this.qrStreams.has(sessionId)) {
      this.qrStreams.set(sessionId, []);
    }
    this.qrStreams.get(sessionId).push(res);

    const bufferedQR = this.qrBuffer.get(sessionId);
    if (bufferedQR) {
      try {
        res.write(`data: ${JSON.stringify({ type: 'qr', qr: bufferedQR })}\n\n`);
      } catch {}
    }

    res.on('close', () => {
      const streams = this.qrStreams.get(sessionId) || [];
      const idx = streams.indexOf(res);
      if (idx > -1) streams.splice(idx, 1);
    });
  }

  async sendMessage(to, text, sessionId = 'default', images = []) {
    const client = this.activeConnections.get(sessionId);
    if (!client) throw new Error('WhatsApp no conectado');
    return client.sendMessage(to, text, images);
  }

  async disconnect(sessionId = 'default') {
    const client = this.activeConnections.get(sessionId);
    if (client) {
      await client.disconnect();
      this.activeConnections.delete(sessionId);
    }
    this.qrStreams.delete(sessionId);
    this.qrBuffer.delete(sessionId);
    for (const [userId, sid] of this.userSessions.entries()) {
      if (sid === sessionId) {
        this.userSessions.delete(userId);
        break;
      }
    }
  }

  async resetByUser(userId) {
    const sessionId = this.userSessions.get(userId);
    if (sessionId) {
      await this.disconnect(sessionId);
    }
    try {
      const session = this.qrStreams.get(sessionId);
      if (session) this.qrStreams.delete(sessionId);
      if (this.qrBuffer.has(sessionId)) this.qrBuffer.delete(sessionId);
    } catch {}
    try {
      const { data: existing } = await supabaseAdmin
        .from('whatsapp_sessions')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle();
      if (existing) {
        await supabaseAdmin.from('whatsapp_sessions').delete().eq('id', existing.id);
      }
    } catch (e) { /* ignorar */ }
  }

  onMessage(sessionId, callback) {
    const client = this.activeConnections.get(sessionId);
    if (client) client.onMessage(callback);
  }
}

export const whatsappSessionService = new WhatsAppSessionService();
