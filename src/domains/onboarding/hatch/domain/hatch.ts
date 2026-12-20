// ponytail: hatch onboarding data + state, verbatim from .agents/onboarding-hatch.html (copy lives in
// _bmad-output/initiative-happy-product-direction/spec-hatch-onboarding/screens.md). Pure data, no React.

export type HatchStep = 'h1' | 'h2' | 'h3' | 'h4' | 'h6' | 'h7' | 'h8' | 'h9' | 'h10' | 'h11';

export type EggId = 'lavender' | 'peach' | 'mint' | 'sky' | 'butter';
export interface EggDef { id: EggId; name: string; c: string }
/** the egg colour is the cub's chest heart; the first egg is preselected */
export const EGGS: readonly EggDef[] = [
  { id: 'lavender', name: 'Lavender', c: '#D3CDEB' },
  { id: 'peach', name: 'Peach', c: '#F6C9A8' },
  { id: 'mint', name: 'Mint', c: '#BFE3CF' },
  { id: 'sky', name: 'Sky', c: '#BFD9F2' },
  { id: 'butter', name: 'Butter', c: '#F3E3A6' },
];

export const DEFAULT_NAME = 'Happi';
export const NAMES = ['Happi', 'Mochi', 'Bao', 'Juniper', 'Pip', 'Tofu'] as const;
export const PRONOUNS = ['he/him', 'she/her', 'they/them'] as const;
export type Pronoun = (typeof PRONOUNS)[number];

/** keys into art/icons.ts ART */
export type IconKey =
  | 'cloud' | 'drop' | 'zig' | 'heart' | 'moon' | 'spark' | 'sun' | 'rise' | 'bubble' | 'star' | 'leaf';

/** H6 chip: `t` label, `row` = H10 row 2 (screens.md "H6 → H10 row 2"), `ic` + `g` tile icon + wash */
export interface FocusDef { t: string; row: string; ic: IconKey; g: string }
export const FOCUS: readonly FocusDef[] = [
  { t: 'Worry', row: 'Catch a thought', ic: 'cloud', g: '#e2eef8' },
  { t: 'Feeling low', row: 'One good thing', ic: 'drop', g: '#ece6f7' },
  { t: 'Stress', row: 'Catch a thought', ic: 'zig', g: '#fde5dc' },
  { t: 'Being hard on myself', row: 'Kinder voice', ic: 'heart', g: '#fde8e6' },
  { t: 'Sleep', row: 'Wind-down minute', ic: 'moon', g: '#e4e6f5' },
  { t: 'Just curious', row: 'Catch a thought', ic: 'spark', g: '#fff4d8' },
];
export const DEFAULT_FOCUS: FocusDef = FOCUS[5];

/** H7 mood words + orb colour */
export const WORDS: ReadonlyArray<readonly [word: string, colour: string]> = [
  ['Calm', '#BFD9F2'], ['Okay', '#BFE3CF'], ['Tense', '#F6C9A8'], ['Low', '#D3CDEB'], ['Heavy', '#CFC8BE'],
];

export type TimeId = 'morning' | 'midday' | 'evening';
export const TIMES: ReadonlyArray<{ v: TimeId; t: string; ic: IconKey }> = [
  { v: 'morning', t: 'Morning', ic: 'rise' },
  { v: 'midday', t: 'Midday', ic: 'sun' },
  { v: 'evening', t: 'Evening', ic: 'moon' },
];
/** local hour the reminder fires at; the prototype fixes the three chips, the hour is ours */
export const REMINDER_HOUR: Record<TimeId, number> = { morning: 8, midday: 12, evening: 20 };
export type ReminderChoice = TimeId | 'none';

export const ROW_IC: Record<string, IconKey> = {
  'Catch a thought': 'bubble', 'One good thing': 'star', 'Kinder voice': 'heart', 'Wind-down minute': 'moon',
};

export const ENERGY = { start: 5, max: 15 } as const;

export interface TodayRow { t: string; e: number; ic?: IconKey; g?: string; done: boolean }
/** H10 Today list: row 1 "Check in" is already done (+5), row 2 follows the H6 pick (+10), row 3 is fixed (+5) */
export const todayRows = (focus: FocusDef): TodayRow[] => [
  { t: 'Check in', e: 5, done: true },
  { t: focus.row, e: 10, ic: ROW_IC[focus.row], g: '#fff', done: false },
  { t: 'One calm minute', e: 5, ic: 'leaf', g: '#fff', done: false },
];

export interface HatchState {
  egg: EggDef;
  name: string;
  pronouns: Pronoun;
  /** the user's own name; '' when skipped (copy then drops it along with its comma) */
  user: string;
  focus: FocusDef;
  word: string | null;
  note: string;
  reminder: ReminderChoice | null;
}

export const initialHatchState = (): HatchState => ({
  egg: EGGS[0], name: DEFAULT_NAME, pronouns: 'they/them', user: '', focus: DEFAULT_FOCUS,
  word: null, note: '', reminder: null,
});

/** screens.md "Event log": each carries ms_since_launch (added by the logger) */
export type HatchEvent =
  | 'onboarding_start' | 'egg_picked' | 'hatched' | 'named' | 'user_named' | 'focus_picked'
  | 'sos_opened' | 'checkin_saved' | 'reminder_choice' | 'home_reached';
