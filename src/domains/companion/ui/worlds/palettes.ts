// Per-Region, per-slot colour that other code needs without importing a whole world (story 7.10 Design Notes):
// just the halo behind Happi (trailLight.ts's `lightFor`). Each world's own gradients and fills live beside its
// drawing in sakura.tsx/coast.tsx, ported straight from the prototype — this table only lifts out the one colour
// `lightFor` has to read for every Region, so it never imports a world module just for that.
import { warm } from '../denPalettes';
import type { Region } from '../../data/catalog';
import type { TimeSlot } from '../../domain/timeSlot';

type Pick = (day: string, night?: string, sunset?: string) => Record<TimeSlot, string>;
// ported from .agents/happi-den.js / happi-worlds.js's own `c()`/ternary helpers: a slot not given falls back to
// day, except morning, which Sakura (like the Bamboo Trail) warms and the five happi-worlds.js Regions draw as day.
const pick = (warmMorning: boolean): Pick => (day, night, sunset) => ({
  day, night: night ?? day, sunset: sunset ?? day, morning: warmMorning ? warm(day) : day,
});

// Bamboo Trail: ported from happi-den.js's bambooWorld `halo: c("#DCEAD7", "#243734", "#EAD8C3")` (day warms morning).
const bamboo = pick(true)('#DCEAD7', '#243734', '#EAD8C3');
// Sakura Summit: ported from happi-den.js's sakuraWorld `halo: c("#F7EAF0", "#312B4B", "#F6DDD5")` (day warms morning).
const sakura = pick(true)('#F7EAF0', '#312B4B', '#F6DDD5');
// Cliff Coast: ported from happi-worlds.js's renderCoastalWorld `haloCol` ternary (morning draws as day).
const coastal = pick(false)('#E5F6F8', '#1F314D', '#F7DEC9');

export const REGION_HALO: { bamboo: Record<TimeSlot, string> } & Partial<Record<Region, Record<TimeSlot, string>>> = {
  bamboo, sakura, coastal,
};
