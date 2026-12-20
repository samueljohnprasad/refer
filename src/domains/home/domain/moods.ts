import { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';

export type MoodKey = 'terrible' | 'bad' | 'okay' | 'good' | 'great';

export const MOODS: ReadonlyArray<{ key: MoodKey; label: string; emotionId: number; pose: ActingPose }> = [
  { key: 'terrible', label: 'Terrible', emotionId: 1, pose: ActingPose.Content },
  { key: 'bad', label: 'Bad', emotionId: 2, pose: ActingPose.Content },
  { key: 'okay', label: 'Okay', emotionId: 3, pose: ActingPose.Wave },
  { key: 'good', label: 'Good', emotionId: 4, pose: ActingPose.Proud },
  { key: 'great', label: 'Great', emotionId: 5, pose: ActingPose.Cheer },
];

export type Mood = (typeof MOODS)[number];
