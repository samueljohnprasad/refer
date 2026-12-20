// Away flips to Back by the clock, and the snapshot only re-reads on mount and focus, so the hero asks for one fresh
// read when the trip ends: the phase still comes from the snapshot, never from a timer (epic C7).
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { SNAPSHOT_KEY } from './useCompanionSnapshot';

const CHECK_MS = 1000;

/** `endsAt` is the running trip's end, or null when there is nothing to wait for. The end is checked against the wall
 *  clock, the one the card's countdown reads: one long timeout does not count a phone's sleep or a changed clock, so it
 *  left the countdown at 0:00 with the phase still Away, and the same check covers coming back to the app after the end.
 *  A trip already over (SOS ends it at once) reads straight away; a read already in flight is left to land, so a
 *  one-shot in it is not cancelled. */
export function useTripEndRefresh(endsAt: string | null | undefined): void {
  const client = useQueryClient();
  useEffect(() => {
    if (!endsAt) return;
    const end = new Date(endsAt).getTime();
    const check = (): void => {
      if (Date.now() < end) return;
      clearInterval(id);
      void client.invalidateQueries({ queryKey: SNAPSHOT_KEY }, { cancelRefetch: false });
    };
    const id = setInterval(check, CHECK_MS);
    check();
    return () => clearInterval(id);
  }, [client, endsAt]);
}
