// ponytail: device-local companion + first check-in, one key, merge-save. Free text (user name, note) stays here
// and in supabase profile display_name only; never in analytics. A failed read writes nothing over stored values.
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { EggId, Pronoun, ReminderChoice } from '../domain/hatch';

const KEY = 'happy.hatch';

export interface HatchSaved {
  egg: EggId;
  name: string;
  pronouns: Pronoun;
  user: string;
  word: string;
  note: string;
  checkinAt: number;
  reminder: ReminderChoice;
}

/** null = storage could not be read (keep what is stored); an unparseable record counts as empty */
async function readHatch(): Promise<Partial<HatchSaved> | null> {
  let raw: string | null;
  try {
    raw = await AsyncStorage.getItem(KEY);
  } catch {
    return null;
  }
  try {
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

// one write at a time so quick successive saves (H4 -> H5) merge instead of racing
let chain: Promise<void> = Promise.resolve();
export const saveHatch = (change: Partial<HatchSaved>): Promise<void> =>
  (chain = chain.then(async () => {
    try {
      const stored = await readHatch();
      if (!stored) return;
      await AsyncStorage.setItem(KEY, JSON.stringify({ ...stored, ...change }));
    } catch {
      // ponytail: guest storage failure is non-fatal; the flow continues in memory
    }
  }));
