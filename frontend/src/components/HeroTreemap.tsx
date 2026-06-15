'use client';

import { useEffect, useState } from 'react';
import { Petition, Stats } from '@/lib/contract';
import { DataErrorBoundary } from './DataErrorBoundary';
import { EmptyState, ErrorCard, Skeleton, SlowHint } from './Primitives';
import { Treemap } from './Treemap';

export interface HeroTreemapProps {
  petitions: Petition[];
  stats: Stats | null;
  loading: boolean;
  error: string | null;
  diagnostic: boolean;
  onRetry: () => void;
}

export function HeroTreemap({
  petitions,
  stats,
  loading,
  error,
  diagnostic,
  onRetry,
}: HeroTreemapProps) {
  const funded = petitions.filter((p) => p.weight > 0);
  const totalWeight = stats?.totalWeight ?? funded.reduce((a, b) => a + b.weight, 0);
  const pool = stats?.pool ?? 100000;

  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!loading) {
      setSlow(false);
      return;
    }
    const id = window.setTimeout(() => setSlow(true), 5000);
    return () => window.clearTimeout(id);
  }, [loading]);

  return (
    <section className="relative" aria-label="Live allocation treemap">
      <div className="mesh" aria-hidden />
      <div className="relative mx-auto max-w-[1400px] px-4 pt-10 sm:px-6">
        <div className="mb-4 flex flex-col gap-1">
          <p className="eyebrow">Live allocation</p>
          <h1 className="font-display text-2xl font-700 leading-tight text-text sm:text-[34px]">
            One fixed bounty, split by merit.
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted">
            Every funded petition holds a cell sized to its share of the pool. As new work is judged
            and old grants erode, the treasury re-balances in place. This map is the ledger.
          </p>
        </div>

        <DataErrorBoundary label="The allocation treemap">
          {error && !loading ? (
            <ErrorCard message={error} diagnostic={diagnostic} onRetry={onRetry} />
          ) : loading && funded.length === 0 ? (
            <div>
              <Skeleton className="h-[clamp(320px,52vh,560px)] w-full rounded-xl" />
              <SlowHint show={slow} />
            </div>
          ) : funded.length === 0 ? (
            <div className="panel-flat rounded-xl">
              <EmptyState
                title="The treasury is whole."
                body="No petition has claimed a share. File the first plea and the AI treasurer will weigh it against the criteria under validator consensus."
              />
            </div>
          ) : (
            <Treemap
              petitions={funded}
              totalWeight={totalWeight}
              pool={pool}
              height={Math.max(320, Math.min(560, typeof window !== 'undefined' ? window.innerHeight * 0.52 : 460))}
            />
          )}
        </DataErrorBoundary>
      </div>
    </section>
  );
}
