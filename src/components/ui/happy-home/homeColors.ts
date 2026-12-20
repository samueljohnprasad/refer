// The few home.html colours that happy-ui.css / HAPPY_COLORS (@/lib/tokens) do not carry. SVG props and style objects
// need hex, so these mirror the Uniwind tokens added to global.css in the same change.
export const HOME_COLORS = {
  energy: '#f5b942',
  energy2: '#f2a33a',
  energyTint: '#fff4d8',
  energyInk: '#8a5a00',
  boltStroke: '#e0951c',
  inkRim: '#29452a',
  leaf: '#8fbf7a',
  rail: '#e9eee6',
  railFrom: '#94c47f',
  railGoalRing: '#dbe8d4',
  railMeRing: '#cfe3c6',
  // the stop Happi is on now: Energy's amber, so "now" reads as the same warmth that sent Happi there
  trailNow: '#f2a33a',
  trailNowRing: '#fde4ad',
  questDot: '#e8553e',
  story: '#dfe9dc', // home.html `.story`, the colour behind the Return Story's world
  scrim: 'rgba(0,0,0,0.4)',
} as const;

/** home.html `--lift`: two layers, which a single shadowColor/shadowOffset object cannot draw. */
export const LIFT_BOX_SHADOW = '0 1px 2px rgba(20,36,20,0.06), 0 10px 28px rgba(20,36,20,0.08)';
export const LIFT_SHADOW = { boxShadow: LIFT_BOX_SHADOW } as const;
