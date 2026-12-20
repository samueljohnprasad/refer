// ponytail: the stage scene behind Happi (bamboo grove vista, lawn turf, glow, contact shadow), markup verbatim
// from .agents/onboarding-hatch.html VISTA/TURF. The CSS classes that color-mix `--egg` (.hill, .turf .back ...)
// are inlined as fills from eggTints, so a stage is re-drawn only when the egg changes.
import { eggTints } from '../theme/eggTheme';

const CLOUD = 'M0 24a12 12 0 0 1 2-24 17 17 0 0 1 32-3 11 11 0 0 1 4 27Z';
const XMLNS = 'xmlns="http://www.w3.org/2000/svg"';

export const vistaXml = (c: string): string => {
  const t = eggTints(c);
  return `<svg ${XMLNS} viewBox="0 0 390 260" preserveAspectRatio="xMidYMax slice">
  <g fill="#fff" opacity=".75"><path transform="translate(236 34)" d="${CLOUD}"/><path transform="translate(74 72) scale(.7)" d="${CLOUD}"/></g>
  <path fill="${t.hillFar}" d="M0 176Q60 126 130 160T260 150T390 140V260H0Z"/><path fill="${t.hill}" d="M0 204Q80 166 160 190T300 182T390 190V260H0Z"/>
  <path d="M104 260V84M296 260V100" stroke="#bddca9" stroke-width="6" stroke-linecap="round" fill="none"/>
  <g stroke-linecap="round" fill="none"><path d="M24 260V-10M50 260V30M342 260V20M368 260V-4" stroke="#9fcf88" stroke-width="12"/>
    <path d="M17 92h14M17 160h14M43 118h14M43 190h14M335 110h14M335 180h14M361 70h14M361 150h14" stroke="#74a366" stroke-width="2.5"/></g>
  <g fill="#8fbf7a"><path d="M52 62q18-6 30 6q-16 6-30-6Z"/><path d="M50 84q-16-4-26 8q14 4 26-8Z"/><path d="M340 52q-18-6-30 6q16 6 30-6Z"/><path d="M344 96q16-6 28 4q-14 8-28-4Z"/></g>
  <g fill="#6f9a62"><path d="M26 40q16-8 28 2q-14 8-28-2Z"/><path d="M366 30q-16-8-28 2q14 8 28-2Z"/></g></svg>`;
};

/** Full-bleed scenes (H1 hero, H2 backdrop, H4-H6 heroes): the grove drawn portrait, 390x860, so any tall stage fills with
 *  bamboo and bushes instead of zooming into the landscape vista. Bottom-anchored like the vista: a short stage shows the lower
 *  540 (hills, bushes, leafy stalks), a full screen also gets the two outer stalks and a cloud above. Centre kept clear for Happi. */
export const vistaTallXml = (c: string): string => {
  const t = eggTints(c);
  return `<svg ${XMLNS} viewBox="0 0 390 860" preserveAspectRatio="xMidYMax slice"><g transform="translate(0 320)">
  <g fill="#fff" opacity=".75"><path transform="translate(70 -230) scale(.8)" d="${CLOUD}"/><path transform="translate(236 70)" d="${CLOUD}"/><path transform="translate(150 150) scale(.7)" d="${CLOUD}"/></g>
  <path d="M104 540V250M130 540V330M262 540V320M288 540V230" stroke="#bddca9" stroke-width="6" stroke-linecap="round" fill="none"/>
  <g fill="#bddca9"><path d="M104 262q-16-6-26 6q14 6 26-6Z"/><path d="M288 242q16-6 26 6q-14 6-26-6Z"/><path d="M130 342q14-8 26 2q-12 8-26-2Z"/><path d="M262 332q-14-8-26 2q12 8 26-2Z"/></g>
  <path fill="${t.hillFar}" d="M0 400Q70 350 140 380T270 370T390 350V540H0Z"/><path fill="${t.hill}" d="M0 440Q90 400 170 425T310 415T390 420V540H0Z"/>
  <g stroke-linecap="round" fill="none"><path d="M18 540V-330M46 540V40M76 540V140M314 540V120M344 540V30M372 540V-330" stroke="#9fcf88" stroke-width="12"/>
    <path d="M11 -260h14M11 -150h14M11 -40h14M365 -280h14M365 -170h14M365 -60h14M11 90h14M11 200h14M11 320h14M11 430h14M39 140h14M39 260h14M39 380h14M69 230h14M69 350h14M307 210h14M307 340h14M337 120h14M337 250h14M337 380h14M365 70h14M365 190h14M365 310h14M365 430h14" stroke="#74a366" stroke-width="2.5"/></g>
  <g fill="#8fbf7a"><path d="M48 52q18-6 30 6q-16 6-30-6Z"/><path d="M46 96q-16-4-26 8q14 4 26-8Z"/><path d="M78 150q18-6 30 6q-16 6-30-6Z"/><path d="M20 230q18-6 30 6q-16 6-30-6Z"/><path d="M78 270q18-4 28 8q-16 4-28-8Z"/><path d="M48 300q-16-4-26 8q14 4 26-8Z"/>
    <path d="M342 42q-18-6-30 6q16 6 30-6Z"/><path d="M346 90q16-6 28 4q-14 8-28-4Z"/><path d="M312 132q-18-6-30 6q16 6 30-6Z"/><path d="M370 220q-18-6-30 6q16 6 30-6Z"/><path d="M312 250q-18-4-28 8q16 4 28-8Z"/><path d="M344 300q16-4 26 8q-14 4-26-8Z"/></g>
  <g fill="#6f9a62"><path d="M20 -290q16-8 28 2q-14 8-28-2Z"/><path d="M370 -230q-16-8-28 2q14 8 28-2Z"/><path d="M20 -110q16-8 28 2q-14 8-28-2Z"/><path d="M370 -90q-16-8-28 2q14 8 28-2Z"/><path d="M20 20q16-8 28 2q-14 8-28-2Z"/><path d="M370 20q-16-8-28 2q14 8 28-2Z"/><path d="M46 180q16-8 28 2q-14 8-28-2Z"/><path d="M344 170q-16-8-28 2q14 8 28-2Z"/><path d="M20 360q16-8 28 2q-14 8-28-2Z"/><path d="M370 350q-16-8-28 2q14 8 28-2Z"/></g>
  <g fill="#a6d08f"><circle cx="16" cy="480" r="40"/><circle cx="62" cy="492" r="30"/><circle cx="100" cy="506" r="20"/><circle cx="374" cy="480" r="40"/><circle cx="328" cy="492" r="30"/><circle cx="290" cy="506" r="20"/></g>
  <g fill="#93c27f"><circle cx="34" cy="500" r="26"/><circle cx="356" cy="500" r="26"/></g></g></svg>`;
};

export const turfXml =(c: string): string => {
  const t = eggTints(c);
  return `<svg ${XMLNS} viewBox="0 0 390 64" preserveAspectRatio="xMidYMax slice">
  <path fill="${t.turfBack}" d="M0 20Q95 4 205 14T390 6V64H0Z"/><path fill="${t.turfFront}" d="M0 30Q105 16 215 26T390 18V64H0Z"/>
  <g fill="#7fb06d"><path d="M28 40l2-10 3 8 3-9 1 11Z"/><path d="M350 38l2-9 3 8 3-9 1 10Z"/><path d="M96 54l2-8 2 6 3-7 1 9Z"/><path d="M296 52l2-8 2 6 3-7 1 9Z"/></g>
  <g fill="#fff"><circle cx="62" cy="46" r="3"/><circle cx="326" cy="48" r="3"/><circle cx="188" cy="56" r="2.2"/></g><g fill="#f5b942"><circle cx="62" cy="46" r="1.2"/><circle cx="326" cy="48" r="1.2"/><circle cx="188" cy="56" r="1"/></g></svg>`;
};

/** .glow: 320px circle, `radial-gradient(circle, white .7 -> transparent 66%)`; circle = farthest-corner, so r = 160 * sqrt(2) */
export const GLOW_XML = `<svg ${XMLNS} viewBox="0 0 320 320"><defs><radialGradient id="g" cx="160" cy="160" r="226.3" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".66" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="320" height="320" fill="url(#g)"/></svg>`;

/** .floor: `radial-gradient(closest-side, label 34% -> transparent)`; drawn in a unit box and stretched (preserveAspectRatio none) into the 14px ellipse */
export const FLOOR_XML = `<svg ${XMLNS} viewBox="0 0 100 100" preserveAspectRatio="none"><defs><radialGradient id="f" cx="50" cy="50" r="50" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#142414" stop-opacity=".34"/><stop offset="1" stop-color="#142414" stop-opacity="0"/></radialGradient></defs><rect width="100" height="100" fill="url(#f)"/></svg>`;
