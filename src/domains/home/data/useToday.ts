// The local calendar day as YYYY-MM-DD, re-rendering at local midnight and when the app returns to the foreground, so a
// Home left open overnight starts the new day (ticks re-query, skips reset) without a relaunch.
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

export const localYmd = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const msToMidnight = (): number => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime() + 1000;
};

export function useToday(): string {
  const [day, setDay] = useState(localYmd);
  useEffect(() => {
    const timer = setTimeout(() => setDay(localYmd()), msToMidnight());
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') setDay(localYmd()); });
    return () => { clearTimeout(timer); sub.remove(); };
  }, [day]);
  return day;
}
