'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

const PLAN_LIMITS: Record<string, number> = { starter: 0, pro: 2000, max: 5000 };

interface Business {
  name: string;
  segment: string | null;
  city: string | null;
  phone: string | null;
  whatsapp: string | null;
  address: string | null;
  hours: string | null;
  services: string | null;
  faqs: string | null;
  widget_mode: string;
  widget_color: string;
  widget_name: string;
  plan: string;
}

export function ConfigForm({ business }: { business: Business }) {
  const [form, setForm] = useState({
    name: business.name ?? '',
    segment: business.segment ?? '',
    city: business.city ?? '',
    phone: business.phone ?? '',
    whatsapp: business.whatsapp ?? '',
    address: business.address ?? '',
    hours: business.hours ?? '',
    services: business.services ?? '',
    faqs: business.faqs ?? '',
    widgetMode: business.widget_mode ?? 'flow',
    widgetColor: business.widget_color ?? '#1D9E75',
    widgetName: business.widget_name ?? 'Assistente',
  });
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const set = (key: string) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function save(fields: Partial<typeof form>) {
    setSaving(true);
    try {
      const res = await fetch('/api/business', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      });
      if (res.ok) {
        toast({ title: 'Salvo!', description: 'Configurações atualizadas com sucesso.' });
      } else {
        const d = await res.json();
        toast({ title: 'Erro ao salvar', description: d.error, variant: 'destructive' });
      }
    } finally {
      setSaving(false);
    }
  }

  const plan = business.plan;
  const aiEnabled = plan === 'pro' || plan === 'max';

  return (
    <Tabs defaultValue="business">
      <TabsList className="mb-6">
        <TabsTrigger value="business">Negócio</TabsTrigger>
        <TabsTrigger value="widget">Widget</TabsTrigger>
        <TabsTrigger value="plan">Plano</TabsTrigger>
      </TabsList>

      {/* --- NEGÓCIO TAB --- */}
      <TabsContent value="business">
        <Card>
          <CardHeader>
            <CardTitle>Informações do negócio</CardTitle>
            <CardDescription>Estas informações são usadas pelo assistente IA para responder clientes.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nome do negócio</Label>
                <Input value={form.name} onChange={set('name')} placeholder="Barbearia do João" />
              </div>
              <div className="space-y-2">
                <Label>Segmento</Label>
                <Input value={form.segment} onChange={set('segment')} placeholder="barbearia" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Cidade</Label>
                <Input value={form.city} onChange={set('city')} placeholder="Campo Grande" />
              </div>
              <div className="space-y-2">
                <Label>Telefone</Label>
                <Input value={form.phone} onChange={set('phone')} placeholder="(67) 9999-9999" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>WhatsApp</Label>
                <Input value={form.whatsapp} onChange={set('whatsapp')} placeholder="5567999999999" />
              </div>
              <div className="space-y-2">
                <Label>Endereço</Label>
                <Input value={form.address} onChange={set('address')} placeholder="Rua X, 123" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Horários de funcionamento</Label>
              <Input value={form.hours} onChange={set('hours')} placeholder="Seg-Sex 9h-18h, Sáb 9h-13h" />
            </div>
            <div className="space-y-2">
              <Label>Serviços e preços</Label>
              <Textarea
                value={form.services}
                onChange={set('services')}
                placeholder={"Corte masculino — R$35\nBarba — R$25\nCombo — R$50"}
                rows={5}
              />
            </div>
            <div className="space-y-2">
              <Label>Perguntas frequentes</Label>
              <Textarea
                value={form.faqs}
                onChange={set('faqs')}
                placeholder={"Aceita cartão? Sim, todas as bandeiras.\nFaz agendamento? Sim, pelo WhatsApp."}
                rows={4}
              />
            </div>
            <Button
              onClick={() => save({
                name: form.name, segment: form.segment, city: form.city,
                phone: form.phone, whatsapp: form.whatsapp, address: form.address,
                hours: form.hours, services: form.services, faqs: form.faqs,
              })}
              disabled={saving}
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Salvar
            </Button>
          </CardContent>
        </Card>
      </TabsContent>

      {/* --- WIDGET TAB --- */}
      <TabsContent value="widget">
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Aparência do widget</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Nome do assistente</Label>
                <Input
                  value={form.widgetName}
                  onChange={set('widgetName')}
                  placeholder="Assistente"
                />
              </div>
              <div className="space-y-2">
                <Label>Cor principal</Label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={form.widgetColor}
                    onChange={(e) => setForm((f) => ({ ...f, widgetColor: e.target.value }))}
                    className="w-12 h-10 rounded-md border border-input cursor-pointer p-1"
                  />
                  <Input
                    value={form.widgetColor}
                    onChange={(e) => setForm((f) => ({ ...f, widgetColor: e.target.value }))}
                    placeholder="#1D9E75"
                    className="flex-1"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label>Modo Assistente IA</Label>
                  <p className="text-sm text-muted-foreground">
                    {aiEnabled ? 'Respostas geradas por IA' : 'Disponível no plano Pro'}
                  </p>
                </div>
                <Switch
                  checked={form.widgetMode === 'ai'}
                  disabled={!aiEnabled}
                  onCheckedChange={(checked) =>
                    setForm((f) => ({ ...f, widgetMode: checked ? 'ai' : 'flow' }))
                  }
                />
              </div>

              <Button
                onClick={() => save({
                  widgetMode: form.widgetMode,
                  widgetColor: form.widgetColor,
                  widgetName: form.widgetName,
                })}
                disabled={saving}
              >
                {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Salvar widget
              </Button>
            </CardContent>
          </Card>

          {/* Live preview */}
          <Card>
            <CardHeader>
              <CardTitle>Preview</CardTitle>
              <CardDescription>Prévia do widget com as configurações atuais</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative bg-muted rounded-lg h-80 overflow-hidden">
                {/* Simulated website background */}
                <div className="absolute inset-0 p-4 opacity-30">
                  <div className="h-4 bg-gray-300 rounded w-1/3 mb-2" />
                  <div className="h-3 bg-gray-200 rounded w-full mb-1" />
                  <div className="h-3 bg-gray-200 rounded w-5/6 mb-1" />
                  <div className="h-3 bg-gray-200 rounded w-4/6" />
                </div>

                {/* Widget button preview */}
                <button
                  className="absolute bottom-4 right-4 w-14 h-14 rounded-full flex items-center justify-center shadow-lg text-white text-2xl"
                  style={{ backgroundColor: form.widgetColor }}
                >
                  💬
                </button>

                {/* Mini chat window */}
                <div className="absolute bottom-20 right-4 w-56 bg-white rounded-xl shadow-xl border overflow-hidden">
                  <div
                    className="px-3 py-2 text-white text-sm font-medium"
                    style={{ backgroundColor: form.widgetColor }}
                  >
                    {form.widgetName || 'Assistente'}
                  </div>
                  <div className="p-3">
                    <div className="bg-gray-100 rounded-lg px-3 py-2 text-xs text-gray-700">
                      Olá! Como posso ajudar?
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      {/* --- PLANO TAB --- */}
      <TabsContent value="plan">
        <Card>
          <CardHeader>
            <CardTitle>Seu plano</CardTitle>
            <CardDescription>Gerencie sua assinatura</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Badge className="text-base px-3 py-1">
                {plan.charAt(0).toUpperCase() + plan.slice(1)}
              </Badge>
              <span className="text-muted-foreground">plano atual</span>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              {[
                { id: 'starter', name: 'Starter', price: 'R$49/mês', limit: 'Fluxo ilimitado', ai: 'Sem IA' },
                { id: 'pro', name: 'Pro', price: 'R$99/mês', limit: '2.000 msgs IA/mês', ai: 'Modo IA' },
                { id: 'max', name: 'Max', price: 'R$179/mês', limit: '5.000 msgs IA/mês', ai: 'Modo IA' },
              ].map((p) => (
                <div
                  key={p.id}
                  className={`rounded-lg border-2 p-4 space-y-2 ${plan === p.id ? 'border-primary bg-primary/5' : 'border-border'}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{p.name}</span>
                    {plan === p.id && <Badge variant="secondary">Atual</Badge>}
                  </div>
                  <p className="text-xl font-bold">{p.price}</p>
                  <p className="text-sm text-muted-foreground">{p.limit}</p>
                  <p className="text-sm text-muted-foreground">{p.ai}</p>
                  {plan !== p.id && (
                    <Button variant="outline" size="sm" className="w-full mt-2">
                      Fazer upgrade
                    </Button>
                  )}
                </div>
              ))}
            </div>

            <p className="text-xs text-muted-foreground">
              Para alterar seu plano, entre em contato com o suporte. Integração de pagamentos em breve.
            </p>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
