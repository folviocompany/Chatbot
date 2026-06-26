'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2, Save, Loader2, ArrowRight, Upload, FileJson, CheckCircle2, XCircle } from 'lucide-react';
import type { FlowTree, FlowNode, FlowOption } from '@/types';

// ─── Templates pré-definidos ──────────────────────────────────────────────────

const TEMPLATES: { name: string; emoji: string; tree: FlowTree }[] = [
  {
    name: 'Barbearia',
    emoji: '✂️',
    tree: {
      start: {
        message: 'Olá! Sou o assistente da Barbearia. Como posso ajudar?',
        options: [
          { label: 'Ver serviços e preços', next: 'servicos' },
          { label: 'Agendar horário', next: 'agendamento' },
          { label: 'Endereço e horários', next: 'localizacao' },
          { label: 'Falar com atendente', next: 'whatsapp' },
        ],
      },
      servicos: {
        message: 'Nossos serviços:',
        options: [
          { label: '✂️ Corte — R$35', next: 'corte' },
          { label: '🪒 Barba — R$25', next: 'barba' },
          { label: '✂️🪒 Combo — R$50', next: 'combo' },
          { label: '⬅️ Voltar', next: 'start' },
        ],
      },
      corte: {
        message: 'Corte masculino por R$35. Inclui lavagem e finalização. Deseja agendar?',
        options: [
          { label: 'Sim, quero agendar', next: 'agendamento' },
          { label: 'Ver outros serviços', next: 'servicos' },
        ],
      },
      barba: {
        message: 'Barba completa por R$25. Inclui toalha quente e hidratação. Deseja agendar?',
        options: [
          { label: 'Sim, quero agendar', next: 'agendamento' },
          { label: 'Ver outros serviços', next: 'servicos' },
        ],
      },
      combo: {
        message: 'Combo corte + barba por R$50. Economize R$10! Deseja agendar?',
        options: [
          { label: 'Sim, quero agendar', next: 'agendamento' },
          { label: 'Ver outros serviços', next: 'servicos' },
        ],
      },
      agendamento: {
        message: 'Para agendar, entre em contato pelo WhatsApp. É rápido!',
        action: 'whatsapp',
      },
      localizacao: {
        message: 'Estamos na Rua X, 123. Funcionamos Seg-Sex das 9h às 18h e Sáb das 9h às 13h.',
        options: [
          { label: 'Falar pelo WhatsApp', next: 'whatsapp' },
          { label: '⬅️ Voltar', next: 'start' },
        ],
      },
      whatsapp: {
        message: 'Clique abaixo para falar com a gente pelo WhatsApp!',
        action: 'whatsapp',
      },
    },
  },
  {
    name: 'Pet Shop',
    emoji: '🐾',
    tree: {
      start: {
        message: 'Olá! Sou o assistente do Pet Shop. Como posso ajudar?',
        options: [
          { label: 'Banho e tosa', next: 'banho_tosa' },
          { label: 'Veterinário', next: 'veterinario' },
          { label: 'Produtos e rações', next: 'produtos' },
          { label: 'Agendar serviço', next: 'agendamento' },
          { label: 'Falar com atendente', next: 'whatsapp' },
        ],
      },
      banho_tosa: {
        message: 'Nossos serviços de banho e tosa:',
        options: [
          { label: '🛁 Banho — a partir de R$40', next: 'banho' },
          { label: '✂️ Tosa — a partir de R$50', next: 'tosa' },
          { label: '🛁✂️ Banho + Tosa — a partir de R$80', next: 'combo_pet' },
          { label: '⬅️ Voltar', next: 'start' },
        ],
      },
      banho: {
        message: 'Banho completo com secagem a partir de R$40 (varia pelo porte do pet). Deseja agendar?',
        options: [
          { label: 'Sim, agendar banho', next: 'agendamento' },
          { label: '⬅️ Voltar', next: 'banho_tosa' },
        ],
      },
      tosa: {
        message: 'Tosa higiênica ou completa a partir de R$50. Deseja agendar?',
        options: [
          { label: 'Sim, agendar tosa', next: 'agendamento' },
          { label: '⬅️ Voltar', next: 'banho_tosa' },
        ],
      },
      combo_pet: {
        message: 'Combo banho + tosa a partir de R$80. Melhor custo-benefício! Deseja agendar?',
        options: [
          { label: 'Sim, agendar combo', next: 'agendamento' },
          { label: '⬅️ Voltar', next: 'banho_tosa' },
        ],
      },
      veterinario: {
        message: 'Temos consultas veterinárias disponíveis. O que você precisa?',
        options: [
          { label: 'Consulta geral', next: 'agendamento' },
          { label: 'Vacinas', next: 'vacinas' },
          { label: '⬅️ Voltar', next: 'start' },
        ],
      },
      vacinas: {
        message: 'Aplicamos as principais vacinas para cães e gatos. Entre em contato para verificar disponibilidade.',
        action: 'whatsapp',
      },
      produtos: {
        message: 'Temos rações, brinquedos, coleiras, medicamentos e muito mais! Venha nos visitar ou fale pelo WhatsApp.',
        options: [
          { label: 'Falar pelo WhatsApp', next: 'whatsapp' },
          { label: '⬅️ Voltar', next: 'start' },
        ],
      },
      agendamento: {
        message: 'Para agendar, fale pelo WhatsApp informando: nome do pet, raça, porte e serviço desejado. 🐶',
        action: 'whatsapp',
      },
      whatsapp: {
        message: 'Clique abaixo para falar com nossa equipe pelo WhatsApp!',
        action: 'whatsapp',
      },
    },
  },
  {
    name: 'Restaurante',
    emoji: '🍽️',
    tree: {
      start: {
        message: 'Olá! Bem-vindo ao nosso restaurante! Como posso ajudar?',
        options: [
          { label: '📋 Ver cardápio', next: 'cardapio' },
          { label: '📅 Fazer reserva', next: 'reserva' },
          { label: '🛵 Delivery', next: 'delivery' },
          { label: '📍 Endereço e horários', next: 'localizacao' },
          { label: '💬 Falar com atendente', next: 'whatsapp' },
        ],
      },
      cardapio: {
        message: 'O que você quer ver no cardápio?',
        options: [
          { label: '🥩 Pratos principais', next: 'pratos' },
          { label: '🍰 Sobremesas', next: 'sobremesas' },
          { label: '🥤 Bebidas', next: 'bebidas' },
          { label: '⬅️ Voltar', next: 'start' },
        ],
      },
      pratos: {
        message: 'Nossos pratos principais incluem opções de carne, frango, peixe e vegetariano. Cardápio completo pelo WhatsApp ou no local.',
        options: [
          { label: 'Ver cardápio completo', next: 'whatsapp' },
          { label: '⬅️ Voltar', next: 'cardapio' },
        ],
      },
      sobremesas: {
        message: 'Temos tortas, pudins, sorvetes e muito mais! Perfeito para adoçar o dia. 🍮',
        options: [
          { label: 'Fazer reserva', next: 'reserva' },
          { label: '⬅️ Voltar', next: 'cardapio' },
        ],
      },
      bebidas: {
        message: 'Sucos naturais, refrigerantes, cervejas artesanais e drinks especiais. 🥤',
        options: [
          { label: 'Fazer reserva', next: 'reserva' },
          { label: '⬅️ Voltar', next: 'cardapio' },
        ],
      },
      reserva: {
        message: 'Para fazer uma reserva, fale pelo WhatsApp informando: data, horário e número de pessoas.',
        action: 'whatsapp',
      },
      delivery: {
        message: 'Fazemos delivery! Peça pelo WhatsApp ou pelos apps de entrega. Tempo médio: 40-60 min.',
        options: [
          { label: 'Pedir pelo WhatsApp', next: 'whatsapp' },
          { label: '⬅️ Voltar', next: 'start' },
        ],
      },
      localizacao: {
        message: 'Estamos na Rua X, 123. Funcionamos de Ter-Dom das 11h às 23h. Segunda fechado.',
        options: [
          { label: 'Fazer reserva', next: 'reserva' },
          { label: '⬅️ Voltar', next: 'start' },
        ],
      },
      whatsapp: {
        message: 'Clique abaixo para falar com nossa equipe pelo WhatsApp!',
        action: 'whatsapp',
      },
    },
  },
  {
    name: 'Clínica / Consultório',
    emoji: '🏥',
    tree: {
      start: {
        message: 'Olá! Bem-vindo à nossa clínica. Como posso ajudar?',
        options: [
          { label: '📅 Agendar consulta', next: 'agendar' },
          { label: '👨‍⚕️ Nossos especialistas', next: 'especialistas' },
          { label: '💊 Planos e convênios', next: 'convenios' },
          { label: '📍 Endereço e horários', next: 'localizacao' },
          { label: '📞 Falar com atendente', next: 'whatsapp' },
        ],
      },
      agendar: {
        message: 'Para agendar uma consulta, fale com nossa equipe pelo WhatsApp. Informe seu nome, especialidade desejada e plano de saúde (se houver).',
        action: 'whatsapp',
      },
      especialistas: {
        message: 'Contamos com especialistas em diversas áreas. Qual especialidade você busca?',
        options: [
          { label: 'Clínico geral', next: 'agendar' },
          { label: 'Outras especialidades', next: 'whatsapp' },
          { label: '⬅️ Voltar', next: 'start' },
        ],
      },
      convenios: {
        message: 'Atendemos pelos principais planos de saúde e também particular. Consulte disponibilidade pelo WhatsApp.',
        options: [
          { label: 'Consultar convênios', next: 'whatsapp' },
          { label: '⬅️ Voltar', next: 'start' },
        ],
      },
      localizacao: {
        message: 'Estamos localizados na Rua X, 123. Atendemos de Seg-Sex das 8h às 18h e Sáb das 8h às 12h.',
        options: [
          { label: 'Agendar consulta', next: 'agendar' },
          { label: '⬅️ Voltar', next: 'start' },
        ],
      },
      whatsapp: {
        message: 'Clique abaixo para falar com nossa equipe pelo WhatsApp!',
        action: 'whatsapp',
      },
    },
  },
];

// ─── Validação do JSON ────────────────────────────────────────────────────────

function validateFlowTree(obj: unknown): { valid: true; tree: FlowTree } | { valid: false; error: string } {
  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) {
    return { valid: false, error: 'O JSON deve ser um objeto com os nós do fluxo.' };
  }

  const tree = obj as Record<string, unknown>;

  if (!('start' in tree)) {
    return { valid: false, error: 'O fluxo deve ter um nó chamado "start".' };
  }

  for (const [nodeId, node] of Object.entries(tree)) {
    if (typeof node !== 'object' || node === null) {
      return { valid: false, error: `Nó "${nodeId}" é inválido.` };
    }
    const n = node as Record<string, unknown>;
    if (typeof n.message !== 'string' || !n.message) {
      return { valid: false, error: `Nó "${nodeId}" deve ter uma propriedade "message" (string).` };
    }
    if (n.options !== undefined) {
      if (!Array.isArray(n.options)) {
        return { valid: false, error: `Nó "${nodeId}": "options" deve ser um array.` };
      }
      for (const opt of n.options as unknown[]) {
        if (typeof opt !== 'object' || opt === null) {
          return { valid: false, error: `Nó "${nodeId}": opção inválida.` };
        }
        const o = opt as Record<string, unknown>;
        if (typeof o.label !== 'string' || typeof o.next !== 'string') {
          return { valid: false, error: `Nó "${nodeId}": cada opção precisa de "label" e "next".` };
        }
        if (!(o.next in tree)) {
          return { valid: false, error: `Nó "${nodeId}": opção "${o.label}" aponta para "${o.next}" que não existe.` };
        }
      }
    }
    if (n.action !== undefined && !['whatsapp', 'phone', 'restart'].includes(n.action as string)) {
      return { valid: false, error: `Nó "${nodeId}": "action" deve ser "whatsapp", "phone" ou "restart".` };
    }
  }

  return { valid: true, tree: tree as FlowTree };
}

// ─── Dialog de importação ─────────────────────────────────────────────────────

interface ImportDialogProps {
  open: boolean;
  onClose: () => void;
  onImport: (tree: FlowTree) => void;
}

function ImportDialog({ open, onClose, onImport }: ImportDialogProps) {
  const [jsonText, setJsonText] = useState('');
  const [validation, setValidation] = useState<{ valid: boolean; message: string } | null>(null);
  const [parsedTree, setParsedTree] = useState<FlowTree | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function reset() {
    setJsonText('');
    setValidation(null);
    setParsedTree(null);
  }

  function handleClose() {
    reset();
    onClose();
  }

  function validate(text: string) {
    setJsonText(text);
    if (!text.trim()) {
      setValidation(null);
      setParsedTree(null);
      return;
    }
    try {
      const obj = JSON.parse(text);
      const result = validateFlowTree(obj);
      if (result.valid) {
        setValidation({ valid: true, message: `Válido! ${Object.keys(result.tree).length} nós encontrados.` });
        setParsedTree(result.tree);
      } else {
        setValidation({ valid: false, message: result.error });
        setParsedTree(null);
      }
    } catch {
      setValidation({ valid: false, message: 'JSON inválido. Verifique a formatação.' });
      setParsedTree(null);
    }
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      validate(text);
    };
    reader.readAsText(file);
  }

  function applyTemplate(tree: FlowTree) {
    const text = JSON.stringify(tree, null, 2);
    validate(text);
  }

  function handleImport() {
    if (!parsedTree) return;
    onImport(parsedTree);
    handleClose();
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Importar fluxo via JSON</DialogTitle>
          <DialogDescription>
            Cole um JSON, faça upload de um arquivo ou escolha um template pronto.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto">
          <Tabs defaultValue="colar">
            <TabsList className="mb-4">
              <TabsTrigger value="colar">Colar / Upload</TabsTrigger>
              <TabsTrigger value="templates">Templates prontos</TabsTrigger>
            </TabsList>

            {/* ── Aba: Colar JSON ── */}
            <TabsContent value="colar" className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>JSON do fluxo</Label>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => fileRef.current?.click()}
                >
                  <Upload className="w-3 h-3 mr-1" />
                  Carregar arquivo .json
                </Button>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </div>

              <Textarea
                value={jsonText}
                onChange={(e) => validate(e.target.value)}
                placeholder={`{\n  "start": {\n    "message": "Olá! Como posso ajudar?",\n    "options": [\n      { "label": "Falar com atendente", "next": "whatsapp" }\n    ]\n  },\n  "whatsapp": {\n    "message": "Clique para falar pelo WhatsApp!",\n    "action": "whatsapp"\n  }\n}`}
                rows={14}
                className="font-mono text-xs"
              />

              {/* Feedback de validação */}
              {validation && (
                <div className={`flex items-start gap-2 rounded-md px-3 py-2 text-sm ${
                  validation.valid
                    ? 'bg-green-50 text-green-700 border border-green-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}>
                  {validation.valid
                    ? <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                    : <XCircle className="w-4 h-4 mt-0.5 shrink-0" />}
                  {validation.message}
                </div>
              )}
            </TabsContent>

            {/* ── Aba: Templates ── */}
            <TabsContent value="templates" className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Escolha um template como ponto de partida. Você poderá editar todos os textos depois.
              </p>
              <div className="grid gap-3">
                {TEMPLATES.map((tpl) => (
                  <div
                    key={tpl.name}
                    className="flex items-center justify-between rounded-lg border p-4 hover:border-primary/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{tpl.emoji}</span>
                      <div>
                        <p className="font-medium">{tpl.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {Object.keys(tpl.tree).length} nós
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => applyTemplate(tpl.tree)}
                      >
                        <FileJson className="w-3 h-3 mr-1" />
                        Ver JSON
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => {
                          onImport(tpl.tree);
                          handleClose();
                        }}
                      >
                        Usar template
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <DialogFooter className="pt-2 border-t mt-2">
          <Button variant="outline" onClick={handleClose}>Cancelar</Button>
          <Button onClick={handleImport} disabled={!parsedTree}>
            Importar fluxo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Editor principal ─────────────────────────────────────────────────────────

interface FlowEditorProps {
  initialTree: FlowTree;
}

export function FlowEditor({ initialTree }: FlowEditorProps) {
  const [tree, setTree] = useState<FlowTree>(initialTree);
  const [selectedId, setSelectedId] = useState<string>('start');
  const [saving, setSaving] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const { toast } = useToast();

  const node = tree[selectedId];
  const nodeIds = Object.keys(tree);

  function updateNode(id: string, updates: Partial<FlowNode>) {
    setTree((t) => ({ ...t, [id]: { ...t[id], ...updates } }));
  }

  function addNode() {
    const id = `node_${Date.now()}`;
    setTree((t) => ({ ...t, [id]: { message: 'Nova mensagem', options: [] } }));
    setSelectedId(id);
  }

  function deleteNode(id: string) {
    if (id === 'start') return;
    const newTree = { ...tree };
    delete newTree[id];
    for (const nid of Object.keys(newTree)) {
      if (newTree[nid].options) {
        newTree[nid] = {
          ...newTree[nid],
          options: newTree[nid].options!.filter((o) => o.next !== id),
        };
      }
    }
    setTree(newTree);
    setSelectedId('start');
  }

  function addOption() {
    const firstOther = nodeIds.find((id) => id !== selectedId) ?? 'start';
    updateNode(selectedId, {
      options: [...(node.options ?? []), { label: 'Nova opção', next: firstOther }],
    });
  }

  function updateOption(idx: number, updates: Partial<FlowOption>) {
    const options = [...(node.options ?? [])];
    options[idx] = { ...options[idx], ...updates };
    updateNode(selectedId, { options });
  }

  function removeOption(idx: number) {
    const options = [...(node.options ?? [])];
    options.splice(idx, 1);
    updateNode(selectedId, { options });
  }

  function handleImport(newTree: FlowTree) {
    setTree(newTree);
    setSelectedId('start');
    toast({ title: 'Fluxo importado!', description: `${Object.keys(newTree).length} nós carregados. Clique em "Salvar árvore" para confirmar.` });
  }

  async function saveTree() {
    for (const [nid, n] of Object.entries(tree)) {
      for (const opt of n.options ?? []) {
        if (!tree[opt.next]) {
          toast({
            title: 'Erro de validação',
            description: `Nó "${nid}": opção "${opt.label}" aponta para "${opt.next}" que não existe.`,
            variant: 'destructive',
          });
          return;
        }
      }
    }

    setSaving(true);
    try {
      const res = await fetch('/api/business/flow', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tree }),
      });
      if (res.ok) {
        toast({ title: 'Fluxo salvo!', description: 'A árvore de decisão foi atualizada.' });
      } else {
        toast({ title: 'Erro ao salvar', variant: 'destructive' });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <ImportDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={handleImport}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sidebar */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Nós ({nodeIds.length})</h3>
            <Button size="sm" variant="outline" onClick={addNode}>
              <Plus className="w-3 h-3 mr-1" />
              Novo nó
            </Button>
          </div>

          <Button
            variant="outline"
            size="sm"
            className="w-full border-dashed"
            onClick={() => setImportOpen(true)}
          >
            <FileJson className="w-4 h-4 mr-2" />
            Importar JSON
          </Button>

          <div className="space-y-1 max-h-80 overflow-y-auto pr-1">
            {nodeIds.map((id) => (
              <button
                key={id}
                onClick={() => setSelectedId(id)}
                className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                  selectedId === id
                    ? 'bg-primary/10 text-primary font-medium'
                    : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                <span className="font-mono">{id}</span>
                {id === 'start' && (
                  <Badge variant="secondary" className="ml-2 text-xs">início</Badge>
                )}
                {tree[id]?.action && (
                  <Badge variant="outline" className="ml-1 text-xs">{tree[id].action}</Badge>
                )}
              </button>
            ))}
          </div>

          <Button onClick={saveTree} className="w-full" disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            Salvar árvore
          </Button>
        </div>

        {/* Editor panel */}
        <div className="md:col-span-2">
          {node ? (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">
                    Editando: <code className="text-primary font-mono text-sm">{selectedId}</code>
                  </CardTitle>
                  {selectedId !== 'start' && (
                    <Button size="sm" variant="destructive" onClick={() => deleteNode(selectedId)}>
                      <Trash2 className="w-3 h-3 mr-1" />
                      Excluir nó
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label>Mensagem do bot</Label>
                  <Textarea
                    value={node.message}
                    onChange={(e) => updateNode(selectedId, { message: e.target.value })}
                    rows={3}
                    placeholder="Olá! Como posso ajudar?"
                  />
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Opções (botões)</Label>
                    <Button size="sm" variant="outline" onClick={addOption}>
                      <Plus className="w-3 h-3 mr-1" />
                      Adicionar
                    </Button>
                  </div>

                  {(node.options ?? []).length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      Sem opções — nó terminal. Adicione uma ação abaixo.
                    </p>
                  )}

                  {(node.options ?? []).map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2 p-3 rounded-md border bg-muted/50">
                      <Input
                        value={opt.label}
                        onChange={(e) => updateOption(idx, { label: e.target.value })}
                        placeholder="Texto do botão"
                        className="flex-1"
                      />
                      <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" />
                      <Select value={opt.next} onValueChange={(v) => updateOption(idx, { next: v })}>
                        <SelectTrigger className="w-36">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {nodeIds.map((id) => (
                            <SelectItem key={id} value={id}>{id}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button size="icon" variant="ghost" onClick={() => removeOption(idx)}>
                        <Trash2 className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    </div>
                  ))}
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label>Ação especial (nó terminal)</Label>
                  <Select
                    value={node.action ?? 'none'}
                    onValueChange={(v) =>
                      updateNode(selectedId, { action: v === 'none' ? undefined : (v as any) })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Nenhuma</SelectItem>
                      <SelectItem value="whatsapp">Abrir WhatsApp</SelectItem>
                      <SelectItem value="phone">Ligar</SelectItem>
                      <SelectItem value="restart">Reiniciar conversa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="flex items-center justify-center h-64 text-muted-foreground">
              Selecione um nó para editar
            </div>
          )}
        </div>
      </div>
    </>
  );
}
