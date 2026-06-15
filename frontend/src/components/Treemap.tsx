'use client';

import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Petition } from '@/lib/contract';
import { formatFigure, sharePercent, shareOf, tierMeta } from '@/lib/format';
import { squarify } from '@/lib/treemap';

export interface TreemapProps {
  petitions: Petition[]; // funded only (weight > 0)
  totalWeight: number;
  pool: number;
  height: number;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  compact?: boolean;
}

function useSize(): [React.RefObject<HTMLDivElement>, { w: number; h: number }] {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      setSize({ w: r.width, h: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size];
}

export function Treemap({
  petitions,
  totalWeight,
  pool,
  height,
  selectedId,
  onSelect,
  compact = false,
}: TreemapProps) {
  const [ref, size] = useSize();
  const cells = squarify(
    petitions.map((p) => ({ id: p.id, value: p.weight })),
    size.w,
    size.h,
  );
  const byId = new Map(petitions.map((p) => [p.id, p]));

  return (
    <div
      ref={ref}
      className="relative w-full overflow-hidden rounded-xl border border-hairline bg-surface/40"
      style={{ height }}
    >
      {cells.map((c) => {
        const p = byId.get(c.id);
        if (!p) return null;
        const meta = tierMeta(p.tier);
        const pct = sharePercent(p.weight, totalWeight);
        const share = shareOf(p.weight, totalWeight, pool);
        const selected = selectedId === p.id;
        const big = c.w > 116 && c.h > 60;
        const mid = c.w > 76 && c.h > 40;
        return (
          <motion.button
            type="button"
            key={c.id}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 26 }}
            onClick={() => onSelect?.(p.id)}
            aria-label={`${p.title}, ${pct.toFixed(1)} percent of the pool`}
            aria-pressed={selected}
            className="group absolute overflow-hidden text-left"
            style={{
              left: c.x,
              top: c.y,
              width: Math.max(0, c.w - 3),
              height: Math.max(0, c.h - 3),
              background: meta.tint,
              border: `1px solid ${selected ? meta.color : 'var(--hairline)'}`,
              borderRadius: 8,
              boxShadow: selected ? `0 0 0 1px ${meta.color}, 0 8px 28px -14px ${meta.color}` : 'none',
            }}
          >
            <span
              className="absolute inset-x-0 top-0 h-[3px]"
              style={{ background: meta.color }}
              aria-hidden
            />
            <span
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
              style={{ background: `radial-gradient(120% 80% at 50% 0%, ${meta.tint}, transparent)` }}
              aria-hidden
            />
            {mid && (
              <div className="relative flex h-full flex-col justify-between p-2.5">
                <div className="min-w-0">
                  {big && (
                    <p
                      className="eyebrow"
                      style={{ color: meta.color }}
                    >
                      {meta.label}
                    </p>
                  )}
                  <p
                    className={`mt-0.5 truncate font-display ${big ? 'text-sm' : 'text-xs'} text-text`}
                    style={{ maxWidth: c.w - 18 }}
                  >
                    {p.title}
                  </p>
                </div>
                <div className="flex items-end justify-between gap-1">
                  <span className="mono tabular text-[11px] text-muted">
                    {pct.toFixed(1)}%
                  </span>
                  {big && (
                    <span className="mono tabular text-xs" style={{ color: meta.color }}>
                      {formatFigure(share)}
                    </span>
                  )}
                </div>
              </div>
            )}
            {!mid && (
              <span
                className="absolute bottom-1 left-1.5 mono text-[9px]"
                style={{ color: meta.color }}
              >
                {pct.toFixed(0)}%
              </span>
            )}
          </motion.button>
        );
      })}

      {!compact && cells.length > 0 && (
        <CenterCaption pool={pool} funded={petitions.length} totalWeight={totalWeight} />
      )}
    </div>
  );
}

function CenterCaption({
  pool,
  funded,
  totalWeight,
}: {
  pool: number;
  funded: number;
  totalWeight: number;
}) {
  const display = useCountUp(pool, 1100);
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div className="pointer-events-none rounded-2xl border border-hairline bg-[rgba(14,19,17,0.66)] px-6 py-4 text-center scrim">
        <p className="eyebrow">Fixed bounty</p>
        <p className="mono tabular text-3xl font-600 text-text sm:text-4xl">{formatFigure(display)}</p>
        <p className="mt-1 text-[11px] text-muted">
          {funded} funded {funded === 1 ? 'petition splits' : 'petitions split'} the pool by weight
          {totalWeight > 0 ? '' : ''}
        </p>
      </div>
    </div>
  );
}

function useCountUp(target: number, ms: number): number {
  const [v, setV] = useState(0);
  useEffect(() => {
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setV(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      const eased = 1 - Math.pow(1 - t, 3);
      setV(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}
