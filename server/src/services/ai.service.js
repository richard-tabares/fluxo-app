import { OpenAIIntegration } from '../integrations/openai.client.js';
import { ProspectRepository } from '../repositories/prospect.repository.js';
import { ConversationRepository } from '../repositories/conversation.repository.js';

const prospectRepo = new ProspectRepository();
const conversationRepo = new ConversationRepository();

export class AIService {
  constructor(apiKey) {
    this.ai = new OpenAIIntegration(apiKey);
  }

  async generateMessage(prospectId, template, tone) {
    const prospect = await prospectRepo.findById(prospectId);
    if (!prospect) throw new Error('Prospecto no encontrado');

    return this.ai.generateMessage(prospect, template, tone);
  }

  async generateBulkMessages(prospectIds, template, tone) {
    const results = [];
    for (const id of prospectIds) {
      try {
        const message = await this.generateMessage(id, template, tone);
        results.push({ prospectId: id, message });
      } catch (error) {
        results.push({ prospectId: id, message: template, error: error.message });
      }
    }
    return results;
  }

  async analyzeResponse(prospectId, messageContent) {
    const analysis = await this.ai.analyzeResponse(messageContent);

    let conversation = await conversationRepo.findByProspectId(prospectId);
    if (conversation) {
      await conversationRepo.update(conversation.id, {
        summary: analysis.summary,
        sentiment: analysis.sentiment,
        intent: analysis.intent,
        ai_analysis: analysis,
      });
    } else {
      await conversationRepo.create({
        prospect_id: prospectId,
        summary: analysis.summary,
        sentiment: analysis.sentiment,
        intent: analysis.intent,
        ai_analysis: analysis,
      });
    }

    return analysis;
  }

  async variateTemplate(template, count) {
    return this.ai.variateTemplate(template, count);
  }

  async suggestFollowUp(prospectId) {
    const conversation = await conversationRepo.findByProspectId(prospectId);
    return this.ai.suggestFollowUp(conversation?.ai_analysis || []);
  }
}
