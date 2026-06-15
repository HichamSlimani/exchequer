'use client';

import { WalletState } from '@/hooks/useWallet';
import { Stats } from '@/lib/contract';
import { formatFigure } from '@/lib/format';
import { WalletCluster } from './WalletCluster';

export interface StatusRailProps {
  stats: Stats | null;
  wallet: WalletState;
}

function Mark() {
  return (
    <span className="flex items-center gap-2" aria-hidden>
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <rect x="1" y="1" width="20" height="20" rx="5" stroke="var(--accent)" strokeWidth="1.4" />
        <path d="M6 15.5V6.5h4.2c2 0 3.3 1.1 3.3 2.9 0 1.8-1.3 2.9-3.3 2.9H8.1" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M11 11.5 16 16" stroke="var(--accent-2)" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function StatusRail({ stats, wallet }: StatusRailProps) {
  const pool = stats?.pool ?? 100000;
  const season = stats?.season ?? 1;

  return (
    <header className="sticky top-0 z-[90] border-b border-hairline bg-[rgba(14,19,17,0.82)] scrim">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-3 sm:gap-5">
          <div className="flex items-center gap-2">
            <Mark />
            <span className="font-display text-base font-700 tracking-tight text-text">
              EXCHEQUER
            </span>
          </div>
          <span className="hidden h-5 w-px bg-hairline sm:block" aria-hidden />
          <dl className="flex items-center gap-4 sm:gap-6">
            <div className="flex flex-col leading-tight">
              <dt className="eyebrow">Bounty</dt>
              <dd className="mono tabular text-sm text-accent">{formatFigure(pool)}</dd>
            </div>
            <div className="flex flex-col leading-tight">
              <dt className="eyebrow">Season</dt>
              <dd className="mono tabular text-sm text-text">{formatFigure(season)}</dd>
            </div>
          </dl>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-1.5 text-[11px] text-muted sm:flex">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{
                background: wallet.onChain ? 'var(--accent)' : 'var(--muted)',
                boxShadow: wallet.onChain ? '0 0 7px rgba(57,217,138,0.8)' : 'none',
              }}
              aria-hidden
            />
            Bradbury
          </span>
          <WalletCluster wallet={wallet} />
        </div>
      </div>
    </header>
  );
}
