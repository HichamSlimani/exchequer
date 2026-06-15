'use client';

import { Petition, Stats } from '@/lib/contract';
import { formatFigure, sharePercent, shortAddress } from '@/lib/format';
import { Copyable } from './Copyable';
import { DataErrorBoundary } from './DataErrorBoundary';
import { EmptyState, Skeleton } from './Primitives';
import { TierTag } from './TierTag';

export interface FundedLedgerProps {
  petitions: Petition[];
  stats: Stats | null;
  loading: boolean;
}

export function FundedLedger({ petitions, stats, loading }: FundedLedgerProps) {
  const totalWeight = stats?.totalWeight ?? 0;
  const rows = [...petitions].sort((a, b) => b.weight - a.weight);

  return (
    <section className="relative mx-auto mt-16 max-w-[1400px] px-4 sm:px-6" aria-label="Petition ledger">
      <div className="mb-4">
        <p className="eyebrow">Ledger</p>
        <h2 className="font-display text-2xl font-700 text-text">Every petition on the books</h2>
      </div>

      <DataErrorBoundary label="The petition ledger">
        {loading && rows.length === 0 ? (
          <div className="panel p-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="mb-2 h-11 w-full rounded-lg" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="panel-flat rounded-xl">
            <EmptyState
              title="The ledger is empty."
              body="No petition has been filed yet. The first plea opens the books."
            />
          </div>
        ) : (
          <div className="panel overflow-hidden">
            <div className="scroll-thin overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-hairline text-left">
                    <Th>Petition</Th>
                    <Th>Petitioner</Th>
                    <Th>Tier</Th>
                    <Th right>Weight</Th>
                    <Th right>Share</Th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((p) => (
                    <tr
                      key={p.id}
                      className="border-b border-hairline/60 transition-colors last:border-0 hover:bg-surface2/40"
                    >
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="font-display text-text">{p.title}</span>
                          <span className="mono text-[11px] text-muted">{p.id}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Copyable
                          value={p.owner}
                          display={shortAddress(p.owner, 4)}
                          label="Copy petitioner address"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <TierTag tier={p.tier} size="xs" />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="mono tabular text-text">{formatFigure(p.weight)}</span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span
                          className="mono tabular"
                          style={{ color: p.weight > 0 ? 'var(--accent)' : 'var(--muted)' }}
                        >
                          {sharePercent(p.weight, totalWeight).toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </DataErrorBoundary>
    </section>
  );
}

function Th({ children, right }: { children: React.ReactNode; right?: boolean }) {
  return (
    <th
      className={`px-4 py-2.5 text-[10px] font-600 uppercase tracking-[0.18em] text-muted ${
        right ? 'text-right' : ''
      }`}
    >
      {children}
    </th>
  );
}
