'use client';

import { motion } from 'framer-motion';
import { ChronicleEntry } from '@/lib/contract';
import { formatFigure, shortAddress } from '@/lib/format';
import { DataErrorBoundary } from './DataErrorBoundary';
import { EmptyState, Skeleton } from './Primitives';
import { TierTag } from './TierTag';

export interface ActivityLedgerProps {
  chronicle: ChronicleEntry[];
  loading: boolean;
}

export function ActivityLedger({ chronicle, loading }: ActivityLedgerProps) {
  return (
    <section className="relative mx-auto mt-16 max-w-[1400px] px-4 sm:px-6" aria-label="Activity ledger">
      <div className="mb-4">
        <p className="eyebrow">Activity</p>
        <h2 className="font-display text-2xl font-700 text-text">The chronicle</h2>
        <p className="mt-1 text-sm text-muted">Every ruling and season turn, newest first.</p>
      </div>

      <DataErrorBoundary label="The chronicle">
        {loading && chronicle.length === 0 ? (
          <div className="panel p-4">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="mb-2.5 h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : chronicle.length === 0 ? (
          <div className="panel-flat rounded-xl">
            <EmptyState
              title="Nothing has happened yet."
              body="The chronicle records each ruling as it settles. It is quiet until the first petition."
            />
          </div>
        ) : (
          <div className="panel p-2 sm:p-3">
            <ol className="relative">
              {chronicle.map((e, i) => {
                const isSeason = e.tier === 'SEASON';
                return (
                  <motion.li
                    key={`${e.seq}-${i}`}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: Math.min(i * 0.03, 0.3) }}
                    className="flex gap-3 rounded-lg p-3 transition-colors hover:bg-surface2/40"
                  >
                    <div className="flex flex-col items-center pt-1">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          background: isSeason ? 'var(--muted)' : 'var(--accent)',
                          boxShadow: isSeason ? 'none' : '0 0 8px rgba(57,217,138,0.6)',
                        }}
                        aria-hidden
                      />
                      {i < chronicle.length - 1 && (
                        <span className="mt-1 w-px flex-1 bg-hairline" aria-hidden />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-text">
                          {isSeason ? 'Season turned' : e.title}
                        </span>
                        <TierTag tier={e.tier} size="xs" />
                        {!isSeason && (
                          <span className="mono tabular text-[11px] text-muted">
                            weight {formatFigure(e.weight)}
                          </span>
                        )}
                      </div>
                      {e.note && (
                        <p className="mt-1 text-xs leading-relaxed text-muted">{e.note}</p>
                      )}
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
                        <span className="mono tabular">Season {formatFigure(e.season)}</span>
                        {!isSeason && e.owner && (
                          <span className="mono">{shortAddress(e.owner, 4)}</span>
                        )}
                        {!isSeason && e.id && <span className="mono">{e.id}</span>}
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </ol>
          </div>
        )}
      </DataErrorBoundary>
    </section>
  );
}
