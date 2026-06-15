import { createClient } from 'genlayer-js';
import { testnetBradbury } from 'genlayer-js/chains';

// EXCHEQUER on GenLayer Bradbury Testnet. The parent process replaces these
// all-zero placeholders with the live deployment address and tx hash.
export const CONTRACT_ADDRESS =
  '0xeBC4bAe5d3022d00427AC160d3708bd39B4e9620' as const;
export const DEPLOY_TX =
  '0x7f494b6ed32b0a783c65f6f0f4797fd52f3f28a089da442d1a653ec18cf28c46' as const;
export const EXPLORER = 'https://explorer-bradbury.genlayer.com';
export const FAUCET = 'https://testnet-faucet.genlayer.foundation/';

export const readClient = createClient({ chain: testnetBradbury });

export const makeWalletClient = (account: `0x${string}`) =>
  createClient({ chain: testnetBradbury, account });

export type WalletClient = ReturnType<typeof makeWalletClient>;

const ADDRESS = CONTRACT_ADDRESS as `0x${string}`;

// The treasury never grows or shrinks: a single fixed bounty is split among
// the funded petitions by weight. Mirrors POOL in the contract.
export const POOL = 100000;

// Char limits mirrored from the contract guards.
export const LIMITS = {
  title: { min: 1, max: 60 },
  plea: { min: 1, max: 400 },
} as const;

// ---- shapes returned by the contract views -------------------------------

export type Tier = 'GRANT' | 'PARTIAL' | 'DENY' | 'SEASON' | '';

export interface Petition {
  id: string;
  title: string;
  owner: string;
  tier: Tier;
  weight: number;
  season: number;
  seq: number;
}

export interface ChronicleEntry {
  id: string;
  title: string;
  owner: string;
  tier: Tier;
  weight: number;
  note: string;
  season: number;
  seq: number;
}

export interface Stats {
  petitions: number;
  funded: number;
  pool: number;
  season: number;
  totalWeight: number;
}

// ---- resilient reads -----------------------------------------------------

export async function withRpcRetry<T>(fn: () => Promise<T>, tries = 4): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      if (!/rate limit|429|timeout|network|fetch|too many/i.test(String(e))) throw e;
      // backoff: 2.5s, 5s, 10s, 20s
      await new Promise((r) => setTimeout(r, 2500 * 2 ** i));
    }
  }
  throw last;
}

function toRecord<T>(value: unknown): T {
  if (value instanceof Map) {
    const obj: Record<string, unknown> = {};
    for (const [k, v] of value.entries()) obj[String(k)] = normalize(v);
    return obj as T;
  }
  return value as T;
}

function normalize(value: unknown): unknown {
  if (value instanceof Map) return toRecord(value);
  if (Array.isArray(value)) return value.map(normalize);
  if (typeof value === 'bigint') return value.toString();
  return value;
}

function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'bigint') return Number(v);
  const n = Number(String(v ?? '0'));
  return Number.isFinite(n) ? n : 0;
}

function str(v: unknown): string {
  return String(v ?? '');
}

export function asTier(v: unknown): Tier {
  const s = str(v).toUpperCase();
  if (s === 'GRANT' || s === 'PARTIAL' || s === 'DENY' || s === 'SEASON') return s;
  return '';
}

function asPetition(raw: unknown): Petition {
  const r = toRecord<Record<string, unknown>>(raw);
  return {
    id: str(r.id),
    title: str(r.title),
    owner: str(r.owner),
    tier: asTier(r.tier),
    weight: num(r.weight),
    season: num(r.season),
    seq: num(r.seq),
  };
}

function asChronicle(raw: unknown): ChronicleEntry {
  const r = toRecord<Record<string, unknown>>(raw);
  return {
    id: str(r.id),
    title: str(r.title),
    owner: str(r.owner),
    tier: asTier(r.tier),
    weight: num(r.weight),
    note: str(r.note),
    season: num(r.season),
    seq: num(r.seq),
  };
}

export async function fetchStats(): Promise<Stats> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_stats', args: [] }),
  );
  const r = toRecord<Record<string, unknown>>(normalize(raw));
  return {
    petitions: num(r.petitions),
    funded: num(r.funded),
    pool: num(r.pool) || POOL,
    season: num(r.season),
    totalWeight: num(r.totalWeight),
  };
}

export async function fetchPetitions(start = 0): Promise<Petition[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({
      address: ADDRESS,
      functionName: 'get_petitions',
      args: [BigInt(start)],
    }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return arr.map(asPetition);
}

export async function fetchChronicle(start = 0): Promise<ChronicleEntry[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({
      address: ADDRESS,
      functionName: 'get_chronicle',
      args: [BigInt(start)],
    }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return arr.map(asChronicle);
}

// ---- writes --------------------------------------------------------------

export function submitPetition(client: WalletClient, title: string, plea: string) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'petition',
    args: [title, plea],
    value: 0n,
  });
}

export function advanceSeason(client: WalletClient) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'advance_season',
    args: [],
    value: 0n,
  });
}

// ---- transaction polling -------------------------------------------------

const STATUS_NAME: Record<string, string> = {
  '1': 'PENDING',
  '2': 'PROPOSING',
  '3': 'COMMITTING',
  '4': 'REVEALING',
  '5': 'ACCEPTED',
  '6': 'UNDETERMINED',
  '7': 'FINALIZED',
  '8': 'CANCELED',
  '12': 'VALIDATORS_TIMEOUT',
  '13': 'LEADER_TIMEOUT',
};

export const statusName = (s: unknown): string =>
  STATUS_NAME[String(s)] ?? String(s ?? 'PENDING').toUpperCase();

// LEADER_TIMEOUT / VALIDATORS_TIMEOUT are intentionally absent: the network
// rotates the leader and retries, so keep polling through them.
const TERMINAL = new Set(['ACCEPTED', 'FINALIZED', 'UNDETERMINED', 'CANCELED']);

export interface LeaderDraft {
  tier: Tier;
  weight?: number;
  note?: string;
}

function pick(obj: unknown, key: string): unknown {
  if (obj instanceof Map) return obj.get(key);
  if (obj && typeof obj === 'object') return (obj as Record<string, unknown>)[key];
  return undefined;
}

export function extractLeaderDraft(tx: unknown): LeaderDraft | null {
  try {
    const receipts = pick(pick(tx, 'consensus_data'), 'leader_receipt');
    const first = Array.isArray(receipts) ? receipts[0] : receipts;
    const b64 = pick(pick(first, 'eq_outputs'), '0');
    if (typeof b64 !== 'string' || b64.length === 0) return null;
    const text = atob(b64);
    for (let i = text.length - 1; i >= 0; i--) {
      if (text[i] !== '{') continue;
      try {
        const obj = JSON.parse(text.slice(i)) as Record<string, unknown>;
        if (obj && typeof obj === 'object' && 'tier' in obj) {
          return {
            tier: asTier(obj.tier),
            weight: obj.weight !== undefined ? num(obj.weight) : undefined,
            note: obj.note !== undefined ? str(obj.note) : undefined,
          };
        }
      } catch {
        /* keep scanning toward the start for a parseable object */
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function pollUntilDecided(
  client: WalletClient,
  hash: `0x${string}`,
  onUpdate?: (status: string, draft: LeaderDraft | null) => void,
): Promise<{ status: string; draft: LeaderDraft | null }> {
  let draft: LeaderDraft | null = null;
  for (let i = 0; i < 150; i++) {
    const tx = await client
      .getTransaction({ hash } as Parameters<typeof client.getTransaction>[0])
      .catch(() => null);
    const status = statusName(tx ? (tx as { status?: unknown }).status : 'PENDING');
    draft = extractLeaderDraft(tx) ?? draft;
    onUpdate?.(status, draft);
    if (TERMINAL.has(status)) return { status, draft };
    await new Promise((r) => setTimeout(r, 8000));
  }
  return { status: 'TIMEOUT', draft };
}
