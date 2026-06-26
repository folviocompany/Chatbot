import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import sql from '@/lib/db';
import { EmbedCodeBlock } from '@/components/EmbedCodeBlock';
import { UsageBar } from '@/components/UsageBar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Settings, GitBranch } from 'lucide-react';
import Link from 'next/link';

const PLAN_LIMITS: Record<string, number> = { starter: 0, pro: 2000, max: 5000 };
const PLAN_LABELS: Record<string, string> = { starter: 'Starter', pro: 'Pro', max: 'Max' };
const PLAN_PRICES: Record<string, string> = { starter: 'R$49/mês', pro: 'R$99/mês', max: 'R$179/mês' };

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const businessId = (session as any)?.businessId;

  const [business] = await sql`
    SELECT public_id, name, plan, ai_msgs_used, ai_msgs_reset, widget_mode, widget_color, widget_name
    FROM businesses WHERE id = ${businessId}
  `;

  const plan = business?.plan ?? 'starter';
  const msgsUsed = business?.ai_msgs_used ?? 0;
  const msgsLimit = PLAN_LIMITS[plan] ?? 0;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Olá, {business?.name ?? 'Negócio'}!</h1>
        <p className="text-muted-foreground mt-1">Gerencie seu chatbot e acompanhe o uso.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Plan card */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Plano atual</CardTitle>
              <Badge>{PLAN_LABELS[plan]}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{PLAN_PRICES[plan]}</p>
            <p className="text-sm text-muted-foreground mt-1">
              Modo: {business?.widget_mode === 'ai' ? 'Assistente IA' : 'Fluxo de botões'}
            </p>
            {plan !== 'max' && (
              <Button variant="outline" size="sm" className="mt-3">
                Fazer upgrade
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Usage card */}
        {plan !== 'starter' && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Mensagens IA usadas</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {msgsUsed} <span className="text-sm font-normal text-muted-foreground">/ {msgsLimit}</span>
              </p>
              <UsageBar used={msgsUsed} limit={msgsLimit} className="mt-3" />
              <p className="text-xs text-muted-foreground mt-2">
                Renovação mensal automática
              </p>
            </CardContent>
          </Card>
        )}

        {plan === 'starter' && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Modo IA</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Disponível a partir do plano <strong>Pro</strong>. Respostas geradas por IA com contexto do seu negócio.
              </p>
              <Button variant="outline" size="sm" className="mt-3">
                Ver planos
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Embed code */}
      <Card>
        <CardHeader>
          <CardTitle>Instalar no seu site</CardTitle>
          <CardDescription>
            Cole este código no seu site antes do fechamento da tag <code>&lt;/body&gt;</code>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EmbedCodeBlock
            publicId={business?.public_id ?? ''}
            appUrl={appUrl}
          />
        </CardContent>
      </Card>

      {/* Quick actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Settings className="w-4 h-4 text-primary" />
              Configurações
            </CardTitle>
            <CardDescription>Atualize as informações do seu negócio e customize o widget</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/config">Abrir configurações</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-primary" />
              Editor de Fluxo
            </CardTitle>
            <CardDescription>Edite a árvore de decisão do modo Fluxo de botões</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/flow">Editar fluxo</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
