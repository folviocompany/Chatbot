import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import sql from '@/lib/db';

const PLAN_LIMITS: Record<string, number> = { starter: 0, pro: 2000, max: 5000 };

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

  const businessId = (session as any).businessId;
  const [business] = await sql`
    SELECT plan, ai_msgs_used, ai_msgs_reset
    FROM businesses
    WHERE id = ${businessId}
  `;

  if (!business) return NextResponse.json({ error: 'Não encontrado' }, { status: 404 });

  const plan = business.plan as string;
  return NextResponse.json({
    plan,
    msgsUsed: business.ai_msgs_used,
    msgsLimit: PLAN_LIMITS[plan] ?? 0,
    resetDate: business.ai_msgs_reset,
  });
}
