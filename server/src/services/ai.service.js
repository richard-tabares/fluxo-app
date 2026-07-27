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

  async generateBulkMessages(prospectIds, template, tone, concurrency = 5) {
    const results = [];
    const queue = [...prospectIds];

    async function worker(aiService) {
      while (queue.length > 0) {
        const id = queue.shift();
        try {
          const message = await aiService.generateMessage(id, template, tone);
          results.push({ prospectId: id, message });
        } catch (error) {
          results.push({ prospectId: id, message: template, error: error.message });
        }
      }
    }

    const workers = Array.from({ length: Math.min(concurrency, prospectIds.length) }, () => worker(this));
    await Promise.all(workers);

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

  async generateTemplate(instructions, tone) {
    return this.ai.generateTemplate(instructions, tone);
  }

  async variateTemplate(template, count) {
    return this.ai.variateTemplate(template, count);
  }

  async suggestFollowUp(prospectId) {
    const conversation = await conversationRepo.findByProspectId(prospectId);
    return this.ai.suggestFollowUp(conversation?.ai_analysis || []);
  }
}
