'use client';

import { useEffect, useRef, useState } from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';
import { useTransaction } from '@/hooks/useTransaction';
import { WalletState } from '@/hooks/useWallet';
import { advanceSeason, FAUCET } from '@/lib/contract';
import { ConfirmDialog } from './ConfirmDialog';
import { ToastController } from './Toast';

export interface SplitExplainerProps {
  wallet: WalletState;
  toasts: ToastController;
  setBusy: (busy: boolean) => void;
  onConfirmed: () => void;
}

const TERMS: { term: string; def: string }[] = [
  {
    term: 'Tiers',
    def: 'The treasurer rules each petition GRANT, PARTIAL, or DENY. GRANT keeps its full awarded weight, PARTIAL is capped at fifty, and DENY is forced to zero. The tier is the deterministic backstop a runaway score cannot bypass.',
  },
  {
    term: 'Normalization',
    def: 'There is no payout to compute on chain. The pool is fixed, and each funded petition simply holds weight over total weight of the bounty. Add a grant and every other share recomputes; the sum is always the whole pool.',
  },
  {
    term: 'Erosion',
    def: 'Turning the season fades every standing weight to four fifths. Old grants release their hold, the pool re-opens to new work, and the treasury never ossifies around its first winners.',
  },
  {
    term: 'Consensus',
    def: 'A single leader drafts the ruling; validators independently re-run it and must agree on the tier exactly and the weight within tolerance. No one party decides alone, and a manipulated plea is denied.',
  },
];

export function SplitExplainer({ wallet, toasts, setBusy, onConfirmed }: SplitExplainerProps) {
  const [confirm, setConfirm] = useState(false);
  const { state, run, reset } = useTransaction();
  const busy =
    state.phase === 'wallet' || state.phase === 'submitted' || state.phase === 'consensus';

  const erroredKey = useRef<string | null>(null);
  useEffect(() => {
    if (state.phase !== 'error' || !state.error) return;
    const key = state.error + (state.hash ?? '');
    if (erroredKey.current === key) return;
    erroredKey.current = key;
    toasts.push({ kind: 'error', title: 'Season not turned', message: state.error });
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase, state.error, state.hash]);

  const doAdvance = () => {
    setConfirm(false);
    if (!wallet.address || busy) return;
    const id = toasts.push({
      kind: 'loading',
      title: 'Turning the season',
      message: 'Eroding weights and re-opening the pool.',
    });
    run({
      account: wallet.address,
      send: (client) => advanceSeason(client),
      onBusy: setBusy,
      onConfirmed: () => {
        toasts.update(id, {
          kind: 'success',
          title: 'A new season opens',
          message: 'Weights eroded; the pool re-opened to fresh petitions.',
        });
        onConfirmed();
        window.setTimeout(reset, 600);
      },
    });
  };

  return (
    <section className="relative mx-auto mt-16 max-w-[1400px] px-4 sm:px-6" aria-label="How the split works">
      <div className="mb-4">
        <p className="eyebrow">Mechanism</p>
        <h2 className="font-display text-2xl font-700 text-text">How the split works</h2>
      </div>

      <div className="panel grid grid-cols-1 gap-6 p-5 sm:p-6 lg:grid-cols-[1.5fr_1fr]">
        <dl className="divide-y divide-hairline">
          {TERMS.map((t) => (
            <div key={t.term} className="grid grid-cols-1 gap-1 py-4 first:pt-0 sm:grid-cols-[160px_1fr] sm:gap-5">
              <dt className="font-display text-base text-accent">{t.term}</dt>
              <dd className="text-sm leading-relaxed text-muted">{t.def}</dd>
            </div>
          ))}
        </dl>

        <aside className="flex flex-col gap-4 rounded-xl border border-hairline bg-surface2/40 p-5">
          <div>
            <p className="eyebrow">Turn the season</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              The treasurer can always turn the season. Anyone may turn it once the commons has
              funded at least one petition this round. Erosion re-opens the bounty.
            </p>
          </div>

          {wallet.address ? (
            <button
              type="button"
              onClick={() => setConfirm(true)}
              disabled={busy}
              className="btn-ghost inline-flex min-h-[44px] items-center justify-center gap-2 px-4 text-sm"
            >
              <RefreshCw size={15} className={busy ? 'animate-spin' : ''} aria-hidden />
              {busy ? 'Turning the season' : 'Advance the season'}
            </button>
          ) : (
            <p className="text-xs text-muted">Connect a wallet to advance the season.</p>
          )}

          <a
            href={FAUCET}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1.5 text-xs text-accent hover:underline"
          >
            Fund your wallet at the faucet
            <ExternalLink size={11} aria-hidden />
          </a>
        </aside>
      </div>

      <ConfirmDialog
        open={confirm}
        title="Advance the season?"
        message="This submits a transaction on Bradbury Testnet. Network fees apply. Every standing weight erodes to four fifths and the pool re-opens. Continue?"
        confirmLabel="Advance the season"
        onConfirm={doAdvance}
        onCancel={() => setConfirm(false)}
      />
    </section>
  );
}
