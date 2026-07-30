import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function safeJsonParse(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    const cleaned = raw
      .replace(/```json?\s*/gi, '')
      .replace(/```/g, '')
      .replace(/([{,]\s*)(\w+)(\s*:)/g, '$1"$2"$3')
      .trim();
    try {
      return JSON.parse(cleaned);
    } catch {
      return null;
    }
  }
}

export class OpenAIIntegration {
  constructor(apiKey) {
    this.client = new OpenAI({
      apiKey: apiKey || process.env.OPENAI_API_KEY,
      baseURL: 'https://api.deepseek.com',
    });
  }

  async _callWithRetry(params, retries = 2, baseDelay = 1000) {
    for (let attempt = 0; attempt <= retries; attempt++) {
      const response = await this.client.chat.completions.create(params);
      const choice = response.choices?.[0];
      const finishReason = choice?.finish_reason;
      const usage = response.usage;
      const content = choice?.message?.content;

      console.log(`[OpenAI] finish_reason=${finishReason} tokens=${JSON.stringify(usage)} attempt=${attempt + 1}/${retries + 1}`);

      if (content) return content;

      console.warn(`[OpenAI] Empty content (finish_reason=${finishReason}), attempt ${attempt + 1}/${retries + 1}`);

      if (attempt < retries) {
        const delay = baseDelay * (attempt + 1) + Math.random() * 500;
        await sleep(delay);
      }
    }
    throw new Error('La IA no generó contenido después de varios intentos. Posible rate limiting de DeepSeek.');
  }

  async generateMessage(prospectData, template, tone = 'professional') {
    const businessName = prospectData.business_name || prospectData.name || 'cliente';
    const toneLabel = tone === 'professional' ? 'Profesional pero amigable' : tone === 'casual' ? 'Casual y cercano' : 'Formal';

    const prompt = `Genera una variación de un mensaje de ventas para WhatsApp.

DATOS DEL LEAD:
- Nombre del Negocio: "${businessName}"
- Sitio Web de Bykor: "https://bykor.co"

ESTRUCTURA QUE DEBE TENER EL MENSAJE:
1. Saludo natural mencionando que escribes de Bykor.
2. Mención directa de su negocio (${businessName}) y cómo el sistema POS agiliza sus ventas, inventario y genera reportes dinámicos.
3. Mención breve para ver más servicios/productos en la web (https://bykor.co).
4. Pregunta final abierta (CTA) para iniciar conversación.

Tono: ${toneLabel}

Reglas:
- Personaliza con el nombre del negocio del prospecto
- No suenes a spam
- Varía los sinónimos, la apertura y el cierre para que sea un texto único
- No uses emojis
- Separa los párrafos con saltos de línea para que no sea texto corrido

Retorna SOLO el texto final del mensaje sin comillas ni explicaciones.`;

    const content = await this._callWithRetry({
      model: 'deepseek-v4-flash',
      messages: [
        { role: 'system', content: 'Eres un copywriter de ventas B2B experto en mensajes de WhatsApp.' },
        { role: 'user', content: prompt },
      ],
      max_tokens: 5000,
      temperature: 0.8,
    });

    return content.trim();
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

    const parsed = safeJsonParse(response.choices[0].message.content);
    if (parsed) return parsed;
    return {
      sentiment: 'neutral',
      intent: 'not_sure',
      summary: 'No se pudo analizar la respuesta',
      score: 0,
      suggested_next_action: 'wait',
    };
  }

  async generateTemplate(instructions, tone = 'professional') {
    const toneLabel = tone === 'professional' ? 'Profesional pero amigable' : tone === 'casual' ? 'Casual y cercano' : 'Formal';
    const prompt = `Eres un copywriter de ventas B2B. Genera un template de mensaje de WhatsApp para una campaña de prospección.

ESTRUCTURA QUE DEBE TENER EL TEMPLATE:
1. Saludo natural mencionando que escribes de Bykor.
2. Mención directa de su negocio ({{business_name}}) y cómo el sistema POS agiliza sus ventas, inventario y genera reportes dinámicos.
3. Mención breve para ver más servicios/productos en la web (https://bykor.co).
4. Pregunta final abierta (CTA) para iniciar conversación.

Instrucciones del usuario: "${instructions}"

Tono: ${toneLabel}

Reglas:
- El template DEBE incluir el placeholder {{business_name}} donde corresponda. No uses {{name}} ni {{location}}
- Debe sonar natural, no a spam
- Varía los sinónimos, la apertura y el cierre para que sea un texto único
- No uses emojis
- Separa los párrafos con saltos de línea para que no sea texto corrido
- Responde SOLO con el template, sin introducción ni etiquetas`;

    const content = await this._callWithRetry({
      model: 'deepseek-v4-flash',
      messages: [
        { role: 'system', content: 'Eres un copywriter de ventas B2B experto en mensajes de WhatsApp.' },
        { role: 'user', content: prompt },
      ],
      max_tokens: 5000,
      temperature: 0.8,
    });

    return content.trim();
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

    const parsed = safeJsonParse(response.choices[0].message.content);
    if (parsed) return parsed;
    return {
      message: 'Hola, ¿qué te pareció la información que te compartí?',
      timing: 'wait_3_days',
      reason: 'No se pudo analizar la sugerencia de la IA',
    };
  }
}
