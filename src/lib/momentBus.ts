// Full-screen reward moments and small toasts, Finch style. Any screen calls `showMoment` / `showToast` without
// importing the host; `MomentHost` (mounted once in RootLayoutNav) is the only subscriber and plays moments one by one.
export type Moment =
  | { kind: 'streak'; count: number; week: boolean[]; today: number; restarted: boolean }
  | { kind: 'milestone'; count: number }
  | { kind: 'claim'; title: string; bamboo: number }
  | { kind: 'dailies'; bamboo: number };

export type QueuedMoment = Moment & { id: number };
export interface Toast { id: number; text: string }

let seq = 0;
const momentListeners = new Set<(m: QueuedMoment) => void>();
const toastListeners = new Set<(t: Toast) => void>();

export function showMoment(m: Moment): void {
  seq += 1;
  const queued = { ...m, id: seq };
  momentListeners.forEach((fn) => fn(queued));
}

export function showToast(text: string): void {
  seq += 1;
  const toast = { id: seq, text };
  toastListeners.forEach((fn) => fn(toast));
}

export function subscribeMoments(fn: (m: QueuedMoment) => void): () => void {
  momentListeners.add(fn);
  return () => { momentListeners.delete(fn); };
}

export function subscribeToasts(fn: (t: Toast) => void): () => void {
  toastListeners.add(fn);
  return () => { toastListeners.delete(fn); };
}
