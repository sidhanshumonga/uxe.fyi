'use client';

import { useState } from 'react';
import { Icon } from '@/components/Icon';

export function CopyButton({ text, onCopied, label = 'Copy', className = 'btn ghost sk-copy' }: { text: string; onCopied?: () => void; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onCopied?.();
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard can be blocked (permissions, insecure context); the text stays selectable.
    }
  };
  return (
    <button type="button" className={className} onClick={copy} aria-live="polite">
      {copied ? <><Icon name="check" size={13} /> <span className="sk-copied">Copied</span></> : <><Icon name="code" size={13} /> {label}</>}
    </button>
  );
}
