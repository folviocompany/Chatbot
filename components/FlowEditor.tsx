'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2, Save, Loader2, ArrowRight } from 'lucide-react';
import type { FlowTree, FlowNode, FlowOption } from '@/types';

interface FlowEditorProps {
  initialTree: FlowTree;
}

export function FlowEditor({ initialTree }: FlowEditorProps) {
  const [tree, setTree] = useState<FlowTree>(initialTree);
  const [selectedId, setSelectedId] = useState<string>('start');
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const node = tree[selectedId];
  const nodeIds = Object.keys(tree);

  function updateNode(id: string, updates: Partial<FlowNode>) {
    setTree((t) => ({ ...t, [id]: { ...t[id], ...updates } }));
  }

  function addNode() {
    const id = `node_${Date.now()}`;
    setTree((t) => ({
      ...t,
      [id]: { message: 'Nova mensagem', options: [] },
    }));
    setSelectedId(id);
  }

  function deleteNode(id: string) {
    if (id === 'start') return;
    const newTree = { ...tree };
    delete newTree[id];
    // Remove references to deleted node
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
    const newOption: FlowOption = { label: 'Nova opção', next: firstOther };
    updateNode(selectedId, {
      options: [...(node.options ?? []), newOption],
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

  async function saveTree() {
    // Validate: all option.next must point to existing nodes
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
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Sidebar: node list */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Nós</h3>
          <Button size="sm" variant="outline" onClick={addNode}>
            <Plus className="w-3 h-3 mr-1" />
            Novo nó
          </Button>
        </div>
        <div className="space-y-1">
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
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => deleteNode(selectedId)}
                  >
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
                    <Select
                      value={opt.next}
                      onValueChange={(v) => updateOption(idx, { next: v })}
                    >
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
  );
}
