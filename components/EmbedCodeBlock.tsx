'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmbedCodeBlockProps {
  publicId: string;
  appUrl: string;
  className?: string;
}

export function EmbedCodeBlock({ publicId, appUrl, className }: EmbedCodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const code = `<script src="${appUrl}/widget.js?id=${publicId}"></script>`;

  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className={cn('relative group', className)}>
      <pre className="bg-muted rounded-md px-4 py-3 text-sm overflow-x-auto font-mono pr-12">
        {code}
      </pre>
      <Button
        size="icon"
        variant="ghost"
        className="absolute right-2 top-2 opacity-70 hover:opacity-100"
        onClick={copy}
      >
        {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
      </Button>
    </div>
  );
}
