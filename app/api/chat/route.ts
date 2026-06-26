import { NextRequest, NextResponse } from 'next/server';
import sql from '@/lib/db';
import { generateChatResponse, type ChatMessage } from '@/lib/claude';

const PLAN_LIMITS: Record<string, number> = { starter: 0, pro: 2000, max: 5000 };

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}

export async function POST(request: NextRequest) {
  const headers = corsHeaders();
  try {
    const body = await request.json();
    const { businessId, sessionId, message, history = [] } = body;

    if (!businessId || !sessionId || !message) {
      return NextResponse.json({ error: 'Parâmetros inválidos' }, { status: 400, headers });
    }

    const [business] = await sql`
      SELECT id, name, segment, city, address, phone, whatsapp, hours, services, faqs,
             widget_mode, plan, ai_msgs_used, ai_msgs_reset
      FROM businesses
      WHERE public_id = ${businessId}
    `;

    if (!business) {
      return NextResponse.json({ error: 'Negócio não encontrado' }, { status: 404, headers });
    }

    if (business.widget_mode !== 'ai') {
      return NextResponse.json({ error: 'Modo IA não ativo' }, { status: 403, headers });
    }

    const plan = business.plan as string;
    const limit = PLAN_LIMITS[plan] ?? 0;
    if (limit === 0) {
      return NextResponse.json({ error: 'Plano não suporta IA' }, { status: 403, headers });
    }

    // Reset monthly quota if needed
    const resetDate = new Date(business.ai_msgs_reset as string);
    const now = new Date();
    let msgsUsed = business.ai_msgs_used as number;

    if (
      resetDate.getUTCMonth() !== now.getUTCMonth() ||
      resetDate.getUTCFullYear() !== now.getUTCFullYear()
    ) {
      msgsUsed = 0;
      await sql`
        UPDATE businesses
        SET ai_msgs_used = 0, ai_msgs_reset = CURRENT_DATE
        WHERE id = ${business.id as number}
      `;
    }

    if (msgsUsed >= limit) {
      return NextResponse.json(
        { error: 'Limite de mensagens atingido', msgsUsed, msgsLimit: limit },
        { status: 429, headers }
      );
    }

    const reply = await generateChatResponse(
      {
        name: business.name as string,
        segment: business.segment as string | null,
        city: business.city as string | null,
        address: business.address as string | null,
        phone: business.phone as string | null,
        whatsapp: business.whatsapp as string | null,
        hours: business.hours as string | null,
        services: business.services as string | null,
        faqs: business.faqs as string | null,
      },
      history as ChatMessage[],
      message as string
    );

    await sql`
      UPDATE businesses
      SET ai_msgs_used = ai_msgs_used + 1, updated_at = NOW()
      WHERE id = ${business.id as number}
    `;

    const newMsgsUsed = msgsUsed + 1;

    // Upsert conversation
    const messages = [...(history as ChatMessage[]), { role: 'user', content: message }, { role: 'assistant', content: reply }];
    const existing = await sql`SELECT id FROM conversations WHERE session_id = ${sessionId as string}`;
    if (existing.length > 0) {
      await sql`UPDATE conversations SET messages = ${JSON.stringify(messages)}, updated_at = NOW() WHERE session_id = ${sessionId as string}`;
    } else {
      await sql`INSERT INTO conversations (business_id, session_id, messages) VALUES (${business.id as number}, ${sessionId as string}, ${JSON.stringify(messages)})`;
    }

    return NextResponse.json(
      { reply, msgsUsed: newMsgsUsed, msgsLimit: limit },
      { headers }
    );
  } catch (err) {
    console.error('Chat error:', err);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500, headers });
  }
}
