// Colour tables for the Den, ported from .agents/happi-den.js: four skies, four wallpapers, each lit per slot.
import type { DenSlot } from '../data/source';
import type { TimeSlot } from '../domain/timeSlot';

export const DEFAULT_DEN: Record<DenSlot, string> = { wall: 'sage', left: 'monstera', right: 'armchair', rug: 'lavender', lights: '' };

export const mix = (a: string, b: string, t: number): string => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (sh: number): string => Math.round(((pa >> sh) & 255) * (1 - t) + ((pb >> sh) & 255) * t).toString(16).padStart(2, '0');
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
export const warm = (c: string): string => mix(c, '#FFD9A8', 0.16);

export interface Sky { top: string; mid: string; bot: string; sun: string; core: string; y: number; stars: number; beam: string; beamOp: number; coreR: number; moon: number; cloud: number }
export const SKY: Record<TimeSlot, Sky> = {
  morning: { top: '#F6D3C3', mid: '#FBE6CB', bot: '#FFF5E0', sun: '#FFE3A6', core: '#FFC873', y: 132, stars: 0, beam: '#FFEBC8', beamOp: 0.3, coreR: 11.5, moon: 0, cloud: 0.65 },
  day: { top: '#BCE0F5', mid: '#E0F2F1', bot: '#F7FBEF', sun: '#FFF2B2', core: '#FFD166', y: 64, stars: 0, beam: '#FFFDF0', beamOp: 0.24, coreR: 11.5, moon: 0, cloud: 0.65 },
  sunset: { top: '#846B8A', mid: '#E58F7C', bot: '#FDE2B8', sun: '#FFB76B', core: '#FF7B54', y: 102, stars: 0.25, beam: '#FFE0B5', beamOp: 0.26, coreR: 11.5, moon: 0, cloud: 0.65 },
  night: { top: '#161B33', mid: '#263159', bot: '#3A4A6B', sun: '#FFF6D6', core: '#FFFDF2', y: 58, stars: 0.95, beam: '#DCE8FF', beamOp: 0.14, coreR: 9.5, moon: 1, cloud: 0.14 },
};

export const BULB_GLOW: Record<TimeSlot, number> = { morning: 0.38, day: 0.35, sunset: 0.5, night: 0.65 };

export interface WallPal { top: string; bot: string; stripe: string; wains: string; trim: string; floorTop: string; floorBot: string; line: string; halo: string }
interface Wall { day: WallPal; night: WallPal; sunset?: [string, string] }
const WALLS: Record<string, Wall> = {
  sage: { day: { top: '#E3ECE0', bot: '#D6E3D2', stripe: '#ECF3E9', wains: '#FAF8F2', trim: '#DFD9CC', floorTop: '#DEC09B', floorBot: '#C9A57C', line: '#8B7E6F', halo: '#DFE9DC' }, sunset: ['#D6DDD0', '#C8D2C2'],
    night: { top: '#36443B', bot: '#2D3931', stripe: '#3D4C42', wains: '#4B4944', trim: '#635E56', floorTop: '#5E4C3E', floorBot: '#4A3A2E', line: '#232B25', halo: '#36443B' } },
  cream: { day: { top: '#F8F3E8', bot: '#EFE7D6', stripe: '#FCF9F2', wains: '#FFFFFF', trim: '#E4DDD0', floorTop: '#DFBE98', floorBot: '#C8A379', line: '#8F7E6B', halo: '#F4EDE0' }, sunset: ['#F3DFCE', '#E7CEB9'],
    night: { top: '#45413C', bot: '#383430', stripe: '#4D4842', wains: '#56514B', trim: '#6C655D', floorTop: '#614E3F', floorBot: '#4B3B2E', line: '#2B2824', halo: '#45413C' } },
  lavender: { day: { top: '#ECE8F6', bot: '#DFD9EE', stripe: '#F4F1FA', wains: '#FCFBFD', trim: '#DDD8E8', floorTop: '#DFC3A6', floorBot: '#C8A889', line: '#857A8C', halo: '#E7E2F3' },
    night: { top: '#3B374C', bot: '#302C40', stripe: '#443F57', wains: '#504C61', trim: '#656078', floorTop: '#5C4D4B', floorBot: '#473A38', line: '#272433', halo: '#3B374C' } },
  peach: { day: { top: '#FCECE5', bot: '#F4DDD3', stripe: '#FFF4F0', wains: '#FFFCFA', trim: '#E8D7CE', floorTop: '#E2C19E', floorBot: '#CCA67E', line: '#947B72', halo: '#F8E5DC' },
    night: { top: '#4A3B3D', bot: '#3C2F31', stripe: '#534345', wains: '#5C4D4C', trim: '#72605E', floorTop: '#614D43', floorBot: '#4C3B32', line: '#2E2425', halo: '#4A3B3D' } },
};

const sunsetOf = (w: Wall): WallPal => {
  const [top, bot] = w.sunset ?? [mix(w.day.top, '#F0B79A', 0.16), mix(w.day.bot, '#F0B79A', 0.16)];
  return { ...w.day, top, bot };
};
// morning is the day wallpaper warmed toward gold; the ink line keeps its colour
const morningOf = (w: Wall): WallPal =>
  Object.fromEntries(Object.entries(w.day).map(([k, v]) => [k, k === 'line' ? v : warm(v)])) as unknown as WallPal;

const WALL_FOR_SLOT: Record<TimeSlot, (w: Wall) => WallPal> = {
  morning: morningOf,
  day: (w) => w.day,
  sunset: sunsetOf,
  night: (w) => w.night,
};

export type Pick = (day: string, night?: string, sunset?: string, morning?: string) => string;
// what a slot uses when its own colour is not given: morning a gold-warmed day colour, sunset and night the day colour
const FALLBACK: Record<TimeSlot, (day: string, own?: string) => string> = {
  day: (day) => day,
  night: (day, own) => own ?? day,
  sunset: (day, own) => own ?? day,
  morning: (day, own) => own ?? warm(day),
};
// pick(slot)(day, night, sunset, morning)
export const pick = (slot: TimeSlot): Pick => (day, night, sunset, morning) =>
  FALLBACK[slot](day, { day, night, sunset, morning }[slot]);

/** everything an art piece reads: palettes for the slot, and gradient ids unique to one scene */
export interface DenCtx {
  id: number;
  slot: TimeSlot;
  night: boolean;
  s: Sky;
  w: WallPal;
  c: Pick;
  ref: (name: string) => string;
  u: (name: string) => string;
}

export const denCtx = (slot: TimeSlot, wallId: string, id: number): DenCtx => ({
  id,
  slot,
  night: slot === 'night',
  s: SKY[slot],
  w: WALL_FOR_SLOT[slot](WALLS[wallId] ?? WALLS.sage),
  c: pick(slot),
  ref: (name) => `d${id}-${name}`,
  u: (name) => `url(#d${id}-${name})`,
});
