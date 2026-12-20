// Hatch's first-time call (FR-25). The marker goes down before the call and comes off only on ok or already, so a
// lost reply, an offline call or a killed app all leave it set, and the next Home open runs the call again. The
// source pays the gift once, so a repeat never pays twice.
import { remoteSource } from './remoteSource';
import { clearInitPending, markInitPending, writeSnapshot } from './snapshotCache';
import type { CompanionSnapshot, Outcome, Result } from './source';

const DONE: ReadonlySet<Outcome> = new Set<Outcome>(['ok', 'already']);
const UNREACHED: Result = { outcome: 'offline', snapshot: null };

const deviceZone = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone;
const keepFor = (userId: string, snapshot: CompanionSnapshot | null): Promise<void> =>
  snapshot ? writeSnapshot(userId, snapshot) : Promise.resolve();
// hatch can finish before a user id exists; the next sync caches then
const keep = (userId: string | undefined, snapshot: CompanionSnapshot | null): Promise<void> =>
  userId ? keepFor(userId, snapshot) : Promise.resolve();

async function runInit(userId: string | undefined): Promise<void> {
  await markInitPending();
  const { outcome, snapshot } = await remoteSource.init(deviceZone()).catch(() => UNREACHED);
  await keep(userId, snapshot);
  if (DONE.has(outcome)) await clearInitPending();
}

let settled: Promise<unknown> = Promise.resolve();
/** resolves once the latest init has finished, so a Home open never reads the marker mid-call */
export const initSettled = (): Promise<unknown> => settled;

export function initCompanion(userId?: string): Promise<void> {
  const run = runInit(userId);
  settled = run;
  return run;
}
