import { useEffect, useState } from 'react';
import { timeSlot, type TimeSlot } from '../domain/timeSlot';

const RECHECK_MS = 60_000;

/** the current slot, re-read every minute so a boundary passes without remounting anything (FR-29) */
export function useTimeSlot(): TimeSlot {
  const [slot, setSlot] = useState<TimeSlot>(timeSlot);
  useEffect(() => {
    const id = setInterval(() => setSlot(timeSlot()), RECHECK_MS);
    return () => clearInterval(id);
  }, []);
  return slot;
}
