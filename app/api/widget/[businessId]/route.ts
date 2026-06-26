import { NextRequest, NextResponse } from 'next/server';
import sql from '@/lib/db';

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}

export async function GET(
  _request: NextRequest,
  { params }: { params: { businessId: string } }
) {
  const headers = corsHeaders();
  try {
    const [business] = await sql`
      SELECT
        b.name, b.segment, b.city, b.phone, b.whatsapp,
        b.widget_mode, b.widget_color, b.widget_name, b.plan,
        ft.tree
      FROM businesses b
      LEFT JOIN flow_trees ft ON ft.business_id = b.id
      WHERE b.public_id = ${params.businessId}
    `;

    if (!business) {
      return NextResponse.json({ error: 'Negócio não encontrado' }, { status: 404, headers });
    }

    const response: Record<string, unknown> = {
      name: business.name,
      segment: business.segment,
      widgetMode: business.widget_mode,
      widgetColor: business.widget_color,
      widgetName: business.widget_name,
      phone: business.phone,
      whatsapp: business.whatsapp,
      plan: business.plan,
    };

    if (business.widget_mode === 'flow' && business.tree) {
      response.flowTree = JSON.parse(business.tree as string);
    }

    return NextResponse.json(response, { headers });
  } catch (err) {
    console.error('Widget config error:', err);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500, headers });
  }
}
