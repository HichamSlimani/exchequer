'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { CONTRACT_ADDRESS, EXPLORER, Petition, Stats } from '@/lib/contract';
import { formatFigure, sharePercent, shareOf, shortAddress } from '@/lib/format';
import { Copyable } from './Copyable';
import { DataErrorBoundary } from './DataErrorBoundary';
import { EmptyState, Skeleton } from './Primitives';
import { TierTag } from './TierTag';
import { Treemap } from './Treemap';

export interface AllocationBoardProps {
  petitions: Petition[];
  stats: Stats | null;
  loading: boolean;
}

export function AllocationBoard({ petitions, stats, loading }: AllocationBoardProps) {
  const funded = petitions.filter((p) => p.weight > 0);
  const totalWeight = stats?.totalWeight ?? funded.reduce((a, b) => a + b.weight, 0);
  const pool = stats?.pool ?? 100000;

  const [selectedId, setSelectedId] = useState<string | null>(null);
  useEffect(() => {
    if (funded.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !funded.some((p) => p.id === selectedId)) {
      setSelectedId(funded[0].id);
    }
  }, [funded, selectedId]);

  const selected = funded.find((p) => p.id === selectedId) ?? null;

  return (
    <section className="relative mx-auto mt-16 max-w-[1400px] px-4 sm:px-6" aria-label="Allocation board">
      <div className="mb-4">
        <p className="eyebrow">Allocation board</p>
        <h2 className="font-display text-2xl font-700 text-text">Who holds the pool</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Select a cell to inspect a petition. Shares recompute from weights on every read.
        </p>
      </div>

      <DataErrorBoundary label="The allocation board">
        {loading && funded.length === 0 ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.4fr_1fr]">
            <Skeleton className="h-[400px] w-full rounded-xl" />
            <Skeleton className="h-[400px] w-full rounded-xl" />
          </div>
        ) : funded.length === 0 ? (
          <div className="panel-flat rounded-xl">
            <EmptyState
              title="No share has been claimed."
              body="When the treasurer funds a petition, it will appear here with its slice of the pool."
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.4fr_1fr]">
            <div className="panel p-3">
              <Treemap
                petitions={funded}
                totalWeight={totalWeight}
                pool={pool}
                height={400}
                selectedId={selectedId}
                onSelect={setSelectedId}
                compact
              />
            </div>

            <div className="panel flex flex-col p-5">
              {selected ? (
                <motion.div
                  key={selected.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex h-full flex-col"
                >
                  <div className="flex items-start justify-between gap-3">
                    <TierTag tier={selected.tier} />
                    <span className="mono tabular text-[11px] text-muted">{selected.id}</span>
                  </div>
                  <h3 className="mt-3 font-display text-xl leading-snug text-text">
                    {selected.title}
                  </h3>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <Metric
                      label="Share of pool"
                      value={`${sharePercent(selected.weight, totalWeight).toFixed(1)}%`}
                      accent="var(--accent)"
                    />
                    <Metric
                      label="Bounty units"
                      value={formatFigure(shareOf(selected.weight, totalWeight, pool))}
                      accent="var(--accent-2)"
                    />
                    <Metric label="Weight" value={formatFigure(selected.weight)} accent="var(--text)" />
                    <Metric label="Season" value={formatFigure(selected.season)} accent="var(--text)" />
                  </div>

                  <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-surface2">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: 'var(--accent)' }}
                      initial={{ width: 0 }}
                      animate={{ width: `${sharePercent(selected.weight, totalWeight)}%` }}
                      transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                    />
                  </div>

                  <div className="mt-auto flex items-center justify-between border-t border-hairline pt-4">
                    <div className="flex flex-col">
                      <span className="eyebrow">Petitioner</span>
                      <Copyable
                        value={selected.owner}
                        display={shortAddress(selected.owner, 5)}
                        label="Copy petitioner address"
                      />
                    </div>
                    <a
                      href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-text"
                    >
                      Explorer
                      <ExternalLink size={12} aria-hidden />
                    </a>
                  </div>
                </motion.div>
              ) : (
                <EmptyState title="Select a petition" body="Choose a cell to inspect its share." />
              )}
            </div>
          </div>
        )}
      </DataErrorBoundary>
    </section>
  );
}

function Metric({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div className="rounded-lg border border-hairline bg-surface2/50 p-3">
      <p className="eyebrow">{label}</p>
      <p className="mono tabular mt-1 text-lg" style={{ color: accent }}>
        {value}
      </p>
    </div>
  );
}
