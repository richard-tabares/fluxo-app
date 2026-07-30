import { MessageRepository } from '../repositories/message.repository.js';
import { ConversationRepository } from '../repositories/conversation.repository.js';
import { ProspectRepository } from '../repositories/prospect.repository.js';
import { supabaseAdmin } from '../config/supabase.js';
import { whatsappSessionService } from '../services/whatsapp.session.service.js';
import { addAIJob } from '../queues/index.js';
import { MESSAGE_DIRECTION, MESSAGE_STATUS } from '../types/messageDirection.js';
import { PROSPECT_STATUS } from '../types/prospectStatus.js';
import { normalizePhone } from '../utils/phone.js';

const messageRepo = new MessageRepository();
const conversationRepo = new ConversationRepository();
const prospectRepo = new ProspectRepository();

export class MessageService {
  async fetchImageBuffer(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Error fetching image: ${response.statusText}`);
    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
  }

  async sendMessage(prospectId, content, sessionId = 'default', aiGenerated = false, images = []) {
    const prospect = await prospectRepo.findById(prospectId);
    if (!prospect) throw new Error('Prospecto no encontrado');
    if (!prospect.phone) throw new Error('El prospecto no tiene teléfono');

    const message = await messageRepo.create({
      prospect_id: prospectId,
      campaign_id: prospect.campaign_id,
      direction: MESSAGE_DIRECTION.OUTBOUND,
      content,
      images,
      status: MESSAGE_STATUS.PENDING,
      ai_generated: aiGenerated,
    });

    try {
      let imageBuffers = [];
      if (images.length > 0) {
        imageBuffers = await Promise.all(images.map(url => this.fetchImageBuffer(url)));
      }

      const result = await whatsappSessionService.sendMessage(prospect.phone, content, sessionId, imageBuffers);

      await messageRepo.updateStatus(message.id, MESSAGE_STATUS.SENT, result.waMessageId);
      await prospectRepo.update(prospectId, {
        status: PROSPECT_STATUS.CONTACTED,
        last_contacted_at: new Date().toISOString(),
        wa_jid: result.waJid,
      });

      return { ...message, status: MESSAGE_STATUS.SENT, wa_message_id: result.waMessageId };
    } catch (error) {
      await messageRepo.updateStatus(message.id, MESSAGE_STATUS.FAILED);
      throw error;
    }
  }

  async handleIncomingMessage(payload) {
    const { from, content, messageId, name, jid, imageUrl } = payload;

    let prospect = null;

    if (jid) {
      const { data: byJid } = await supabaseAdmin
        .from('prospects')
        .select('*')
        .eq('wa_jid', jid)
        .limit(1);
      if (byJid?.length) prospect = byJid[0];
    }

    if (!prospect) {
      const phone = normalizePhone(from.replace('@s.whatsapp.net', ''));

      const { data: prospects } = await supabaseAdmin
        .from('prospects')
        .select('*')
        .eq('phone', phone);

      if (prospects?.length) {
        prospect = prospects[0];
        if (jid && prospect.wa_jid !== jid) {
          await prospectRepo.update(prospect.id, { wa_jid: jid });
        }
      }
    }

    if (!prospect && name && jid?.endsWith('@lid')) {
      const { data: byName } = await supabaseAdmin
        .from('prospects')
        .select('*')
        .ilike('name', name)
        .limit(1);
      if (byName?.length) {
        prospect = byName[0];
        await prospectRepo.update(prospect.id, { wa_jid: jid });
        console.log(`[WhatsApp] Matched by pushName - prospect ${prospect.id}, updated wa_jid to ${jid}`);
      }
    }

    if (!prospect) {
      console.warn(`[WhatsApp] Incoming message from unknown prospect - from: ${from}, jid: ${jid}`);
      return null;
    }

    const message = await messageRepo.create({
      prospect_id: prospect.id,
      campaign_id: prospect.campaign_id,
      direction: MESSAGE_DIRECTION.INBOUND,
      content,
      images: imageUrl ? [imageUrl] : [],
      status: MESSAGE_STATUS.DELIVERED,
      wa_message_id: messageId,
    });

    await prospectRepo.update(prospect.id, {
      status: PROSPECT_STATUS.RESPONDED,
      last_contacted_at: new Date().toISOString(),
    });

    addAIJob({
      type: 'analyze-response',
      data: { prospectId: prospect.id, messageContent: content },
    }).catch((err) => console.error('[WhatsApp] Error queueing AI analysis:', err.message));

    return { message, analysis: null, prospect };
  }

  async getConversation(prospectId) {
    return messageRepo.getConversation(prospectId);
  }
}
