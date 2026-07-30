import { makeWASocket, DisconnectReason, Browsers, downloadContentFromMessage } from '@whiskeysockets/baileys';
import pino from 'pino';
import { Boom } from '@hapi/boom';
import { supabaseAdmin } from '../config/supabase.js';
import { useSupabaseAuthState } from './whatsapp.auth.supabase.js';
import { StorageService } from '../services/storage.service.js';

const connections = new Map();
const qrCallbacks = new Map();
const messageCallbacks = new Map();
const connectionCallbacks = new Map();

export class WhatsAppBaileys {
  constructor(sessionId = 'default', userId = 'default') {
    this.sessionId = sessionId;
    this.userId = userId;
    this.sock = null;
    this.connected = false;
    this.reconnectAttempts = 0;
    this.everOpened = false;
  }

  async connect() {
    if (connections.has(this.sessionId)) {
      const existing = connections.get(this.sessionId);
      if (existing.connected && existing.sock) {
        this.sock = existing.sock;
        this.store = existing.store;
        this.connected = true;
        return { alreadyConnected: true };
      }
      connections.delete(this.sessionId);
    }

    const { state, saveCreds } = await useSupabaseAuthState(this.sessionId, this.userId);

    const logger = pino({ level: 'debug' });

    this.sock = makeWASocket({
      auth: state,
      logger,
      browser: Browsers.ubuntu('Chrome'),
      syncFullHistory: false,
      markOnlineOnConnect: true,
      connectTimeoutMs: 120_000,
      keepAliveIntervalMs: 25_000,
      defaultQueryTimeoutMs: 60_000,
    });

    connections.set(this.sessionId, {
      sock: this.sock,
      store: this.store,
      connected: false,
    });

    this.sock.ev.on('creds.update', saveCreds);

    this.sock.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr, isNewLogin } = update;

      try {
        if (qr) {
          this.connected = false;
          const cb = qrCallbacks.get(this.sessionId);
          if (cb) cb(qr);
        }

        if (isNewLogin) {
          console.log('[Baileys] Pairing code accepted by phone, connection will restart with credentials');
        }

        if (connection === 'connecting') {
          console.log('[Baileys] Connecting to WhatsApp...');
        }

        if (connection === 'open') {
          this.connected = true;
          this.everOpened = true;
          this.reconnectAttempts = 0;
          const conn = connections.get(this.sessionId);
          if (conn) conn.connected = true;
          console.log(`[Baileys] Connected: ${this.sock.user?.id}`);
          const cb = connectionCallbacks.get(this.sessionId);
          if (cb) cb({ connected: true });
        }

        if (connection === 'close') {
          this.connected = false;
          const cb = connectionCallbacks.get(this.sessionId);
          const error = lastDisconnect?.error;

          const isLoggedOut = error instanceof Boom
            && error.output.statusCode === DisconnectReason.loggedOut;

          if (isLoggedOut) {
            console.log('[Baileys] Logged out, clearing session...');
            connections.delete(this.sessionId);
            if (cb) cb({ connected: false, error: 'Sesión cerrada desde el teléfono' });
            try {
              await supabaseAdmin.from('whatsapp_sessions').delete().eq('id', this.sessionId);
            } catch (e) { /* si falla el DELETE, el Map ya está limpio */ }
            return;
          }

          connections.delete(this.sessionId);

          if (error) {
            const code = error instanceof Boom ? error.output.statusCode : 'unknown';
            console.log(`[Baileys] Connection closed (${code}):`, error.message || error);

            // 405 = registration/connection failure with unregistered creds → no sirve reintentar
            const isRegistrationFailure = error instanceof Boom && error.output.statusCode === 405;
            if (isRegistrationFailure) {
              console.log('[Baileys] Registration failed, clearing session...');
              try {
                await supabaseAdmin.from('whatsapp_sessions').delete().eq('id', this.sessionId);
              } catch (e) { /* ignorar */ }
              if (cb) cb({ connected: false, error: 'Error de registro con WhatsApp. Intenta conectar nuevamente.' });
              return;
            }
          } else {
            console.log('[Baileys] Connection closed');
          }

          if (this.reconnectAttempts < 5) {
            this.reconnectAttempts++;
            const delay = Math.min(1000 * this.reconnectAttempts, 10000);
            console.log(`[Baileys] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/5)...`);
            setTimeout(() => this.connect(), delay);
            return;
          }

          console.error('[Baileys] Max reconnect attempts reached');
          // Si nunca se abrió la conexión (sin QR escaneado), las credenciales son inservibles
          if (!this.everOpened) {
            try {
              await supabaseAdmin.from('whatsapp_sessions').delete().eq('id', this.sessionId);
            } catch (e) { /* ignorar */ }
          }
          if (cb) cb({ connected: false, error: error?.message || 'Conexión perdida' });
        }
      } catch (err) {
        console.error('[Baileys] Error in connection.update handler:', err);
      }
    });

    this.sock.ev.on('contacts.upsert', async (contacts) => {
      for (const contact of contacts) {
        if (!contact.id) continue;
        const contactName = contact.notify || contact.name || contact.verifiedName;
        if (!contactName) continue;
        try {
          const { data: prospects } = await supabaseAdmin
            .from('prospects')
            .select('id, wa_jid, name')
            .ilike('name', contactName)
            .limit(1);
          if (prospects?.length && prospects[0].wa_jid !== contact.id) {
            await supabaseAdmin.from('prospects')
              .update({ wa_jid: contact.id })
              .eq('id', prospects[0].id);
            console.log(`[Baileys] Updated wa_jid for prospect ${prospects[0].id}: ${prospects[0].wa_jid} → ${contact.id}`);
          }
        } catch (err) {
          console.error('[Baileys] Error processing contacts.upsert:', err);
        }
      }
    });

    this.sock.ev.on('messages.upsert', ({ messages }) => {
      for (const msg of messages) {
        if (!msg.key?.remoteJid) continue;
        if (msg.key.fromMe) continue;

        let jid = msg.key.remoteJid;
        if ((jid.endsWith('@lid') || jid.endsWith('@hosted.lid')) && msg.key.remoteJidAlt) {
            jid = msg.key.remoteJidAlt;
        }
        jid = jid.startsWith('status@') ? jid : jid.replace(/:(\d+)@/g, '@');
        const from = jid.split('@')[0];
        const messageId = msg.key.id;

        const cb = messageCallbacks.get(this.sessionId);
        if (!cb) continue;

        if (msg.message?.imageMessage) {
          this._handleIncomingImage(msg, from, messageId, jid, cb);
        } else {
          const text = msg.message?.conversation
            || msg.message?.extendedTextMessage?.text
            || '';
          if (!text && !msg.message) continue;
          const content = text || JSON.stringify(msg.message);
          cb({
            from,
            content,
            messageId,
            name: msg.pushName || '',
            jid,
            timestamp: msg.messageTimestamp,
          });
        }
      }
    });

    this.sock.ev.on('call', async (calls) => {
      for (const call of calls) {
        if (call.status === 'offer') {
          await this.sock.rejectCall(call.id, call.from).catch(() => {});
        }
      }
    });

    return { qrRequired: true };
  }

  async sendMessage(to, text, images = []) {
    if (!this.sock || !this.connected) {
      throw new Error('WhatsApp no conectado. Escanea el QR primero.');
    }

    const jid = to.includes('@s.whatsapp.net') ? to : `${to.replace(/[^0-9]/g, '')}@s.whatsapp.net`;
    let lastResult;

    if (images.length > 1) {
      for (const buffer of images) {
        lastResult = await this.sock.sendMessage(jid, { image: buffer });
      }
      lastResult = await this.sock.sendMessage(jid, { text });
    } else if (images.length === 1) {
      lastResult = await this.sock.sendMessage(jid, { image: images[0], caption: text });
    } else {
      lastResult = await this.sock.sendMessage(jid, { text });
    }

    return {
      waMessageId: lastResult?.key?.id,
      waJid: lastResult?.key?.remoteJid || jid,
      status: 'sent',
    };
  }

  async sendMessageWithDelay(to, text, delayMs = 3000) {
    await new Promise(resolve => setTimeout(resolve, delayMs));
    return this.sendMessage(to, text);
  }

  getConnectionStatus() {
    return {
      connected: this.connected,
      user: this.sock?.user?.id || null,
    };
  }

  onQR(callback) {
    qrCallbacks.set(this.sessionId, callback);
  }

  onMessage(callback) {
    messageCallbacks.set(this.sessionId, callback);
  }

  onConnectionUpdate(callback) {
    connectionCallbacks.set(this.sessionId, callback);
  }

  async _handleIncomingImage(msg, from, messageId, jid, cb) {
    try {
      const stream = await downloadContentFromMessage(msg.message.imageMessage, 'image');
      const chunks = [];
      for await (const chunk of stream) {
        chunks.push(chunk);
      }
      const buffer = Buffer.concat(chunks);

      const storageService = new StorageService();
      const image = await storageService.uploadImage({
        originalname: `whatsapp_${messageId}.jpg`,
        mimetype: msg.message.imageMessage.mimetype || 'image/jpeg',
        buffer,
      });

      cb({
        from,
        content: msg.message.imageMessage.caption || '',
        messageId,
        name: msg.pushName || '',
        jid,
        timestamp: msg.messageTimestamp,
        imageUrl: image.url,
      });
    } catch (err) {
      console.error('[Baileys] Error handling incoming image:', err);
      cb({
        from,
        content: '[Imagen no disponible]',
        messageId,
        name: msg.pushName || '',
        jid,
        timestamp: msg.messageTimestamp,
      });
    }
  }

  async disconnect() {
    if (this.sock) {
      this.sock.end(undefined);
      this.sock = null;
    }
    this.connected = false;
    connections.delete(this.sessionId);
    qrCallbacks.delete(this.sessionId);
    messageCallbacks.delete(this.sessionId);
    connectionCallbacks.delete(this.sessionId);
    try {
      await supabaseAdmin.from('whatsapp_sessions').delete().eq('id', this.sessionId);
    } catch (e) { /* ignorar */ }
  }

  static getConnection(sessionId = 'default') {
    return connections.get(sessionId) || null;
  }

  static isPhoneNumber(jid) {
    return jid.includes('@s.whatsapp.net');
  }
}
