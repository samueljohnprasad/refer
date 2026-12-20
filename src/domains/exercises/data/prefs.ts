// AD-22: the device-local logging preferences. Cleared storage reads as the default: no exclusions.
import AsyncStorage from '@react-native-async-storage/async-storage';

const RECALL_EXCLUSIONS_KEY = '@happy/recall_exclusions_v1';
const TONE_KEY = '@happy/tone_v1';

export type Tone = 'gentle' | 'plain';

/** AD-22: default Gentle; a cleared or unreadable store reads as Gentle. */
export async function readTone(): Promise<Tone> {
  try {
    const raw = await AsyncStorage.getItem(TONE_KEY);
    return raw === 'plain' ? 'plain' : 'gentle';
  } catch { return 'gentle'; }
}

export async function writeTone(tone: Tone): Promise<void> {
  try { await AsyncStorage.setItem(TONE_KEY, tone); } catch { /* ponytail: next read falls back to gentle */ }
}

export async function readRecallExclusions(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(RECALL_EXCLUSIONS_KEY);
    const ids: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string') : [];
  } catch { return []; }
}

/** AD-20: Forget hides an entry from recall on this device only; the entry itself is untouched. */
export async function forgetRecall(id: string): Promise<void> {
  try {
    const ids = await readRecallExclusions();
    if (!ids.includes(id)) await AsyncStorage.setItem(RECALL_EXCLUSIONS_KEY, JSON.stringify([...ids, id]));
  } catch { /* ponytail: the chip is still gone this sitting; it may be offered again later */ }
}
