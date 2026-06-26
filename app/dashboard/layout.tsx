import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { DashboardNav } from './nav';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/login');

  return (
    <div className="flex min-h-screen bg-muted/30">
      <DashboardNav session={session} />
      <main className="flex-1 overflow-auto">
        <div className="container max-w-5xl py-8 px-4 md:px-8">{children}</div>
      </main>
    </div>
  );
}
