// ponytail: small filled illustrations in the app palette, path data verbatim from .agents/onboarding-hatch.html
// (ART / CHECK / BOLT / X). Plain SVG XML strings rendered by SvgIcon; no outline icons on choices.
import type { IconKey } from '../../../domain/hatch';

/** the prototype's `SV()`: wrap path markup in an svg root */
export const SV = (p: string, vb = '0 0 32 32'): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${p}</svg>`;

export const ART: Record<IconKey, string> = {
  cloud: SV('<path d="M9 24a6 6 0 0 1-.6-12A8 8 0 0 1 24 11a6.5 6.5 0 0 1 .5 13Z" fill="#7fa7d9"/><path d="M9 21a5 5 0 0 1-.5-10A7 7 0 0 1 22 10.5a5.5 5.5 0 0 1 .5 10.5Z" fill="#a9c8ec"/>'),
  drop: SV('<path d="M16 4C12 11 8 15 8 20a8 8 0 0 0 16 0c0-5-4-9-8-16Z" fill="#a493d6"/><ellipse cx="12.5" cy="19" rx="2" ry="3.5" fill="#fff" opacity=".6"/>'),
  zig: SV('<path d="M5 20l5-8 5 8 5-8 5 8" fill="none" stroke="#dd7b5a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="26" cy="9" r="2.5" fill="#f4a688"/>'),
  heart: SV('<path d="M16 27C8 21 4 17 4 12a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 5-4 9-12 15Z" fill="#ec8f88"/><ellipse cx="10" cy="11" rx="2" ry="3" fill="#fff" opacity=".55"/>'),
  moon: SV('<path d="M24 20.5A10 10 0 1 1 12 7a8 8 0 0 0 12 13.5Z" fill="#a493d6"/><circle cx="23" cy="8" r="1.6" fill="#f5b942"/><circle cx="27" cy="13" r="1.1" fill="#f5b942"/>'),
  spark: SV('<path d="M16 3l3 10 10 3-10 3-3 10-3-10-10-3 10-3Z" fill="#f5b942"/><circle cx="26" cy="6" r="2" fill="#f2a33a"/>'),
  sun: SV('<g stroke="#f5b942" stroke-width="2.5" stroke-linecap="round"><path d="M16 3v3M16 26v3M3 16h3M26 16h3M6.8 6.8l2.1 2.1M23.1 23.1l2.1 2.1M6.8 25.2l2.1-2.1M23.1 8.9l2.1-2.1"/></g><circle cx="16" cy="16" r="7" fill="#f5b942"/>'),
  rise: SV('<g stroke="#f2a33a" stroke-width="2.5" stroke-linecap="round"><path d="M16 6v3M7 11l2 2M25 11l-2 2"/></g><path d="M7 22a9 9 0 0 1 18 0Z" fill="#f5b942"/><path d="M4 24h24" stroke="#7fa7d9" stroke-width="3" stroke-linecap="round"/>'),
  bubble: SV('<circle cx="17" cy="14" r="10" fill="#9cc8ec"/><circle cx="8" cy="25" r="3" fill="#9cc8ec"/><circle cx="4.5" cy="29" r="1.6" fill="#9cc8ec"/><ellipse cx="13.5" cy="10.5" rx="3" ry="2" fill="#fff" opacity=".6"/>'),
  star: SV('<path d="M16 4l3.6 7.4 8.1 1.2-5.9 5.7 1.4 8.1L16 22.6l-7.2 3.8 1.4-8.1-5.9-5.7 8.1-1.2Z" fill="#f5b942"/>'),
  leaf: SV('<path d="M6 26C6 13 14 6 27 5c0 13-7 21-19 21Z" fill="#8fbf7a"/><path d="M8 24C13 18 17 14 22 10" stroke="#5f7f58" stroke-width="2" stroke-linecap="round"/>'),
};

export const CHECK = SV('<path d="M6 12.5l4 4 8-9" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>', '0 0 24 24');
export const BOLT = SV('<path d="M13.5 2 4.5 13.5h6L9.5 22l9-11.5h-6Z" fill="#f5b942" stroke="#e0951c" stroke-width="1.5" stroke-linejoin="round"/>', '0 0 24 24');
/** stroke is `currentColor`: pass `color` to SvgIcon */
export const X = SV('<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>', '0 0 24 24');
