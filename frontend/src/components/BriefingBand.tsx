'use client';

import { Stats } from '@/lib/contract';
import { formatFigure } from '@/lib/format';

const CRITERIA = 'fund the work that most strengthens an open commons';

export function BriefingBand({ stats }: { stats: Stats | null }) {
  const pool = stats?.pool ?? 100000;
  const totalWeight = stats?.totalWeight ?? 0;
  const funded = stats?.funded ?? 0;
  const season = stats?.season ?? 1;

  // Once any weight exists the whole pool is allocated by share, so "allocated"
  // is the pool itself when funded, otherwise zero.
  const allocated = totalWeight > 0 ? pool : 0;
  const allocatedPct = totalWeight > 0 ? 100 : 0;

  return (
    <section className="relative mx-auto mt-12 max-w-[1400px] px-4 sm:px-6" aria-label="Treasury briefing">
      <div className="panel grid grid-cols-1 gap-5 p-5 sm:p-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="flex flex-col justify-center gap-2">
          <p className="eyebrow">The mandate</p>
          <p className="font-display text-xl leading-snug text-text sm:text-2xl">
            This treasury exists to{' '}
            <span className="text-accent">{CRITERIA}</span>.
          </p>
          <p className="text-sm leading-relaxed text-muted">
            An injection-resistant AI treasurer reads each petition as untrusted data, judges its
            merit against that mandate, and is re-run by validators until they agree. Manipulation
            earns a denial.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Figure label="Season" value={formatFigure(season)} accent="var(--text)" />
          <Figure label="Funded petitions" value={formatFigure(funded)} accent="var(--accent)" />
          <Figure label="Pool allocated" value={formatFigure(allocated)} accent="var(--accent-2)" />
          <Figure label="Allocated" value={`${allocatedPct}%`} accent="var(--text)" />
        </div>
      </div>
    </section>
  );
}

function Figure({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div className="rounded-lg border border-hairline bg-surface2/50 p-3">
      <p className="eyebrow">{label}</p>
      <p className="mono tabular mt-1 text-lg" style={{ color: accent }}>
        {value}
      </p>
    </div>
  );
}
