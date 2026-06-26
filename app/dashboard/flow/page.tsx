import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import sql from '@/lib/db';
import { FlowEditor } from '@/components/FlowEditor';

export default async function FlowPage() {
  const session = await getServerSession(authOptions);
  const businessId = (session as any)?.businessId;

  const [row] = await sql`
    SELECT tree FROM flow_trees WHERE business_id = ${businessId}
  `;

  const tree = row?.tree ? JSON.parse(row.tree as string) : {
    start: {
      message: 'Olá! Como posso ajudar?',
      options: [{ label: 'Falar com atendente', next: 'whatsapp' }],
    },
    whatsapp: {
      message: 'Clique abaixo para falar com nossa equipe!',
      action: 'whatsapp',
    },
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Editor de Fluxo</h1>
        <p className="text-muted-foreground mt-1">
          Edite a árvore de decisão do modo Fluxo de botões.
        </p>
      </div>
      <FlowEditor initialTree={tree} />
    </div>
  );
}
