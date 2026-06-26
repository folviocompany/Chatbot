'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { MessageSquare, LayoutDashboard, Settings, GitBranch, BarChart2, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Visão geral', icon: LayoutDashboard, exact: true },
  { href: '/dashboard/config', label: 'Configurações', icon: Settings, exact: false },
  { href: '/dashboard/flow', label: 'Editor de fluxo', icon: GitBranch, exact: false },
  { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart2, exact: false },
];

const PLAN_LABELS: Record<string, string> = { starter: 'Starter', pro: 'Pro', max: 'Max' };

export function DashboardNav({ session }: { session: any }) {
  const pathname = usePathname();
  const plan = session?.plan ?? 'starter';

  return (
    <aside className="w-64 shrink-0 border-r bg-background hidden md:flex flex-col">
      <div className="p-6 border-b">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground">
            <MessageSquare className="w-4 h-4" />
          </div>
          <span className="font-bold text-lg">ChatWidget</span>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                active
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t space-y-3">
        <div className="flex items-center gap-2 px-3">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{session?.user?.name}</p>
            <p className="text-xs text-muted-foreground truncate">{session?.user?.email}</p>
          </div>
          <Badge variant="secondary">{PLAN_LABELS[plan]}</Badge>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-muted-foreground"
          onClick={() => signOut({ callbackUrl: '/login' })}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sair
        </Button>
      </div>
    </aside>
  );
}
