/* happi-den.js — the Den (lit 2.5D cozy room) and World (5-plane parallax side-scroller) for Happy mockups.
   Vanilla, zero dependencies, file://-safe. Ported from the "Happi 360 Studio" demo; load AFTER happi.js.

   Den.mount(host, {den, slot, pose, yaw, away}) -> {happi, update(), parallax(nx), slot(), opts(), destroy()}
   Den.thumb(den, slot) / Den.optionThumb(part, id, slot) -> static <svg> strings · Den.slotFor(date) · Den.SLOTS/OPTIONS/defaults
   World.mount(host, {region, slot, pose, yaw}) -> {happi, setProgress(>=0; 1 = one leg, tiles wrap beyond), setSlot(), destroy()}
   World.thumb(region, slot) -> static <svg> string · World.REGIONS
   Host contract: give the host a real height (hero >= 420px); the module adds position:relative/overflow:hidden.
   Host children that already exist (header UI) stay ABOVE the scene because layers are prepended.

   DEN RECOMPOSITION (Studio 560x340 landscape -> portrait viewBox 390x460, preserveAspectRatio xMidYMax slice)
   Furniture groups are re-scaled toward the centre (left x62 *.85, right x328 *.84, window *.72, shelf *.75), the wall is
   extended up to y=-60, floor line y=332, Happi stands at (195,386) and is 256 units tall (figure ~206px @390 wide).
   Slice maths, hero WxH: s = max(W/390, H/460); visible x in [195-W/2s, 195+W/2s]; visible y in [460-H/s, 460].
     390x420 s=1.000 x[0,390]     y[40,460]  | 430x480 s=1.103 x[0,390]   y[24.7,460]   (the two named extremes)
     390x480 s=1.043 x[8.1,381.9] y[0,460]   | 430x420 s=1.103 x[0,390]   y[79.1,460]
   Always visible: x[8.1,381.9], y[79.1,460]. Critical content incl. parallax margin (far +-3.4, mid +-6.5, ground +-10):
     window 22..117 (-3.4 => 18.6) · left slot 28..98 (-6.5 => 21.5) · Happi 110..281 x, 180..386 y · rug 50..340 (+-10)
     right slot <= 368.3 (+6.5 => 374.8) · shelf <= 366 (+3.4) — all inside [8.1,381.9] => nothing important is cropped.
   Top calm band: busiest top detail is the fairy-light wire (y>=128 in view) and the window arch (y158); on screen that is
   y>=88 @390x420 and y>=114 @430x480 (header overlay ~60px, calm to ~90). Only the mixed 430x420 corner puts the
   wire at y~54 (under the header). Furniture is painted AFTER the floor so shadows and feet stay visible. */
(() => {
  "use strict";

  /* ───────────── shared: slots, ids, colour helpers ───────────── */
  const SLOTS = ["morning", "day", "sunset", "night"];
  const DEFAULTS = { wall: "sage", left: "monstera", right: "armchair", rug: "lavender", lights: "" };
  const OPTIONS = { wall: ["sage", "cream", "lavender", "peach"], left: ["monstera", "lamp", "catbamboo"], right: ["armchair", "desk", "fireplace"], rug: ["lavender", "sageoval", "tatami"], lights: ["fairy", ""] };
  const NS = "http://www.w3.org/2000/svg";
  let uid = 0;

  const slotFor = (d = new Date()) => { const h = d.getHours(); return h >= 6 && h < 11 ? "morning" : h >= 11 && h < 17 ? "day" : h >= 17 && h < 21 ? "sunset" : "night"; };
  const asSlot = s => (SLOTS.includes(s) ? s : slotFor());

  const mix = (a, b, t) => {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const ch = sh => Math.round(((pa >> sh) & 255) * (1 - t) + ((pb >> sh) & 255) * t).toString(16).padStart(2, "0");
    return `#${ch(16)}${ch(8)}${ch(0)}`;
  };
  const warm = c => mix(c, "#FFD9A8", 0.16);
  // pick(slot)(day, night, sunset, morning): morning defaults to a gold-warmed day colour, sunset/night to day.
  const pick = slot => (day, night = day, sunset = day, morning = warm(day)) => ({ day, night, sunset, morning })[slot];

  // Window sky per slot (Studio values; morning is new: peach-gold dawn with the sun just over the hills).
  const SKY = {
    morning: { top: "#F6D3C3", mid: "#FBE6CB", bot: "#FFF5E0", sun: "#FFE3A6", core: "#FFC873", y: 132, stars: 0, beam: "#FFEBC8", beamOp: 0.3 },
    day: { top: "#BCE0F5", mid: "#E0F2F1", bot: "#F7FBEF", sun: "#FFF2B2", core: "#FFD166", y: 64, stars: 0, beam: "#FFFDF0", beamOp: 0.24 },
    sunset: { top: "#846B8A", mid: "#E58F7C", bot: "#FDE2B8", sun: "#FFB76B", core: "#FF7B54", y: 102, stars: 0.25, beam: "#FFE0B5", beamOp: 0.26 },
    night: { top: "#161B33", mid: "#263159", bot: "#3A4A6B", sun: "#FFF6D6", core: "#FFFDF2", y: 58, stars: 0.95, beam: "#DCE8FF", beamOp: 0.14 }
  };

  // Wall colourways: day/night full palettes (Studio), optional sunset [top, bot]; morning derives from day.
  const WALLS = {
    sage: { day: { top: "#E3ECE0", bot: "#D6E3D2", stripe: "#ECF3E9", wains: "#FAF8F2", trim: "#DFD9CC", floorTop: "#DEC09B", floorBot: "#C9A57C", line: "#8B7E6F", halo: "#DFE9DC" }, sunset: ["#D6DDD0", "#C8D2C2"],
      night: { top: "#36443B", bot: "#2D3931", stripe: "#3D4C42", wains: "#4B4944", trim: "#635E56", floorTop: "#5E4C3E", floorBot: "#4A3A2E", line: "#232B25", halo: "#36443B" } },
    cream: { day: { top: "#F8F3E8", bot: "#EFE7D6", stripe: "#FCF9F2", wains: "#FFFFFF", trim: "#E4DDD0", floorTop: "#DFBE98", floorBot: "#C8A379", line: "#8F7E6B", halo: "#F4EDE0" }, sunset: ["#F3DFCE", "#E7CEB9"],
      night: { top: "#45413C", bot: "#383430", stripe: "#4D4842", wains: "#56514B", trim: "#6C655D", floorTop: "#614E3F", floorBot: "#4B3B2E", line: "#2B2824", halo: "#45413C" } },
    lavender: { day: { top: "#ECE8F6", bot: "#DFD9EE", stripe: "#F4F1FA", wains: "#FCFBFD", trim: "#DDD8E8", floorTop: "#DFC3A6", floorBot: "#C8A889", line: "#857A8C", halo: "#E7E2F3" },
      night: { top: "#3B374C", bot: "#302C40", stripe: "#443F57", wains: "#504C61", trim: "#656078", floorTop: "#5C4D4B", floorBot: "#473A38", line: "#272433", halo: "#3B374C" } },
    peach: { day: { top: "#FCECE5", bot: "#F4DDD3", stripe: "#FFF4F0", wains: "#FFFCFA", trim: "#E8D7CE", floorTop: "#E2C19E", floorBot: "#CCA67E", line: "#947B72", halo: "#F8E5DC" },
      night: { top: "#4A3B3D", bot: "#3C2F31", stripe: "#534345", wains: "#5C4D4C", trim: "#72605E", floorTop: "#614D43", floorBot: "#4C3B32", line: "#2E2425", halo: "#4A3B3D" } }
  };

  function wallPal(id, slot) {
    const w = WALLS[id] || WALLS.sage;
    if (slot === "day" || slot === "night") return w[slot];
    if (slot === "sunset") {
      const [top, bot] = w.sunset || [mix(w.day.top, "#F0B79A", 0.16), mix(w.day.bot, "#F0B79A", 0.16)];
      return { ...w.day, top, bot };
    }
    return Object.fromEntries(Object.entries(w.day).map(([k, v]) => [k, k === "line" ? v : warm(v)]));
  }

  const ctx = (slot, wallId, id) => ({
    id, slot, night: slot === "night", s: SKY[slot], w: wallPal(wallId, slot), c: pick(slot),
    ref: n => `d${id}-${n}`, u: n => `url(#d${id}-${n})`
  });

  /* ───────────── shared: DOM + css helpers ───────────── */
  const svgEl = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const divEl = cls => { const d = document.createElement("div"); d.className = cls; return d; };
  const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const CSS = `
.den-back,.den-front,.den-stage,.world-back,.world-front,.world-stage{position:absolute;inset:0;width:100%;height:100%;display:block}
.den-front,.world-front,.den-stage,.world-stage{pointer-events:none}
.den-stage .happi,.world-stage .happi{position:absolute;margin:0;pointer-events:auto}
.den-plane{transition:transform .55s cubic-bezier(.22,.7,.2,1)}
.den-static *{animation:none!important}
@keyframes den-tw{0%,100%{opacity:.5}50%{opacity:1}}
@keyframes den-mote{0%{transform:translate(0,0);opacity:0}18%{opacity:var(--o)}82%{opacity:var(--o)}100%{transform:translate(var(--dx),-46px);opacity:0}}
@keyframes world-fall{0%{transform:translate(0,0) rotate(0);opacity:0}8%{opacity:.88}92%{opacity:.88}100%{transform:translate(var(--dx),var(--dy)) rotate(var(--rot));opacity:0}}
@keyframes world-float{to{transform:translate(var(--dx),var(--dy))}}
@keyframes world-glow{0%,100%{opacity:.25}50%{opacity:.95}}
.den-bulb{animation:den-tw 3.4s ease-in-out infinite;animation-delay:calc(var(--i) * -.55s)}
.den-mote{animation:den-mote var(--dur) linear infinite;animation-delay:var(--del)}
.world-petal{animation:world-fall var(--dur) linear infinite;animation-delay:var(--del)}
.world-fly{animation:world-float var(--dur) ease-in-out infinite alternate,world-glow 3.2s ease-in-out infinite;animation-delay:var(--del),var(--del)}
@media (prefers-reduced-motion:reduce){.den-bulb,.den-mote,.world-petal,.world-fly{animation:none!important}.den-plane{transition:none!important}}`;

  function ensureCss() {
    if (typeof document === "undefined" || document.getElementById("den-css")) return;
    const s = document.createElement("style");
    s.id = "den-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  // Calls fn now and whenever the host resizes; returns a disposer.
  function watchSize(host, fn) {
    fn();
    if (typeof ResizeObserver === "function") { const ro = new ResizeObserver(fn); ro.observe(host); return () => ro.disconnect(); }
    addEventListener("resize", fn);
    return () => removeEventListener("resize", fn);
  }

  // happi.js draws into viewBox "16 -18 228 270": aspect 228:270, feet (shadow) at y=244 -> 262/270 of the box.
  const HAPPI_AR = 228 / 270, HAPPI_FEET = 262 / 270;

  // Creates the .happi element inside a stage; happi.js auto-mounts it at DOMContentLoaded, or we mount it now.
  function makeHappi(stage, pose, yaw) {
    const happi = divEl("happi");
    happi.dataset.pose = pose; happi.dataset.yaw = String(yaw);
    stage.append(happi);
    return happi;
  }
  const bootHappi = el => { if (window.Happi && document.readyState !== "loading") window.Happi.mount(el); };

  // Slice geometry (bottom-centre anchored): s = max(W/vb.w, H/vb.h). anchor(W,H,s) -> {cx, feetY} in host px.
  function placeHappi(happi, host, vb, heightUnits, scaleCap, anchor) {
    const W = host.clientWidth, H = host.clientHeight;
    if (!W || !H) return 0;
    const s = Math.max(W / vb.w, H / vb.h), h = heightUnits * Math.min(s, scaleCap), w = h * HAPPI_AR, { cx, feetY } = anchor(W, H, s);
    Object.assign(happi.style, {
      width: `${w.toFixed(1)}px`, height: `${h.toFixed(1)}px`, bottom: "auto", transform: "none", aspectRatio: "auto",
      left: `${(cx - w / 2).toFixed(1)}px`, top: `${(feetY - HAPPI_FEET * h).toFixed(1)}px`
    });
    return s;
  }

  /* ───────────── DEN: art ───────────── */
  const DW = 390, DH = 460, FL = 332, CR = 286;       // viewBox, floor line, chair rail
  const FEET_Y = 386, HAPPI_H = 256, FIG_OFF = (9 * HAPPI_H) / 270; // figure centre sits 9 vb-units left of the box centre
  const AMP = 10, PLANE_DEPTH = { sky: 0.12, far: 0.34, mid: 0.65, ground: 1, front: 1.28 };
  const quad = (a, c, b, t) => { const m = 1 - t; return [0, 1].map(i => m * m * a[i] + 2 * m * t * c[i] + t * t * b[i]); };

  const BULB_GLOW = { morning: 0.38, day: 0.35, sunset: 0.5, night: 0.65 };
  const denDefs = ({ s, w, slot, ref }) => `
    <linearGradient id="${ref("wall")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w.top}"/><stop offset="1" stop-color="${w.bot}"/></linearGradient>
    <linearGradient id="${ref("floor")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w.floorTop}"/><stop offset="1" stop-color="${w.floorBot}"/></linearGradient>
    <linearGradient id="${ref("winsky")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.top}"/><stop offset=".55" stop-color="${s.mid}"/><stop offset="1" stop-color="${s.bot}"/></linearGradient>
    <linearGradient id="${ref("beam")}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${s.beam}" stop-opacity="${s.beamOp}"/><stop offset="1" stop-color="${s.beam}" stop-opacity="0"/></linearGradient>
    <radialGradient id="${ref("bulb")}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE899" stop-opacity="${BULB_GLOW[slot]}"/><stop offset="1" stop-color="#FFE899" stop-opacity="0"/></radialGradient>
    <linearGradient id="${ref("door")}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFEBC4"/><stop offset="1" stop-color="#F7CD8E"/></linearGradient>
    <clipPath id="${ref("winclip")}"><path d="M52 74 A54 48 0 0 1 160 74 L160 170 L52 170 Z"/></clipPath>`;

  // Sky plane (0.12x): striped boutique wallpaper, extended above the viewBox so slice crops only calm wall.
  const denSky = ({ w, u }) => `<rect x="-60" y="-60" width="520" height="${FL + 60}" fill="${u("wall")}"/>` +
    [...Array(14)].map((_, i) => `<rect x="${-58 + i * 38}" y="-60" width="16" height="${CR + 60}" fill="${w.stripe}" opacity=".45"/>`).join("");

  const wainscot = ({ w }) => `
    <rect x="-80" y="${CR}" width="560" height="${FL - CR + 2}" fill="${w.wains}"/>
    <line x1="-80" y1="${CR}" x2="480" y2="${CR}" stroke="${w.trim}" stroke-width="3"/>
    <line x1="-80" y1="${CR + 3}" x2="480" y2="${CR + 3}" stroke="#FFF" stroke-opacity=".55" stroke-width="1.5"/>
    ${[...Array(11)].map((_, i) => `<rect x="${-60 + i * 56}" y="${CR + 9}" width="40" height="24" rx="3" fill="none" stroke="${w.trim}" stroke-width="1.6"/>`).join("")}
    <rect x="-80" y="${FL - 7}" width="560" height="7" fill="${w.trim}" opacity=".65"/>`;

  const winArt = ({ s, w, night, c, u }) => {
    const stars = s.stars ? [[68, 48], [92, 38], [134, 45], [146, 68], [76, 74]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="1.3" fill="#FFF" opacity="${s.stars}"/>`).join("") : "";
    return `<g transform="translate(-6.8 142.2) scale(.72)">
      <g clip-path="${u("winclip")}">
        <rect x="46" y="22" width="120" height="154" fill="${u("winsky")}"/>
        ${stars}
        <circle cx="128" cy="${s.y}" r="16" fill="${s.sun}" opacity=".45"/>
        <circle cx="128" cy="${s.y}" r="${night ? 9.5 : 11.5}" fill="${s.core}"/>
        ${night ? `<circle cx="133" cy="${s.y - 3}" r="8.5" fill="${s.top}"/>` : ""}
        <path d="M58 84 Q72 76 86 83 Q98 78 108 85 Z" fill="#FFF" opacity="${night ? 0.14 : 0.65}"/>
        <path d="M46 170 Q84 128 124 146 T170 134 V174 H46 Z" fill="${c("#9CC08E", "#2B423B")}"/>
        <path d="M46 170 Q76 146 112 156 T170 148 V174 H46 Z" fill="${c("#78A16B", "#1F332D")}"/>
      </g>
      <line x1="106" y1="26" x2="106" y2="170" stroke="#F7F3EB" stroke-width="3.5"/>
      <line x1="52" y1="112" x2="160" y2="112" stroke="#F7F3EB" stroke-width="3.5"/>
      <path d="M52 74 A54 48 0 0 1 160 74 L160 170 L52 170 Z" fill="none" stroke="${w.line}" stroke-width="2.4"/>
      <path d="M48 74 A58 52 0 0 1 164 74 L164 172 L48 172 Z" fill="none" stroke="#FBF9F5" stroke-width="3.2"/>
      <path d="M48 48 C64 68 62 118 50 170 L40 170 C42 122 42 74 48 48 Z" fill="#EAE4F2" stroke="${w.line}" stroke-width="1.5" opacity=".92"/>
      <path d="M164 48 C148 68 150 118 162 170 L172 170 C170 122 170 74 164 48 Z" fill="#EAE4F2" stroke="${w.line}" stroke-width="1.5" opacity=".92"/>
      <rect x="42" y="169" width="128" height="8" rx="3.5" fill="#D5B28A" stroke="${w.line}" stroke-width="1.8"/>
      <rect x="132" y="158" width="11" height="11" rx="2.5" fill="#FFFDF9" stroke="${w.line}" stroke-width="1.5"/>
      <path d="M143 161 A3 3 0 0 1 143 167" fill="none" stroke="${w.line}" stroke-width="1.4"/>
      <path d="M136 154 Q134 149 137 145 M140 155 Q142 150 139 146" fill="none" stroke="#FFF" stroke-opacity=".65" stroke-width="1.3" stroke-linecap="round"/>
    </g>
    <polygon points="26,196 100,196 209,352 90,352" fill="${u("beam")}"/>`;
  };

  const printArt = () => `<g transform="translate(181.3 138) scale(.72)">
    <rect x="2" y="3" width="38" height="46" rx="4" fill="#000" opacity=".06"/>
    <rect width="38" height="46" rx="4" fill="#FFFDF9" stroke="#C59B70" stroke-width="2.4"/>
    <rect x="5" y="5" width="28" height="36" rx="2" fill="#F2F6EE"/>
    <path d="M19 36 V16 M19 28 Q11 24 12 16 Q18 18 19 28 M19 23 Q27 19 26 12 Q20 14 19 23" fill="#7FA86E" stroke="#5E8550" stroke-width="1.2" stroke-linecap="round"/>
  </g>`;

  const shelfArt = ({ w }) => `<g transform="translate(282 204.5) scale(.75)">
    <circle cx="88" cy="-10" r="14" fill="#FFFDF9" stroke="#C59B70" stroke-width="2.2"/>
    <line x1="88" y1="-10" x2="88" y2="-17" stroke="${w.line}" stroke-width="1.6" stroke-linecap="round"/>
    <line x1="88" y1="-10" x2="94" y2="-8" stroke="${w.line}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M16 47 V56 M96 47 V56" stroke="#A68059" stroke-width="2.5" stroke-linecap="round"/>
    <rect y="42" width="112" height="6.5" rx="3" fill="#C99E72" stroke="${w.line}" stroke-width="1.7"/>
    <rect x="10" y="18" width="9" height="24" rx="1.8" fill="#E07A5F" stroke="${w.line}" stroke-width="1.5"/>
    <rect x="20" y="13" width="10" height="29" rx="1.8" fill="#6C92B4" stroke="${w.line}" stroke-width="1.5"/>
    <rect x="31" y="20" width="8" height="22" rx="1.8" fill="#E9C46A" stroke="${w.line}" stroke-width="1.5"/>
    <rect x="41" y="24" width="18" height="6" rx="1.5" transform="rotate(-8 41 24)" fill="#B5A8D5" stroke="${w.line}" stroke-width="1.4"/>
    <path d="M76 26 C74 34 76 42 84 42 C92 42 94 34 92 26 Z" fill="#F4EDE2" stroke="${w.line}" stroke-width="1.6"/>
    <path d="M80 26 C72 18 78 12 84 20 C90 12 96 18 88 26" fill="#84B074" stroke="#5A824C" stroke-width="1.4"/>
    <path d="M79 34 Q75 50 77 66 M86 35 Q89 52 86 72" fill="none" stroke="#6D985E" stroke-width="1.5" stroke-linecap="round"/>
    ${[[77, 45], [76, 54], [77, 63], [87, 47], [88, 57], [86, 68]].map(([px, py]) => `<circle cx="${px}" cy="${py}" r="2.6" fill="#95C17B"/>`).join("")}
  </g>`;

  // Two sagging swags; bulbs sit on the curve, glow pulses by CSS (stronger at night via the gradient).
  const DEN_SWAGS = [[[-20, 126], [100, 164], [195, 128]], [[195, 128], [290, 164], [410, 126]]];
  const lightsArt = ({ w, u }, swags = DEN_SWAGS) => {
    const wire = `M${swags[0][0]} ` + swags.map(([, c, e]) => `Q${c} ${e}`).join(" ");
    const bulbs = swags.flatMap(([p0, c, p1]) => [0.2, 0.4, 0.6, 0.8].map(t => quad(p0, c, p1, t)));
    return `<path d="${wire}" fill="none" stroke="${w.line}" stroke-width="1.3" opacity=".65"/>` + bulbs.map(([x, y], i) =>
      `<circle class="den-bulb" style="--i:${i}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" fill="${u("bulb")}"/>` +
      `<line x1="${x.toFixed(1)}" y1="${(y - 4).toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y - 1).toFixed(1)}" stroke="${w.line}" stroke-width="1.3"/>` +
      `<circle cx="${x.toFixed(1)}" cy="${(y + 1.5).toFixed(1)}" r="3.2" fill="#FFFDF0" stroke="#D4A359" stroke-width="1.2"/>`).join("");
  };

  // Away-state props: a pinned note (centre wall, Happi is hidden) and the door ajar at the right edge.
  const noteArt = ({ w }) => `<g transform="translate(212 208) rotate(-4)">
    <rect x="2" y="3" width="30" height="36" rx="2" fill="#000" opacity=".06"/>
    <rect width="30" height="36" rx="2" fill="#FFF6C9" stroke="${w.line}" stroke-width="1.4"/>
    <path d="M6 13 H24 M6 19 H20 M6 25 H23" stroke="#B9A76B" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M15 34 C11 31 10 29 12 28 C13.5 27.4 15 28.6 15 29.6 C15 28.6 16.5 27.4 18 28 C20 29 19 31 15 34 Z" fill="#E7889A"/>
    <circle cx="15" cy="3" r="3.2" fill="#E07A5F" stroke="${w.line}" stroke-width="1.2"/>
  </g>`;
  const doorArt = ({ w, u }) => `<g>
    <rect x="364" y="170" width="46" height="${FL - 170}" fill="${w.trim}"/>
    <rect x="370" y="176" width="40" height="${FL - 176}" fill="${u("door")}"/>
    <polygon points="404,170 382,178 382,${FL - 4} 404,${FL + 4}" fill="#C99E72" stroke="${w.line}" stroke-width="1.6" stroke-linejoin="round"/>
    <polygon points="398,198 388,201 388,236 398,240" fill="none" stroke="#A9835C" stroke-width="1.2"/>
    <circle cx="386" cy="258" r="2.4" fill="#E9C46A" stroke="${w.line}" stroke-width="1"/>
  </g>`;

  // Left slot (local origin = floor contact point).
  const LEFT = {
    monstera: ({ w }) => `
      <ellipse cy="2" rx="22" ry="4.5" fill="#000" opacity=".10"/>
      <line x1="-12" y1="-14" x2="-15" y2="2" stroke="#9C734B" stroke-width="3" stroke-linecap="round"/>
      <line x1="12" y1="-14" x2="15" y2="2" stroke="#9C734B" stroke-width="3" stroke-linecap="round"/>
      <line x1="-13" y1="-7" x2="13" y2="-7" stroke="#9C734B" stroke-width="2.5"/>
      <path d="M-16 -42 H16 L13 -10 C13 -7 -13 -7 -13 -10 Z" fill="#DE7E61" stroke="${w.line}" stroke-width="1.8"/>
      <line x1="-7" y1="-39" x2="-6" y2="-11" stroke="#C96A4E" stroke-width="1.4"/>
      <line y1="-39" y2="-11" stroke="#C96A4E" stroke-width="1.4"/>
      <line x1="7" y1="-39" x2="6" y2="-11" stroke="#C96A4E" stroke-width="1.4"/>
      <rect x="-18" y="-47" width="36" height="6.5" rx="3" fill="#E99175" stroke="${w.line}" stroke-width="1.8"/>
      <path d="M-2 -46 Q-18 -64 -26 -84" fill="none" stroke="#4D7542" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M2 -46 Q18 -68 26 -90" fill="none" stroke="#4D7542" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M0 -46 Q-2 -74 -1 -98" fill="none" stroke="#4D7542" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M-26 -84 C-40 -80 -40 -58 -22 -56 C-12 -55 -10 -72 -26 -84 Z" fill="#6E9E5E" stroke="#486E3C" stroke-width="1.6"/>
      <path d="M26 -90 C42 -84 40 -60 20 -58 C10 -58 10 -76 26 -90 Z" fill="#85B673" stroke="#486E3C" stroke-width="1.6"/>
      <path d="M-1 -98 C-16 -106 -20 -78 -4 -72 C12 -78 14 -106 -1 -98 Z" fill="#78AA67" stroke="#486E3C" stroke-width="1.6"/>
      <line x1="-32" y1="-70" x2="-24" y2="-67" stroke="${w.top}" stroke-width="2" stroke-linecap="round"/>
      <line x1="32" y1="-74" x2="23" y2="-70" stroke="${w.top}" stroke-width="2" stroke-linecap="round"/>`,
    lamp: ({ w, slot }) => `
      ${slot === "night" || slot === "sunset" ? `<polygon points="-16,-102 16,-102 52,4 -52,4" fill="#FFE899" opacity="${slot === "night" ? 0.28 : 0.16}"/>` : ""}
      <ellipse cy="2" rx="20" ry="4.5" fill="#000" opacity=".12"/>
      <ellipse rx="18" ry="4.5" fill="#C99E72" stroke="${w.line}" stroke-width="1.8"/>
      <path d="M0 0 V-92 Q0 -114 16 -114" fill="none" stroke="#8C6A48" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M2 -100 L8 -122 H26 L32 -100 Z" fill="#FFF6DB" stroke="#C59B70" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="17" cy="-100" rx="15" ry="3.5" fill="#FFE6A3" opacity=".85"/>`,
    catbamboo: ({ w }) => `
      <ellipse cy="2" rx="25" ry="5" fill="#000" opacity=".10"/>
      <ellipse rx="22" ry="5.5" fill="#D9B88F" stroke="${w.line}" stroke-width="1.8"/>
      <rect x="-5" y="-68" width="10" height="68" rx="3" fill="#C9A276" stroke="${w.line}" stroke-width="1.6"/>
      <path d="M-5 -54 H5 M-5 -42 H5 M-5 -30 H5 M-5 -18 H5" stroke="#AD865B" stroke-width="1.5"/>
      <ellipse cy="-70" rx="23" ry="7.5" fill="#FFFDF8" stroke="${w.line}" stroke-width="1.8"/>
      <path d="M-12 -73 C-12 -83 12 -83 12 -73 Z" fill="#E8DDF5" stroke="${w.line}" stroke-width="1.5"/>
      <line x1="16" y1="-65" x2="20" y2="-48" stroke="#9C7B56" stroke-width="1.5"/>
      <circle cx="20" cy="-46" r="4" fill="#F4A9A8" stroke="${w.line}" stroke-width="1.4"/>`
  };

  // Folded throw left on the seat while the Adventure is out: tidy, never a body dent.
  const foldedThrow = (x, y, w, line) => `<g><rect x="${x}" y="${y}" width="${w}" height="6" rx="3" fill="#F3C9A8" stroke="${line}" stroke-width="1.4"/><rect x="${x + 2}" y="${y - 5}" width="${w - 4}" height="5" rx="2.5" fill="#FFF3DF" stroke="${line}" stroke-width="1.4"/><path d="M${x + 6} ${y + 3} H${x + w - 6}" stroke="#E2A783" stroke-width="1.2"/></g>`;

  // Right slot ("seat"): armchair (Studio "Beanbag"), tea desk, fireplace.
  const RIGHT = {
    armchair: ({ w }, away) => `
      <ellipse cy="3" rx="44" ry="6" fill="#000" opacity=".11"/>
      <line x1="-28" y1="-4" x2="-32" y2="3" stroke="#8C6747" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="28" y1="-4" x2="32" y2="3" stroke="#8C6747" stroke-width="3.5" stroke-linecap="round"/>
      <rect x="-34" y="-58" width="68" height="46" rx="18" fill="#C7BFE4" stroke="${w.line}" stroke-width="1.9"/>
      <circle cx="-12" cy="-38" r="2" fill="#9E94C4"/><circle cx="12" cy="-38" r="2" fill="#9E94C4"/>
      <rect x="-42" y="-34" width="16" height="28" rx="8" fill="#D5CEF0" stroke="${w.line}" stroke-width="1.8"/>
      <rect x="26" y="-34" width="16" height="28" rx="8" fill="#D5CEF0" stroke="${w.line}" stroke-width="1.8"/>
      <rect x="-30" y="-22" width="60" height="17" rx="7" fill="#E3DDF7" stroke="${w.line}" stroke-width="1.8"/>
      <rect x="-8" y="-44" width="24" height="20" rx="6" transform="rotate(${away ? 0 : 8} 4 -34)" fill="#FFF9EB" stroke="#C59B70" stroke-width="1.6"/>
      ${away ? foldedThrow(-24, -26, 34, w.line) : ""}`,
    desk: ({ w }, away) => `
      <ellipse cy="2" rx="42" ry="5" fill="#000" opacity=".10"/>
      <ellipse cx="-22" cy="-2" rx="18" ry="5.5" fill="#D3CDEB" stroke="${w.line}" stroke-width="1.6"/>
      <path d="M-32 -36 L-36 1 M32 -36 L36 1" stroke="#9C734B" stroke-width="3.5" stroke-linecap="round"/>
      <rect x="-40" y="-43" width="80" height="8" rx="3.5" fill="#C99E72" stroke="${w.line}" stroke-width="1.9"/>
      <ellipse cx="8" cy="-49" rx="10" ry="7" fill="#5D7B58" stroke="${w.line}" stroke-width="1.6"/>
      <path d="M18 -50 Q24 -52 22 -46" fill="none" stroke="${w.line}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M2 -55 A6 5 0 0 1 14 -55" fill="none" stroke="#8C6747" stroke-width="1.6"/>
      <rect x="-18" y="-50" width="9" height="7" rx="2" fill="#FFFDF8" stroke="${w.line}" stroke-width="1.5"/>
      ${away ? foldedThrow(-36, -13, 28, w.line) : ""}`,
    fireplace: ({ w, night }, away) => `<g transform="translate(0 -2)">
      <ellipse cy="3" rx="48" ry="5.5" fill="#000" opacity=".12"/>
      <rect x="-42" y="-74" width="84" height="74" rx="5" fill="#F2EAE0" stroke="${w.line}" stroke-width="2"/>
      <path d="M-42 -54 H42 M-42 -34 H42 M-20 -74 V-54 M20 -74 V-54 M0 -54 V-34" stroke="#DFD3C3" stroke-width="1.4"/>
      <rect x="-48" y="-81" width="96" height="9" rx="3.5" fill="#B98B5E" stroke="${w.line}" stroke-width="2"/>
      <path d="M-24 0 V-34 A24 22 0 0 1 24 -34 V0 Z" fill="#2A2321" stroke="${w.line}" stroke-width="2"/>
      <circle cy="-16" r="26" fill="#FF9F43" opacity="${night ? 0.36 : 0.22}"/>
      <rect x="-14" y="-8" width="28" height="5" rx="2.5" fill="#6E472B"/>
      <path d="M-11 -6 C-13 -22 -3 -30 0 -36 C4 -28 13 -20 11 -6 Z" fill="#FF7B47"/>
      <path d="M-6 -6 C-7 -16 -1 -22 0 -26 C2 -20 7 -14 6 -6 Z" fill="#FFD166"/>
      <rect x="-32" y="-92" width="8" height="11" rx="2" fill="#FFFDF8" stroke="${w.line}" stroke-width="1.4"/>
      <ellipse cx="-28" cy="-95" rx="2" ry="3.5" fill="#FFB74D"/>
      ${away ? foldedThrow(-18, 12, 36, w.line) : ""}</g>`
  };

  // Rugs are authored around (280,284) as in the Studio; placed under Happi by a wrapper transform.
  const RUGS = {
    lavender: () => `<ellipse cx="280" cy="286" rx="148" ry="23" fill="#000" opacity=".08"/>
      ${[-146, -142, -137, 137, 142, 146].map(dx => `<line x1="${280 + dx}" y1="285" x2="${280 + dx + Math.sign(dx) * 6}" y2="287" stroke="#F4EFEA" stroke-width="2.2" stroke-linecap="round"/>`).join("")}
      <ellipse cx="280" cy="284" rx="144" ry="21.5" fill="#D5CEF0" stroke="#9B90C2" stroke-width="2"/>
      <ellipse cx="280" cy="284" rx="124" ry="16.5" fill="#E5DFF7" stroke="#B6ADD8" stroke-width="1.5"/>
      <ellipse cx="280" cy="284" rx="96" ry="11.5" fill="none" stroke="#FFFDF9" stroke-width="1.6" stroke-dasharray="5 4"/>`,
    sageoval: () => `<ellipse cx="280" cy="286" rx="148" ry="23" fill="#000" opacity=".08"/>
      <ellipse cx="280" cy="284" rx="144" ry="21.5" fill="#B5CCA8" stroke="#7A966B" stroke-width="2"/>
      <ellipse cx="280" cy="284" rx="122" ry="16" fill="#D6E5CC" stroke="#98B389" stroke-width="1.5"/>
      <ellipse cx="280" cy="284" rx="92" ry="11" fill="#E8F1E2"/>`,
    tatami: () => `<rect x="134" y="267" width="292" height="38" rx="6" fill="#000" opacity=".10"/>
      <rect x="136" y="264" width="288" height="38" rx="5" fill="#E8DBB5" stroke="#5A7247" stroke-width="3.5"/>
      <line x1="280" y1="264" x2="280" y2="302" stroke="#5A7247" stroke-width="2.8"/>
      <line x1="142" y1="273" x2="418" y2="273" stroke="#D8C99E" stroke-width="1"/>
      <line x1="142" y1="293" x2="418" y2="293" stroke="#D8C99E" stroke-width="1"/>`
  };
  const RUG_Y = 382;
  const rugAt = (id, cx, cy, k) => `<g transform="translate(${cx} ${cy}) scale(${k}) translate(-280 -284)">${(RUGS[id] || RUGS.lavender)()}</g>`;

  const denGround = (x, st) => `
    <rect x="-120" y="${FL}" width="630" height="150" fill="${x.u("floor")}"/>
    <line x1="-120" y1="${FL}" x2="510" y2="${FL}" stroke="${x.w.line}" stroke-width="1.8" opacity=".55"/>
    ${[-3, -2, -1, 0, 1, 2, 3].map(k => 195 + 110 * k).map(px => `<line x1="${px}" y1="${FL}" x2="${(px + (px - 195) * 0.33).toFixed(1)}" y2="${FL + 150}" stroke="#8C6747" stroke-opacity=".22" stroke-width="1.6"/>`).join("")}
    ${rugAt(st.den.rug, 195, RUG_Y, 0.95)}
    ${st.away ? `<polygon points="372,${FL + 2} 410,${FL + 2} 410,${FL + 40} 352,${FL + 40}" fill="#FFE2A8" opacity=".3"/>` : ""}`;

  const denMid = (x, st) => `<g transform="translate(62 338) scale(.85)">${(LEFT[st.den.left] || LEFT.monstera)(x)}</g>` +
    `<g transform="translate(328 338) scale(.84)">${(RIGHT[st.den.right] || RIGHT.armchair)(x, st.away)}</g>`;

  const denFar = (x, st) => wainscot(x) + winArt(x) + printArt(x) + shelfArt(x) +
    (st.den.lights === "fairy" ? lightsArt(x) : "") + (st.away ? noteArt(x) + doorArt(x) : "");

  const denFront = () => `<g opacity=".88" fill="#6E9E5E">
    <path transform="translate(0 118)" d="M-12 344 C8 312 32 304 48 316 C32 326 16 336 -12 344 Z"/>
    <path transform="translate(-170 118)" d="M572 344 C552 312 528 304 512 316 C528 326 544 336 572 344 Z"/></g>`;

  const denMotes = night => [...Array(8)].map((_, i) => {
    const o = night ? 0.35 : 0.55;
    return `<circle class="den-mote" cx="${(i * 61 + 23) % DW}" cy="${120 + ((i * 37 + 11) % 300)}" r="1.8" fill="#FFFDF0" opacity="${o}" style="--o:${o};--dx:${(i % 2 ? 1 : -1) * (6 + (i % 3) * 4)}px;--dur:${7 + (i % 4) * 2}s;--del:${-i * 1.3}s"/>`;
  }).join("");

  const denScene = (st, id) => {
    const x = ctx(st.slot, st.den.wall, id);
    return { x, defs: denDefs(x), sky: denSky(x), far: denFar(x, st), ground: denGround(x, st), mid: denMid(x, st), front: denFront(), motes: denMotes(x.night) };
  };

  /* ───────────── DEN: thumbs ───────────── */
  const thumbSvg = (vb, body, fit = "xMidYMid slice") =>
    `<svg xmlns="${NS}" class="den-static" viewBox="${vb}" preserveAspectRatio="${fit}" aria-hidden="true" style="display:block;width:100%;height:100%">${body}</svg>`;

  function thumb(den, slot) {
    ensureCss();
    const sc = denScene({ den: { ...DEFAULTS, ...den }, slot: asSlot(slot), away: false }, ++uid);
    return thumbSvg(`0 0 ${DW} ${DH}`, `<defs>${sc.defs}</defs>${sc.sky}${sc.far}${sc.ground}${sc.mid}${sc.front}`, "xMidYMax slice");
  }

  // 96x96 tile: one furniture piece / wall swatch / rug / lights on a neutral wall (the wall option itself for "wall").
  function optionThumb(part, optId, slot) {
    ensureCss();
    const x = ctx(asSlot(slot), part === "wall" ? optId : "cream", ++uid), { w, u } = x;
    const floorY = { wall: 70, left: 74, right: 74, rug: 36, lights: 76 }[part] || 74;
    const room = `<defs>${denDefs(x)}</defs>
      <rect x="-4" y="-4" width="104" height="${floorY + 4}" fill="${u("wall")}"/>
      ${[...Array(9)].map((_, i) => `<rect x="${-4 + i * 12}" y="-4" width="5" height="${floorY - 12}" fill="${w.stripe}" opacity=".5"/>`).join("")}
      <rect x="-4" y="${floorY - 16}" width="104" height="18" fill="${w.wains}"/>
      <line x1="-4" y1="${floorY - 16}" x2="100" y2="${floorY - 16}" stroke="${w.trim}" stroke-width="2"/>
      <rect x="-4" y="${floorY}" width="104" height="${100 - floorY}" fill="${u("floor")}"/>
      <line x1="-4" y1="${floorY}" x2="100" y2="${floorY}" stroke="${w.line}" stroke-width="1.2" opacity=".55"/>`;
    const body = {
      wall: "",
      left: `<g transform="translate(44 82) scale(.6)">${(LEFT[optId] || LEFT.monstera)(x)}</g>`,
      right: `<g transform="translate(48 82) scale(.55)">${(RIGHT[optId] || RIGHT.armchair)(x, false)}</g>`,
      rug: rugAt(optId, 48, 66, 0.29),
      lights: optId === "fairy" ? lightsArt(x, [[[-6, 22], [22, 50], [48, 26]], [[48, 26], [74, 50], [102, 22]]])
        : `<circle cx="48" cy="38" r="14" fill="none" stroke="#B9AFA3" stroke-width="2" stroke-dasharray="3 3"/><line x1="38" y1="48" x2="58" y2="28" stroke="#B9AFA3" stroke-width="2" stroke-linecap="round"/>`
    }[part] || "";
    return thumbSvg("0 0 96 96", room + body);
  }

  /* ───────────── DEN: mount ───────────── */
  function mount(host, o = {}) {
    ensureCss();
    const id = ++uid;
    const st = { den: { ...DEFAULTS, ...o.den }, slot: asSlot(o.slot), pose: o.pose || "content", yaw: o.yaw || 0, away: !!o.away };
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    host.style.overflow = "hidden";

    const back = svgEl("svg", { class: "den-back", viewBox: `0 0 ${DW} ${DH}`, preserveAspectRatio: "xMidYMax slice", "aria-hidden": "true" });
    const defs = svgEl("defs");
    const planes = {}, depth = [];
    back.append(defs);
    for (const k of ["sky", "far", "ground", "mid"]) { planes[k] = svgEl("g", { class: "den-plane" }); depth.push([planes[k], PLANE_DEPTH[k]]); back.append(planes[k]); }

    const stage = divEl("den-stage");
    const happi = makeHappi(stage, st.pose, st.yaw);

    const front = svgEl("svg", { class: "den-front", viewBox: `0 0 ${DW} ${DH}`, preserveAspectRatio: "xMidYMax slice", "aria-hidden": "true" });
    const vigId = `d${id}-vig`;
    const motes = svgEl("g");
    planes.front = svgEl("g", { class: "den-plane" }); depth.push([planes.front, PLANE_DEPTH.front]);
    const vigDefs = svgEl("defs");
    vigDefs.innerHTML = `<radialGradient id="${vigId}" cx=".5" cy=".62" r=".75"><stop offset=".62" stop-color="#5A3E34" stop-opacity="0"/><stop offset="1" stop-color="#5A3E34" stop-opacity=".16"/></radialGradient>`;
    const vig = svgEl("rect", { x: "-20", y: "-20", width: String(DW + 40), height: String(DH + 40), fill: `url(#${vigId})` });
    front.append(vigDefs, motes, planes.front, vig);

    host.prepend(back, stage, front);
    bootHappi(happi);

    const cache = {};
    const put = (key, el, html) => { if (cache[key] !== html) { cache[key] = html; el.innerHTML = html; } };
    function paint() {
      const sc = denScene(st, id);
      put("defs", defs, sc.defs);
      for (const k of ["sky", "far", "ground", "mid"]) put(k, planes[k], sc[k]);
      put("front", planes.front, sc.front);
      put("motes", motes, sc.motes);
      host.style.setProperty("--happi-halo", sc.x.w.halo);
      happi.style.display = st.away ? "none" : "";
    }
    paint();

    const denAnchor = (W, H, k) => ({ cx: W / 2 + FIG_OFF * k, feetY: H - (DH - FEET_Y) * k });
    const unwatch = watchSize(host, () => placeHappi(happi, host, { w: DW, h: DH }, HAPPI_H, Infinity, denAnchor));

    return {
      happi,
      update(p = {}) {
        if (p.den) st.den = { ...st.den, ...p.den };
        if (p.slot) st.slot = asSlot(p.slot);
        if ("away" in p) st.away = !!p.away;
        const H = window.Happi, live = !!happi._happi;
        if (p.pose && p.pose !== st.pose) { st.pose = p.pose; happi.dataset.pose = p.pose; if (live && H) H.set(happi, p.pose); }
        if (p.yaw != null && p.yaw !== st.yaw) { st.yaw = p.yaw; if (live && H) H.spin(happi, p.yaw, 450); else happi.dataset.yaw = String(p.yaw); }
        paint();
      },
      parallax(nx) {
        if (reduced()) return;
        const x = clamp(+nx || 0, -1, 1) * AMP;
        depth.forEach(([g, d]) => { g.style.transform = `translate(${(x * d).toFixed(2)}px,0)`; });
      },
      slot: () => st.slot,
      opts: () => ({ den: { ...st.den }, slot: st.slot, pose: st.pose, yaw: st.yaw, away: st.away }),
      destroy() { unwatch(); back.remove(); stage.remove(); front.remove(); }
    };
  }

  /* ───────────── WORLD: art (Studio coordinates: tile 560 wide, ground bottom y=340) ───────────── */
  const REGIONS = { bamboo: { name: "Bamboo Trail" }, sakura: { name: "Sakura Summit" } };
  // Viewbox in Studio coordinates; slice keeps the bottom, so tall hosts reveal more sky above y=0 (gradient pads, stalks reach y=-200).
  const WV = { x: 85, y: -180, w: 390, h: 520 }, TILE = 560, TRAVEL = 3 * WV.w;
  const WORLD_FEET_Y = 290, WORLD_HAPPI_H = 250, WORLD_HAPPI_X = 0.38;
  const tile3x = m => `<g transform="translate(-560 0)">${m}</g><g>${m}</g><g transform="translate(560 0)">${m}</g>`;
  const single = m => `<g>${m}</g>`;
  const stop = (o, col) => `<stop offset="${o}" stop-color="${col}"/>`;

  function bambooWorld(slot, id, tile) {
    const c = pick(slot), s = SKY[slot], night = slot === "night", ref = n => `d${id}-${n}`, u = n => `url(#d${id}-${n})`;
    const cluster = (bx, dir) => `<g transform="translate(${bx} 0)">
      <path d="M0 78 C${14 * dir} 66 ${28 * dir} 68 ${36 * dir} 76 C${24 * dir} 82 ${12 * dir} 82 0 78 Z" fill="${c("#78AB6A", "#426E5B")}"/>
      <path d="M0 80 C${12 * dir} 82 ${24 * dir} 90 ${30 * dir} 98 C${18 * dir} 96 ${8 * dir} 90 0 80 Z" fill="${c("#5F9153", "#335949")}"/>
      <path d="M0 154 C${-14 * dir} 142 ${-26 * dir} 145 ${-34 * dir} 152 C${-22 * dir} 158 ${-10 * dir} 158 0 154 Z" fill="${c("#78AB6A", "#426E5B")}"/></g>`;
    const stalk = c("#3E663D", "#1B332A"), nodeCol = c("#446E43", "#223D33");
    const farTile = `<path d="M-2 252 Q95 204 215 224 Q350 244 455 208 Q515 194 562 252 V258 H-2 Z" fill="${c("#B2CEB0", "#243D37", "#B5B197")}"/>
      ${[28, 72, 134, 182, 248, 308, 364, 426, 488, 532].map((bx, i) => {
        const w = 5 + (i % 3) * 2, y = 58 + (i % 4) * 22;
        return `<rect x="${bx}" y="-200" width="${w}" height="452" fill="${c("#97BC96", "#2D4C43", "#9DA889")}" opacity=".72"/><line x1="${bx - 1}" y1="${y}" x2="${bx + w + 1}" y2="${y}" stroke="#FFF" stroke-opacity=".28" stroke-width="1.4"/><line x1="${bx - 1}" y1="${y - 96}" x2="${bx + w + 1}" y2="${y - 96}" stroke="#FFF" stroke-opacity=".28" stroke-width="1.4"/>`;
      }).join("")}`;
    const fence = c("#9BB082", "#4B5D4B"), post = c("#83996B", "#3D4F3E");
    const midTile = `<g opacity=".88"><line x1="0" y1="226" x2="560" y2="226" stroke="${fence}" stroke-width="3.5"/><line x1="0" y1="240" x2="560" y2="240" stroke="${fence}" stroke-width="3.5"/>
        ${[40, 120, 200, 280, 360, 440, 520].map(fx => `<rect x="${fx - 2.5}" y="218" width="5" height="32" rx="2" fill="${post}"/>`).join("")}</g>
      ${[[38, 12, 1], [116, 9, -1], [218, 13, 1], [348, 11, -1], [452, 13, 1], [518, 9, -1]].map(([bx, bw, dir]) => `<g>
        <rect x="${bx}" y="-200" width="${bw}" height="458" fill="${u("stalk")}" stroke="${stalk}" stroke-width="1.3"/>
        ${[-134, -74, -14, 46, 108, 168, 224].map(ny => `<rect x="${bx - 1.5}" y="${ny}" width="${bw + 3}" height="3.2" rx="1.5" fill="${nodeCol}"/><line x1="${bx}" y1="${ny + 4}" x2="${bx + bw}" y2="${ny + 4}" stroke="#D8F0CB" stroke-opacity=".45" stroke-width="1.2"/>`).join("")}
        ${cluster(dir > 0 ? bx + bw : bx, dir)}</g>`).join("")}
      <g transform="translate(284 250)">
        <circle cy="-32" r="24" fill="#FFE28A" opacity="${night ? 0.45 : 0.2}"/>
        <rect x="-13" y="-7" width="26" height="7" rx="2.5" fill="#8C998E" stroke="#535E55" stroke-width="1.5"/>
        <path d="M-6 -7 L-5 -25 H5 L6 -7 Z" fill="#9BA89D" stroke="#535E55" stroke-width="1.5"/>
        <rect x="-10" y="-28" width="20" height="4" rx="1.5" fill="#8C998E" stroke="#535E55" stroke-width="1.4"/>
        <rect x="-8" y="-41" width="16" height="13" rx="1.5" fill="${c("#FFF8DC", "#FFE58F")}" stroke="#535E55" stroke-width="1.5"/>
        <line y1="-41" y2="-28" stroke="#6E7A70" stroke-width="1.2"/>
        <path d="M-17 -40 Q0 -54 17 -40 Z" fill="#7D8C80" stroke="#535E55" stroke-width="1.6" stroke-linejoin="round"/>
        <circle cy="-50" r="3" fill="#8C998E" stroke="#535E55" stroke-width="1.3"/>
        <path d="M-11 -44 Q-5 -48 2 -45" fill="none" stroke="#85B26E" stroke-width="2.5" stroke-linecap="round"/></g>`;
    const edge = c("#739962", "#3D5445"), stoneEdge = c("#8E998A", "#4A544D");
    const groundTile = `<rect x="-1" y="246" width="562" height="98" fill="${c("#8DB37B", "#2B4034")}"/>
      <path d="M-1 262 Q140 258 280 262 T561 262 V310 Q420 314 280 310 T-1 310 Z" fill="${u("path")}"/>
      <path d="M-1 262 Q140 258 280 262 T561 262" fill="none" stroke="${edge}" stroke-width="2.5"/>
      <path d="M-1 310 Q140 314 280 310 T561 310" fill="none" stroke="${edge}" stroke-width="2.5"/>
      ${[[52, 284, 24, 6.5], [146, 289, 20, 5.8], [238, 283, 25, 6.5], [334, 288, 22, 6], [428, 283, 24, 6.5], [516, 288, 19, 5.5]].map(([sx, sy, rx, ry]) => `
        <ellipse cx="${sx}" cy="${sy + 1.8}" rx="${rx}" ry="${ry}" fill="#000" opacity=".12"/>
        <ellipse cx="${sx}" cy="${sy}" rx="${rx}" ry="${ry}" fill="${c("#B8C2B4", "#67736A")}" stroke="${stoneEdge}" stroke-width="1.4"/>
        <ellipse cx="${sx - 3}" cy="${sy - 1.2}" rx="${rx * 0.55}" ry="${ry * 0.45}" fill="#FFF" opacity=".22"/>`).join("")}`;
    const frond = c("#4E7D4B", "#233D32"), frond2 = c("#689B62", "#2F5243");
    const topTile = `<g opacity=".88"><path d="M12 0 Q38 22 68 28 Q42 10 24 0 Z" fill="${frond}"/><path d="M36 0 Q64 16 92 18 Q68 4 50 0 Z" fill="${frond2}"/><path d="M495 0 Q468 20 442 26 Q465 8 482 0 Z" fill="${frond}"/></g>`;
    const botTile = `<g opacity=".88"><path d="M64 342 Q76 318 94 324 Q80 334 64 342 Z" fill="${c("#568752", "#233D32")}"/><path d="M472 342 Q488 316 508 324 Q492 334 472 342 Z" fill="${c("#568752", "#233D32")}"/></g>`;
    const flies = [...Array(14)].map((_, i) => {
      const px = 90 + ((i * 53 + 17) % 380), py = 40 + ((i * 41 + 9) % 270);
      return `<g transform="translate(${px} ${py})"><circle class="world-fly" r="${night ? 2.4 : 2.2}" fill="${c("#E8F7D4", "#FFE875")}" opacity=".7" style="--dx:${(i % 2 ? 1 : -1) * (10 + (i % 4) * 5)}px;--dy:${-(14 + (i % 3) * 8)}px;--dur:${6 + (i % 5)}s;--del:${-(i * 1.7).toFixed(1)}s"/></g>`;
    }).join("");
    return {
      halo: c("#DCEAD7", "#243734", "#EAD8C3"),
      defs: `<linearGradient id="${ref("sky")}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="262">${stop(0, c("#BFE3DE", "#132029", "#9E7B82", "#F3D8C2"))}${stop(0.58, c("#DFEFE2", "#22383D", "#EAA987", "#F6E6CC"))}${stop(1, c("#F4F9EE", "#314B47", "#FCE3BA", "#FBF3E0"))}</linearGradient>
        <linearGradient id="${ref("stalk")}" x1="0" y1="0" x2="1" y2="0">${stop(0, c("#5B8E59", "#2A4A3E"))}${stop(0.38, c("#95C486", "#487562"))}${stop(1, c("#4A7849", "#233F34"))}</linearGradient>
        <linearGradient id="${ref("path")}" x1="0" y1="0" x2="0" y2="1">${stop(0, c("#EAE0CA", "#58534A"))}${stop(1, c("#D6C7AA", "#464139"))}</linearGradient>`,
      sky: `<rect x="-120" y="-400" width="800" height="662" fill="${u("sky")}"/>
        <circle cx="345" cy="${s.y}" r="28" fill="${s.sun}" opacity=".35"/><circle cx="345" cy="${s.y}" r="18" fill="${s.core}"/>
        <path d="M-100 248 Q20 154 145 198 Q265 130 390 192 Q495 142 660 248 Z" fill="${c("#C4DBC5", "#1E3333", "#C4A39B")}" opacity=".85"/>
        <g transform="translate(198 164)" fill="${c("#9FBE9F", "#17292A", "#9E7E7D")}" opacity=".8"><line y1="-26" y2="12" stroke="${c("#9FBE9F", "#17292A")}" stroke-width="1.8"/><path d="M-12 -12 Q0 -18 12 -12 Z M-16 -3 Q0 -10 16 -3 Z M-20 7 Q0 -1 20 7 Z"/></g>`,
      far: tile(farTile), mid: tile(midTile), ground: tile(groundTile), top: tile(topTile), bot: tile(botTile), parts: flies
    };
  }

  function sakuraWorld(slot, id, tile) {
    const c = pick(slot), s = SKY[slot], night = slot === "night", ref = n => `d${id}-${n}`, u = n => `url(#d${id}-${n})`;
    const tree = (tx, k) => `<g transform="translate(${tx} 250) scale(${k})">
      <path d="M-9 0 C-6 -26 -4 -52 -16 -78 L-9 -82 C2 -58 3 -34 8 0 Z" fill="#6D4C48"/>
      <path d="M-4 -48 Q16 -64 26 -80 L21 -83 Q10 -68 -5 -56 Z" fill="#6D4C48"/>
      <circle cx="-28" cy="-84" r="24" fill="${c("#F3A6BD", "#9E6B8E")}"/><circle cx="24" cy="-82" r="23" fill="${c("#F3A6BD", "#9E6B8E")}"/>
      <circle cx="-4" cy="-102" r="29" fill="${c("#F9BDD0", "#B882A6")}"/>
      <circle cx="-22" cy="-90" r="20" fill="${c("#FDD1DF", "#CCA0BD")}"/><circle cx="18" cy="-88" r="19" fill="${c("#FDD1DF", "#CCA0BD")}"/>
      <circle cy="-106" r="22" fill="${c("#FFE6EE", "#DEC0D4")}"/>
      ${[[-18, -94], [-4, -112], [12, -96], [-10, -82], [18, -82]].map(([bx, by]) => `<circle cx="${bx}" cy="${by}" r="2.5" fill="#FFF" opacity=".75"/>`).join("")}</g>`;
    const midTile = `${tree(104, 1.02)}${tree(482, 0.88)}
      <g transform="translate(342 250)">
        <path d="M-58 -36 Q0 -43 58 -36 L55 -30 Q0 -36 -55 -30 Z" fill="#2B2628"/>
        <rect x="-52" y="-31" width="104" height="5.5" rx="2" fill="#D6493E"/><rect x="-44" y="-20" width="88" height="4.5" rx="1.5" fill="#D6493E"/>
        <rect x="-36" y="-31" width="7.5" height="31" fill="#C83E34"/><rect x="28.5" y="-31" width="7.5" height="31" fill="#C83E34"/>
        <rect x="-38" y="-5" width="11.5" height="5" rx="1" fill="#3B3537"/><rect x="26.5" y="-5" width="11.5" height="5" rx="1" fill="#3B3537"/>
        <rect x="-4" y="-31" width="8" height="15" rx="1" fill="#E9C46A"/></g>`;
    const farTile = `<rect x="-1" y="218" width="562" height="34" fill="${c("#CFE2F2", "#2C3559", "#E7B5B8")}"/>
      ${[65, 190, 320, 445].map(rx => `<line x1="${rx}" y1="229" x2="${rx + 42}" y2="229" stroke="#FFF" stroke-opacity=".45" stroke-width="1.4" stroke-linecap="round"/>`).join("")}
      <path d="M-2 250 Q88 206 196 228 Q315 246 425 210 Q502 196 562 250 V256 H-2 Z" fill="${c("#EABFD1", "#473B5E")}"/>
      ${[[78, 214, 24], [108, 218, 20], [428, 210, 26], [462, 215, 22]].map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c("#F7D4E2", "#5D4B75")}"/>`).join("")}`;
    const edge = c("#D5C3CD", "#6D5E75");
    const groundTile = `<rect x="-1" y="246" width="562" height="98" fill="${c("#A6C49A", "#33423D")}"/>
      <rect x="-1" y="263" width="562" height="45" fill="${u("path")}"/>
      <line x1="-1" y1="263" x2="561" y2="263" stroke="${edge}" stroke-width="2.4"/><line x1="-1" y1="308" x2="561" y2="308" stroke="${edge}" stroke-width="2.4"/>
      ${[70, 182, 294, 406, 518].map(jx => `<line x1="${jx}" y1="265" x2="${jx - 12}" y2="306" stroke="#CFC0C8" stroke-opacity=".4" stroke-width="1.4"/>`).join("")}
      ${[[44, 269], [54, 272], [164, 302], [176, 304], [286, 268], [398, 303], [410, 300], [512, 270]].map(([px, py]) => `<ellipse cx="${px}" cy="${py}" rx="4.5" ry="2" fill="#F7B2C6"/>`).join("")}`;
    const topTile = `<g opacity=".94">
      <path d="M-10 8 Q34 18 76 10" fill="none" stroke="#6D4C48" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="18" cy="8" r="18" fill="#F9BDD0"/><circle cx="48" cy="10" r="15" fill="#FFE0EA"/><circle cx="72" cy="8" r="12" fill="#F9BDD0"/>
      <path d="M570 10 Q524 20 482 12" fill="none" stroke="#6D4C48" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="540" cy="8" r="18" fill="#F9BDD0"/><circle cx="508" cy="11" r="15" fill="#FFE0EA"/><circle cx="484" cy="9" r="12" fill="#F9BDD0"/></g>`;
    const petals = [...Array(14)].map((_, i) => {
      const px = 90 + ((i * 61 + 13) % 390), py = -120 + ((i * 53) % 310);
      return `<g transform="translate(${px} ${py})"><ellipse class="world-petal" rx="4.2" ry="2.2" fill="${i % 2 ? "#FFD4E2" : "#F7A8C0"}" opacity=".88" style="--dx:${-(70 + (i % 4) * 22)}px;--dy:${300 + (i % 3) * 30}px;--rot:${(i % 2 ? 1 : -1) * (300 + (i % 3) * 90)}deg;--dur:${(10 + (i % 5) * 2.2).toFixed(1)}s;--del:${-(i * 2.3).toFixed(1)}s"/></g>`;
    }).join("");
    return {
      halo: c("#F7EAF0", "#312B4B", "#F6DDD5"),
      defs: `<linearGradient id="${ref("sky")}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="260">${stop(0, c("#C9DCF5", "#1B1934", "#98739B", "#F2D2CF"))}${stop(0.55, c("#EBDDF0", "#332B54", "#F0A39A", "#FADFD0"))}${stop(1, c("#FDEEF4", "#4B3C68", "#FDE2C4", "#FFF1DE"))}</linearGradient>
        <linearGradient id="${ref("fuji")}" x1="0" y1="0" x2="0" y2="1">${stop(0, c("#8FA4CE", "#4B4A78"))}${stop(1, c("#C9C8E3", "#353259"))}</linearGradient>
        <linearGradient id="${ref("path")}" x1="0" y1="0" x2="0" y2="1">${stop(0, c("#F6EEF1", "#59505E"))}${stop(1, c("#E5D8DF", "#473F4C"))}</linearGradient>`,
      sky: `<rect x="-120" y="-400" width="800" height="660" fill="${u("sky")}"/>
        <circle cx="350" cy="${s.y}" r="30" fill="${s.sun}" opacity=".38"/><circle cx="350" cy="${s.y}" r="19" fill="${s.core}"/>
        <path d="M115 242 Q212 195 256 106 L294 106 Q338 195 435 242 Z" fill="${u("fuji")}"/>
        <path d="M275 106 L294 106 Q338 195 435 242 L292 242 Q284 176 275 106 Z" fill="#000" opacity=".07"/>
        <path d="M236 144 Q248 125 256 106 L294 106 Q302 125 314 144 L301 137 L291 148 L280 135 L268 149 L256 136 L246 146 Z" fill="${c("#FFFFFF", "#E6E9F8")}"/>
        <path d="M148 212 Q185 198 222 210 Q258 196 298 208 Q340 198 386 212 Z" fill="#FFF" opacity="${night ? 0.16 : 0.65}"/>`,
      far: tile(farTile), mid: tile(midTile), ground: tile(groundTile), top: tile(topTile), bot: "", parts: petals
    };
  }

  const WORLD_ART = { bamboo: bambooWorld, sakura: sakuraWorld }; // happi-worlds.js adds the rest through World.add
  const worldArt = (region, slot, id, tile) => (WORLD_ART[region] || bambooWorld)(slot, id, tile);
  const WORLD_PLANES = [["sky", 0.12, false], ["far", 0.34, true], ["mid", 0.65, true], ["ground", 1, true]]; // [key, depth, tiled]

  function worldThumb(region, slot) {
    ensureCss();
    const a = worldArt(REGIONS[region] ? region : "bamboo", asSlot(slot), ++uid, single);
    return thumbSvg("70 0 453 340", `<defs>${a.defs}</defs>${a.sky}${a.far}${a.mid}${a.ground}${a.top}${a.bot}`, "xMidYMax slice");
  }

  /* ───────────── WORLD: mount ───────────── */
  function worldMount(host, o = {}) {
    ensureCss();
    const id = ++uid;
    const st = { region: REGIONS[o.region] ? o.region : "bamboo", slot: asSlot(o.slot), progress: 0 };
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    host.style.overflow = "hidden";

    const vb = `${WV.x} ${WV.y} ${WV.w} ${WV.h}`;
    const back = svgEl("svg", { class: "world-back", viewBox: vb, preserveAspectRatio: "xMidYMax slice", "aria-hidden": "true" });
    const defs = svgEl("defs");
    back.append(defs);
    const planes = {};
    for (const [k] of WORLD_PLANES) { planes[k] = svgEl("g"); back.append(planes[k]); }

    const stage = divEl("world-stage");
    const happi = makeHappi(stage, o.pose || "walk", o.yaw == null ? 90 : o.yaw);

    const front = svgEl("svg", { class: "world-front", viewBox: vb, preserveAspectRatio: "xMidYMax slice", "aria-hidden": "true" });
    const parts = svgEl("g");
    const frontPlane = svgEl("g"), topG = svgEl("g"), botG = svgEl("g");
    frontPlane.append(topG, botG);
    front.append(parts, frontPlane);

    host.prepend(back, stage, front);
    bootHappi(happi);

    const cache = {};
    const put = (key, el, html) => { if (cache[key] !== html) { cache[key] = html; el.innerHTML = html; } };
    function paint() {
      const a = worldArt(st.region, st.slot, id, tile3x);
      put("defs", defs, a.defs);
      for (const [k] of WORLD_PLANES) put(k, planes[k], a[k]);
      put("top", topG, a.top); put("bot", botG, a.bot); put("parts", parts, a.parts);
      host.style.setProperty("--happi-halo", a.halo);
      host.style.setProperty("--happi-shadow", a.shadow || ""); // empty = the rig's default ground shadow
    }

    // Planes scroll by depth; tiled planes wrap every 560 units (the tile3x copies cover [-560,1120] around any wrap in [-280,280)).
    const wrap = v => ((v % TILE) + TILE * 1.5) % TILE - TILE / 2;
    function scroll() {
      for (const [k, d, tiled] of [...WORLD_PLANES, ["front", 1.28, true]]) {
        const v = -(tiled ? st.progress : Math.min(1, st.progress)) * TRAVEL * d; // the sky is not tiled: it settles after one leg
        (k === "front" ? frontPlane : planes[k]).style.transform = `translate(${(tiled ? wrap(v) : v).toFixed(2)}px,0)`;
      }
    }
    paint(); scroll();

    const worldAnchor = (W, H, k) => ({ cx: W * WORLD_HAPPI_X, feetY: H - (340 - WORLD_FEET_Y) * k });
    const fit = () => {
      const k = placeHappi(happi, host, WV, WORLD_HAPPI_H, 1.3, worldAnchor);
      // Canopy/bough decoration hangs from the top of whatever the host shows.
      if (k) topG.setAttribute("transform", `translate(0 ${(340 - host.clientHeight / k).toFixed(1)})`);
    };
    const unwatch = watchSize(host, fit);

    return {
      happi,
      setProgress(p) { st.progress = Math.max(0, +p || 0); scroll(); }, // 0..1 is one leg; past 1 the tiled planes keep wrapping
      setSlot(slot) { st.slot = asSlot(slot); paint(); },
      destroy() { unwatch(); back.remove(); stage.remove(); front.remove(); }
    };
  }

  window.Den = { SLOTS, OPTIONS, defaults: { ...DEFAULTS }, slotFor, mount, thumb, optionThumb };
  window.World = { REGIONS, mount: worldMount, thumb: worldThumb, add(id, name, art) { REGIONS[id] = { name }; WORLD_ART[id] = art; } };
})();
