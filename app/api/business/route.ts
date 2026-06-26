import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import sql from '@/lib/db';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

  const businessId = (session as any).businessId;
  const [business] = await sql`
    SELECT id, public_id, name, segment, city, phone, whatsapp, address, hours,
           services, faqs, widget_mode, widget_color, widget_name, plan,
           ai_msgs_used, ai_msgs_reset, owner_email, created_at, updated_at
    FROM businesses
    WHERE id = ${businessId}
  `;

  if (!business) return NextResponse.json({ error: 'Não encontrado' }, { status: 404 });
  return NextResponse.json(business);
}

// camelCase body key → snake_case DB column
const FIELD_MAP: Record<string, string> = {
  widgetMode: 'widget_mode',
  widgetColor: 'widget_color',
  widgetName: 'widget_name',
};

const ALLOWED_FIELDS = [
  'name', 'segment', 'city', 'phone', 'whatsapp', 'address',
  'hours', 'services', 'faqs', 'widgetMode', 'widgetColor', 'widgetName',
];

export async function PATCH(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

  const businessId = (session as any).businessId;
  const body = await request.json();

  // Build a map of snake_case column → value for fields present in the body
  const updates: Record<string, unknown> = {};
  for (const key of ALLOWED_FIELDS) {
    if (key in body) {
      const col = FIELD_MAP[key] ?? key;
      updates[col] = body[key];
    }
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: 'Nenhum campo para atualizar' }, { status: 400 });
  }

  // Use COALESCE: if value is provided, use it; otherwise keep existing
  const v = (col: string) => updates[col] as string ?? null;

  await sql`
    UPDATE businesses
    SET
      name         = COALESCE(${v('name')},         name),
      segment      = COALESCE(${v('segment')},      segment),
      city         = COALESCE(${v('city')},         city),
      phone        = COALESCE(${v('phone')},        phone),
      whatsapp     = COALESCE(${v('whatsapp')},     whatsapp),
      address      = COALESCE(${v('address')},      address),
      hours        = COALESCE(${v('hours')},        hours),
      services     = COALESCE(${v('services')},     services),
      faqs         = COALESCE(${v('faqs')},         faqs),
      widget_mode  = COALESCE(${v('widget_mode')},  widget_mode),
      widget_color = COALESCE(${v('widget_color')}, widget_color),
      widget_name  = COALESCE(${v('widget_name')},  widget_name),
      updated_at   = NOW()
    WHERE id = ${businessId}
  `;

  return NextResponse.json({ success: true });
}
