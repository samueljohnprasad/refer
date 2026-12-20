// AD-21: rotation by arithmetic on the install day, so the no-repeat rule holds by construction.
export type AskLineId = 1 | 2 | 3 | 4;
const POOL = 4;
const FIXED_UNTIL_DAY = 6; // days 1-5 show the fixed, spine-written line (ordinal 1)

/** The ordinal (1-4) of `home:ask.<window>.<n>` to show on this install day. */
export function pickAskLine(installDay: number): AskLineId {
  if (installDay < FIXED_UNTIL_DAY) return 1;
  return (((installDay - FIXED_UNTIL_DAY) % POOL) + 1) as AskLineId;
}
