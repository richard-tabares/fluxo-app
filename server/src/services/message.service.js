import { MessageRepository } from '../repositories/message.repository.js';
import { ConversationRepository } from '../repositories/conversation.repository.js';
import { ProspectRepository } from '../repositories/prospect.repository.js';
import { supabaseAdmin } from '../config/supabase.js';
import { whatsappSessionService } from '../services/whatsapp.session.service.js';
import { OpenAIIntegration } from '../integrations/openai.client.js';
import { SettingsRepository } from '../repositories/settings.repository.js';
import { MESSAGE_DIRECTION, MESSAGE_STATUS } from '../types/messageDirection.js';
import { PROSPECT_STATUS } from '../types/prospectStatus.js';

const messageRepo = new MessageRepository();
const conversationRepo = new ConversationRepository();
const prospectRepo = new ProspectRepository();
const settingsRepo = new SettingsRepository();

export class MessageService {
  async sendMessage(prospectId, content, sessionId = 'default') {
    const prospect = await prospectRepo.findById(prospectId);
    if (!prospect) throw new Error('Prospecto no encontrado');
    if (!prospect.phone) throw new Error('El prospecto no tiene teléfono');

    const message = await messageRepo.create({
      prospect_id: prospectId,
      campaign_id: prospect.campaign_id,
      direction: MESSAGE_DIRECTION.OUTBOUND,
      content,
      status: MESSAGE_STATUS.PENDING,
      ai_generated: false,
    });

    try {
      const result = await whatsappSessionService.sendMessage(prospect.phone, content, sessionId);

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
    const { from, content, messageId, name, jid } = payload;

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
      const phone = from.replace('@s.whatsapp.net', '').replace(/^(\d+)$/, (m) => m.includes('+') ? m : m);
      const searchPhone = phone.startsWith('+') ? phone : `+${phone}`;

      const { data: prospects } = await supabaseAdmin
        .from('prospects')
        .select('*')
        .or(`phone.eq.${phone},phone.eq.${searchPhone}`);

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
      status: MESSAGE_STATUS.DELIVERED,
      wa_message_id: messageId,
    });

    await prospectRepo.update(prospect.id, {
      status: PROSPECT_STATUS.RESPONDED,
      last_contacted_at: new Date().toISOString(),
    });

    let analysis = null;
    try {
      const settings = await settingsRepo.get();
      const ai = new OpenAIIntegration(settings?.openai_api_key);
      analysis = await ai.analyzeResponse(content);

      const existingConversation = await conversationRepo.findByProspectId(prospect.id);
      if (existingConversation) {
        await conversationRepo.update(existingConversation.id, {
          summary: analysis.summary,
          sentiment: analysis.sentiment,
          intent: analysis.intent,
          ai_analysis: analysis,
        });
      } else {
        await conversationRepo.create({
          prospect_id: prospect.id,
          summary: analysis.summary,
          sentiment: analysis.sentiment,
          intent: analysis.intent,
          ai_analysis: analysis,
        });
      }

      if (analysis.suggested_next_action === 'mark_qualified') {
        await prospectRepo.update(prospect.id, { status: PROSPECT_STATUS.QUALIFIED, score: analysis.score });
      } else if (analysis.suggested_next_action === 'mark_lost') {
        await prospectRepo.update(prospect.id, { status: PROSPECT_STATUS.LOST, score: analysis.score });
      } else if (analysis.intent === 'more_info') {
        await prospectRepo.update(prospect.id, { score: analysis.score });
      }
    } catch (aiError) {
      console.error('AI analysis error:', aiError.message);
    }

    return { message, analysis, prospect };
  }

  async getConversation(prospectId) {
    return messageRepo.getConversation(prospectId);
  }
}
