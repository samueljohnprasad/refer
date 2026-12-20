import { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';

export type TimeSlot = 'morning' | 'day' | 'sunset' | 'night';

// Each slot starts at its hour (FR-29): Morning 06, Daytime 11, Sunset 17, Night 21 until 06.
const SLOT_STARTS: ReadonlyArray<readonly [number, TimeSlot]> = [
  [0, 'night'],
  [6, 'morning'],
  [11, 'day'],
  [17, 'sunset'],
  [21, 'night'],
];

export const timeSlot = (now: Date = new Date()): TimeSlot =>
  SLOT_STARTS.filter(([from]) => from <= now.getHours()).at(-1)![1];

// `rest` is for absence only; the clock never picks it. `day`/`sunset` use `Settled`, not the prototype's
// `content` (cheek 1, a held squint) — Home's idle keeps open, blinking eyes; same arms as `content`.
export const HOME_POSE: Record<TimeSlot, ActingPose> = {
  morning: ActingPose.Wave,
  day: ActingPose.Settled,
  sunset: ActingPose.Settled,
  night: ActingPose.Evening,
};
