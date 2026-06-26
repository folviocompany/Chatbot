import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import sql from '@/lib/db';
import { ConfigForm } from './config-form';

export default async function ConfigPage() {
  const session = await getServerSession(authOptions);
  const businessId = (session as any)?.businessId;

  const [business] = await sql`
    SELECT name, segment, city, phone, whatsapp, address, hours, services, faqs,
           widget_mode, widget_color, widget_name, plan
    FROM businesses WHERE id = ${businessId}
  `;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Configurações</h1>
        <p className="text-muted-foreground mt-1">Personalize o chatbot do seu negócio.</p>
      </div>
      <ConfigForm business={business as any} />
    </div>
  );
}
