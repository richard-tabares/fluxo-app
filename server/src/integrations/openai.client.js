import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

export class OpenAIIntegration {
  constructor(apiKey) {
    this.client = new OpenAI({
      apiKey: apiKey || process.env.OPENAI_API_KEY,
      baseURL: 'https://api.deepseek.com',
    });
  }

  async generateMessage(prospectData, template, tone = 'professional') {
    const prompt = `Eres un asistente de ventas B2B. Genera un mensaje de WhatsApp personalizado y natural para un prospecto.

Datos del prospecto:
- Nombre: ${prospectData.name || 'cliente'}
- Negocio: ${prospectData.business_name || ''}
- Ubicación: ${prospectData.address || ''}
- Fuente: ${prospectData.source || ''}

Template base: "${template}"

Tono: ${tone === 'professional' ? 'Profesional pero amigable' : tone === 'casual' ? 'Casual y cercano' : 'Formal'}

Reglas:
- Máximo 200 caracteres
- Personaliza con el nombre del prospecto
- No suenes a spam
- Incluye una pregunta al final para incentivar respuesta
- Varía la estructura respecto al template base
- No uses emojis

Responde SOLO con el mensaje, sin introducción.`;

    const response = await this.client.chat.completions.create({
      model: 'deepseek-v4-flash',
      messages: [
        { role: 'system', content: 'Eres un copywriter de ventas B2B experto en mensajes de WhatsApp.' },
        { role: 'user', content: prompt },
      ],
      max_tokens: 300,
      temperature: 0.8,
    });

    return response.choices[0].message.content.trim();
  }

  async analyzeResponse(message) {
    const prompt = `Analiza la siguiente respuesta de un prospecto y clasifícala.

Mensaje: "${message}"

Responde en JSON:
{
  "sentiment": "positive|neutral|negative",
  "intent": "interested|not_interested|more_info|not_sure|unreachable",
  "summary": "resumen corto de la intención",
  "score": 0-100,
  "suggested_next_action": "send_follow_up|mark_qualified|mark_lost|send_info|wait"
}

Solo responde con el JSON, sin explicaciones.`;

    const response = await this.client.chat.completions.create({
      model: 'deepseek-v4-flash',
      messages: [
        { role: 'system', content: 'Eres un analista de ventas experto en clasificar leads.' },
        { role: 'user', content: prompt },
      ],
      max_tokens: 200,
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    return JSON.parse(response.choices[0].message.content);
  }

  async variateTemplate(template, variations = 3) {
    const prompt = `Genera ${variations} variaciones del siguiente mensaje de WhatsApp para prospección de clientes. Cada variación debe ser única en estructura pero mantener el mismo significado.

Mensaje original: "${template}"

Reglas:
- Máximo 200 caracteres cada una
- No usar emojis
- Cada una debe incluir una pregunta al final
- Deben sonar naturales, no a spam

Responde SOLO con un array JSON de strings, sin introducción.`;

    const response = await this.client.chat.completions.create({
      model: 'deepseek-v4-flash',
      messages: [
        { role: 'system', content: 'Eres un copywriter experto.' },
        { role: 'user', content: prompt },
      ],
      max_tokens: 500,
      temperature: 0.9,
    });

    try {
      const content = response.choices[0].message.content.trim();
      return JSON.parse(content);
    } catch {
      return [template];
    }
  }

  async suggestFollowUp(conversationHistory) {
    const messages = conversationHistory.map(m =>
      `${m.direction === 'outbound' ? 'Nosotros' : 'Prospecto'}: ${m.content}`
    ).join('\n');

    const prompt = `Basado en esta conversación, sugiere el mejor mensaje de seguimiento:

${messages}

Responde en JSON:
{
  "message": "mensaje de seguimiento sugerido",
  "timing": "wait_1_day|wait_3_days|wait_1_week|reply_now",
  "reason": "corta explicación"
}

Solo responde con el JSON.`;

    const response = await this.client.chat.completions.create({
      model: 'deepseek-v4-flash',
      messages: [
        { role: 'system', content: 'Eres un asistente de ventas experto en timing de seguimiento.' },
        { role: 'user', content: prompt },
      ],
      max_tokens: 300,
      temperature: 0.5,
      response_format: { type: 'json_object' },
    });

    return JSON.parse(response.choices[0].message.content);
  }
}
