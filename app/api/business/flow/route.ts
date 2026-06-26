import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import sql from '@/lib/db';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

  const businessId = (session as any).businessId;
  const [row] = await sql`
    SELECT tree FROM flow_trees WHERE business_id = ${businessId}
  `;

  if (!row) return NextResponse.json({ tree: {} });
  return NextResponse.json({ tree: JSON.parse(row.tree as string) });
}

export async function PUT(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

  const businessId = (session as any).businessId;
  const { tree } = await request.json();

  if (!tree || typeof tree !== 'object') {
    return NextResponse.json({ error: 'Árvore inválida' }, { status: 400 });
  }

  await sql`
    INSERT INTO flow_trees (business_id, tree)
    VALUES (${businessId}, ${JSON.stringify(tree)})
    ON CONFLICT (business_id)
    DO UPDATE SET tree = ${JSON.stringify(tree)}, updated_at = NOW()
  `;

  return NextResponse.json({ success: true });
}
