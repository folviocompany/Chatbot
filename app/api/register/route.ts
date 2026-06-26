import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import sql from '@/lib/db';

function generatePublicId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const random = Array.from({ length: 8 }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join('');
  return `biz_${random}`;
}

const DEFAULT_FLOW_TREE = JSON.stringify({
  start: {
    message: 'Olá! Sou o assistente virtual. Como posso ajudar você hoje?',
    options: [{ label: 'Falar com atendente', next: 'whatsapp' }],
  },
  whatsapp: {
    message: 'Clique abaixo para falar com nossa equipe pelo WhatsApp!',
    action: 'whatsapp',
  },
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, segment, city, email, password } = body;

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Campos obrigatórios ausentes' }, { status: 400 });
    }

    const existing = await sql`SELECT id FROM businesses WHERE owner_email = ${email}`;
    if (existing.length > 0) {
      return NextResponse.json({ error: 'Email já cadastrado' }, { status: 409 });
    }

    const passwordHash = bcrypt.hashSync(password, 12);

    let publicId = generatePublicId();
    let attempts = 0;
    while (attempts < 5) {
      const conflict = await sql`SELECT id FROM businesses WHERE public_id = ${publicId}`;
      if (conflict.length === 0) break;
      publicId = generatePublicId();
      attempts++;
    }

    const [business] = await sql`
      INSERT INTO businesses (name, segment, city, owner_email, password_hash, public_id)
      VALUES (${name}, ${segment || null}, ${city || null}, ${email}, ${passwordHash}, ${publicId})
      RETURNING id, public_id
    `;

    await sql`
      INSERT INTO flow_trees (business_id, tree)
      VALUES (${business.id}, ${DEFAULT_FLOW_TREE})
    `;

    return NextResponse.json(
      { businessId: business.id, publicId: business.public_id },
      { status: 201 }
    );
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
