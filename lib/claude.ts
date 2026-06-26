import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

interface BusinessContext {
  name: string;
  segment: string | null;
  city: string | null;
  address: string | null;
  phone: string | null;
  whatsapp: string | null;
  hours: string | null;
  services: string | null;
  faqs: string | null;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

function buildSystemPrompt(b: BusinessContext): string {
  return `Você é o assistente virtual de ${b.name}, um(a) ${b.segment || 'negócio'} localizado(a) em ${b.city || 'nossa cidade'}.
Responda de forma cordial, objetiva e em português brasileiro.

INFORMAÇÕES DO NEGÓCIO:
- Endereço: ${b.address || 'Não informado'}
- Telefone: ${b.phone || 'Não informado'}
- WhatsApp: ${b.whatsapp || 'Não informado'}
- Horários: ${b.hours || 'Não informado'}

SERVIÇOS E PREÇOS:
${b.services || 'Consulte-nos para mais informações.'}

PERGUNTAS FREQUENTES:
${b.faqs || 'Entre em contato para esclarecer suas dúvidas.'}

REGRAS:
- Responda APENAS sobre este negócio
- Nunca invente preços ou informações não listadas acima
- Se não souber, oriente o cliente a entrar em contato pelo WhatsApp
- Seja breve (máximo 3 linhas por resposta)
- Nunca saia do papel de assistente deste negócio`;
}

export async function generateChatResponse(
  business: BusinessContext,
  history: ChatMessage[],
  newMessage: string
): Promise<string> {
  const messages = [
    ...history.map((m) => ({ role: m.role, content: m.content })),
    { role: 'user' as const, content: newMessage },
  ];

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 300,
    system: buildSystemPrompt(business),
    messages,
  });

  const content = response.content[0];
  if (content.type !== 'text') throw new Error('Unexpected response type');
  return content.text;
}
