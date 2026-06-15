'use client';

import { Tier } from '@/lib/contract';
import { tierMeta } from '@/lib/format';

export function TierTag({ tier, size = 'sm' }: { tier: Tier; size?: 'sm' | 'xs' }) {
  const meta = tierMeta(tier);
  const pad = size === 'xs' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-600 uppercase tracking-wider ${pad}`}
      style={{ color: meta.color, borderColor: meta.color, background: meta.tint }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: meta.color }} aria-hidden />
      {meta.label}
    </span>
  );
}
