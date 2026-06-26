'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp, MessageCircle } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface Conversation {
  id: number;
  session_id: string;
  messages: string;
  created_at: string;
  updated_at: string;
}

export function ConversationsList({ conversations }: { conversations: Conversation[] }) {
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  function toggle(id: number) {
    setExpanded((s) => {
      const next = new Set(s);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{conversations.length} conversas encontradas</p>
      {conversations.map((conv) => {
        const msgs: Message[] = JSON.parse(conv.messages);
        const isOpen = expanded.has(conv.id);
        const userMsgCount = msgs.filter((m) => m.role === 'user').length;

        return (
          <Card key={conv.id}>
            <CardContent className="p-0">
              <button
                className="w-full text-left px-4 py-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-lg"
                onClick={() => toggle(conv.id)}
              >
                <div className="flex items-center gap-3">
                  <MessageCircle className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">
                      Sessão: <code className="font-mono text-xs">{conv.session_id.slice(0, 8)}…</code>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(conv.updated_at).toLocaleString('pt-BR')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{userMsgCount} mensagens</Badge>
                  {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {isOpen && (
                <div className="px-4 pb-4 space-y-2 border-t mt-0 pt-3">
                  {msgs.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] px-3 py-2 rounded-lg text-sm ${
                          msg.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-foreground'
                        }`}
                      >
                        {msg.content}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
