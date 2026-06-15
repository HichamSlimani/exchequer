'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { TxState } from '@/hooks/useTransaction';
import { statusName } from '@/lib/contract';
import { tierMeta } from '@/lib/format';
import { TierTag } from './TierTag';

const STEP_COPY: Record<string, string> = {
  PENDING: 'The petition enters the queue',
  PROPOSING: 'A leader drafts the ruling',
  COMMITTING: 'Validators commit their verdicts',
  REVEALING: 'Verdicts are revealed and compared',
  ACCEPTED: 'Consensus reached, the ledger is updated',
  FINALIZED: 'Sealed and final on chain',
  LEADER_TIMEOUT: 'The leader rotates, the ledger holds',
  VALIDATORS_TIMEOUT: 'The leader rotates, the ledger holds',
};

export function ConsensusTheater({ state }: { state: TxState }) {
  const active = state.phase === 'wallet' || state.phase === 'submitted' || state.phase === 'consensus';
  if (!active && state.phase !== 'confirmed') return null;

  const status = state.liveStatus ? statusName(state.liveStatus) : 'PENDING';
  const copy =
    state.phase === 'wallet'
      ? 'Awaiting your signature'
      : STEP_COPY[status] ?? 'Under deliberation';

  const draft = state.draft;
  const meta = draft ? tierMeta(draft.tier) : null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        className="mt-4 overflow-hidden rounded-xl border border-hairline bg-surface2/60"
      >
        <div className="flex items-center gap-2.5 border-b border-hairline px-4 py-2.5">
          <Loader2 size={15} className="animate-spin text-accent" aria-hidden />
          <span className="text-sm font-600 text-text">Consensus in session</span>
          <span className="mono ml-auto text-[11px] uppercase tracking-wider text-muted">
            {status}
          </span>
        </div>

        <div className="px-4 py-3.5">
          <p className="text-sm text-muted">{copy}</p>

          <AnimatePresence>
            {draft && draft.tier && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 rounded-lg border p-3"
                style={{ borderColor: meta?.color, background: meta?.tint }}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <TierTag tier={draft.tier} />
                    {typeof draft.weight === 'number' && (
                      <span className="mono tabular text-sm text-text">
                        weight {draft.weight}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] uppercase tracking-wider text-muted">
                    leader draft, sealing under consensus
                  </span>
                </div>
                {draft.note && (
                  <p className="mt-2 text-xs leading-relaxed text-muted">{draft.note}</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {(status === 'LEADER_TIMEOUT' || status === 'VALIDATORS_TIMEOUT') && (
            <p className="mt-2 text-xs text-accent2">The leader rotates, the ledger holds.</p>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
