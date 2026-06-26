import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import sql from '@/lib/db';
import { ConversationsList } from './conversations-list';

export default async function AnalyticsPage() {
  const session = await getServerSession(authOptions);
  const businessId = (session as any)?.businessId;

  const [business] = await sql`
    SELECT widget_mode, plan FROM businesses WHERE id = ${businessId}
  `;

  const conversations = await sql`
    SELECT id, session_id, messages, created_at, updated_at
    FROM conversations
    WHERE business_id = ${businessId}
    ORDER BY updated_at DESC
    LIMIT 50
  `;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Analytics</h1>
        <p className="text-muted-foreground mt-1">
          Histórico de conversas do Modo IA.
        </p>
      </div>

      {business?.widget_mode !== 'ai' ? (
        <div className="rounded-lg border bg-muted/30 p-8 text-center text-muted-foreground">
          <p className="text-lg font-medium">Modo IA não ativo</p>
          <p className="text-sm mt-1">
            O registro de conversas só está disponível no Modo IA.{' '}
            {business?.plan === 'starter' && 'Faça upgrade para o plano Pro para usar o Modo IA.'}
          </p>
        </div>
      ) : conversations.length === 0 ? (
        <div className="rounded-lg border bg-muted/30 p-8 text-center text-muted-foreground">
          <p>Nenhuma conversa registrada ainda.</p>
        </div>
      ) : (
        <ConversationsList conversations={conversations as any[]} />
      )}
    </div>
  );
}
