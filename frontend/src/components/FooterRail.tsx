'use client';

import { ExternalLink } from 'lucide-react';
import { CONTRACT_ADDRESS, EXPLORER, FAUCET, Stats } from '@/lib/contract';
import { formatFigure, shortAddress } from '@/lib/format';
import { Copyable } from './Copyable';

export function FooterRail({ stats }: { stats: Stats | null }) {
  const pool = stats?.pool ?? 100000;

  return (
    <footer className="relative mt-20 border-t border-hairline bg-surface/60">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <span className="flex items-center gap-2">
            <span className="eyebrow">Fixed bounty</span>
            <span className="mono tabular text-sm text-accent">{formatFigure(pool)}</span>
          </span>
          <a
            href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-text"
          >
            <span className="eyebrow">Contract</span>
            <span className="mono tabular">{shortAddress(CONTRACT_ADDRESS, 5)}</span>
            <ExternalLink size={11} aria-hidden />
          </a>
          <Copyable value={CONTRACT_ADDRESS} display="Copy address" label="Copy contract address" />
          <a
            href={FAUCET}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-text"
          >
            Faucet
            <ExternalLink size={11} aria-hidden />
          </a>
        </div>
        <p className="text-[11px] text-muted">
          EXCHEQUER settles on GenLayer Bradbury Testnet. No deposits, no custody.
        </p>
      </div>
    </footer>
  );
}
