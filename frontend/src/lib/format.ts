import { Tier } from './contract';

export function shortAddress(addr: string | null | undefined, size = 4): string {
  if (!addr) return '';
  const a = String(addr);
  if (a.length <= size * 2 + 2) return a;
  return `${a.slice(0, size + 2)}...${a.slice(-size)}`;
}

export function formatFigure(n: number): string {
  if (!Number.isFinite(n)) return '0';
  return new Intl.NumberFormat('en-US').format(Math.round(n));
}

export function sameAddress(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  return a.toLowerCase() === b.toLowerCase();
}

// Share of the fixed pool, derived client-side from a petition's weight.
export function shareOf(weight: number, totalWeight: number, pool: number): number {
  if (totalWeight <= 0 || weight <= 0) return 0;
  return (weight / totalWeight) * pool;
}

export function sharePercent(weight: number, totalWeight: number): number {
  if (totalWeight <= 0 || weight <= 0) return 0;
  return (weight / totalWeight) * 100;
}

export interface TierMeta {
  color: string;
  label: string;
  tint: string;
}

export const TIER_META: Record<Exclude<Tier, ''>, TierMeta> = {
  GRANT: { color: 'var(--accent)', label: 'Grant', tint: 'rgba(57,217,138,0.12)' },
  PARTIAL: { color: 'var(--accent-2)', label: 'Partial', tint: 'rgba(245,185,74,0.12)' },
  DENY: { color: 'var(--danger)', label: 'Deny', tint: 'rgba(255,107,107,0.12)' },
  SEASON: { color: 'var(--muted)', label: 'Season', tint: 'rgba(147,168,156,0.12)' },
};

export function tierMeta(t: Tier): TierMeta {
  if (t === 'GRANT' || t === 'PARTIAL' || t === 'DENY' || t === 'SEASON') return TIER_META[t];
  return { color: 'var(--muted)', label: 'Pending', tint: 'rgba(147,168,156,0.1)' };
}
