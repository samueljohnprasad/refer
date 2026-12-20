// AD-17: the one container hook that assembles resolveHomeAsk's inputs from real sources and re-reads them each
// time Home gains focus, so a catch saved in the wizard shows as "saved today" on return.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useAuth } from '@/src/context/AuthContext';
import type { MoodBand } from '@/src/domains/exercises/domain/mood';
import { localDay } from '@/src/domains/exercises/domain/practice';
import { readBandToday } from '@/src/domains/exercises/data/moodBand.repo';
import { readPausedEntry, type PausedEntry } from '@/src/domains/thoughtCatcher/data/pausedEntry';
import { askShown, toneOffered } from '@/src/domains/exercises/data/loggingEvents';
import { getNewestSavedToday } from '../../data/reflectionsStorage';
import { ensureFirstOpen, installDayOf, markAskShown, markToneCardSeen, readHomePrefs } from '../../data/homePrefs';
import { resolveHomeAsk, type HomeAsk, type HomeAskInputs } from '../../domain/resolveHomeAsk';
import { pickAskLine, type AskLineId } from '../../domain/pickAskLine';

// ponytail: bubble-only or later-story inputs; none changes the button today. distress24h and stepUpDeclined
// have no signal persisted yet, and Show Happi has no setting in code.
const LATER_INPUTS = {
  gapDays: 0,
  returnedWithin7Days: false,
  distress24h: false,
  sessionBubbleCount: 0,
  stepUpDeclined: false,
  helpOpenedThisSession: false,
  showHappi: true,
  welcomeBackShown24h: false,
} satisfies Partial<HomeAskInputs>;

interface LocalInputs {
  installDay: number;
  newestSavedTodayId: string | null;
  paused: PausedEntry | null;
  askShownDate: string | null;
  toneCardSeen: boolean;
  today: string;
}

const NO_LOCAL: LocalInputs = { installDay: 0, newestSavedTodayId: null, paused: null, askShownDate: null, toneCardSeen: false, today: '' };

export interface UseHomeAsk {
  ask: HomeAsk;
  /** the ordinal for `home:ask.<window>.<n>` when `ask.bubble` is an ask line */
  askLine: AskLineId;
  /** a tapped chip sets today's band at once, ahead of the next focus read */
  setBandToday: (band: MoodBand | null) => void;
  /** the tone card was dismissed (Gentle, Plain or Keep): never show it again */
  dismissToneCard: () => void;
}

export function useHomeAsk(practiceCount: number): UseHomeAsk {
  const userId = useAuth().user?.id;
  const [now, setNow] = useState(() => new Date());
  const [local, setLocal] = useState<LocalInputs>(NO_LOCAL);
  const [bandToday, setBand] = useState<MoodBand | null>(null);
  const tapped = useRef(false);

  // a tap is newer than any read still in flight
  const setBandToday = useCallback((band: MoodBand | null) => {
    tapped.current = true;
    setBand(band);
  }, []);

  useFocusEffect(
    useCallback(() => {
      let live = true;
      tapped.current = false;
      const at = new Date();
      const today = localDay(at.toISOString());
      void (async () => {
        const [firstOpen, prefs, newestSavedTodayId, paused] = await Promise.all([
          ensureFirstOpen(today),
          readHomePrefs(),
          getNewestSavedToday(at),
          readPausedEntry(),
        ]);
        if (!live) return;
        setNow(at);
        setLocal({ installDay: installDayOf(firstOpen, today), newestSavedTodayId, paused, askShownDate: prefs.askShownDate, toneCardSeen: prefs.toneCardSeen, today });
      })();
      // the band read can hang or fail; either way there is no band
      const band = userId ? readBandToday(userId, at).catch(() => null) : Promise.resolve(null);
      void band.then((b) => live && !tapped.current && setBand(b));
      return () => {
        live = false;
      };
    }, [userId]),
  );

  // ponytail: a thought saved today is at least one practice, so a queued first catch isn't read as no practice yet
  const count = Math.max(practiceCount, local.newestSavedTodayId ? 1 : 0);
  const ask = useMemo(
    () => resolveHomeAsk({ ...LATER_INPUTS, ...local, practiceCount: count, bandToday }, now),
    [local, count, bandToday, now],
  );
  const askLine = useMemo(() => pickAskLine(local.installDay), [local.installDay]);

  // the bubble is due at most once per local day (AD-21); persist that to storage for the *next* focus, without
  // feeding it back into this session's own `local` (which would null the bubble the person is looking at right now)
  const markedToday = useRef<string | null>(null);
  useEffect(() => {
    if (ask.bubble?.kind === 'ask' && local.today && markedToday.current !== local.today) {
      markedToday.current = local.today;
      void markAskShown(local.today);
      askShown(ask.bubble.window);
    }
  }, [ask.bubble, local.today]);

  // the tone card is offered at most once per local day
  const toneOfferedToday = useRef<string | null>(null);
  useEffect(() => {
    if (ask.toneCard && local.today && toneOfferedToday.current !== local.today) {
      toneOfferedToday.current = local.today;
      toneOffered();
    }
  }, [ask.toneCard, local.today]);

  // a one-time "seen forever" dismiss the person just triggered, not a silent re-render: updating local state
  // here (unlike the ask-bubble bug) is correct, same reasoning as 6.11's askShownDate.
  const dismissToneCard = useCallback(() => {
    void markToneCardSeen();
    setLocal((l) => ({ ...l, toneCardSeen: true }));
  }, []);

  return { ask, askLine, setBandToday, dismissToneCard };
}
