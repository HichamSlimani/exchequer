'use client';

import { useTreasury } from '@/hooks/useTreasury';
import { useWallet } from '@/hooks/useWallet';
import { ActivityLedger } from '@/components/ActivityLedger';
import { AllocationBoard } from '@/components/AllocationBoard';
import { BriefingBand } from '@/components/BriefingBand';
import { FooterRail } from '@/components/FooterRail';
import { FundedLedger } from '@/components/FundedLedger';
import { HeroTreemap } from '@/components/HeroTreemap';
import { PetitionDesk } from '@/components/PetitionDesk';
import { SplitExplainer } from '@/components/SplitExplainer';
import { StatusRail } from '@/components/StatusRail';
import { ToastStack, useToasts } from '@/components/Toast';

export default function Page() {
  const wallet = useWallet();
  const toasts = useToasts();
  const treasury = useTreasury();

  return (
    <div className="relative min-h-screen">
      <StatusRail stats={treasury.stats} wallet={wallet} />

      <main className="relative pb-10">
        <HeroTreemap
          petitions={treasury.petitions}
          stats={treasury.stats}
          loading={treasury.loading}
          error={treasury.error}
          diagnostic={treasury.diagnostic}
          onRetry={treasury.refresh}
        />

        <BriefingBand stats={treasury.stats} />

        <PetitionDesk
          wallet={wallet}
          toasts={toasts}
          setBusy={treasury.setBusy}
          onConfirmed={treasury.refresh}
        />

        <AllocationBoard
          petitions={treasury.petitions}
          stats={treasury.stats}
          loading={treasury.loading}
        />

        <FundedLedger petitions={treasury.petitions} stats={treasury.stats} loading={treasury.loading} />

        <ActivityLedger chronicle={treasury.chronicle} loading={treasury.loading} />

        <SplitExplainer
          wallet={wallet}
          toasts={toasts}
          setBusy={treasury.setBusy}
          onConfirmed={treasury.refresh}
        />
      </main>

      <FooterRail stats={treasury.stats} />

      <ToastStack toasts={toasts.toasts} onDismiss={toasts.dismiss} />
    </div>
  );
}
