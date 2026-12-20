// Seam 5's subscriber (AD-C1): the one place a Practice save's reward hint turns into an earn call and a chip.
// Mounted once in app/_layout.tsx — Practice screens never import this, they only call `emitRewardHint`.
import { useEffect, useRef } from 'react';
import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { companionCapHit } from '@/src/domains/exercises/data/loggingEvents';
import { showToast } from '@/src/lib/momentBus';
import { emitRewardPaid, subscribe, type RewardHint } from '@/src/lib/rewardChipBus';
import type { CompanionSnapshot } from '../data/source';
import { useAdventureActions, type AdventureActions } from '../data/useAdventureActions';
import { SNAPSHOT_KEY, useCompanionUserId } from '../data/useCompanionSnapshot';

interface Chip {
  energy: number;
  bamboo: number;
  plain?: string;
}

// the pill itself now renders in MomentHost's toast stack, so several earns stack instead of replacing each other
export function RewardChipHost(): null {
  const client = useQueryClient();
  const userId = useCompanionUserId();
  const { earn } = useAdventureActions();
  // the subscriber below is set up once; it always reads the latest client/userId/earn through this ref
  const latest = useRef<{ client: QueryClient; userId: string; earn: AdventureActions['earn'] }>({ client, userId, earn });
  latest.current = { client, userId, earn };

  useEffect(() => {
    const show = (chip: Chip) => {
      const parts = [chip.energy > 0 && `+${chip.energy} Energy`, chip.bamboo > 0 && `+${chip.bamboo} Bamboo`].filter(Boolean);
      showToast(chip.plain ?? parts.join(', '));
    };
    return subscribe((hint: RewardHint) => {
      void (async () => {
        const { client, userId, earn } = latest.current;
        const key = [...SNAPSHOT_KEY, userId];
        const before = client.getQueryData<CompanionSnapshot | null>(key) ?? null;
        const outcome = await earn(hint.sourceId, hint.quiet);
        const after = client.getQueryData<CompanionSnapshot | null>(key) ?? null;
        if (outcome === 'capped') companionCapHit(hint.sourceId); // telemetry carries no crisis signal, fires even when quiet
        if (hint.quiet) return; // AC9: no chip ever, even when capped
        if (outcome === 'capped') { show({ energy: 0, bamboo: 0, plain: 'Logged.' }); return; }
        if (outcome !== 'ok') return; // not_met / unknown / offline: no pill at all (AC8), not an empty one
        const paid = { energy: (after?.energy ?? 0) - (before?.energy ?? 0), bamboo: (after?.bamboo ?? 0) - (before?.bamboo ?? 0) };
        show(paid);
        emitRewardPaid({ sourceId: hint.sourceId, ...paid });
      })();
    });
  }, []);

  return null;
}
