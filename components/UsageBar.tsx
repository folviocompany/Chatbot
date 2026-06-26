import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface UsageBarProps {
  used: number;
  limit: number;
  className?: string;
}

export function UsageBar({ used, limit, className }: UsageBarProps) {
  const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  return (
    <div className={cn('space-y-1', className)}>
      <Progress value={pct} className={cn('h-2', pct >= 90 && '[&>div]:bg-destructive')} />
      <p className="text-xs text-muted-foreground text-right">{pct}%</p>
    </div>
  );
}
