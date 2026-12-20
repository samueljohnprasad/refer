// The five-step mood scale the app logs (home.moods), shared by the inline card (legacy hero) and the Check-in sheet.
// Happi answers each one with a pose; no score, no streak. Wraps useEmotionLogger, which does the logging.
import { useCallback, useEffect, useState } from 'react';
import { useEmotionLogger } from '@/hooks/data/useEmotionLogger';
import type { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import { moodBand, type MoodBand } from '@/src/domains/exercises/domain/mood';
import { emitRewardHint } from '@/src/lib/rewardChipBus';
import { MOODS, type Mood, type MoodKey } from '../../domain/moods';

export function useMoodCheckIn(onAnswer: (pose: ActingPose, band: MoodBand) => void): { mood: MoodKey | null; pick: (m: Mood) => void } {
  const { logEmotion, emotionCounts } = useEmotionLogger(new Date());
  const [mood, setMood] = useState<MoodKey | null>(null);

  // restore today's already-logged mood (home.html reads `happy.mood` keyed by day on load)
  useEffect(() => {
    const logged = MOODS.find((m) => (emotionCounts.get(m.emotionId) ?? 0) > 0);
    if (logged) setMood(logged.key);
  }, [emotionCounts]);

  const pick = useCallback((m: Mood) => {
    setMood(m.key);
    logEmotion(m.emotionId);
    emitRewardHint({ sourceId: 'checkin', quiet: false });
    onAnswer(m.pose, moodBand(m.emotionId));
  }, [logEmotion, onAnswer]);

  return { mood, pick };
}
