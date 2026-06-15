'use client';

import { AlertTriangle, ExternalLink, RotateCw, Vault } from 'lucide-react';
import { EXPLORER } from '@/lib/contract';

// ---- skeleton ------------------------------------------------------------

export function Skeleton({ className }: { className?: string }) {
  return <div className={`skeleton rounded-md ${className ?? ''}`} aria-hidden />;
}

export function SlowHint({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <p className="mt-3 text-center text-xs text-muted" role="status">
      The ledger is taking a moment. The network may be busy.
    </p>
  );
}

// ---- empty state ---------------------------------------------------------

export interface EmptyStateProps {
  title: string;
  body: string;
  icon?: React.ReactNode;
}

export function EmptyState({ title, body, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-hairline bg-surface2 text-accent">
        {icon ?? <Vault size={22} aria-hidden />}
      </span>
      <h4 className="font-display text-lg text-text">{title}</h4>
      <p className="max-w-sm text-sm leading-relaxed text-muted">{body}</p>
    </div>
  );
}

// ---- error card ----------------------------------------------------------

export interface ErrorCardProps {
  message: string;
  diagnostic?: boolean;
  onRetry?: () => void;
}

export function ErrorCard({ message, diagnostic, onRetry }: ErrorCardProps) {
  return (
    <div
      role="alert"
      className="panel-flat flex flex-col items-center gap-3 rounded-2xl px-6 py-12 text-center"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[rgba(255,107,107,0.4)] bg-[rgba(255,107,107,0.08)] text-danger">
        <AlertTriangle size={20} aria-hidden />
      </span>
      <p className="max-w-md text-sm leading-relaxed text-text">{message}</p>
      <div className="mt-1 flex items-center gap-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="btn-ghost inline-flex min-h-[40px] items-center gap-2 px-4 text-sm"
          >
            <RotateCw size={14} aria-hidden />
            Retry
          </button>
        )}
        <a
          href={EXPLORER}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-text"
        >
          Open the explorer
          <ExternalLink size={12} aria-hidden />
        </a>
      </div>
      {diagnostic && (
        <p className="mt-1 text-[11px] uppercase tracking-wider text-muted">
          Contract address may not be set yet
        </p>
      )}
    </div>
  );
}
