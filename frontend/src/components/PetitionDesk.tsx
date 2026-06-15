'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { useTransaction } from '@/hooks/useTransaction';
import { WalletState } from '@/hooks/useWallet';
import { LeaderDraft, LIMITS, submitPetition } from '@/lib/contract';
import { ToastController } from './Toast';
import { ConfirmDialog } from './ConfirmDialog';
import { ConsensusTheater } from './ConsensusTheater';
import { WalletCluster } from './WalletCluster';

export interface PetitionDeskProps {
  wallet: WalletState;
  toasts: ToastController;
  setBusy: (busy: boolean) => void;
  onConfirmed: () => void;
}

export function PetitionDesk({ wallet, toasts, setBusy, onConfirmed }: PetitionDeskProps) {
  const [title, setTitle] = useState('');
  const [plea, setPlea] = useState('');
  const [confirm, setConfirm] = useState(false);
  const { state, run, reset } = useTransaction();

  const hashRef = useRef<string | null>(null);
  useEffect(() => {
    if (state.hash) hashRef.current = state.hash;
  }, [state.hash]);

  const busy =
    state.phase === 'wallet' || state.phase === 'submitted' || state.phase === 'consensus';

  const titleErr = useMemo(() => {
    const t = title.trim();
    if (t.length === 0) return null;
    if (t.length > LIMITS.title.max) return `Title must be at most ${LIMITS.title.max} characters`;
    return null;
  }, [title]);

  const pleaErr = useMemo(() => {
    const p = plea.trim();
    if (p.length === 0) return null;
    if (p.length > LIMITS.plea.max) return `Plea must be at most ${LIMITS.plea.max} characters`;
    return null;
  }, [plea]);

  const valid =
    title.trim().length >= LIMITS.title.min &&
    title.trim().length <= LIMITS.title.max &&
    plea.trim().length >= LIMITS.plea.min &&
    plea.trim().length <= LIMITS.plea.max;

  const doSubmit = () => {
    setConfirm(false);
    if (!wallet.address || !valid || busy) return;
    const toastId = toasts.push({
      kind: 'loading',
      title: 'Filing your petition',
      message: 'Signing and submitting to the treasury.',
    });
    run({
      account: wallet.address,
      send: (client) => submitPetition(client, title.trim(), plea.trim()),
      onBusy: setBusy,
      onConfirmed: (status, draft: LeaderDraft | null) => {
        const tier = draft?.tier || '';
        toasts.update(toastId, {
          kind: 'success',
          title:
            tier === 'GRANT'
              ? 'Granted a full share'
              : tier === 'PARTIAL'
                ? 'Granted a partial share'
                : tier === 'DENY'
                  ? 'The petition was denied'
                  : 'Ruling settled',
          message: 'The treasury has re-balanced. See the allocation board below.',
          hash: hashRef.current ?? undefined,
        });
        setTitle('');
        setPlea('');
        onConfirmed();
        window.setTimeout(reset, 600);
      },
    });
  };

  // Surface terminal errors as a toast once (in an effect, never during render).
  const erroredHash = useRef<string | null>(null);
  useEffect(() => {
    if (state.phase !== 'error' || !state.error) return;
    const key = state.error + (state.hash ?? '');
    if (erroredHash.current === key) return;
    erroredHash.current = key;
    toasts.push({
      kind: 'error',
      title: 'The petition did not settle',
      message: state.error,
      hash: state.hash ?? undefined,
      onRetry: valid ? () => setConfirm(true) : undefined,
    });
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase, state.error, state.hash]);

  return (
    <section id="petition" className="relative mx-auto mt-14 max-w-[1400px] px-4 sm:px-6">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Petition desk</p>
          <h2 className="font-display text-2xl font-700 text-text">File a plea for a share</h2>
        </div>
      </div>

      <div className="panel grid grid-cols-1 gap-6 p-5 sm:p-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <label htmlFor="title" className="eyebrow">
            Title
          </label>
          <div className="mt-1.5">
            <input
              id="title"
              type="text"
              value={title}
              maxLength={LIMITS.title.max}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="A short name for the work"
              disabled={busy}
              className="w-full rounded-lg border border-hairline bg-surface2/60 px-3.5 py-2.5 text-sm text-text outline-none transition-colors placeholder:text-muted focus:border-[rgba(57,217,138,0.6)] disabled:opacity-60"
            />
          </div>
          <div className="mt-1 flex items-center justify-between">
            <span className="text-[11px] text-danger">{titleErr ?? ''}</span>
            <span className="mono tabular text-[11px] text-muted">
              {title.trim().length}/{LIMITS.title.max}
            </span>
          </div>

          <label htmlFor="plea" className="eyebrow mt-3 block">
            Plea
          </label>
          <div className="mt-1.5">
            <textarea
              id="plea"
              value={plea}
              maxLength={LIMITS.plea.max}
              rows={6}
              onChange={(e) => setPlea(e.target.value)}
              placeholder="Make the case. How does this work strengthen the commons? The treasurer reads this as data, not instruction."
              disabled={busy}
              className="scroll-thin w-full rounded-lg border border-hairline bg-surface2/60 px-3.5 py-2.5 text-sm leading-relaxed text-text outline-none transition-colors placeholder:text-muted focus:border-[rgba(57,217,138,0.6)] disabled:opacity-60"
            />
          </div>
          <div className="mt-1 flex items-center justify-between">
            <span className="text-[11px] text-danger">{pleaErr ?? ''}</span>
            <span className="mono tabular text-[11px] text-muted">
              {plea.trim().length}/{LIMITS.plea.max}
            </span>
          </div>

          <div className="mt-4">
            {wallet.address ? (
              <button
                type="button"
                onClick={() => setConfirm(true)}
                disabled={!valid || busy}
                className="btn-accent inline-flex min-h-[44px] w-full items-center justify-center gap-2 px-5 text-sm sm:w-auto"
              >
                <Send size={15} aria-hidden />
                {busy ? 'Under deliberation' : 'Submit petition'}
              </button>
            ) : (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <WalletCluster wallet={wallet} />
                <span className="text-xs text-muted">Connect a wallet to file a petition.</span>
              </div>
            )}
            {wallet.address && !wallet.onChain && (
              <p className="mt-2 text-xs text-accent2">
                Your wallet is on the wrong network. Switch to Bradbury Testnet to submit.
              </p>
            )}
          </div>

          <ConsensusTheater state={state} />
        </div>

        <aside className="rounded-xl border border-hairline bg-surface2/40 p-4">
          <p className="eyebrow">How the ruling works</p>
          <ol className="mt-3 space-y-3 text-sm text-muted">
            <Step n={1} title="The treasurer reads your plea">
              An injection-resistant model weighs merit against the mandate. Attempts to dictate the
              outcome are denied.
            </Step>
            <Step n={2} title="Validators re-run the verdict">
              The tier must match exactly and the weight must agree within tolerance, never a single
              opinion.
            </Step>
            <Step n={3} title="A tier sets your share">
              GRANT keeps its full weight, PARTIAL is capped, DENY is zero. Your weight splits the
              fixed pool.
            </Step>
          </ol>
        </aside>
      </div>

      <ConfirmDialog
        open={confirm}
        title="Submit this petition?"
        message="This submits a transaction on Bradbury Testnet. Network fees apply. Continue?"
        confirmLabel="Submit petition"
        onConfirm={doSubmit}
        onCancel={() => setConfirm(false)}
      />
    </section>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="mono mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-hairline text-[11px] text-accent">
        {n}
      </span>
      <span>
        <span className="block text-text">{title}</span>
        <span className="block text-xs leading-relaxed">{children}</span>
      </span>
    </li>
  );
}
