'use client';

import { useCallback, useState } from 'react';
import { Check, Copy } from 'lucide-react';

export interface CopyableProps {
  value: string;
  display?: string;
  className?: string;
  label?: string;
}

export function Copyable({ value, display, className, label }: CopyableProps) {
  const [copied, setCopied] = useState(false);

  const onCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard may be blocked */
    }
  }, [value]);

  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={label ?? `Copy ${value}`}
      className={`group relative inline-flex items-center gap-1.5 mono text-xs text-muted transition-colors hover:text-text ${className ?? ''}`}
    >
      <span className="tabular">{display ?? value}</span>
      {copied ? (
        <Check size={13} className="text-accent" aria-hidden />
      ) : (
        <Copy size={13} className="opacity-60 group-hover:opacity-100" aria-hidden />
      )}
      {copied && (
        <span
          role="status"
          className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded border border-hairline bg-surface2 px-2 py-0.5 text-[10px] uppercase tracking-wider text-accent"
        >
          Copied
        </span>
      )}
    </button>
  );
}
