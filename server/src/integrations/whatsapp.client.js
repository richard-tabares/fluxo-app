import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

export class WhatsAppClient {
  constructor(phoneNumberId, accessToken) {
    this.phoneNumberId = phoneNumberId || process.env.WHATSAPP_PHONE_NUMBER_ID;
    this.accessToken = accessToken || process.env.WHATSAPP_ACCESS_TOKEN;
    this.apiVersion = process.env.WHATSAPP_API_VERSION || 'v21.0';
    this.baseUrl = `https://graph.facebook.com/${this.apiVersion}/${this.phoneNumberId}`;
  }

  async sendMessage(to, body, previewUrl = false) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/messages`,
        {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to,
          type: 'text',
          text: { preview_url: previewUrl, body },
        },
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error) {
      const errMsg = error.response?.data?.error?.message || error.message;
      throw new Error(`WhatsApp API error: ${errMsg}`);
    }
  }

  async sendTemplate(to, templateName, language = 'es', components = []) {
    try {
      const payload = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'template',
        template: {
          name: templateName,
          language: { code: language },
          components,
        },
      };

      const response = await axios.post(`${this.baseUrl}/messages`, payload, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
      });
      return response.data;
    } catch (error) {
      const errMsg = error.response?.data?.error?.message || error.message;
      throw new Error(`WhatsApp API error: ${errMsg}`);
    }
  }

  async markAsRead(messageId) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/messages`,
        {
          messaging_product: 'whatsapp',
          status: 'read',
          message_id: messageId,
        },
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error marking message as read:', error.message);
    }
  }

  async getTemplates() {
    try {
      const response = await axios.get(
        `https://graph.facebook.com/${this.apiVersion}/${this.phoneNumberId}/message_templates`,
        {
          headers: { Authorization: `Bearer ${this.accessToken}` },
        }
      );
      return response.data.data;
    } catch (error) {
      const errMsg = error.response?.data?.error?.message || error.message;
      throw new Error(`WhatsApp API error: ${errMsg}`);
    }
  }

  verifyWebhook(mode, token, challenge) {
    const verifyToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;
    if (mode === 'subscribe' && token === verifyToken) {
      return challenge;
    }
    throw new Error('Verification failed');
  }

  parseWebhookPayload(body) {
    const entry = body?.entry?.[0];
    const change = entry?.changes?.[0];
    const value = change?.value;

    if (!value) return null;

    if (value.messages) {
      return value.messages.map(msg => ({
        from: msg.from,
        messageId: msg.id,
        timestamp: msg.timestamp,
        type: msg.type,
        content: msg.text?.body || '',
        name: value.contacts?.[0]?.profile?.name || '',
      }));
    }

    if (value.statuses) {
      return value.statuses.map(status => ({
        messageId: status.id,
        status: status.status,
        timestamp: status.timestamp,
        recipientId: status.recipient_id,
      }));
    }

    return null;
  }
}
