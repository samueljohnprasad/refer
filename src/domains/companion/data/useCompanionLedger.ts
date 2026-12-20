import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/src/context/AuthContext';
import { remoteSource } from './remoteSource';
import type { LedgerRow } from './source';

export interface Ledger {
  /** newest first */
  rows: LedgerRow[];
  /** `failed`: the source could not be reached, so there is no history to show */
  state: 'loading' | 'ready' | 'failed';
}

const LOADING: Ledger = { rows: [], state: 'loading' };
// a failed call is data, not an error state, so the sheet shows one neutral line and nothing stale
const load = (): Promise<Ledger> =>
  remoteSource.ledger().then(({ rows }): Ledger => ({ rows, state: 'ready' }), (): Ledger => ({ rows: [], state: 'failed' }));

export function useCompanionLedger(open: boolean): Ledger {
  const { data } = useQuery({
    queryKey: ['companion', 'ledger', useAuth().user?.id],
    queryFn: load,
    enabled: open,
    initialData: LOADING,
    staleTime: 0,
    networkMode: 'always',
    retry: false,
  });
  return data;
}
