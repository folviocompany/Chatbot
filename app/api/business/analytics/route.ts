import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import sql from '@/lib/db';

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

  const businessId = (session as any).businessId;
  const { searchParams } = new URL(request.url);
  const limit = Math.min(Number(searchParams.get('limit') ?? '50'), 100);

  const conversations = await sql`
    SELECT id, session_id, messages, created_at, updated_at
    FROM conversations
    WHERE business_id = ${businessId}
    ORDER BY updated_at DESC
    LIMIT ${limit}
  `;

  return NextResponse.json({ conversations });
}
