/* Happi 360° turnaround, bipedal walk & 6-slot wardrobe set for the prototypes.
   Base rig geometry is copied from src/components/ui/happy-scene/art.ts (pixel-identical at yaw = 0°);
   motion follows .agents/skills/rossark-motion-skill: cubic Hermite flow() between poses, moving holds,
   follow-through by delay, one clock per figure, still final frame for reduced motion, paused when off screen.

   360°, Walk & Wardrobe API:
   - Declarative: <div class="happi" data-pose="walk" data-yaw="45" data-hat="witch" data-neck="xmasScarf" data-shoes="rainboots"></div>
   - Poses:       Happi.set(el, "walk") · Happi.set(el, "cheer") · Happi.replay(el)
   - Turnaround:  Happi.spin(el, 270, 550)          // shortest-arc 360° Hermite turn
   - Wardrobe:    Happi.equip(el, "shoes", "rainboots") · Happi.outfit(el, { hat: "frogHat", outfit: "raincoat", shoes: "rainboots" })
   - Stage Walk:  Happi.walkTo(el, 120, { arrivePose: "wave", onArrive }) // auto-face, walk X px, settle & nod
   - Fur Dye:     Happi.dye(el, { patch: "#B55239", fur: "#FFF5EB", heart: "#F6C453" })
   - Micropet:    Happi.micropet(el, "bee") // "cloud" | "bee" | "sprout" | "star" | "shroom" | "" */
(() => {
  const INK = "var(--happi-ink, #252525)", PATCH = "var(--happi-patch, #252525)", WHITE = "var(--happi-fur, #fff)", HEART = "var(--happi-heart, #D3CDEB)", SHADOW = "var(--happi-shadow, #BCD0AF)", STAGE_BG = "#F4F7F1";
  const P = { floor: [130, 244], body: [130, 227], heart: [130, 201], neck: [131, 152], earL: [80, 72], earR: [178, 76],
    eyes: [132, 109], shoulderL: [91, 158], elbowL: [91, 180], shoulderR: [169, 158], elbowR: [169, 180], pawL: [91, 204], pawR: [169, 204] };
  const D = {
    legL: "M96 211 L96.6 219.6 C97.2 225 98.5 231 100.5 235 C102.3 239 105.5 242.5 112 242.5 L117 242.5 C122.5 242.5 126.5 239.5 126.5 235 L126.5 211 Z",
    legR: "M164 211 L163.4 219.6 C162.8 225 161.5 231 159.5 235 C157.7 239 154.5 242.5 148 242.5 L143 242.5 C137.5 242.5 133.5 239.5 133.5 235 L133.5 211 Z",
    torso: "M95 152 C94 170 94.2 200.16 95 212 C95.5 217 96 220 97.5 222 C104 225.5 118 225.8 130 225.8 C142 225.8 156 225.5 162.5 222 C164 220 164.5 217 165 212 C165.8 200.16 166 170 165 152 Z",
    belly: "M98.5 206 C97.8 194.32 99.5 185.56 106 182.64 C113 180.77 122 180.53 130 180.53 C138 180.53 147 180.77 154 182.64 C160.5 185.56 162.2 194.32 161.5 206 L161.5 212 C161 216 159.5 218.5 156 220 C150 223.5 140 224.8 130 224.8 C120 224.8 110 223.5 104 220 C100.5 218.5 99 216 98.5 212 Z",
    bellyFold: "M117 220.6 C120 221.4 123.5 223.6 130 223.6 C136.5 223.6 140 221.4 143 220.6",
    heart: "M130 196.5 C125.83 188.5 116.56 190.5 117.95 199.5 C118.88 205.5 124.9 209.5 130 213 C135.1 209.5 141.12 205.5 142.05 199.5 C143.44 190.5 134.17 188.5 130 196.5 Z",
    upperArmL: "M81 158 A10 10 0 0 1 101 158 L101 180 A10 10 0 0 1 81 180 Z",
    forearmL: "M81 180 A10 10 0 0 1 101 180 L99.5 204 A8.5 8.5 0 0 1 82.5 204 Z",
    upperArmR: "M159 158 A10 10 0 0 1 179 158 L179 180 A10 10 0 0 1 159 180 Z",
    forearmR: "M159 180 A10 10 0 0 1 179 180 L177.5 204 A8.5 8.5 0 0 1 160.5 204 Z",
    earL: "M55.2 50.5 A24.5 23.5 0 1 1 104.2 50.5 A24.5 23.5 0 1 1 55.2 50.5 Z",
    earR: "M160.1 59.8 A24 23.5 0 1 1 208.1 59.8 A24 23.5 0 1 1 160.1 59.8 Z",
    head: "M98.9 51 C111.4 46.8 113.4 47.3 117.5 46.4 C121.8 45.4 127.3 40.4 131.4 40.4 C135.5 40.4 137.8 46.7 137.9 46.7 C177 49.7 210.2 84.8 210.7 122.1 C211.7 142.3 204.6 156.9 185.5 164.5 C170.3 171.3 150.2 170 131 170 C129.8 169.8 126.5 169.4 124 169.1 C121.5 168.8 118.7 168.4 116 168 C113.3 167.6 110.7 167 108 166.4 C105.3 165.8 103 165.2 100 164.3 C97 163.4 93.3 162.4 90 161.2 C86.7 160 83.3 158.8 80 157.3 C76.7 155.8 72.9 153.9 70 152 C67.1 150.1 64.5 148.1 62.4 146 C60.3 143.9 58.9 141.5 57.6 139.2 C56.3 136.9 55.4 134.2 54.5 132 C53.6 129.8 53 128.2 52.5 126 C52 123.8 51.8 121.3 51.6 119 C51.4 116.7 51.3 113.2 51.3 112.1 C51.3 88.2 69.8 61.1 98.9 51 Z",
    tufts: "M135.5 41.6 Q138.6 46 136.6 52 Q135.2 56.5 132.6 56.2 M140.5 47 Q147 52 144.5 62",
    mouth: "M124.22 132.15 Q125.97 136 128.43 134.95 Q130.53 134.25 131.93 132.5 Q133.32 134.6 135.43 134.95 Q137.88 136 139.28 132.5",
    mouthOpen: "M122.5 132.2 Q131.75 135.5 141 132.2 C141.3 141 137 145 131.75 145 C126.5 145 122.2 141 122.5 132.2 Z",
  };

  function headMorph(sYaw, cYaw) {
    const p = Math.abs(sYaw);
    if (p < 0.01 && cYaw >= 0) return D.head;
    const L = (a, b) => +(a + (b - a) * p).toFixed(2);
    if (sYaw >= 0) {
      return `M${L(98.9, 96)} ${L(51, 48.5)} C${L(111.4, 109)} ${L(46.8, 44.5)} ${L(113.4, 114)} ${L(47.3, 44.5)} ${L(117.5, 118.5)} ${L(46.4, 44)} ` +
        `C${L(121.8, 122.5)} ${L(45.4, 41.8)} ${L(127.3, 127)} ${L(40.4, 40.4)} ${L(131.4, 131)} ${L(40.4, 40.4)} ` +
        `C${L(135.5, 135)} ${L(40.4, 40.4)} ${L(137.8, 138)} ${L(46.7, 45.6)} ${L(137.9, 139.5)} ${L(46.7, 45.8)} ` +
        `C${L(177, 173.5)} ${L(49.7, 49.5)} ${L(210.2, 196.5)} ${L(84.8, 78.5)} ${L(210.7, 198.2)} ${L(122.1, 111.5)} ` +
        `C${L(211.7, 199.2)} ${L(142.3, 117.5)} ${L(211.2, 209.2)} ${L(148.5, 121.5)} ${L(208.5, 208.8)} ${L(153.5, 134.5)} ` +
        `C${L(204.6, 208.2)} ${L(156.9, 150.5)} ${L(194.5, 195.5)} ${L(162.5, 162.5)} ${L(185.5, 181)} ${L(164.5, 166.2)} ` +
        `C${L(170.3, 166)} ${L(171.3, 169.8)} ${L(150.2, 148)} ${L(170, 170)} ${L(131, 129)} ${L(170, 170)} ` +
        `C${L(105, 97)} ${L(168, 169)} ${L(76, 70)} ${L(156, 155)} ${L(62.4, 61.5)} ${L(146, 137)} ` +
        `C${L(54, 57.5)} ${L(134, 123)} ${L(51.3, 58)} ${L(120, 114)} ${L(51.3, 58.5)} ${L(112.1, 107)} ` +
        `C${L(51.3, 58.5)} ${L(88.2, 77)} ${L(69.8, 73)} ${L(61.1, 56)} ${L(98.9, 96)} ${L(51, 48.5)} Z`;
    } else {
      return `M${L(98.9, 122.5)} ${L(51, 45.8)} C${L(111.4, 124)} ${L(46.8, 45.6)} ${L(113.4, 125)} ${L(47.3, 43.5)} ${L(117.5, 127)} ${L(46.4, 41.2)} ` +
        `C${L(121.8, 129)} ${L(45.4, 40.4)} ${L(127.3, 130.5)} ${L(40.4, 40.4)} ${L(131.4, 131)} ${L(40.4, 40.4)} ` +
        `C${L(135.5, 136)} ${L(40.4, 40.8)} ${L(137.8, 141.5)} ${L(46.7, 44.2)} ${L(137.9, 166)} ${L(46.7, 48.5)} ` +
        `C${L(177, 189)} ${L(49.7, 56)} ${L(210.2, 203.5)} ${L(84.8, 77)} ${L(210.7, 203.5)} ${L(122.1, 107)} ` +
        `C${L(211.7, 204)} ${L(142.3, 123)} ${L(204.6, 200.5)} ${L(156.9, 137)} ${L(185.5, 192)} ${L(164.5, 155)} ` +
        `C${L(170.3, 178)} ${L(171.3, 168)} ${L(150.2, 156)} ${L(170, 170)} ${L(131, 133)} ${L(170, 170)} ` +
        `C${L(112, 114)} ${L(169, 170)} ${L(94, 96)} ${L(164, 169.8)} ${L(80, 81)} ${L(157.3, 166.2)} ` +
        `C${L(67.1, 66.5)} ${L(150.1, 162.5)} ${L(57.6, 53.8)} ${L(139.2, 150.5)} ${L(53.5, 53.2)} ${L(129, 134.5)} ` +
        `C${L(51.8, 52.8)} ${L(122, 121.5)} ${L(51.4, 62.8)} ${L(116.7, 117.5)} ${L(51.3, 63.8)} ${L(112.1, 111.5)} ` +
        `C${L(51.3, 65.5)} ${L(88.2, 78.5)} ${L(69.8, 88.5)} ${L(61.1, 49.5)} ${L(98.9, 122.5)} ${L(51, 45.8)} Z`;
    }
  }

  const MOUTH_PTS = [
    [-7.53, 132.15], [-5.78, 136.0], [-3.32, 134.95], [-1.22, 134.25],
    [0.18, 132.5],
    [1.57, 134.6], [3.68, 134.95], [6.13, 136.0], [7.53, 132.5]
  ];
  function mouth3DPath(sYaw, cYaw, gx) {
    if (Math.abs(sYaw) < 0.015 && cYaw > 0 && Math.abs(gx) < 0.05) return D.mouth;
    const p = Math.abs(sYaw);
    const muzzleMidX = 131.75 + (70.5 + 6.2 * p) * sYaw + gx * 0.32 * Math.max(0, cYaw);
    const projX = dx => {
      const sideScale = cYaw >= 0 ? (0.32 + 0.68 * cYaw) : 0.32;
      const profileAsym = p * p * (dx * sYaw < 0 ? 5.2 : -2.5) * Math.sign(dx || 1);
      return +(muzzleMidX + dx * sideScale + profileAsym).toFixed(2);
    };
    const projY = (dx, y) => +(y + p * (dx * sYaw < 0 ? 0.8 : 0.3)).toFixed(2);
    const pts = MOUTH_PTS.map(([dx, y]) => [projX(dx), projY(dx, y)]);
    return `M${pts[0][0]} ${pts[0][1]} Q${pts[1][0]} ${pts[1][1]} ${pts[2][0]} ${pts[2][1]} ` +
           `Q${pts[3][0]} ${pts[3][1]} ${pts[4][0]} ${pts[4][1]} ` +
           `Q${pts[5][0]} ${pts[5][1]} ${pts[6][0]} ${pts[6][1]} ` +
           `Q${pts[7][0]} ${pts[7][1]} ${pts[8][0]} ${pts[8][1]}`;
  }

  function torsoMorph(sYaw) {
    const p = Math.abs(sYaw);
    if (p < 0.015) return D.torso;
    const L = (a, b) => +(a + (b - a) * p).toFixed(2);
    if (sYaw >= 0) {
      return `M${L(95, 101)} 152 C${L(94, 98.5)} 170 ${L(94.2, 95)} 200.16 ${L(95, 97.5)} 212 ` +
        `C${L(95.5, 98.5)} 217 ${L(96, 100)} 220 ${L(97.5, 103)} 222 ` +
        `C${L(104, 109)} 225.5 ${L(118, 120)} 225.8 130 225.8 ` +
        `C${L(142, 143)} 225.8 ${L(156, 157)} 225.5 ${L(162.5, 163.5)} 222 ` +
        `C${L(164, 166)} 220 ${L(164.5, 167.5)} 217 ${L(165, 168.5)} 212 ` +
        `C${L(165.8, 171.5)} 200.16 ${L(166, 167)} 170 ${L(165, 159.5)} 152 Z`;
    } else {
      return `M${L(95, 100.5)} 152 C${L(94, 93)} 170 ${L(94.2, 88.5)} 200.16 ${L(95, 91.5)} 212 ` +
        `C${L(95.5, 92.5)} 217 ${L(96, 94)} 220 ${L(97.5, 96.5)} 222 ` +
        `C${L(104, 103)} 225.5 ${L(118, 117)} 225.8 130 225.8 ` +
        `C${L(142, 140)} 225.8 ${L(156, 151)} 225.5 ${L(162.5, 157)} 222 ` +
        `C${L(164, 160)} 220 ${L(164.5, 161.5)} 217 ${L(165, 162.5)} 212 ` +
        `C${L(165.8, 165)} 200.16 ${L(166, 161.5)} 170 ${L(165, 159)} 152 Z`;
    }
  }

  function legMorph(isLeft, sYaw) {
    const base = isLeft ? D.legL : D.legR;
    const p = Math.abs(sYaw);
    if (p < 0.12) return base;
    if (sYaw > 0) {
      return isLeft
        ? "M99 211 L99 234 C99 239.5 103 242.5 109 242.5 L123 242.5 C128.5 242.5 131 239.2 130.5 235 C130 231.5 127.5 229.5 125.5 228 L125.5 211 Z"
        : "M134.5 211 L134.5 234 C134.5 239.5 138.5 242.5 144.5 242.5 L158.5 242.5 C164 242.5 166.5 239.2 166 235 C165.5 231.5 163 229.5 161 228 L161 211 Z";
    } else {
      return isLeft
        ? "M99 211 L99 228 C97 229.5 94.5 231.5 94 235 C93.5 239.2 96 242.5 101.5 242.5 L115.5 242.5 C121.5 242.5 125.5 239.5 125.5 234 L125.5 211 Z"
        : "M134.5 211 L134.5 228 C132.5 229.5 130 231.5 129.5 235 C129 239.2 131.5 242.5 137 242.5 L151 242.5 C157 242.5 161 239.5 161 234 L161 211 Z";
    }
  }

  // 360° Directional Footwear Renderer (attaches to legL & legR and morphs toe direction with sYaw!)
  function renderShoeSvg(kind, isLeft, sYaw) {
    if (!kind) return "";
    const cx = isLeft ? 112.5 : 147.5;
    const dir = Math.abs(sYaw) < 0.16 ? 0 : (sYaw > 0 ? 1 : -1);
    const toeShift = dir * 4.5;
    const x0 = cx - 14.5 + (dir < 0 ? -3.5 : 0);
    const x1 = cx + 14.5 + (dir > 0 ? 3.5 : 0);
    const w = x1 - x0;

    if (kind === "rainboots") {
      return `<g>
        <rect x="${(cx - 13.5).toFixed(1)}" y="224" width="27" height="18.5" rx="6" fill="#F6C453" stroke="${INK}" stroke-width="2.8"/>
        <rect x="${x0.toFixed(1)}" y="232.5" width="${w.toFixed(1)}" height="10.5" rx="5" fill="#F6C453" stroke="${INK}" stroke-width="2.8"/>
        <line x1="${(x0 + 2).toFixed(1)}" y1="241.5" x2="${(x1 - 2).toFixed(1)}" y2="241.5" stroke="#B88628" stroke-width="3" stroke-linecap="round"/>
        <rect x="${(cx - 14.5).toFixed(1)}" y="222.5" width="29" height="4.5" rx="2.2" fill="#E5A93B" stroke="${INK}" stroke-width="2.2"/>
      </g>`;
    }
    if (kind === "sneakers") {
      const capX = dir >= 0 ? x1 - 10 : x0 + 1;
      return `<g>
        <rect x="${x0.toFixed(1)}" y="229" width="${w.toFixed(1)}" height="14" rx="6.5" fill="#D64545" stroke="${INK}" stroke-width="2.8"/>
        <rect x="${capX.toFixed(1)}" y="232" width="9" height="9.5" rx="4.2" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
        <line x1="${(x0 + 2).toFixed(1)}" y1="241.5" x2="${(x1 - 2).toFixed(1)}" y2="241.5" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M${(cx - 3).toFixed(1)} 231 L${(cx + 2).toFixed(1)} 234 M${(cx - 3).toFixed(1)} 235 L${(cx + 2).toFixed(1)} 238" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
      </g>`;
    }
    if (kind === "slippers") {
      const earX = cx + toeShift * 0.8;
      return `<g>
        <ellipse cx="${(cx + toeShift * 0.45).toFixed(1)}" cy="236.5" rx="${(w * 0.53).toFixed(1)}" ry="7.5" fill="#FFF8EB" stroke="${INK}" stroke-width="2.8"/>
        <ellipse cx="${(earX - 4.5).toFixed(1)}" cy="227" rx="3.2" ry="6.2" transform="rotate(-12 ${(earX - 4.5).toFixed(1)} 227)" fill="#FFF8EB" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="${(earX + 4.5).toFixed(1)}" cy="227" rx="3.2" ry="6.2" transform="rotate(12 ${(earX + 4.5).toFixed(1)} 227)" fill="#FFF8EB" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="${(cx + toeShift * 1.15).toFixed(1)}" cy="236" r="2" fill="#FF9AA2"/>
      </g>`;
    }
    return "";
  }

  const EYES = [
    { patch: [97.5, 107, 25.5, 25, -8], white: [99, 107, 18.5, 17.5], pupil: [100.5, 109, 14], glints: [[95.5, 101.5, 3.3], [91.5, 107.5, 2]] },
    { patch: [166, 110.5, 25.5, 25.5, 6], white: [165.5, 110.75, 18, 17.75], pupil: [164.5, 113, 14], glints: [[159.5, 105, 3], [155.5, 111, 2]] },
  ];

  function projectEye3D(idx, rad, sYaw, cYaw) {
    const e = EYES[idx];
    const x3d = idx === 0 ? -33.5 : 35.0;
    const zSocket = 41.5;
    const phiNorm = idx === 0 ? -0.605 : 0.625;
    const theta = Math.atan2(Math.sin(rad + phiNorm), Math.cos(rad + phiNorm));
    const absT = Math.abs(theta);

    if (absT >= 1.45) return { visible: false };

    const isFarSide = (idx === 1 && sYaw > 0) || (idx === 0 && sYaw < 0);
    const farCheekWrap = isFarSide ? 18.5 * Math.pow(Math.abs(sYaw), 0.85) * Math.sign(sYaw) : 0;

    const cxTarget = 131 + x3d * cYaw + zSocket * sYaw + farCheekWrap;
    const rawCos = Math.cos(theta) / Math.cos(phiNorm);
    const sx = isFarSide
      ? Math.min(1.0, Math.max(0.42, rawCos * 0.92 + 0.14))
      : Math.min(1.02, Math.max(0.56, rawCos));

    return { visible: true, dx: cxTarget - e.patch[0], sx };
  }

  const PUPIL_SHAPES = EYES.flatMap(e => [
    { x: e.pupil[0], y: e.pupil[1], r: e.pupil[2], ax: e.pupil[0], ay: e.pupil[1] },
    ...e.glints.map(g => ({ x: g[0], y: g[1], r: g[2], ax: e.pupil[0], ay: e.pupil[1] })),
  ]);
  const sizePupils = (circles, k) => circles.forEach((c, i) => {
    const s = PUPIL_SHAPES[i];
    c.setAttribute("cx", (s.ax + (s.x - s.ax) * k).toFixed(2));
    c.setAttribute("cy", (s.ay + (s.y - s.ay) * k).toFixed(2));
    c.setAttribute("r", (s.r * k).toFixed(2));
  });

  const S = `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
  const PROPS = {
    jar: `<g data-sway="jar"><rect x="-13" y="-31" width="26" height="31" rx="8" fill="#EEF6F2" ${S}/>
      <rect x="-14.5" y="-37" width="29" height="8" rx="3.5" fill="${INK}"/>
      <g data-bob><path d="M-7 -12a4.5 4.5 0 0 1 0-9a5.5 5.5 0 0 1 10-1.5a4.5 4.5 0 0 1 5 5.5a3.5 3.5 0 0 1-1 5z" fill="${HEART}"/></g>
      <path d="M-7.5 -25v7" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></g>`,
    frame: `<g data-sway="frame"><rect x="-19" y="-44" width="38" height="32" rx="5" fill="#fff" ${S}/>
      <circle cx="7" cy="-34" r="4" fill="#F6C453"/><path d="M-14 -16Q-6 -27 2 -20T15 -18V-16Z" fill="#A8C392"/></g>`,
    lens: `<g data-sway="lens"><path d="M0 0L9 -13" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="17" cy="-25" r="12" fill="#E2EEF8" fill-opacity=".7" stroke="${INK}" stroke-width="4"/>
      <path d="M11 -30a7 7 0 0 1 6-3" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></g>`,
    lantern: `<g data-sway="lantern"><circle data-glow cx="0" cy="25" r="24" fill="#FFE29A" fill-opacity=".35"/>
      <path d="M-6 8Q0 -6 6 8" fill="none" stroke="${INK}" stroke-width="2.5"/>
      <rect x="-8" y="7" width="16" height="5" rx="2" fill="${INK}"/>
      <rect x="-10" y="11" width="20" height="24" rx="6" fill="#FFF0BF" ${S}/>
      <ellipse data-flame cx="0" cy="24" rx="3.5" ry="5.5" fill="#F4A94A"/>
      <rect x="-8" y="34" width="16" height="4" rx="2" fill="${INK}"/></g>`,
    can: `<g data-sway="can"><path d="M-12 -8Q-26 -14 -30 -4" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <path d="M-30 -4l-4 -4" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <rect x="-12" y="-14" width="24" height="20" rx="5" fill="#A8C392" ${S}/>
      <path d="M12 -10q9 0 9 8t-9 6" fill="none" stroke="${INK}" stroke-width="3"/></g>
      <g data-drops>${[0, 1, 2].map(() => `<ellipse cx="-36" cy="-6" rx="1.8" ry="3" fill="#8EC5E8"/>`).join("")}</g>`,
    flag: `<g data-sway="flag"><path d="M0 10V-52" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
      <g data-cloth><path d="M-1 -52L-30 -44L-1 -35Z" fill="#F6C453" ${S}/></g></g>`,
    notebook: `<g data-sway="notebook">
      <rect x="-12" y="-17" width="44" height="28" rx="4" fill="#FFFDF7" ${S}/>
      <line x1="10" y1="-16" x2="10" y2="10" stroke="#D5CBB8" stroke-width="2"/>
      <path d="M-7 -9 H5 M-7 -3 H5 M-7 3 H3 M14 -9 H27 M14 -3 H25 M14 3 H23" stroke="#8FA889" stroke-width="2" stroke-linecap="round"/>
      <rect x="23" y="-19" width="4" height="8" rx="1" fill="#E07A5F"/>
    </g>`,
    pencil: `<g data-sway="pencil">
      <g data-scribble>
        <path d="M-6 6 L10 -14 L15 -9 L-1 11 Z" fill="#F6C453" ${S}/>
        <polygon points="-6,6 -1,11 -9,13" fill="#252525"/>
        <rect x="10" y="-15" width="6" height="5" rx="1.5" transform="rotate(41 12 -12)" fill="#F29CA3" stroke="${INK}" stroke-width="2"/>
      </g>
    </g>`,
    teaMug: `<g data-sway="teaMug">
      <path d="M11 -15 A5.5 5.5 0 0 1 11 -4" fill="none" stroke="${INK}" stroke-width="3"/>
      <rect x="-11" y="-20" width="22" height="22" rx="6" fill="#FAF6EE" ${S}/>
      <ellipse cx="0" cy="-17" rx="8" ry="2.5" fill="#88B978"/>
      <g data-steam>
        <path d="M-4 -25 Q-7 -32 -3 -38 M4 -25 Q7 -32 3 -39" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>
      </g>
    </g>`,
    book: `<g data-sway="book">
      <path d="M-14 -17 Q-2 -21 10 -16 Q22 -21 34 -17 V9 Q22 5 10 10 Q-2 5 -14 9 Z" fill="#6E9E75" ${S}/>
      <path d="M-11 -15 Q-1 -19 10 -14 Q21 -19 31 -15 V6 Q21 2 10 7 Q-1 2 -11 6 Z" fill="#FFFDF9" stroke="${INK}" stroke-width="2"/>
      <line x1="10" y1="-14" x2="10" y2="7" stroke="${INK}" stroke-width="2"/>
      <path d="M-7 -8 H5 M-7 -2 H5 M15 -8 H27 M15 -2 H25" stroke="#B6C4B0" stroke-width="1.8" stroke-linecap="round"/>
    </g>`,
    bambooShoot: `<g data-sway="bambooShoot">
      <rect x="-4" y="-32" width="8" height="34" rx="3.5" fill="#88B978" ${S}/>
      <line x1="-4" y1="-20" x2="4" y2="-20" stroke="${INK}" stroke-width="2.2"/>
      <line x1="-4" y1="-9" x2="4" y2="-9" stroke="${INK}" stroke-width="2.2"/>
      <path d="M4 -24 C14 -30 20 -24 12 -17 Z M-4 -14 C-14 -20 -19 -14 -11 -8 Z" fill="#6E9E5E" ${S}/>
    </g>`,
  };
  const GROUND = {
    sprout: `<g data-sprout transform="translate(40 244)"><path d="M0 0Q-2 -12 1 -20" fill="none" stroke="#7C9C6B" stroke-width="3" stroke-linecap="round"/>
      <path d="M1 -14Q-12 -16 -12 -26Q0 -26 1 -14M1 -18Q12 -22 13 -31Q2 -31 1 -18" fill="#A8C392"/></g>`,
    step: `<rect x="40" y="235" width="44" height="13" rx="5" fill="#D9CFF0"/><rect x="72" y="220" width="116" height="28" rx="6" fill="#D9CFF0"/>
      <path d="M78 221H182" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
    cushion: `<g transform="translate(130 243)">
      <ellipse cx="0" cy="1.5" rx="54" ry="9.5" fill="#D5CEF0" stroke="${INK}" stroke-width="2.6"/>
      <ellipse cx="0" cy="-0.5" rx="43" ry="6" fill="#ECE8FA"/>
    </g>`,
    lotusMat: `<g transform="translate(130 243)">
      <ellipse cx="0" cy="1.5" rx="58" ry="10" fill="#C2D8B8" stroke="${INK}" stroke-width="2.6"/>
      <ellipse cx="0" cy="-0.5" rx="46" ry="6" fill="#E4F0DF" stroke="#8FB084" stroke-width="1.5" stroke-dasharray="5 4"/>
    </g>`,
    napMat: `<g data-bolster transform="translate(114 240)">
      <path d="M-44 -3 C-50 -11 -38 -15 -30 -10 C-11 -14 11 -14 30 -10 C38 -15 50 -11 44 -3 C49 3.5 38 8 26 7 C9 9 -9 9 -26 7 C-38 8 -49 3.5 -44 -3 Z" fill="#FFF9EB" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M-32 2.5 C-12 5.5 12 5.5 32 2.5" fill="none" stroke="#E6D7BC" stroke-width="2.2" stroke-linecap="round"/>
    </g>`
  };
  const FX_OVERLAY = {
    zzz: `<g data-zzz font-family="Inter, sans-serif" font-weight="900" paint-order="stroke fill" stroke="#FFFFFF" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round" fill="#6C5CE7">
      <text data-z0 x="0" y="0" font-size="14">z</text>
      <text data-z1 x="14" y="-22" font-size="18">Z</text>
      <text data-z2 x="30" y="-46" font-size="22">Z</text>
    </g>`,
    musicNotes: `<g data-notes-fx font-family="Inter, sans-serif" font-weight="900" paint-order="stroke fill" stroke="#FFFFFF" stroke-width="4.2" stroke-linejoin="round">
      <text data-n0 x="58" y="128" font-size="17" fill="#E07A5F">♪</text>
      <text data-n1 x="190" y="118" font-size="19" fill="#6C5CE7">♫</text>
      <text data-n2 x="74" y="96" font-size="15" fill="#4C8558">♪</text>
    </g>`
  };

  // =========================================================================
  // EXPANDED 6-SLOT FINCH-STYLE 360° WARDROBE ART (33 ITEMS)
  // Slots: hat, glasses, neck, outfit, back, shoes
  // =========================================================================
  const GEAR_SLOTS = ["hat", "glasses", "neck", "outfit", "back", "shoes"];
  const WARDROBE = {
    hat: {
      santa: `<g data-hat-kind="santa">
        <path d="M98 48 C100 18 124 4 150 12 C164 16 173 27 175 38 C161 33 148 34 142 48 Z" fill="#D64545" ${S}/>
        <g data-hat-tip><circle cx="176" cy="39" r="9.5" fill="#FFFFFF" ${S}/></g>
        <rect x="93" y="40" width="74" height="15" rx="7.5" fill="#FFFFFF" ${S}/>
      </g>`,
      crown: `<g data-hat-kind="crown">
        <path d="M108 46 L105 22 L119 33 L131 17 L143 33 L157 22 L154 46 Z" fill="#F6C453" ${S}/>
        <rect x="107" y="42" width="48" height="7" rx="3.5" fill="#E5A93B" ${S}/>
        <circle cx="131" cy="31" r="3" fill="#D64545"/>
        <circle cx="116" cy="36" r="2.2" fill="#5B9BD5"/>
        <circle cx="146" cy="36" r="2.2" fill="#5B9BD5"/>
      </g>`,
      beanie: `<g data-hat-kind="beanie">
        <path d="M97 49 C97 23 165 23 165 49 Z" fill="#E07A5F" ${S}/>
        <path d="M115 29 V46 M131 26 V46 M147 29 V46" stroke="${INK}" stroke-width="2" stroke-opacity=".35" stroke-linecap="round"/>
        <g data-hat-tip><circle cx="131" cy="20" r="8.5" fill="#FFF8EB" ${S}/></g>
        <rect x="94" y="42" width="74" height="12" rx="6" fill="#F2CC8F" ${S}/>
      </g>`,
      sproutHat: `<g data-hat-kind="sproutHat">
        <g data-hat-tip>
          <path d="M131 44 Q130 26 133 17" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
          <path d="M133 21 C118 18 114 6 126 6 C133 6 135 14 133 21 Z" fill="#95C17B" ${S}/>
          <path d="M133 21 C146 16 152 6 141 5 C134 5 133 13 133 21 Z" fill="#B5D89C" ${S}/>
        </g>
      </g>`,
      witch: `<g data-hat-kind="witch">
        <path d="M104 45 C110 22 126 2 149 4 C144 16 146 28 158 45 Z" fill="#5E4B8B" ${S}/>
        <path d="M105 42 H157" stroke="#F6C453" stroke-width="5" stroke-linecap="round"/>
        <rect x="126" y="37" width="10" height="9" rx="2" fill="#F6C453" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="131" cy="46" rx="48" ry="8.5" fill="#5E4B8B" ${S}/>
        <g data-hat-tip><circle cx="151" cy="8" r="4.5" fill="#F6C453" stroke="${INK}" stroke-width="2"/></g>
      </g>`,
      frogHat: `<g data-hat-kind="frogHat">
        <path d="M95 48 C98 25 164 25 167 48 Z" fill="#88B978" ${S}/>
        <circle cx="114" cy="27" r="9.5" fill="#88B978" ${S}/><circle cx="114" cy="26.5" r="4" fill="${INK}"/><circle cx="112.5" cy="25" r="1.5" fill="#FFF"/>
        <circle cx="148" cy="27" r="9.5" fill="#88B978" ${S}/><circle cx="148" cy="26.5" r="4" fill="${INK}"/><circle cx="146.5" cy="25" r="1.5" fill="#FFF"/>
        <path d="M125 38 Q131 42 137 38" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M87 50 Q131 41 175 50 Q131 57 87 50 Z" fill="#A5CF96" ${S}/>
      </g>`,
      chef: `<g data-hat-kind="chef">
        <path d="M103 40 C90 34 92 14 111 16 C117 6 145 6 151 16 C170 14 172 34 159 40 Z" fill="#FFFFFF" ${S}/>
        <path d="M117 24 V38 M131 22 V38 M145 24 V38" stroke="#CBD5C5" stroke-width="2.2" stroke-linecap="round"/>
        <rect x="102" y="38" width="58" height="11" rx="4" fill="#FFFFFF" ${S}/>
      </g>`,
      headphones: `<g data-hat-kind="headphones"></g>`
    },
    neck: {
      xmasScarf: {
        collar: `<g>
          <rect x="92" y="156" width="76" height="16" rx="8" fill="#D64545" ${S}/>
          <path d="M106 156 V172 M122 156 V172 M138 156 V172 M154 156 V172" stroke="#FFF8EB" stroke-width="4.5"/>
          <rect x="92" y="156" width="76" height="16" rx="8" fill="none" stroke="${INK}" stroke-width="3"/>
        </g>`,
        frontTail: `<g data-scarf-tail>
          <path d="M136 165 L133 200 C133 203 136 205 140 205 L149 205 C153 205 155 203 154 200 L150 165 Z" fill="#D64545" ${S}/>
          <path d="M135 178 H151 M134 191 H153" stroke="#FFF8EB" stroke-width="4.5"/>
          <path d="M136 165 L133 200 C133 203 136 205 140 205 L149 205 C153 205 155 203 154 200 L150 165 Z" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
          <path d="M136 205 V211 M142 205 V212 M148 205 V211" stroke="#FFF8EB" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="136" cy="166" r="4" fill="#4A7C59" stroke="${INK}" stroke-width="2"/>
          <circle cx="141" cy="168" r="2.3" fill="#D64545"/>
        </g>`
      },
      bowtie: {
        collar: `<path d="M96 161 Q130 167 164 161" fill="none" stroke="#D64545" stroke-width="4" stroke-linecap="round"/>`,
        frontTail: `<g data-scarf-tail>
          <path d="M130 165 L113 155 L113 175 Z M130 165 L147 155 L147 175 Z" fill="#D64545" ${S}/>
          <rect x="125.5" y="159.5" width="9" height="11" rx="3.5" fill="#F6C453" ${S}/>
        </g>`
      },
      lei: {
        collar: `<g>
          <circle cx="100" cy="164" r="7" fill="#FFB7B2" ${S}/><circle cx="100" cy="164" r="2.2" fill="#FFF"/>
          <circle cx="115" cy="167" r="7.5" fill="#FFDAC1" ${S}/><circle cx="115" cy="167" r="2.2" fill="#FFF"/>
          <circle cx="130" cy="168" r="8" fill="#E2F0CB" ${S}/><circle cx="130" cy="168" r="2.4" fill="#F6C453"/>
          <circle cx="145" cy="167" r="7.5" fill="#D3CDEB" ${S}/><circle cx="145" cy="167" r="2.2" fill="#FFF"/>
          <circle cx="160" cy="164" r="7" fill="#FFB7B2" ${S}/><circle cx="160" cy="164" r="2.2" fill="#FFF"/>
        </g>`,
        frontTail: ``
      },
      bandana: {
        collar: `<rect x="94" y="157" width="72" height="10" rx="5" fill="#E07A5F" ${S}/>`,
        frontTail: `<g data-scarf-tail>
          <path d="M104 162 L130 194 L156 162 Q130 168 104 162 Z" fill="#E07A5F" ${S}/>
          <path d="M113 167 L130 186 L147 167" fill="none" stroke="#FFF8EB" stroke-width="2" stroke-dasharray="3 3" stroke-linecap="round"/>
        </g>`
      },
      medal: {
        collar: `<path d="M100 156 Q130 176 160 156" fill="none" stroke="#3B71CA" stroke-width="6" stroke-linecap="round"/>`,
        frontTail: `<g data-scarf-tail>
          <path d="M116 161 L130 182 L144 161" fill="none" stroke="#D64545" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="130" cy="188" r="11" fill="#F6C453" ${S}/>
          <circle cx="130" cy="188" r="6" fill="#FFE28A"/>
        </g>`
      },
      pearls: {
        collar: `<g>
          ${[98, 108, 119, 130, 141, 152, 162].map((x, idx) => {
            const y = 161 + Math.sin((idx / 6) * Math.PI) * 6.5;
            return `<circle cx="${x}" cy="${y.toFixed(1)}" r="5.2" fill="#FFFDF9" stroke="${INK}" stroke-width="2.2"/><circle cx="${x - 1.5}" cy="${(y - 1.5).toFixed(1)}" r="1.4" fill="#D3CDEB"/>`;
          }).join("")}
        </g>`,
        frontTail: ``
      }
    },
    outfit: {
      dress: {
        bodice: `<g>
          <rect x="82" y="150" width="96" height="76" fill="#E57A84"/>
          <path d="M108 150 V176 H152 V150" fill="#FFF5F6" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
          <circle cx="130" cy="186" r="3" fill="#FFF5F6" stroke="${INK}" stroke-width="2"/>
          <circle cx="130" cy="197" r="3" fill="#FFF5F6" stroke="${INK}" stroke-width="2"/>
        </g>`,
        skirt: `<g data-dress-skirt>
          <path d="M92 201 L80 227 C95 233 112 234 130 234 C148 234 165 233 180 227 L168 201 C154 205 142 206 130 206 C118 206 106 205 92 201 Z" fill="#FFF5F6" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M93 199 L83 222 C97 228 113 229 130 229 C147 229 163 228 177 222 L167 199 C154 203 142 204 130 204 C118 204 106 203 93 199 Z" fill="#E57A84" ${S}/>
          <path d="M108 203 L103 225 M130 204 V228 M152 203 L157 225" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-opacity=".55"/>
          <path d="M93 199 Q130 206 167 199" fill="none" stroke="#F6C453" stroke-width="4" stroke-linecap="round"/>
        </g>`,
        sleeveL: `<path d="M81 158 A10 10 0 0 1 101 158 L101 171 Q91 174 81 171 Z" fill="#E57A84" ${S}/>`,
        sleeveR: `<path d="M159 158 A10 10 0 0 1 179 158 L179 171 Q169 174 159 171 Z" fill="#E57A84" ${S}/>`,
        foreSleeveL: ``,
        foreSleeveR: ``
      },
      sweater: {
        bodice: `<g>
          <rect x="80" y="146" width="100" height="86" fill="#4A7C59"/>
          <path d="M82 183 L92 176 L102 183 L112 176 L122 183 L132 176 L142 183 L152 176 L162 183 L172 176 L180 183" fill="none" stroke="#FFF8EB" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M82 195 H178" stroke="#D64545" stroke-width="4"/>
          <path d="M82 216 H178" stroke="#3A6347" stroke-width="8"/>
        </g>`,
        skirt: ``,
        sleeveL: `<path d="${D.upperArmL}" fill="#4A7C59" ${S}/>`,
        sleeveR: `<path d="${D.upperArmR}" fill="#4A7C59" ${S}/>`,
        foreSleeveL: `<g><path d="M82.4 180 A8.6 8.6 0 0 1 99.6 180 L98.8 194 L83.2 194 Z" fill="#4A7C59"/><path d="M81 180 L81.9 194 L100.1 194 L101 180" fill="#4A7C59" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><line x1="83.3" y1="190" x2="98.7" y2="190" stroke="#FFF8EB" stroke-width="2.6" stroke-linecap="round"/></g>`,
        foreSleeveR: `<g><path d="M160.4 180 A8.6 8.6 0 0 1 177.6 180 L176.8 194 L161.2 194 Z" fill="#4A7C59"/><path d="M159 180 L159.9 194 L178.1 194 L179 180" fill="#4A7C59" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><line x1="161.3" y1="190" x2="176.7" y2="190" stroke="#FFF8EB" stroke-width="2.6" stroke-linecap="round"/></g>`
      },
      overalls: {
        bodice: `<g>
          <rect x="82" y="193" width="96" height="38" fill="#5B8FB9" stroke="${INK}" stroke-width="2.5"/>
          <rect x="108" y="172" width="44" height="26" rx="5" fill="#5B8FB9" stroke="${INK}" stroke-width="2.8"/>
          <rect x="107" y="146" width="8" height="31" fill="#5B8FB9" stroke="${INK}" stroke-width="2.5"/>
          <rect x="145" y="146" width="8" height="31" fill="#5B8FB9" stroke="${INK}" stroke-width="2.5"/>
          <circle cx="111" cy="176" r="2.6" fill="#F6C453" stroke="${INK}" stroke-width="1.5"/>
          <circle cx="149" cy="176" r="2.6" fill="#F6C453" stroke="${INK}" stroke-width="1.5"/>
          <path d="M121 182 H139 V193 C139 196 121 196 121 193 Z" fill="#4A7A9F" stroke="${INK}" stroke-width="2"/>
        </g>`,
        skirt: ``,
        sleeveL: ``,
        sleeveR: ``,
        foreSleeveL: ``,
        foreSleeveR: ``
      },
      raincoat: {
        bodice: `<g>
          <rect x="80" y="146" width="100" height="84" fill="#F6C453"/>
          <line x1="130" y1="148" x2="130" y2="226" stroke="${INK}" stroke-width="2.6"/>
          <rect x="124" y="174" width="12" height="4.5" rx="2.2" fill="#5C4033" stroke="${INK}" stroke-width="1.8"/>
          <rect x="124" y="191" width="12" height="4.5" rx="2.2" fill="#5C4033" stroke="${INK}" stroke-width="1.8"/>
          <rect x="124" y="208" width="12" height="4.5" rx="2.2" fill="#5C4033" stroke="${INK}" stroke-width="1.8"/>
          <path d="M101 198 H117 M143 198 H159" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
        </g>`,
        skirt: `<g data-dress-skirt>
          <path d="M92 208 L85 227 C100 231 115 232 130 232 C145 232 160 231 175 227 L168 208 Z" fill="#F6C453" ${S}/>
          <line x1="130" y1="208" x2="130" y2="232" stroke="${INK}" stroke-width="2.6"/>
        </g>`,
        sleeveL: `<path d="${D.upperArmL}" fill="#F6C453" ${S}/>`,
        sleeveR: `<path d="${D.upperArmR}" fill="#F6C453" ${S}/>`,
        foreSleeveL: `<g><path d="M82.4 180 A8.6 8.6 0 0 1 99.6 180 L98.8 194 L83.2 194 Z" fill="#F6C453"/><path d="M81 180 L81.9 194 L100.1 194 L101 180" fill="#F6C453" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><line x1="83.2" y1="190.5" x2="98.8" y2="190.5" stroke="#E5A93B" stroke-width="2.4"/></g>`,
        foreSleeveR: `<g><path d="M160.4 180 A8.6 8.6 0 0 1 177.6 180 L176.8 194 L161.2 194 Z" fill="#F6C453"/><path d="M159 180 L159.9 194 L178.1 194 L179 180" fill="#F6C453" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><line x1="161.2" y1="190.5" x2="176.8" y2="190.5" stroke="#E5A93B" stroke-width="2.4"/></g>`
      },
      hoodie: {
        bodice: `<g>
          <rect x="80" y="146" width="100" height="86" fill="#9FA8DA"/>
          <path d="M108 194 L113 182 H147 L152 194 V212 H108 Z" fill="#8C96CC" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M122 164 V183 M138 164 V183" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/>
          <circle cx="122" cy="184" r="2.2" fill="#FFFFFF"/><circle cx="138" cy="184" r="2.2" fill="#FFFFFF"/>
          <path d="M82 217 H178" stroke="#7E88C0" stroke-width="7"/>
        </g>`,
        skirt: ``,
        sleeveL: `<path d="${D.upperArmL}" fill="#9FA8DA" ${S}/>`,
        sleeveR: `<path d="${D.upperArmR}" fill="#9FA8DA" ${S}/>`,
        foreSleeveL: `<g><path d="M82.4 180 A8.6 8.6 0 0 1 99.6 180 L98.8 194 L83.2 194 Z" fill="#9FA8DA"/><path d="M81 180 L81.9 194 L100.1 194 L101 180" fill="#9FA8DA" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><line x1="83.3" y1="190.5" x2="98.7" y2="190.5" stroke="#7E88C0" stroke-width="2.6"/></g>`,
        foreSleeveR: `<g><path d="M160.4 180 A8.6 8.6 0 0 1 177.6 180 L176.8 194 L161.2 194 Z" fill="#9FA8DA"/><path d="M159 180 L159.9 194 L178.1 194 L179 180" fill="#9FA8DA" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><line x1="161.3" y1="190.5" x2="176.7" y2="190.5" stroke="#7E88C0" stroke-width="2.6"/></g>`
      },
      tuxedo: {
        bodice: `<g>
          <rect x="80" y="146" width="100" height="86" fill="#2F3136"/>
          <path d="M113 150 L130 198 L147 150 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M105 150 L130 198 L114 150 Z M155 150 L130 198 L146 150 Z" fill="${INK}"/>
          <circle cx="130" cy="174" r="2.2" fill="${INK}"/><circle cx="130" cy="184" r="2.2" fill="${INK}"/>
          <path d="M130 163 L121 158 V168 Z M130 163 L139 158 V168 Z" fill="#D64545" stroke="${INK}" stroke-width="1.8"/>
        </g>`,
        skirt: ``,
        sleeveL: `<path d="${D.upperArmL}" fill="#2F3136" ${S}/>`,
        sleeveR: `<path d="${D.upperArmR}" fill="#2F3136" ${S}/>`,
        foreSleeveL: `<g><path d="M82.4 180 A8.6 8.6 0 0 1 99.6 180 L98.8 194 L83.2 194 Z" fill="#2F3136"/><line x1="82.8" y1="192" x2="99.2" y2="192" stroke="#FFFFFF" stroke-width="3"/><path d="M81 180 L81.9 194 L100.1 194 L101 180" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`,
        foreSleeveR: `<g><path d="M160.4 180 A8.6 8.6 0 0 1 177.6 180 L176.8 194 L161.2 194 Z" fill="#2F3136"/><line x1="160.8" y1="192" x2="177.2" y2="192" stroke="#FFFFFF" stroke-width="3"/><path d="M159 180 L159.9 194 L178.1 194 L179 180" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`
      }
    },
    back: {
      backpack: {
        straps: `<g>
          <path d="M104 152 C101 172 101 196 104 214" fill="none" stroke="#D96B43" stroke-width="7.5" stroke-linecap="round"/>
          <path d="M104 152 C101 172 101 196 104 214" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M156 152 C159 172 159 196 156 214" fill="none" stroke="#D96B43" stroke-width="7.5" stroke-linecap="round"/>
          <path d="M156 152 C159 172 159 196 156 214" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        </g>`,
        pack: `<g data-pack-body>
          <path d="M121 158 Q130 146 139 158" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
          <rect x="89" y="157" width="82" height="56" rx="16" fill="#E07A5F" ${S}/>
          <rect x="103" y="186" width="54" height="21" rx="7" fill="#C9644A" ${S}/>
          <path d="M93 169 C93 158 102 156 130 156 C158 156 167 158 167 169 L164 182 C164 186 154 188 130 188 C106 188 96 186 96 182 Z" fill="#F2CC8F" ${S}/>
          <rect x="125" y="181" width="10" height="12" rx="3" fill="#F6C453" stroke="${INK}" stroke-width="2.4"/>
        </g>`
      },
      wings: {
        straps: ``,
        pack: `<g data-wings-body>
          <g data-wingL>
            <path d="M122 176 C95 154 66 158 68 179 C69 189 81 193 90 192 C80 198 81 209 94 209 C106 209 117 198 124 188 Z" fill="#FFFFFF" ${S}/>
            <path d="M114 181 C96 169 81 172 82 181" fill="none" stroke="#D3CDEB" stroke-width="3" stroke-linecap="round"/>
          </g>
          <g data-wingR>
            <path d="M138 176 C165 154 194 158 192 179 C191 189 179 193 170 192 C180 198 179 209 166 209 C154 209 143 198 136 188 Z" fill="#FFFFFF" ${S}/>
            <path d="M146 181 C164 169 179 172 178 181" fill="none" stroke="#D3CDEB" stroke-width="3" stroke-linecap="round"/>
          </g>
        </g>`
      },
      cape: {
        straps: `<g>
          <path d="M104 156 Q130 166 156 156" fill="none" stroke="#7A5980" stroke-width="6" stroke-linecap="round"/>
          <circle cx="130" cy="161" r="5.5" fill="#F6C453" stroke="${INK}" stroke-width="2.2"/>
        </g>`,
        pack: `<g data-cape-body>
          <path d="M94 156 L77 224 C95 231 112 233 130 233 C148 233 165 231 183 224 L166 156 Z" fill="#7A5980" ${S}/>
          <circle cx="112" cy="208" r="3" fill="#F6C453"/>
          <circle cx="148" cy="204" r="2.5" fill="#F6C453"/>
          <circle cx="130" cy="190" r="3.5" fill="#F6C453"/>
        </g>`
      },
      jetpack: {
        straps: `<g>
          <path d="M103 153 L115 186 H145 L157 153" fill="none" stroke="#CBD5E1" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="122" y="180" width="16" height="11" rx="3" fill="#E07A5F" stroke="${INK}" stroke-width="2.2"/>
        </g>`,
        pack: `<g data-jetpack-body>
          <g data-jet-flames>
            <path d="M101 208 L108 228 L115 208 Z" fill="#F6C453"/><path d="M104 208 L108 221 L112 208 Z" fill="#D64545"/>
            <path d="M145 208 L152 228 L159 208 Z" fill="#F6C453"/><path d="M148 208 L152 221 L156 208 Z" fill="#D64545"/>
          </g>
          <rect x="114" y="170" width="32" height="24" rx="5" fill="#64748B" ${S}/>
          <rect x="96" y="156" width="24" height="50" rx="11" fill="#E2E8F0" ${S}/>
          <path d="M98 166 H118" stroke="#D64545" stroke-width="4.5"/>
          <rect x="140" y="156" width="24" height="50" rx="11" fill="#E2E8F0" ${S}/>
          <path d="M142 166 H162" stroke="#D64545" stroke-width="4.5"/>
        </g>`
      },
      shell: {
        straps: `<g>
          <path d="M103 156 L157 210 M157 156 L103 210" stroke="#D4A373" stroke-width="5.5" stroke-linecap="round"/>
          <circle cx="130" cy="183" r="6" fill="#FAEDCD" stroke="${INK}" stroke-width="2.2"/>
        </g>`,
        pack: `<g data-pack-body>
          <ellipse cx="130" cy="185" rx="42" ry="33" fill="#FAEDCD" ${S}/>
          <ellipse cx="130" cy="185" rx="36" ry="27" fill="#6B9E78" ${S}/>
          <polygon points="130,168 144,176 144,193 130,201 116,193 116,176" fill="#527E5E" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        </g>`
      },
      guitar: {
        straps: `<path d="M102 154 L158 214" stroke="#8D5B4C" stroke-width="6.5" stroke-linecap="round"/>`,
        pack: `<g data-pack-body transform="rotate(24 130 182)">
          <rect x="125" y="128" width="10" height="36" rx="3" fill="#7F4F24" ${S}/>
          <rect x="123" y="120" width="14" height="12" rx="3" fill="#582F0E" ${S}/>
          <path d="M114 168 C104 168 104 184 114 188 C101 194 102 215 130 215 C158 215 159 194 146 188 C156 184 156 168 146 168 Z" fill="#D4A373" ${S}/>
          <circle cx="130" cy="189" r="7.5" fill="${INK}"/>
          <rect x="122" y="202" width="16" height="4" rx="1.5" fill="#582F0E"/>
        </g>`
      }
    }
  };

  // Following Micropet SVG Templates (rendered inside data-micropet, animated on the single figure clock)
  const MICROPETS = {
    cloud: `<g data-pet-art="cloud">
      <ellipse data-pet-shadow cx="0" cy="0" rx="14" ry="3" fill="${SHADOW}" opacity="0.65"/>
      <g data-pet-body>
        <path d="M-12 -32 a7 7 0 0 1 2 -13 a9 9 0 0 1 16 -2 a7 7 0 0 1 4 13 z" fill="#FFFFFF" stroke="#252525" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="-4" cy="-38" r="1.7" fill="#252525"/><circle cx="4" cy="-38" r="1.7" fill="#252525"/>
        <ellipse cx="-7" cy="-36" rx="2" ry="1.1" fill="#FF9AA2" opacity="0.7"/><ellipse cx="7" cy="-36" rx="2" ry="1.1" fill="#FF9AA2" opacity="0.7"/>
      </g>
    </g>`,
    bee: `<g data-pet-art="bee">
      <ellipse data-pet-shadow cx="0" cy="0" rx="10" ry="2.5" fill="${SHADOW}" opacity="0.55"/>
      <g data-pet-body>
        <g data-pet-wings>
          <ellipse cx="-4" cy="-50" rx="5.5" ry="3.8" transform="rotate(-22 -4 -50)" fill="#E8F4FA" stroke="#252525" stroke-width="2"/>
          <ellipse cx="4" cy="-50" rx="5.5" ry="3.8" transform="rotate(22 4 -50)" fill="#E8F4FA" stroke="#252525" stroke-width="2"/>
        </g>
        <ellipse cx="0" cy="-42" rx="10.5" ry="7.8" fill="#F6C453" stroke="#252525" stroke-width="2.4"/>
        <path d="M-3 -49.2 V-34.8 M3 -49.2 V-34.8" stroke="#252525" stroke-width="2.6"/>
        <circle cx="6.2" cy="-43.5" r="1.6" fill="#252525"/>
      </g>
    </g>`,
    sprout: `<g data-pet-art="sprout">
      <ellipse data-pet-shadow cx="0" cy="0" rx="12" ry="3" fill="${SHADOW}" opacity="0.8"/>
      <g data-pet-body>
        <path d="M0 -17 Q-1 -26 2 -30" fill="none" stroke="#252525" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M2 -27 C-7 -28 -8 -36 -1 -35 C3 -34 3 -29 2 -27 Z" fill="#95C17B" stroke="#252525" stroke-width="2"/>
        <path d="M2 -27 C9 -30 11 -36 5 -36 C2 -36 1 -30 2 -27 Z" fill="#B5D89C" stroke="#252525" stroke-width="2"/>
        <ellipse cx="0" cy="-9.5" rx="11.5" ry="9.5" fill="#DCE8D5" stroke="#252525" stroke-width="2.4"/>
        <circle cx="-3.8" cy="-10" r="1.7" fill="#252525"/><circle cx="3.8" cy="-10" r="1.7" fill="#252525"/>
        <path d="M-2 -7.2 Q0 -5.5 2 -7.2" fill="none" stroke="#252525" stroke-width="1.8" stroke-linecap="round"/>
      </g>
    </g>`,
    star: `<g data-pet-art="star">
      <ellipse data-pet-shadow cx="0" cy="0" rx="10" ry="2.4" fill="${SHADOW}" opacity="0.5"/>
      <g data-pet-body>
        <circle cx="0" cy="-38" r="15" fill="#FFE699" opacity="0.35"/>
        <path d="M0 -51 L3.8 -42.5 L13 -41.5 L6 -35.2 L7.8 -26 L0 -30.6 L-7.8 -26 L-6 -35.2 L-13 -41.5 L-3.8 -42.5 Z" fill="#FFE066" stroke="#252525" stroke-width="2.3" stroke-linejoin="round"/>
        <circle cx="-3" cy="-38" r="1.5" fill="#252525"/><circle cx="3" cy="-38" r="1.5" fill="#252525"/>
      </g>
    </g>`,
    shroom: `<g data-pet-art="shroom">
      <ellipse data-pet-shadow cx="0" cy="0" rx="11.5" ry="2.8" fill="${SHADOW}" opacity="0.8"/>
      <g data-pet-body>
        <rect x="-6.5" y="-13" width="13" height="13" rx="5" fill="#FFF8EB" stroke="#252525" stroke-width="2.3"/>
        <path d="M-14 -11 C-14 -25 14 -25 14 -11 Z" fill="#E06358" stroke="#252525" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="-5.5" cy="-17.5" r="2.4" fill="#FFF"/><circle cx="5" cy="-16.5" r="2" fill="#FFF"/><circle cx="0" cy="-20.5" r="1.8" fill="#FFF"/>
        <circle cx="-2.8" cy="-6.8" r="1.4" fill="#252525"/><circle cx="2.8" cy="-6.8" r="1.4" fill="#252525"/>
      </g>
    </g>`
  };

  const STAGES = {
    cub:    { id: "cub",    label: "Cub",          days: 0,  grow: 0.00, emoji: "🍼", badge: "Cub · 0" },
    little: { id: "little", label: "Little panda", days: 7,  grow: 0.34, emoji: "🌱", badge: "Little panda · 7" },
    young:  { id: "young",  label: "Young panda",  days: 25, grow: 0.68, emoji: "🎋", badge: "Young panda · 25" },
    grown:  { id: "grown",  label: "Grown panda",  days: 67, grow: 1.00, emoji: "🐼", badge: "Grown panda · 67" }
  };
  function resolveStage(val) {
    if (val === undefined || val === null || val === "") return STAGES.grown;
    const s = String(val).trim().toLowerCase();
    if (STAGES[s]) return STAGES[s];
    const n = parseFloat(s);
    if (!Number.isNaN(n)) {
      if (n < 7) return STAGES.cub;
      if (n < 25) return STAGES.little;
      if (n < 67) return STAGES.young;
      return STAGES.grown;
    }
    return STAGES.grown;
  }

  const NEUTRAL = { aL: 12, eL: 6, aR: 16, eR: -8, head: 0, lean: 0, shift: 0, stage: 0, gx: 0, gy: 0, lid: 0, cheek: 0, mouth: 0, sink: 0, sy: 1, pup: 1, f: .35, yaw: 0, gait: 0, grow: 1, sit: 0, lay: 0 };
  const POSES = {
    notes:       { use: "Journal & study, live note-taking", sit: 1, aL: -16, eL: -48, aR: -20, eR: -58, head: 6, gx: -1.5, gy: 3.2, propL: "notebook", propR: "pencil", ground: "cushion", accent: "scribble", hold: 900 },
    nap:         { use: "Sleep wind-down, bolster floor nap", lay: 1, blanket: 1, aL: -24, eL: -68, aR: -24, eR: -68, head: -14, lid: 1, cheek: .45, breath: 5200, ground: "napMat", fx: "zzz", accent: "snooze", hold: 1300 },
    lounge:      { use: "Cozy floor tummy-sploot, audio chill", lay: .85, aL: -26, eL: -88, aR: -26, eR: -88, head: 6, cheek: .72, gy: -1.2, ground: "napMat", accent: "loungeKick", hold: 1200 },
    meditate:    { use: "Co-regulated breathing, mindfulness", sit: 1, aL: 24, eL: 46, aR: 24, eR: 46, palmL: 1, palmR: 1, lid: .92, cheek: .52, breath: 4400, ground: "lotusMat", hold: 1300 },
    sip:         { use: "Hydration & warm matcha break", sit: .9, aL: -20, eL: -64, aR: 14, eR: 10, head: 4, cheek: 1, propL: "teaMug", ground: "cushion", accent: "sip", hold: 1100 },
    read:        { use: "Reading guide, Pomodoro focus", sit: 1, aL: -16, eL: -50, aR: -16, eR: -50, head: 5, gy: 2.8, propL: "book", ground: "cushion", accent: "readScan", hold: 1100 },
    snack:       { use: "Meal check-in, bamboo treat", sit: 1, aL: 14, eL: 16, aR: -22, eR: -68, head: -3, cheek: .92, mouth: .42, propR: "bambooShoot", ground: "cushion", accent: "munch", hold: 1000 },
    stretchPose: { use: "Morning reach, desk stretch break", aL: 146, eL: 14, aR: 146, eR: 14, head: -4, cheek: .82, sy: 1.04, sink: -3, palmL: 1, palmR: 1, hold: 1150 },
    dance:       { use: "Streak party, happy panda boogie", aL: 68, eL: 42, aR: 42, eR: 68, cheek: 1, mouth: .5, palmL: 1, palmR: 1, fx: "musicNotes", accent: "boogie", hold: 850 },
    hug:         { use: "SOS comfort, warm self-compassion hug", aL: 54, eL: 28, aR: 54, eR: 28, head: 5, cheek: 1, pup: 1.09, palmL: 1, palmR: 1, accent: "hugPulse", hold: 1150 },
    walk:     { use: "Locomotion, bipedal 360° walk", aL: 14, eL: 18, aR: 14, eR: 18, head: 2, cheek: .2, gait: 1, hold: 380 },
    wave:     { use: "Home, first visit", aL: 50, eL: 125, head: 3, gx: 1, palmL: 1, accent: "wave", hold: 1150 },
    welcome:  { use: "Home, back after a gap", aL: 62, eL: 34, aR: 58, eR: 26, head: -3, cheek: .7, mouth: .6, palmL: 1, palmR: 1, hop: 1, hold: 1300 },
    content:  { use: "Home, after a session", aL: -32, eL: -38, aR: -30, eR: -40, head: 5, cheek: 1, gy: -1, hold: 1200 },
    evening:  { use: "Home, evening", aL: 30, eL: 20, aR: 12, eR: -6, head: 4, gx: -3.5, gy: 3, lid: .38, propL: "lantern", breath: 4600, hold: 1400 },
    catch:    { use: "Thought Catcher", aL: 46, eL: 90, head: 5, gx: -3, gy: -1.5, propL: "jar", hold: 1250 },
    reframe:  { use: "Reframing", aL: 50, eL: 92, aR: 22, eR: -10, head: 6, gx: -3.5, gy: -2, cheek: .3, propL: "frame", hold: 1250 },
    abc:      { use: "ABC Analysis", aL: 60, eL: 82, head: 4, gx: -2.5, gy: -1, propL: "lens", hold: 1250 },
    act:      { use: "Behavioral Activation", aL: 48, eL: 42, head: 7, gx: -4, gy: 3, lean: -2, propL: "can", ground: "sprout", accent: "pour", hold: 1100 },
    ladder:   { use: "Fear Ladder", aL: 82, eL: 92, aR: 22, eR: -12, head: -3, gx: 1.5, gy: -1.5, cheek: .4, stage: -18, propL: "flag", ground: "step", hold: 1300 },
    cheer:    { use: "Completion", aL: 58, eL: -24, aR: 60, eR: -26, head: -2, cheek: 1, mouth: 1, palmL: 1, palmR: 1, hop: 1, hold: 1100 },
    proud:    { use: "Completion, quiet", aL: 18, eL: 4, aR: -50, eR: 24, head: 7, cheek: 1, gy: -1, hold: 1300 },
    rest:     { use: "Onboarding, idle/base", aL: 12, eL: 6, aR: 16, eR: -8, head: 0, hold: 600 },
    worry:    { use: "Onboarding, goal: Worry", aL: -6, eL: -78, aR: -6, eR: -78, head: 7, gx: 3.5, gy: -1.5, sink: 1, pup: .9, hold: 600 },
    mood:     { use: "Onboarding, goal: Low mood", aL: 2, eL: 0, aR: 2, eR: 0, head: -6, gy: 3, lid: .15, sink: 2, sy: .99, hold: 600 },
    stress:   { use: "Onboarding, goal: Stress", aL: 26, eL: 34, aR: 26, eR: 34, head: -2, gx: -2.5, gy: -.5, sink: 1, sy: .95, pup: .9, hold: 600 },
    self:     { use: "Onboarding, goal: Self-talk", aL: -8, eL: -82, aR: 6, eR: -2, head: -8, gx: -2.5, gy: 3, lid: .2, sink: 1, sy: .985, pup: .9, hold: 600 },
    sleep:    { use: "Onboarding, goal: Sleep", aL: 10, eL: 4, aR: -4, eR: -96, head: 8, gy: 1.5, lid: .65, sink: 3, sy: .985, hold: 600 },
    heavy:    { use: "Onboarding, a thought believed a lot", aL: 4, eL: 0, aR: 4, eR: 0, head: -4, gy: 2.5, lid: .25, sink: 2, sy: .97, pup: .9, hold: 600 },
    listen:   { use: "Onboarding, personal practice starts", aL: 12, eL: 6, aR: -8, eR: -92, head: -6, gx: -2, gy: 2.5, pup: 1.05, hold: 600 },
    gentle:   { use: "Onboarding, wrong trap pick / chat entry", aL: 34, eL: 30, aR: 34, eR: 30, head: 8, gy: .5, lid: .15, pup: 1.08, hold: 600 },
    relieved: { use: "Onboarding, reframe lands", aL: 24, eL: 20, aR: 24, eR: 20, head: -2, gx: 3, gy: -3, cheek: .6, sy: 1.01, hold: 1600 },
    pride:    { use: "Onboarding, saved", aL: -4, eL: -70, aR: 16, eR: -8, head: 5, cheek: .6, sy: 1.02, hold: 1300 },
  };
  const CHANNELS = Object.keys(NEUTRAL);

  const flow = (t, k) => {
    const n = k.length - 1;
    if (t <= k[0][0]) return k[0][1];
    if (t >= k[n][0]) return k[n][1];
    let i = 0; while (k[i + 1][0] < t) i++;
    const slope = j => (k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]);
    const tan = j => {
      if (j === 0 || j === n) return 0;
      const b = slope(j - 1), a = slope(j);
      if (b * a <= 0) return 0;
      const ps = k[j][0] - k[j - 1][0], ns = k[j + 1][0] - k[j][0], w1 = 2 * ns + ps, w2 = ns + 2 * ps;
      return (w1 + w2) / (w1 / b + w2 / a);
    };
    const s = k[i + 1][0] - k[i][0], p = (t - k[i][0]) / s, p2 = p * p, p3 = p2 * p;
    return (2 * p3 - 3 * p2 + 1) * k[i][1] + (p3 - 2 * p2 + p) * s * tan(i) + (-2 * p3 + 3 * p2) * k[i + 1][1] + (p3 - p2) * s * tan(i + 1);
  };
  const wave = (t, period, phase = 0) => Math.sin((t / period + phase) * Math.PI * 2);
  const clamp01 = v => Math.min(1, Math.max(0, v));
  const easeOut = p => 1 - Math.pow(1 - p, 3);
  const seeded = (i, s = 0) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };
  const mix = (a, b, p) => { const h = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), A = h(a), B = h(b);
    return `rgb(${A.map((x, i) => Math.round(x + (B[i] - x) * clamp01(p))).join(",")})`; };
  const mat = (x = 0, y = 0, deg = 0, px = 0, py = 0, sx = 1, sy = 1) => {
    const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
    return `matrix(${c * sx} ${s * sx} ${-s * sy} ${c * sy} ${x + px - c * sx * px + s * sy * py} ${y + py - s * sx * px - c * sy * py})`;
  };
  const blink = t => {
    const p = t % 3700;
    return p < 110 ? p / 110 : p < 150 ? 1 : p < 340 ? 1 - easeOut((p - 150) / 190) : 0;
  };

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const live = new Set();
  let uid = 0;

  function eyeMarkup(e, idx, clipId, line) {
    return `<g data-eye${idx}>
      <ellipse cx="${e.patch[0]}" cy="${e.patch[1]}" rx="${e.patch[2]}" ry="${e.patch[3]}" fill="${PATCH}" transform="rotate(${e.patch[4]} ${e.patch[0]} ${e.patch[1]})"/>
      <g data-cheek${idx}>
        <g data-lid${idx}>
          <ellipse cx="${e.white[0]}" cy="${e.white[1]}" rx="${e.white[2]}" ry="${e.white[3]}" fill="#FFFFFF"/>
          <g clip-path="url(#${clipId})">
            <g data-pupils${idx}>
              <circle cx="${e.pupil[0]}" cy="${e.pupil[1]}" r="${e.pupil[2]}" fill="#252525"/>
              ${e.glints.map(g => `<circle cx="${g[0]}" cy="${g[1]}" r="${g[2]}" fill="#fff"/>`).join("")}
            </g>
          </g>
        </g>
      </g>
      <g data-happy${idx} opacity="0">
        <path d="M${e.patch[0] - 12.5} ${e.patch[1] + 4} C${e.patch[0] - 9} ${e.patch[1] - 7} ${e.patch[0] + 9} ${e.patch[1] - 7} ${e.patch[0] + 12.5} ${e.patch[1] + 4}" fill="none" stroke="#FFFFFF" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g data-closed${idx} opacity="0">
        <path d="M${e.patch[0] - 12.5} ${e.patch[1] - 1.5} C${e.patch[0] - 8.5} ${e.patch[1] + 8.5} ${e.patch[0] + 8.5} ${e.patch[1] + 8.5} ${e.patch[0] + 12.5} ${e.patch[1] - 1.5}" fill="none" stroke="#FFFFFF" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </g>`;
  }

  function build(el) {
    const id = `happi${uid++}`;
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    const wide = el.dataset.sky === "1";
    svg.setAttribute("viewBox", wide ? "15 -18 275 276" : "16 -18 228 270");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("width", "100%"); svg.setAttribute("height", "100%");
    const ink = `fill="${PATCH}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
    const line = w => `fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
    const pad = (c, k) => `<circle data-pad="${k}" cx="${c[0]}" cy="${c[1] + 4}" r="3" fill="#fff" stroke="${INK}" stroke-width="1.5" opacity="0"/>`;
    const tailInk = el.dataset.tail === "ink";

    svg.innerHTML = `<defs>
        <clipPath id="${id}_e0"><ellipse cx="${EYES[0].white[0]}" cy="${EYES[0].white[1]}" rx="${EYES[0].white[2]}" ry="${EYES[0].white[3]}"/></clipPath>
        <clipPath id="${id}_e1"><ellipse cx="${EYES[1].white[0]}" cy="${EYES[1].white[1]}" rx="${EYES[1].white[2]}" ry="${EYES[1].white[3]}"/></clipPath>
        <clipPath id="${id}_head"><path data-headClipPath d="${D.head}"/></clipPath>
        <clipPath id="${id}_torso"><path data-torsoClipPath d="${D.torso}"/></clipPath>
      </defs>
      <g data-skyGroup display="${wide ? "inline" : "none"}">
        <g data-sun><g data-rays stroke="#F5B942" stroke-width="3" stroke-linecap="round">${[...Array(8)].map((_, i) => { const a = i * Math.PI / 4;
          return `<line x1="${(Math.cos(a) * 14).toFixed(1)}" y1="${(Math.sin(a) * 14).toFixed(1)}" x2="${(Math.cos(a) * 18).toFixed(1)}" y2="${(Math.sin(a) * 18).toFixed(1)}"/>`; }).join("")}</g><circle r="10" fill="#F5B942"/></g>
        <g data-cloud><rect data-c3 x="220" y="29" width="50" height="12" rx="6"/><circle data-c0 cx="229" cy="30" r="11"/><circle data-c1 cx="245" cy="22" r="14"/><circle data-c2 cx="260" cy="31" r="10"/></g>
      </g>
      <g data-stage>
        <g data-shadow><ellipse cx="130" cy="244" rx="44" ry="5" fill="${SHADOW}"/></g>
        <g data-ground></g>
        <g data-puffs opacity="0">
          <circle data-puff0 cx="112" cy="243" r="4" fill="#CFD9C8"/>
          <circle data-puff1 cx="148" cy="243" r="3.5" fill="#CFD9C8"/>
        </g>
        <g data-micropet></g>
        <g data-root>
          <g data-legL>
            <path data-legPathL d="${D.legL}" ${ink}/>
            <ellipse data-soleL cx="113" cy="239" rx="6.5" ry="3.2" fill="${WHITE}" stroke="${INK}" stroke-width="1.6" opacity="0"/>
            <g data-shoeL></g>
          </g>
          <g data-legR>
            <path data-legPathR d="${D.legR}" ${ink}/>
            <ellipse data-soleR cx="147" cy="239" rx="6.5" ry="3.2" fill="${WHITE}" stroke="${INK}" stroke-width="1.6" opacity="0"/>
            <g data-shoeR></g>
          </g>
          <g data-backGear></g>
          <g data-tail>
            <circle data-tailBall cx="130" cy="213" r="10.5" fill="${tailInk ? PATCH : WHITE}" stroke="${INK}" stroke-width="3"/>
            <path data-tailDetail d="M125.5 208.5 A5.5 5.5 0 0 1 133 207.5" fill="none" stroke="${tailInk ? "#525252" : "#DCE5D7"}" stroke-width="2" stroke-linecap="round"/>
          </g>
          <g data-body>
            <path data-torsoFill d="${D.torso}" fill="${PATCH}"/>
            <g clip-path="url(#${id}_torso)">
              <g data-bellyGroup>
                <path d="${D.belly}" fill="${WHITE}"/>
                <path d="${D.bellyFold}" ${line(3)}/>
                <g data-heart><path d="${D.heart}" fill="${HEART}"/></g>
              </g>
              <g data-torsoOutfit></g>
              <g data-chestStraps></g>
              <g data-armTorsoHalo fill="none" stroke="var(--happi-halo, ${STAGE_BG})" stroke-width="7.5" stroke-linejoin="round" stroke-linecap="round">
                <g data-haloArmR opacity="0">
                  <path d="${D.upperArmR}"/>
                  <g data-haloForeR><path d="${D.forearmR}"/></g>
                </g>
                <g data-haloArmL opacity="0">
                  <path d="${D.upperArmL}"/>
                  <g data-haloForeL><path d="${D.forearmL}"/></g>
                </g>
              </g>
            </g>
            <path data-torsoOutline d="${D.torso}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
            <g data-skirtFlare></g>
          </g>
          <g data-napBlanket display="none">
            <path d="M93 217 C93 191 109 182 130 182 C151 182 167 191 167 217 C167 224 160 227 149 228 C137 229 123 229 111 228 C100 227 93 224 93 217 Z" fill="#D5CEF0" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
            <path d="M95.5 198 C108 192 152 192 164.5 198 C163 188 149 182 130 182 C111 182 97 188 95.5 198 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M112 207 L115 222 M130 205 V223 M148 207 L145 222" stroke="#B6ADD8" stroke-width="2" stroke-linecap="round"/>
          </g>
          <g data-upperR>
            <path data-upPathR d="${D.upperArmR}" ${ink}/>
            <g data-sleeveR></g>
          </g>
          <g data-upperL>
            <path data-upPathL d="${D.upperArmL}" ${ink}/>
            <g data-sleeveL></g>
          </g>
          <g data-neckGear>
            <g data-neckCollar></g>
            <g data-neckFront></g>
          </g>
          <g data-head>
            <g data-earL><path d="${D.earL}" ${ink}/></g>
            <g data-earR><path d="${D.earR}" ${ink}/></g>
            <g data-headShell>
              <path data-headFill d="${D.head}" fill="${WHITE}"/>
              <g clip-path="url(#${id}_head)">
                <g data-tufts>
                  <path data-tuft1 d="M135.5 41.6 Q138.6 46 136.6 52 Q135.2 56.5 132.6 56.2" ${line(3)}/>
                  <path data-tuft2 d="M140.5 47 Q147 52 144.5 62" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0" ${line(3)}/>
                </g>
                <g data-babyBlush></g>
                <g data-blushGear></g>
                ${eyeMarkup(EYES[0], 0, `${id}_e0`, line)}
                ${eyeMarkup(EYES[1], 1, `${id}_e1`, line)}
                <g data-mouthWrap>
                  <path data-smile d="${D.mouth}" ${line(2.5)}/>
                  <g data-mouth opacity="0"><path d="${D.mouthOpen}" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="131.75" cy="141.4" rx="4.7" ry="2.9" fill="#F2A7A0"/></g>
                  <g data-snooze opacity="0">
                    <ellipse cx="131.75" cy="134.2" rx="3.1" ry="2.4" fill="${INK}"/>
                    <g data-snoozeBubble transform="translate(136 132)">
                      <circle cx="8" cy="-4" r="7.5" fill="#E3F4FC" fill-opacity="0.84" stroke="${INK}" stroke-width="2"/>
                      <circle cx="5.5" cy="-6.5" r="2" fill="#FFFFFF"/>
                    </g>
                  </g>
                </g>
                <g data-nose><ellipse cx="131.75" cy="123.75" rx="6" ry="4.2" fill="${INK}"/></g>
              </g>
              <path data-headOutline d="${D.head}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
              <g data-glassesGear></g>
            </g>
            <g data-hatGear></g>
          </g>
          <g data-foreRWrap><g data-foreR>
            <g data-prop="R"></g>
            <path data-forePathR d="${D.forearmR}" ${ink}/>
            <g data-foreSleeveR></g>
            ${pad(P.pawR, "R")}
          </g></g>
          <g data-foreLWrap><g data-foreL>
            <g data-prop="L"></g>
            <path data-forePathL d="${D.forearmL}" ${ink}/>
            <g data-foreSleeveL></g>
            ${pad(P.pawL, "L")}
          </g></g>
        </g>
        <g data-fxOverlay pointer-events="none"></g>
      </g>`;

    el.replaceChildren(svg);
    const q = s => svg.querySelector(`[data-${s}]`);
    const parts = { svg };
    for (const k of [
      "skyGroup", "ground", "stage", "shadow", "puffs", "puff0", "puff1", "micropet", "root", "fxOverlay",
      "legL", "legPathL", "soleL", "shoeL", "legR", "legPathR", "soleR", "shoeR",
      "backGear", "tail", "tailBall", "tailDetail",
      "body", "torsoFill", "torsoOutline", "torsoClipPath", "bellyGroup", "heart", "napBlanket",
      "torsoOutfit", "chestStraps", "skirtFlare",
      "armTorsoHalo", "haloArmR", "haloForeR", "haloArmL", "haloForeL",
      "upperR", "upPathR", "sleeveR", "upperL", "upPathL", "sleeveL",
      "neckGear", "neckCollar", "neckFront",
      "head", "earL", "earR", "headShell", "headFill", "headOutline", "headClipPath", "tufts", "tuft2", "babyBlush",
      "eye0", "cheek0", "lid0", "pupils0", "happy0", "closed0", "eye1", "cheek1", "lid1", "pupils1", "happy1", "closed1",
      "blushGear", "mouthWrap", "nose", "smile", "mouth", "snooze", "snoozeBubble", "glassesGear", "hatGear",
      "foreRWrap", "foreR", "forePathR", "foreSleeveR", "foreLWrap", "foreL", "forePathL", "foreSleeveL",
      "sun", "rays", "cloud", "c0", "c1", "c2", "c3"
    ]) parts[k] = q(k);
    parts.propL = svg.querySelector('[data-prop="L"]');
    parts.propR = svg.querySelector('[data-prop="R"]');
    parts.padL = svg.querySelector('[data-pad="L"]');
    parts.padR = svg.querySelector('[data-pad="R"]');
    parts.pupilCircles = [
      ...q("pupils0").querySelectorAll("circle"),
      ...q("pupils1").querySelectorAll("circle")
    ];
    return parts;
  }

  function keysFor(from, pose) {
    const to = { ...NEUTRAL, ...pose }, h = pose.hold, keys = {};
    for (const c of CHANNELS) {
      const a = from[c];
      const b = (c === "f" || c === "yaw" || c === "grow") ? (pose[c] !== undefined ? pose[c] : a) : to[c];
      keys[c] = c[0] === "a" && Math.abs(b - a) > 20
        ? [[0, a], [h * .25, a - Math.sign(b - a) * 6], [h, b]]
        : [[0, a], [h * .2, a], [h, b]];
    }
    keys.lift = pose.hop ? [[0, 0], [260, 0], [520, 13], [780, 0], [h, 0]] : [[0, 0], [h, 0]];
    keys.sy = pose.hop ? [[0, 1], [260, .93], [470, 1.06], [780, .88], [960, 1.03], [1150, 1]] : [[0, 1], [1, 1]];
    return keys;
  }

  function shotValue(st, channel, t) {
    const s = st.shots && st.shots[channel];
    if (!s) return 0;
    const d = t - s.t0, end = s.keys[s.keys.length - 1][0];
    if (d >= end) { delete st.shots[channel]; return 0; }
    return flow(d, s.keys);
  }

  function syncOrder(parent, orderedNodes) {
    for (let i = 0; i < orderedNodes.length; i++) {
      if (parent.children[i] !== orderedNodes[i]) {
        parent.insertBefore(orderedNodes[i], parent.children[i] || null);
      }
    }
  }

  function projectArm(sideSign, shDeg, elDeg, hasProp, cYaw, sYaw, walkSwingZ = 0, walkForeBendZ = 0) {
    const r1 = (sideSign * shDeg) * Math.PI / 180;
    const r2 = (sideSign * (shDeg + elDeg)) * Math.PI / 180;

    const vx1 = -Math.sin(r1), vy1 = Math.cos(r1);
    const vx2 = -Math.sin(r2), vy2 = Math.cos(r2);

    const inward = clamp01((-shDeg + Math.max(0, -elDeg - 20)) / 75);
    const raised = clamp01((shDeg - 18) / 55);
    const baseVz1 = hasProp ? 0.48 : (0.38 * raised + 0.36 * inward + 0.05);
    const baseVz2 = hasProp ? 0.64 : (elDeg > 55 ? 0.42 : (0.28 * raised + 0.48 * inward + 0.11));

    const vz1 = baseVz1 + walkSwingZ;
    const vz2 = baseVz2 + walkSwingZ + walkForeBendZ;

    const sx1 = vx1 * cYaw + vz1 * sYaw;
    const sx2 = vx2 * cYaw + vz2 * sYaw;

    const worldDeg1 = Math.atan2(-sx1, vy1) * 180 / Math.PI;
    const worldDeg2 = Math.atan2(-sx2, vy2) * 180 / Math.PI;
    const len1 = Math.min(1.02, Math.max(0.68, Math.hypot(sx1, vy1)));
    const len2 = Math.min(1.02, Math.max(0.68, Math.hypot(sx2, vy2)));

    return {
      uDeg: worldDeg1,
      fDeg: worldDeg2 - worldDeg1,
      worldForeDeg: worldDeg2,
      len1,
      len2,
      vz2
    };
  }

  function pose(st, t, idle) {
    const v = {};
    for (const c of CHANNELS) v[c] = flow(t, st.keys[c]);
    const lag = c => flow(Math.max(0, t - 90), st.keys[c]) - v[c];
    const on = idle === null ? 0 : 1, it = idle || 0, ph = st.phase;
    const gait = clamp01(v.gait) * on;

    const yawDeg = v.yaw + shotValue(st, "yaw", t);
    const rad = yawDeg * Math.PI / 180;
    const sYaw = Math.sin(rad);
    const cYaw = Math.cos(rad);

    const wTheta = (st.walkPhase || 0) * Math.PI * 2;
    const sinW = Math.sin(wTheta);
    const cosW = Math.cos(wTheta);
    const bounce2x = Math.sin(wTheta * 2 - Math.PI * 0.25);
    const walkLift = gait * (2.8 + 3.0 * bounce2x);
    const walkSquash = 1 + gait * (-0.022 * bounce2x);

    const lift = flow(t, st.keys.lift) + walkLift;
    const sy = flow(t, st.keys.sy) * walkSquash;

    const hasPropL = !!(st.walkPropOverride || st.pose.propL);
    const hasPropR = !!st.pose.propR;

    const acc = st.pose.accent || "";
    const boogieBeat = acc === "boogie" ? on * wave(it, 520, 0) : 0;
    const hugWave = acc === "hugPulse" ? on * (0.5 + 0.5 * wave(it, 1600, 0)) : 0;
    const sipDip = acc === "sip" ? on * Math.max(0, wave(it, 3200, 0.2)) : 0;
    const munchBeat = acc === "munch" ? on * Math.abs(wave(it, 420, 0)) : 0;

    const aLBase = v.aL + on * (2 * wave(it, 3000, ph) + 1 * wave(it, 1800, ph + .3))
      + (hasPropL ? 30 * gait : gait * 8 * Math.abs(cYaw) * (-sinW))
      + (acc === "boogie" ? 22 * boogieBeat : 0) - 24 * hugWave + 8 * sipDip;
    let eLBase = v.eL + .45 * lag("aL") + on * 2.5 * wave(it, 2200, ph + .6)
      + (hasPropL ? 52 * gait : 0)
      + (acc === "boogie" ? 18 * boogieBeat : 0) - 48 * hugWave - 14 * sipDip;
    const aRBase = v.aR + on * (2 * wave(it, 4000, ph + .35) + 1 * wave(it, 2600, ph + .1))
      + gait * 8 * Math.abs(cYaw) * sinW
      + (acc === "boogie" ? -22 * boogieBeat : 0) - 24 * hugWave + (acc === "scribble" ? 2.8 * on * wave(it, 920, .2) : 0);
    let eRBase = v.eR + .45 * lag("aR") + on * 2.5 * wave(it, 2800, ph + .9)
      + (acc === "boogie" ? -18 * boogieBeat : 0) - 48 * hugWave
      + (acc === "scribble" ? 6.5 * on * wave(it, 340, 0) : 0)
      + (acc === "munch" ? -10 * munchBeat : 0);
    if (acc === "wave") eLBase += 13 * wave(t - 1150, 680) * clamp01((t - 1150) / 300) * clamp01((4300 - t) / 300);

    const walkSwingZL = hasPropL ? 0.14 * gait : gait * (-0.48 * sinW);
    const walkForeBendZL = hasPropL ? 0.22 * gait + 0.05 * bounce2x * gait : gait * (0.24 * Math.max(0, -sinW) - 0.08 * Math.max(0, sinW));
    const walkSwingZR = hasPropR ? 0.14 * gait : gait * (0.48 * sinW);
    const walkForeBendZR = hasPropR ? 0.22 * gait : gait * (0.24 * Math.max(0, sinW) - 0.08 * Math.max(0, -sinW));

    // --- 0. 4-STAGE GROWTH + SEATED (sit) & ARTICULATED 360° FLOOR-LOAF (lay) ---
    const grow = clamp01(v.grow !== undefined ? v.grow : 1);
    const baby = 1 - grow; // 1.0 = Cub, 0.66 = Little, 0.32 = Young, 0.0 = Grown (exact art.ts)
    const sit = clamp01(v.sit || 0);
    const lay = clamp01(v.lay || 0);
    const spineX = Math.sin(rad - 0.68); // -0.63 at 0° (head left, blanket right), +0.78 at 90°, -0.78 at 270°
    const rootAgeS = 1 - 0.22 * baby;
    const legSy = (1 - 0.38 * baby) * (1 - 0.16 * sit - 0.12 * lay);
    const legSx = 1 - 0.04 * baby;
    const legInward = 2.2 * baby * Math.abs(cYaw) * (1 - lay);
    const hipDrop = 28.5 * (1 - (1 - 0.38 * baby));
    const torsoSy = (1 - 0.28 * baby) * (1 - 0.14 * sit - 0.38 * lay);
    const torsoSx = (1 + 0.04 * baby) * (1 + 0.32 * lay);
    const sitDrop = 13.5 * (1 - 0.28 * baby) * sit * (1 - lay);
    const layTorsoDrop = (14.5 - 10.8 * baby) * lay;
    const torsoDrop = hipDrop + sitDrop + layTorsoDrop;
    const neckDrop = torsoDrop + 75 * (1 - torsoSy) + (15.5 - 10.5 * baby) * lay;
    const layHeadDx = 25 * spineX * lay;
    const layBodyDx = -24 * spineX * lay;
    const armS = 1 - 0.25 * baby;
    const armW = 1 - 0.08 * baby;
    const headAgeSx = 1 + 0.08 * baby;
    const headAgeSy = 1 + 0.04 * baby;
    const faceDrop = 5.8 * baby;
    const eyeAgeS = 1 + 0.06 * baby;
    const pupBoost = 1 + 0.11 * baby;
    const waddleBoost = 1 + 0.32 * baby;

    const profileForwardLean = gait * 3.8 * sYaw;
    const frontWaddleLean = gait * 3.6 * waddleBoost * sinW * cYaw + 4.5 * boogieBeat * cYaw;
    const frontWaddleShift = gait * 2.8 * waddleBoost * sinW * Math.abs(cYaw) + 4.2 * boogieBeat;
    const boogieBounce = acc === "boogie" ? 3.8 * Math.abs(boogieBeat) : 0;

    const lean = ((v.lean + on * .8 * wave(it, 5200, ph + .2)) * cYaw + profileForwardLean + frontWaddleLean) * (1 - lay);
    const shift = (v.shift + on * 1.2 * wave(it, 4800, ph + .5) * (1 - 0.7 * lay)) + frontWaddleShift;
    const headWalkBob = gait * (2.2 * Math.sin(wTheta * 2 - 0.7) * Math.abs(sYaw) - 2.6 * sinW * cYaw) * (1 + 0.15 * baby);
    const accentHead = (acc === "scribble" ? 1.8 * on * wave(it, 1800, 0) : 0)
      + (acc === "sip" ? 5.5 * sipDip : 0)
      + (acc === "munch" ? 3.2 * munchBeat : 0)
      + (acc === "boogie" ? -5.5 * boogieBeat : 0);
    const headTilt = (v.head + accentHead - .45 * (flow(Math.max(0, t - 110), st.keys.lean) - 0) + on * (1.5 + 0.6 * baby) * wave(it, 4400 - 700 * baby, ph) + shotValue(st, "head", t)) * (0.35 + 0.65 * Math.abs(cYaw)) + headWalkBob;
    const earWiggle = (.5 * (headTilt - v.head * cYaw) + on * 1.2 * wave(it, 4400, ph + .15) + gait * 3.8 * Math.sin(wTheta * 2 - 1.0) + 4 * boogieBeat) * (1 + 0.28 * baby);
    const breathAmp = (.014 + .005 * baby) * (1 + 0.75 * lay + 0.35 * sit);
    const breath = 1 + on * breathAmp * wave(it, (st.pose.breath || 3200) * (1 - 0.16 * baby), ph);
    const sx = 1 / Math.pow(sy, .6);
    const scanGx = (acc === "scribble" || acc === "readScan") ? 3.2 * on * wave(it, 2100, 0) : 0;
    const gx = v.gx + scanGx + on * .6 * wave(it, 4800, ph + .4), gy = v.gy + on * .4 * wave(it, 3600, ph + .2);
    const blinkLid = on ? blink(it + ph * 3700) : 0;
    const lid = v.lid + (1 - v.lid) * blinkLid;
    const heartBeat = (it % 1600) / 1600, hs = (1 - 0.18 * baby) * (1 + 0.12 * hugWave + on * (heartBeat < .15 ? Math.sin(heartBeat / .15 * Math.PI) * .08 : 0));

    const [fx, fy] = P.floor, p = st.parts, set = (n, m) => p[n].setAttribute("transform", m);
    set("stage", `translate(0 ${v.stage})`);
    const shadowScale = (1 - (lift + boogieBounce) / 210) * sx * rootAgeS * (1 - 0.06 * baby) * (1 + 0.65 * lay + 0.14 * sit) * (1 + gait * 0.06 * Math.abs(sinW) * Math.abs(sYaw));
    set("shadow", mat(shift, 0, 0, fx, fy, shadowScale, (1 - 0.12 * baby) * (1 + 0.28 * lay)));
    set("root", mat(shift, -(lift + boogieBounce), lean, fx, fy, sx * rootAgeS, sy * rootAgeS));

    // --- 1. SCULPTED HEAD & BEAN TORSO DYNAMIC MORPHING ---
    const hPath = headMorph(sYaw, cYaw);
    if (st.lastHPath !== hPath) {
      st.lastHPath = hPath;
      p.headFill.setAttribute("d", hPath);
      p.headOutline.setAttribute("d", hPath);
      p.headClipPath.setAttribute("d", hPath);
    }
    const tPath = torsoMorph(sYaw);
    if (st.lastTPath !== tPath) {
      st.lastTPath = tPath;
      p.torsoFill.setAttribute("d", tPath);
      p.torsoOutline.setAttribute("d", tPath);
      p.torsoClipPath.setAttribute("d", tPath);
    }

    // --- 2. 360° BIPEDAL LEGS + DIRECTIONAL FOOTWEAR ---
    const gear = st.gear || {};
    p.legPathL.setAttribute("d", legMorph(true, sYaw));
    p.legPathR.setAttribute("d", legMorph(false, sYaw));

    // Update 360° directional shoes whenever shoe kind or heading bucket changes
    const shoeDirKey = `${gear.shoes || ""}_${Math.abs(sYaw) < 0.16 ? 0 : (sYaw > 0 ? 1 : -1)}`;
    if (st.lastShoeKey !== shoeDirKey) {
      st.lastShoeKey = shoeDirKey;
      p.shoeL.innerHTML = renderShoeSvg(gear.shoes, true, sYaw);
      p.shoeR.innerHTML = renderShoeSvg(gear.shoes, false, sYaw);
    }

    const baseLegL_dx = 18.5 * (1 - cYaw);
    const baseLegR_dx = -18.5 * (1 - cYaw);

    const strideL_z = gait * 15.5 * sinW;
    const strideR_z = gait * (-15.5 * sinW);
    const liftLegL = gait * 10.5 * Math.max(0, cosW);
    const liftLegR = gait * 10.5 * Math.max(0, -cosW);

    const sitSplayFront = 52 * sit * (1 - lay) * cYaw;
    const sitExtendSide = -56 * sit * (1 - lay) * sYaw;
    const layLegPitch = 76 * spineX * lay;
    const loungeKick = acc === "loungeKick" ? on * 9 * wave(it, 1500, 0) : 0;
    const pitchLegL = gait * (-22 * sinW - 10 * Math.max(0, cosW)) * sYaw + gait * 4 * sinW * cYaw + sitSplayFront + sitExtendSide + layLegPitch + loungeKick;
    const pitchLegR = gait * (22 * sinW - 10 * Math.max(0, -cosW)) * sYaw + gait * (-4 * sinW) * cYaw - sitSplayFront + sitExtendSide + layLegPitch * 0.88 - loungeKick;

    const layLegsShift = -72 * spineX * lay;
    const legL_dx = baseLegL_dx * (1 - 0.65 * lay) + strideL_z * sYaw - 7.5 * sit * (1 - lay) * cYaw + 8 * sit * (1 - lay) * sYaw + layLegsShift + 12 * lay;
    const legR_dx = baseLegR_dx * (1 - 0.65 * lay) + strideR_z * sYaw + 7.5 * sit * (1 - lay) * cYaw + 8 * sit * (1 - lay) * sYaw + layLegsShift - 10 * lay;
    const sitLegDy = 7.5 * sit * (1 - lay) + (12.0 - 4.0 * baby) * lay;

    const legLiftAge = 0.72 + 0.28 * grow;
    set("legL", mat(legL_dx + legInward, hipDrop + sitLegDy - liftLegL * legLiftAge, pitchLegL, 111.5, 214, legSx, legSy * (1 - gait * 0.05 * Math.max(0, cosW))));
    set("legR", mat(legR_dx - legInward, hipDrop + sitLegDy - liftLegR * legLiftAge - 3.5 * lay, pitchLegR, 148.5, 214, legSx, legSy * (1 - gait * 0.05 * Math.max(0, -cosW))));

    const sitSole = gear.shoes ? 0 : Math.max(0.92 * sit * clamp01(cYaw + 0.2), 0.88 * lay);
    const soleVisL = gear.shoes ? 0 : Math.max(sitSole, gait * clamp01(Math.abs(cYaw) - 0.35) * clamp01((cYaw > 0 ? Math.max(0, cosW * 0.7 + sinW * 0.5) : Math.max(0, cosW * 0.7 - sinW * 0.5)) * 1.3));
    const soleVisR = gear.shoes ? 0 : Math.max(sitSole, gait * clamp01(Math.abs(cYaw) - 0.35) * clamp01((cYaw > 0 ? Math.max(0, -cosW * 0.7 - sinW * 0.5) : Math.max(0, -cosW * 0.7 + sinW * 0.5)) * 1.3));
    p.soleL.setAttribute("opacity", soleVisL.toFixed(2));
    p.soleR.setAttribute("opacity", soleVisR.toFixed(2));

    if (gait > 0.25) {
      p.puffs.setAttribute("opacity", (gait * 0.75).toFixed(2));
      const p0 = ((st.walkPhase || 0) % 1 + 1) % 1;
      const p1 = (((st.walkPhase || 0) + 0.5) % 1 + 1) % 1;
      const puffScale0 = p0 < 0.35 ? p0 / 0.35 : 0;
      const puffScale1 = p1 < 0.35 ? p1 / 0.35 : 0;
      p.puff0.setAttribute("cx", (130 - sYaw * (10 + puffScale0 * 16) - cYaw * 14).toFixed(1));
      p.puff0.setAttribute("cy", (243 - puffScale0 * 5).toFixed(1));
      p.puff0.setAttribute("r", (2.5 + puffScale0 * 3.5).toFixed(1));
      p.puff0.setAttribute("opacity", (Math.sin(puffScale0 * Math.PI) * 0.65).toFixed(2));

      p.puff1.setAttribute("cx", (130 - sYaw * (10 + puffScale1 * 16) + cYaw * 14).toFixed(1));
      p.puff1.setAttribute("cy", (243 - puffScale1 * 5).toFixed(1));
      p.puff1.setAttribute("r", (2.5 + puffScale1 * 3.5).toFixed(1));
      p.puff1.setAttribute("opacity", (Math.sin(puffScale1 * Math.PI) * 0.65).toFixed(2));
    } else {
      p.puffs.setAttribute("opacity", "0");
    }

    // --- 3. TORSO, NAP BLANKET, BELLY PATCH, HEART & LIVELY POM-POM TAIL ---
    const bodySquash = breath * (v.sy + shotValue(st, "sy", t)), bodySx = 1 / Math.pow(bodySquash, .6);
    const bSxFinal = bodySx * torsoSx, bSyFinal = bodySquash * torsoSy;
    set("body", mat(layBodyDx, torsoDrop, 0, P.body[0], P.body[1], bSxFinal, bSyFinal));
    if (st.pose.blanket && lay > 0.35) {
      p.napBlanket.setAttribute("display", "inline");
      set("napBlanket", mat(layBodyDx, torsoDrop, 0, P.body[0], P.body[1], bSxFinal, bSyFinal));
    } else {
      p.napBlanket.setAttribute("display", "none");
    }

    if (cYaw > -0.32 && !(st.pose.blanket && lay > 0.5)) {
      p.bellyGroup.setAttribute("display", "inline");
      const backSlide = cYaw < 0 ? -24 * cYaw * Math.sign(sYaw || 1) : 0;
      const bellyDx = 36.5 * sYaw + backSlide + gait * 1.4 * sinW * cYaw;
      const bellySx = Math.max(0.40, cYaw > 0 ? 0.40 + 0.60 * cYaw : 0.40 * (1 + cYaw / 0.32)) * (1 + 0.05 * baby);
      set("bellyGroup", mat(bellyDx, -2.5 * baby, 0, 130, 204, bellySx, 1 + 0.08 * baby));

      if (cYaw > 0.05 && lay < 0.35) {
        p.heart.setAttribute("display", "inline");
        set("heart", mat(0, 1.5 * baby, 0, P.heart[0], P.heart[1], hs * Math.max(0.08, cYaw), hs / (1 + 0.06 * baby)));
      } else {
        p.heart.setAttribute("display", "none");
      }
    } else {
      p.bellyGroup.setAttribute("display", "none");
    }

    if (cYaw < 0.55 || lay > 0.45) {
      p.tail.setAttribute("display", "inline");
      const tailDx = (1 - lay) * ((-34.5 * torsoSx) * sYaw + gait * 3.2 * sinW * cYaw) + lay * (layBodyDx - 44 * spineX);
      const tailDrop = torsoDrop + (227 - 213) * (1 - torsoSy) - 2 * lay;
      const idleWag = on * (2.2 + 1.0 * baby) * wave(it, 1850 - 350 * baby, ph + 0.35);
      const walkWag = gait * (5.5 + 2.0 * baby) * Math.sin(wTheta * 2);
      const tailAgeS = 1 - 0.10 * baby;
      const tailSquash = (0.86 + 0.14 * Math.max(0, -cYaw)) * tailAgeS;
      set("tail", mat(tailDx + idleWag * (1 - 0.5 * lay), tailDrop - Math.abs(walkWag) * 0.25, walkWag * 1.4, 130, 213, tailSquash, tailAgeS));
    } else {
      p.tail.setAttribute("display", "none");
    }

    // --- 4. ARMS + TORSO-CLIPPED NEGATIVE-SPACE SEPARATION HALO ---
    const shRadius = (39 - 15 * Math.abs(sYaw)) * (1 - 0.18 * lay) * (1 + 0.04 * baby);
    const shL_dx = (130 + layHeadDx - shRadius * cYaw) - P.shoulderL[0];
    const shR_dx = (130 + layHeadDx + shRadius * cYaw) - P.shoulderR[0];
    const shY_dy = neckDrop - 1.2 * baby - 5.5 * lay;

    const kinL = projectArm(+1, aLBase, eLBase, hasPropL, cYaw, sYaw, walkSwingZL, walkForeBendZL);
    const kinR = projectArm(-1, aRBase, eRBase, hasPropR, cYaw, sYaw, walkSwingZR, walkForeBendZR);

    const upLMat = mat(shL_dx, shY_dy, kinL.uDeg, P.shoulderL[0], P.shoulderL[1], armW, kinL.len1 * armS);
    const upRMat = mat(shR_dx, shY_dy, kinR.uDeg, P.shoulderR[0], P.shoulderR[1], armW, kinR.len1 * armS);
    set("upperL", upLMat);
    set("upperR", upRMat);

    const elL_rad = kinL.uDeg * Math.PI / 180;
    const elL_x = P.shoulderL[0] + shL_dx - 22 * kinL.len1 * armS * Math.sin(elL_rad);
    const elL_y = P.shoulderL[1] + shY_dy + 22 * kinL.len1 * armS * Math.cos(elL_rad);
    set("foreLWrap", `translate(${(elL_x - P.elbowL[0]).toFixed(2)} ${(elL_y - P.elbowL[1]).toFixed(2)})`);
    set("foreL", mat(0, 0, kinL.worldForeDeg, P.elbowL[0], P.elbowL[1], armW, kinL.len2 * armS));

    const elR_rad = kinR.uDeg * Math.PI / 180;
    const elR_x = P.shoulderR[0] + shR_dx - 22 * kinR.len1 * armS * Math.sin(elR_rad);
    const elR_y = P.shoulderR[1] + shY_dy + 22 * kinR.len1 * armS * Math.cos(elR_rad);
    set("foreRWrap", `translate(${(elR_x - P.elbowR[0]).toFixed(2)} ${(elR_y - P.elbowR[1]).toFixed(2)})`);
    set("foreR", mat(0, 0, kinR.worldForeDeg, P.elbowR[0], P.elbowR[1], armW, kinR.len2 * armS));

    set("armTorsoHalo", mat(-layBodyDx / bSxFinal, -torsoDrop / bSyFinal, 0, P.body[0], P.body[1], 1 / bSxFinal, 1 / bSyFinal));
    const haloL = (1 - lay) * clamp01((sYaw - 0.22) / 0.32);
    const haloR = (1 - lay) * clamp01((-sYaw - 0.22) / 0.32);
    p.haloArmL.setAttribute("opacity", haloL.toFixed(2));
    p.haloArmR.setAttribute("opacity", haloR.toFixed(2));
    if (haloL > 0.01) {
      set("haloArmL", upLMat);
      set("haloForeL", mat(0, 0, kinL.fDeg, P.elbowL[0], P.elbowL[1], 1, kinL.len2 / kinL.len1));
    }
    if (haloR > 0.01) {
      set("haloArmR", upRMat);
      set("haloForeR", mat(0, 0, kinR.fDeg, P.elbowR[0], P.elbowR[1], 1, kinR.len2 / kinR.len1));
    }

    // --- 5. HEAD, CROWN TUFTS, TWIN-DEPTH EARS & CALIBRATED 3D ORBITAL FACE ---
    set("head", mat(layHeadDx, neckDrop + v.sink + shotValue(st, "sink", t), headTilt, P.neck[0], P.neck[1], headAgeSx, headAgeSy));

    if (cYaw > -0.35) {
      p.tufts.setAttribute("display", "inline");
      const tuftAgeS = 1 - 0.15 * baby;
      const tuftDx = 4.5 * (cYaw - 1) + 9.5 * sYaw;
      const tuftSx = (0.72 + 0.28 * Math.max(0, cYaw)) * tuftAgeS;
      set("tufts", mat(tuftDx, 1.2 * Math.abs(sYaw), -sYaw * 8, 135.5, 41.6, tuftSx, tuftAgeS));
      const sproutLen = clamp01((grow - 0.10) / 0.52);
      if (sproutLen < 0.06) {
        p.tuft2.setAttribute("display", "none");
      } else {
        p.tuft2.setAttribute("display", "inline");
        p.tuft2.setAttribute("stroke-dashoffset", (1 - sproutLen).toFixed(2));
      }
    } else {
      p.tufts.setAttribute("display", "none");
    }

    const earL_x = 131 - 51.3 * cYaw - 6 * sYaw;
    const earR_x = 131 + 53.1 * cYaw + (sYaw > 0 ? 12 * sYaw : -6 * sYaw);
    const earR_xAdj = sYaw < 0 ? 131 + 53.1 * cYaw - 6 * sYaw : earR_x;
    const earL_xAdj = sYaw < 0 ? 131 - 51.3 * cYaw - 12 * (-sYaw) : earL_x;

    const nearThreshold = Math.abs(sYaw) > 0.42;
    const earL_z = nearThreshold && sYaw > 0 ? 0.5 : -0.5;
    const earR_z = nearThreshold && sYaw < 0 ? 0.5 : -0.5;
    const earAgeS = 1 - 0.05 * baby;
    const earBabyDy = 4.2 * baby;
    const earCompress = (0.85 + 0.15 * Math.abs(cYaw)) * earAgeS;
    set("earL", mat(earL_xAdj - 79.7, earBabyDy + (earL_z > 0 ? 3.5 * Math.abs(sYaw) : -1.5 * Math.abs(sYaw)), -earWiggle * cYaw - gait * 3 * cosW * sYaw, ...P.earL, earCompress, earAgeS));
    set("earR", mat(earR_xAdj - 184.1, earBabyDy + (earR_z > 0 ? 3.5 * Math.abs(sYaw) : -1.5 * Math.abs(sYaw)), earWiggle * cYaw + gait * 3 * cosW * sYaw, ...P.earR, earCompress, earAgeS));

    const headChildren = [
      { node: p.earL, z: earL_z },
      { node: p.earR, z: earR_z },
      { node: p.headShell, z: 0 },
      { node: p.hatGear, z: 0.7 }
    ].sort((a, b) => a.z - b.z).map(o => o.node);
    syncOrder(p.head, headChildren);

    const joy = clamp01((v.cheek - .6) / .1);
    sizePupils(p.pupilCircles, v.pup * pupBoost);
    const visEyes = [];
    const eyeProjs = [];

    for (let i = 0; i < 2; i++) {
      const e = EYES[i];
      const proj = projectEye3D(i, rad, sYaw, cYaw);
      if (proj.visible) {
        const inwardDx = (i === 0 ? 2.8 : -2.8) * baby * Math.max(0, cYaw);
        proj.dx += inwardDx;
        proj.dy = faceDrop;
        proj.sx *= eyeAgeS;
      }
      eyeProjs.push(proj);
      const eyeG = p[`eye${i}`];

      if (proj.visible) {
        eyeG.setAttribute("display", "inline");
        eyeG.setAttribute("transform", mat(proj.dx, faceDrop, 0, e.patch[0], e.patch[1], proj.sx, eyeAgeS));

        const closedArc = clamp01((lid - 0.74) / 0.16);
        p[`cheek${i}`].setAttribute("opacity", ((1 - joy) * (1 - closedArc)).toFixed(3));
        p[`happy${i}`].setAttribute("opacity", (joy * (1 - closedArc)).toFixed(3));
        p[`closed${i}`].setAttribute("opacity", closedArc.toFixed(3));
        p[`lid${i}`].setAttribute("transform", mat(0, 0, 0, e.patch[0], e.patch[1], 1, Math.max(.26, 1 - lid * 0.78)));
        const profileGazeBias = sYaw * 3.2;
        p[`pupils${i}`].setAttribute("transform", `translate(${(gx + profileGazeBias).toFixed(2)} ${gy.toFixed(2)})`);
        visEyes.push(i === 0 ? "L" : "R");
      } else {
        eyeG.setAttribute("display", "none");
      }
    }

    // Natural rosy baby cheeks on Cub (0) & Little panda (7) — rendered on white cheek fur UNDER eye patches
    const babyCheekAlpha = Math.max(0, 0.55 * (1 - grow * 1.42));
    if (babyCheekAlpha > 0.02 && gear.glasses !== "blush") {
      let bbSvg = "";
      for (let i = 0; i < 2; i++) {
        if (!eyeProjs[i].visible) continue;
        const cx = EYES[i].patch[0] + eyeProjs[i].dx + (i === 0 ? -11.5 : 11.5) * Math.max(0.35, cYaw);
        const cy = EYES[i].patch[1] + faceDrop + 25.5 * eyeAgeS;
        const rx = (9.8 * eyeProjs[i].sx).toFixed(1);
        bbSvg += `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx}" ry="5.4" fill="#FFA6BA" fill-opacity="${babyCheekAlpha.toFixed(2)}"/>`;
      }
      p.babyBlush.innerHTML = bbSvg;
    } else if (p.babyBlush.firstChild) {
      p.babyBlush.innerHTML = "";
    }

    // --- 5B. EXPANDED 6-SLOT FINCH WARDROBE PROJECTION ---
    // (A) Hat Slot (including 3D orbiting Cozy Headphones!)
    if (gear.hat === "headphones") {
      const cupLx = 131 - 78 * cYaw - 4 * sYaw;
      const cupRx = 131 + 78 * cYaw - 4 * sYaw;
      const cupW = 10 + 7 * Math.abs(sYaw);
      const bandSpan = Math.max(8, Math.abs(cupRx - cupLx) * 0.5);
      const midBandX = (cupLx + cupRx) * 0.5;
      const hpCy = (108 + faceDrop * 0.55).toFixed(1);
      const drawCup = cx => `<ellipse cx="${cx.toFixed(1)}" cy="${hpCy}" rx="${cupW.toFixed(1)}" ry="21" fill="#9FA8DA" ${S}/><ellipse cx="${cx.toFixed(1)}" cy="${hpCy}" rx="${(cupW * 0.55).toFixed(1)}" ry="12" fill="#D3CDEB"/>`;
      let hpSvg = `<path d="M${(midBandX - bandSpan).toFixed(1)} 98 C${(midBandX - bandSpan).toFixed(1)} 28 ${(midBandX + bandSpan).toFixed(1)} 28 ${(midBandX + bandSpan).toFixed(1)} 98" fill="none" stroke="${INK}" stroke-width="8.5" stroke-linecap="round"/>`;
      hpSvg += `<path d="M${(midBandX - bandSpan).toFixed(1)} 98 C${(midBandX - bandSpan).toFixed(1)} 28 ${(midBandX + bandSpan).toFixed(1)} 28 ${(midBandX + bandSpan).toFixed(1)} 98" fill="none" stroke="#D3CDEB" stroke-width="4" stroke-linecap="round"/>`;
      // Draw only the visible earcups (both in front/back, near cup in profile!)
      if (sYaw >= -0.55) hpSvg += drawCup(cupLx);
      if (sYaw <= 0.55) hpSvg += drawCup(cupRx);
      p.hatGear.innerHTML = hpSvg;
      p.hatGear.removeAttribute("transform");
    } else if (gear.hat) {
      const hatDx = 4 * sYaw;
      const hatFlip = (gear.hat === "santa" || gear.hat === "witch") && sYaw < -0.25 ? -1 : 1;
      const hatSx = (0.90 + 0.10 * Math.abs(cYaw)) * hatFlip;
      set("hatGear", mat(hatDx, 0, -gait * 2.2 * bounce2x * sYaw, 131, 44, hatSx, 1));
      const tip = p.hatGear.querySelector("[data-hat-tip]");
      if (tip) {
        const tipWobble = on * 3.5 * wave(it, 1900, ph) + gait * 8.5 * Math.sin(wTheta * 2 - 0.6);
        const pivot = gear.hat === "santa" ? [172, 36] : (gear.hat === "witch" ? [149, 6] : [131, 32]);
        tip.setAttribute("transform", mat(0, -gait * 1.5 * Math.abs(bounce2x), tipWobble, pivot[0], pivot[1], 1, 1));
      }
    }

    // (B) Eyewear & Face Slot (Specs, Shades, Heart Shades, Monocle, Sleep Mask, Rosy Blush)
    if (gear.glasses === "blush") {
      p.glassesGear.innerHTML = "";
      let blushSvg = "";
      for (let i = 0; i < 2; i++) {
        if (!eyeProjs[i].visible) continue;
        const cx = EYES[i].patch[0] + eyeProjs[i].dx + (i === 0 ? -11.5 : 11.5) * Math.max(0.35, cYaw);
        const cy = EYES[i].patch[1] + faceDrop + 25.5 * eyeAgeS;
        const rx = (10.2 * eyeProjs[i].sx).toFixed(1);
        blushSvg += `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx}" ry="5.6" fill="#FF9AA2" fill-opacity="0.68"/>`;
      }
      p.blushGear.innerHTML = blushSvg;
    } else if (gear.glasses === "roundSpecs" || gear.glasses === "starShades" || gear.glasses === "heartShades") {
      p.blushGear.innerHTML = "";
      const isShades = gear.glasses === "starShades";
      const isHearts = gear.glasses === "heartShades";
      const lensFill = isHearts
        ? `fill="#FF758F" fill-opacity="0.82"`
        : (isShades ? `fill="#2B2D42" fill-opacity="0.88"` : `fill="#FFFFFF" fill-opacity="0.18"`);
      const rimColor = isHearts ? "#C9184A" : (isShades ? INK : "#D49B35");
      const lenses = [];
      for (let i = 0; i < 2; i++) {
        if (!eyeProjs[i].visible) continue;
        const cx = EYES[i].patch[0] + eyeProjs[i].dx;
        const cy = EYES[i].patch[1] + faceDrop + 1;
        const rx = 24.5 * eyeProjs[i].sx;
        lenses.push({ i, cx, cy, rx });
      }
      let gSvg = "";
      if (lenses.length === 2) {
        const l0 = lenses[0], l1 = lenses[1];
        gSvg += `<path d="M${(l0.cx + l0.rx * 0.85).toFixed(1)} ${l0.cy - 2} Q${((l0.cx + l1.cx) / 2).toFixed(1)} ${l0.cy - 8} ${(l1.cx - l1.rx * 0.85).toFixed(1)} ${l1.cy - 2}" fill="none" stroke="${rimColor}" stroke-width="3.2" stroke-linecap="round"/>`;
      } else if (lenses.length === 1) {
        const l = lenses[0];
        const earSideX = sYaw > 0 ? l.cx - l.rx * 0.85 : l.cx + l.rx * 0.85;
        const templeEndX = sYaw > 0 ? 128 : 134;
        gSvg += `<line x1="${earSideX.toFixed(1)}" y1="${(l.cy - 3).toFixed(1)}" x2="${templeEndX}" y2="102" stroke="${rimColor}" stroke-width="3.2" stroke-linecap="round"/>`;
      }
      for (const l of lenses) {
        if (isHearts) {
          const sxH = (l.rx / 24.5).toFixed(2);
          gSvg += `<g transform="${mat(0, 0, 0, l.cx, l.cy, parseFloat(sxH), 1)}">
            <path d="M${l.cx} ${(l.cy + 19).toFixed(1)} C${(l.cx - 28).toFixed(1)} ${(l.cy + 4).toFixed(1)} ${(l.cx - 27).toFixed(1)} ${(l.cy - 18).toFixed(1)} ${(l.cx - 12).toFixed(1)} ${(l.cy - 18).toFixed(1)} C${(l.cx - 4).toFixed(1)} ${(l.cy - 18).toFixed(1)} ${l.cx} ${(l.cy - 10).toFixed(1)} ${l.cx} ${(l.cy - 10).toFixed(1)} C${l.cx} ${(l.cy - 10).toFixed(1)} ${(l.cx + 4).toFixed(1)} ${(l.cy - 18).toFixed(1)} ${(l.cx + 12).toFixed(1)} ${(l.cy - 18).toFixed(1)} C${(l.cx + 27).toFixed(1)} ${(l.cy - 18).toFixed(1)} ${(l.cx + 28).toFixed(1)} ${(l.cy + 4).toFixed(1)} ${l.cx} ${(l.cy + 19).toFixed(1)} Z" ${lensFill} stroke="${rimColor}" stroke-width="3.2" stroke-linejoin="round"/>
          </g>`;
        } else {
          gSvg += `<ellipse cx="${l.cx.toFixed(1)}" cy="${l.cy.toFixed(1)}" rx="${l.rx.toFixed(1)}" ry="23.5" ${lensFill} stroke="${rimColor}" stroke-width="3.4"/>`;
          if (isShades) {
            gSvg += `<path d="M${(l.cx - l.rx * 0.45).toFixed(1)} ${(l.cy - 10).toFixed(1)} L${(l.cx - l.rx * 0.1).toFixed(1)} ${(l.cy - 15).toFixed(1)}" stroke="#FFF" stroke-width="2.5" stroke-linecap="round" stroke-opacity="0.7"/>`;
          }
        }
      }
      p.glassesGear.innerHTML = gSvg;
    } else if (gear.glasses === "monocle") {
      p.blushGear.innerHTML = "";
      // Monocle sits on Happi's Right Eye (`eyeProjs[1]`, or near eye in profile)
      const targetIdx = eyeProjs[1].visible ? 1 : (eyeProjs[0].visible ? 0 : -1);
      if (targetIdx >= 0) {
        const cx = EYES[targetIdx].patch[0] + eyeProjs[targetIdx].dx;
        const cy = EYES[targetIdx].patch[1] + faceDrop + 1;
        const rx = 23.5 * eyeProjs[targetIdx].sx;
        const chainSide = cx + (targetIdx === 1 ? rx * 0.85 : -rx * 0.85);
        p.glassesGear.innerHTML = `
          <path d="M${chainSide.toFixed(1)} ${(cy + 8).toFixed(1)} Q${(chainSide + 4).toFixed(1)} ${(cy + 30).toFixed(1)} ${(chainSide - 6).toFixed(1)} ${(cy + 40).toFixed(1)}" fill="none" stroke="#E5A93B" stroke-width="2.4" stroke-dasharray="2.5 2.5" stroke-linecap="round"/>
          <ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="23.5" fill="#E2EEF8" fill-opacity="0.28" stroke="#E5A93B" stroke-width="3.6"/>`;
      } else {
        p.glassesGear.innerHTML = "";
      }
    } else if (gear.glasses === "sleepMask") {
      p.blushGear.innerHTML = "";
      const visibleLenses = eyeProjs.map((ep, idx) => ep.visible ? { cx: EYES[idx].patch[0] + ep.dx, cy: EYES[idx].patch[1] + faceDrop, rx: 25 * ep.sx } : null).filter(Boolean);
      let mSvg = `<path d="M56 ${(104 + faceDrop).toFixed(1)} Q131 ${(96 + faceDrop).toFixed(1)} 206 ${(104 + faceDrop).toFixed(1)}" fill="none" stroke="#9D8EC7" stroke-width="5.5" stroke-linecap="round"/>`;
      for (const l of visibleLenses) {
        mSvg += `<ellipse cx="${l.cx.toFixed(1)}" cy="${l.cy.toFixed(1)}" rx="${l.rx.toFixed(1)}" ry="21" fill="#D3CDEB" stroke="${INK}" stroke-width="3"/>`;
        mSvg += `<path d="M${(l.cx - l.rx * 0.48).toFixed(1)} ${l.cy.toFixed(1)} Q${l.cx.toFixed(1)} ${(l.cy + 8).toFixed(1)} ${(l.cx + l.rx * 0.48).toFixed(1)} ${l.cy.toFixed(1)}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
      }
      p.glassesGear.innerHTML = mSvg;
    } else {
      if (p.blushGear.firstChild) p.blushGear.innerHTML = "";
      if (p.glassesGear.firstChild) p.glassesGear.innerHTML = "";
    }

    // (C) Neck Slot
    if (gear.neck) {
      const collarW = (1 - 0.10 * Math.abs(sYaw)) * torsoSx;
      const neckGearDy = neckDrop - 2.2 * baby;
      const neckAgeSy = 1 - 0.14 * baby;
      set("neckCollar", mat(layHeadDx + sYaw * 2.5, neckGearDy, 0, 130, 164, collarW, neckAgeSy));
      if (cYaw > -0.18 && p.neckFront.firstChild) {
        p.neckFront.setAttribute("display", "inline");
        const neckFrontDx = layHeadDx + 24 * (1 + 0.04 * baby) * sYaw;
        const neckFrontSx = Math.max(0.46, 0.46 + 0.54 * Math.max(0, cYaw)) * (1 + 0.04 * baby);
        const scarfSway = on * 2.8 * wave(it, 2400, ph + 0.2) - gait * 9.5 * sinW * cYaw - gait * 6.5 * Math.abs(bounce2x) * sYaw;
        set("neckFront", mat(neckFrontDx, neckGearDy, scarfSway, 132, 165, neckFrontSx, neckAgeSy));
      } else {
        p.neckFront.setAttribute("display", "none");
      }
    }

    // (D) Outfit / Dress Slot
    if (gear.outfit) {
      const isDirectional = gear.outfit === "overalls" || gear.outfit === "tuxedo" || gear.outfit === "hoodie" || gear.outfit === "raincoat";
      const outDx = isDirectional ? 24 * sYaw : 12 * sYaw;
      const outDy = gear.outfit === "overalls" ? 3.2 * baby : 6.8 * baby;
      const outSx = gear.outfit === "overalls" ? Math.max(0.55, 0.55 + 0.45 * Math.abs(cYaw)) : 1.05;
      set("torsoOutfit", mat(outDx, outDy, 0, 130, 190, outSx, 1 - 0.06 * baby));
      if (p.skirtFlare.firstChild) {
        const skirtSwish = gait * 4.2 * sinW * cYaw + gait * 2.5 * bounce2x * sYaw + on * 1.1 * wave(it, 3100, ph);
        const skirtWidth = 1 - 0.08 * Math.abs(sYaw);
        set("skirtFlare", mat(sYaw * 2, 0, skirtSwish, 130, 204, skirtWidth, 1));
      }
    }

    // (E) Back Gear Slot (Backpack, Fairy Wings, Star Cape, Jetpack, Turtle Shell, Ukulele)
    if (gear.back) {
      if (cYaw > -0.35 && p.chestStraps.firstChild) {
        p.chestStraps.setAttribute("display", "inline");
        set("chestStraps", mat(20 * sYaw, 0, 0, 130, 184, Math.max(0.5, 0.5 + 0.5 * Math.max(0, cYaw)), 1));
      } else {
        p.chestStraps.setAttribute("display", "none");
      }

      p.backGear.setAttribute("display", "inline");
      const backDrop = torsoDrop + (227 - 185) * (1 - torsoSy);
      const backAgeSx = torsoSx * (1 - 0.08 * baby);
      const backAgeSy = 1 - 0.22 * baby;
      if (gear.back === "backpack" || gear.back === "shell" || gear.back === "guitar") {
        const packDx = layBodyDx + (gear.back === "shell" ? -33 : -31) * torsoSx * sYaw;
        const packSx = ((gear.back === "shell" ? 0.48 : 0.44) + (gear.back === "shell" ? 0.52 : 0.56) * Math.abs(cYaw)) * backAgeSx;
        const packBob = backDrop - gait * 2.4 * Math.abs(bounce2x);
        const packTilt = -gait * 3.5 * bounce2x * sYaw;
        set("backGear", mat(packDx, packBob, packTilt, 130, 185, packSx, backAgeSy));
      } else if (gear.back === "jetpack") {
        const jetDx = layBodyDx - 31 * torsoSx * sYaw;
        const jetSx = (0.45 + 0.55 * Math.abs(cYaw)) * backAgeSx;
        const jetBob = backDrop - gait * 2.6 * Math.abs(bounce2x);
        set("backGear", mat(jetDx, jetBob, -gait * 4 * sYaw, 130, 184, jetSx, backAgeSy));
        const flames = p.backGear.querySelector("[data-jet-flames]");
        if (flames) {
          const thrust = 0.75 + 0.45 * gait + on * 0.22 * wave(it, 180, ph);
          flames.setAttribute("transform", mat(0, 0, 0, 130, 208, 1, thrust));
        }
      } else if (gear.back === "wings") {
        const wingDx = layBodyDx - 24 * torsoSx * sYaw;
        const wingSx = (0.38 + 0.62 * Math.abs(cYaw)) * backAgeSx;
        const flap = on * 5 * wave(it, 1400, ph) + gait * 12 * Math.sin(wTheta * 2);
        set("backGear", mat(wingDx, backDrop - gait * 1.8 * Math.abs(bounce2x), 0, 130, 182, wingSx, backAgeSy));
        const wL = p.backGear.querySelector("[data-wingL]");
        const wR = p.backGear.querySelector("[data-wingR]");
        if (wL) wL.setAttribute("transform", mat(0, 0, flap, 122, 180, 1, 1));
        if (wR) wR.setAttribute("transform", mat(0, 0, -flap, 138, 180, 1, 1));
      } else if (gear.back === "cape") {
        const capeDx = layBodyDx - 22 * torsoSx * sYaw - gait * 6 * sYaw;
        const capeSx = (0.52 + 0.48 * Math.abs(cYaw)) * backAgeSx;
        const capeDrop = torsoDrop + (227 - 160) * (1 - torsoSy);
        const billow = -gait * 8 * sYaw - on * 2.5 * wave(it, 2100, ph) * sYaw + gait * 3.5 * sinW * cYaw;
        set("backGear", mat(capeDx, capeDrop, billow, 130, 160, capeSx, torsoSy));
      }
    } else {
      p.backGear.setAttribute("display", "none");
      p.chestStraps.setAttribute("display", "none");
    }

    if (cYaw > -0.12) {
      p.nose.setAttribute("display", "inline");
      const pAbs = Math.abs(sYaw);
      const noseAgeS = 1 - 0.22 * baby;
      const noseX = 131.75 * cYaw + 131 * (1 - cYaw) + (70.5 + 4.8 * pAbs) * sYaw + gx * 0.32 * Math.max(0, cYaw);
      const noseYOffset = faceDrop - 1.4 * baby + gy * 0.25 - 1.2 * pAbs;
      const noseTilt = -12 * sYaw * pAbs;
      const noseSx = Math.max(0.68, 0.68 + 0.32 * Math.max(0, cYaw)) * noseAgeS;
      set("nose", mat(noseX - 131.75, noseYOffset, noseTilt, 131.75, 123.75, noseSx, noseAgeS));
    } else {
      p.nose.setAttribute("display", "none");
    }

    if (cYaw > -0.08) {
      p.mouthWrap.setAttribute("display", "inline");
      const mouthAgeS = 1 - 0.18 * baby;
      const mouthCenterX = 131.75 + (70.5 + 5.0 * Math.abs(sYaw)) * sYaw;
      p.smile.setAttribute("d", mouth3DPath(sYaw, cYaw, gx));
      set("mouthWrap", mat(0, faceDrop - 2.4 * baby + gy * 0.25 + 1.2 * Math.abs(sYaw), 0, mouthCenterX, 133.5, mouthAgeS, mouthAgeS));

      const openX = 131.75 + (70.5 + 4.5 * Math.abs(sYaw)) * sYaw + gx * 0.32 * Math.max(0, cYaw);
      const openSx = Math.max(0.45, 0.45 + 0.55 * Math.max(0, cYaw));
      if (acc === "snooze") {
        p.smile.setAttribute("opacity", "0");
        p.mouth.setAttribute("opacity", "0");
        p.snooze.setAttribute("opacity", "1");
        const bubScale = 0.54 + 0.48 * (0.5 - 0.5 * wave(it, st.pose.breath || 5200, ph));
        set("snooze", mat(openX - 131.75, 0, 0, 131.75, 134.2, openSx, 1));
        set("snoozeBubble", mat(135.5, 132.5, 0, 0, 0, bubScale, bubScale));
      } else {
        p.snooze.setAttribute("opacity", "0");
        const effMouth = acc === "munch" ? v.mouth * (0.25 + 0.85 * munchBeat) : v.mouth;
        set("mouth", mat(openX - 131.75, 0, 0, 131.75, 134.5, openSx, Math.max(.01, effMouth)));
        p.mouth.setAttribute("opacity", effMouth > .06 ? 1 : 0);
        p.smile.setAttribute("opacity", effMouth > .06 ? 0 : 1);
      }
    } else {
      p.mouthWrap.setAttribute("display", "none");
    }

    const palm = s => clamp01((t - st.pose.hold * .5) / 250) * (st.pose[`palm${s}`] ? 1 : 0) * clamp01(cYaw + 0.35);
    p.padL.setAttribute("opacity", palm("L"));
    p.padR.setAttribute("opacity", palm("R"));
    const padAgeS = 1 - 0.08 * baby;
    p.padL.setAttribute("transform", mat(0, 0, 0, P.pawL[0], P.pawL[1] + 4, padAgeS / armW, padAgeS / (kinL.len2 * armS)));
    p.padR.setAttribute("transform", mat(0, 0, 0, P.pawR[0], P.pawR[1] + 4, padAgeS / armW, padAgeS / (kinR.len2 * armS)));

    // --- 6. DYNAMIC 360° + WALK LIMB Z-SORTING ---
    const armL_depth = sYaw * cYaw !== 0 ? sYaw + 0.15 * walkSwingZL * cYaw : sYaw;
    const armR_depth = -sYaw + 0.15 * walkSwingZR * cYaw;

    const zLegL = 0.18 * sYaw + 0.01 * strideL_z * cYaw - 0.70;
    const zLegR = -0.18 * sYaw + 0.01 * strideR_z * cYaw - 0.70;
    const zBackGear = cYaw < -0.15 ? 0.32 : -0.48;
    const zTail = cYaw < 0 ? (gear.back === "cape" || gear.back === "shell" ? 0.08 : 0.62) : (lay > 0.45 ? 0.09 : -0.45);
    const zBody = 0;
    const zBlanket = 0.06;
    const zNeck = cYaw < -0.35 && lay > 0.45 ? -0.18 : 0.48;
    const zHead = cYaw < -0.35 && lay > 0.45 ? -0.20 : 0.50;

    const zUpperL = sYaw < -0.25 ? -0.35 : (lay > 0.45 && cYaw > -0.25 ? 0.54 : 0.16 + 0.04 * armL_depth);
    const zUpperR = -sYaw < -0.25 ? -0.35 : (lay > 0.45 && cYaw > -0.25 ? 0.53 : 0.14 + 0.04 * armR_depth);

    const liftForeL = hasPropL || eLBase > 50 || aLBase < -10;
    const liftForeR = hasPropR || eRBase > 50 || aRBase < -10 || eRBase < -50;
    const zForeL = sYaw < -0.28 ? -0.34 : (liftForeL && cYaw > -0.35 ? 0.65 : 0.22 + 0.05 * armL_depth);
    const zForeR = -sYaw < -0.28 ? -0.34 : (hasPropL && hasPropR && cYaw > -0.25 ? 0.68 : (liftForeR && cYaw > -0.35 ? 0.64 : 0.20 + 0.05 * armR_depth));

    const sortedLayers = [
      { name: "legL", node: p.legL, z: lay > 0.45 ? 0.075 : zLegL },
      { name: "legR", node: p.legR, z: lay > 0.45 ? 0.085 : zLegR },
      { name: "back", node: p.backGear, z: zBackGear },
      { name: "body", node: p.body, z: zBody },
      { name: "blanket", node: p.napBlanket, z: zBlanket },
      { name: "tail", node: p.tail, z: zTail },
      { name: "upperR", node: p.upperR, z: zUpperR },
      { name: "upperL", node: p.upperL, z: zUpperL },
      { name: "neck", node: p.neckGear, z: zNeck },
      { name: "head", node: p.head, z: zHead },
      { name: "foreR", node: p.foreRWrap, z: zForeR },
      { name: "foreL", node: p.foreLWrap, z: zForeL },
    ].sort((a, b) => a.z - b.z);

    syncOrder(p.root, sortedLayers.map(item => item.node));
    st.lastZOrder = sortedLayers.filter(item => (item.name !== "back" || gear.back) && (item.name !== "neck" || gear.neck) && (item.name !== "blanket" || st.pose.blanket)).map(item => item.name);
    st.lastTrig = { yaw: ((yawDeg % 360) + 360) % 360, c: cYaw, s: sYaw, eyes: visEyes, gait };

    // --- 7. THOUGHT-CLOUD WEATHER PROP ---
    const clear = 1 - v.f, part = clamp01((clear - .6) / .35);
    p.sun.setAttribute("transform", `translate(${(240 + 30 * Math.cos((-10 + 80 * clear) * Math.PI / 180)).toFixed(2)} ${(44 - 30 * Math.sin((-10 + 80 * clear) * Math.PI / 180)).toFixed(2)})`);
    p.sun.setAttribute("opacity", clamp01(1.15 - v.f * 1.4).toFixed(3));
    p.rays.setAttribute("transform", `rotate(${(t / 40000 * 360 % 360).toFixed(2)})`);
    p.cloud.setAttribute("fill", mix("#e4eee0", "#a9bfa0", v.f));
    p.cloud.setAttribute("transform", `translate(${(1.5 * wave(it, 7000)).toFixed(2)} 0)`);
    [["c0", -12, 2, 229, 30], ["c1", 0, -7, 245, 22], ["c2", 12, 3, 260, 31]].forEach(([k, dx, dy, cx, cy]) => {
      p[k].setAttribute("transform", mat(dx * part, dy * part, 0, cx, cy, 1 - .3 * part, 1 - .3 * part));
      p[k].setAttribute("opacity", (1 - .6 * part).toFixed(3));
    });
    p.c3.setAttribute("opacity", (1 - part).toFixed(3));

    // --- 8. HELD PROPS ---
    const activePropL = st.walkPropOverride || st.pose.propL || "";
    const propGrow = st.walkPropOverride ? 1 : clamp01((t - st.pose.hold * .45) / 260);
    const placeProp = (g, paw, worldAngle, kindName, fLenY) => {
      if (!g.firstChild) return;
      const dirFlip = (kindName === "can" || kindName === "flag") && sYaw > 0.35 ? -1 : 1;
      const sc = (.92 + .08 * easeOut(propGrow)) * (1 - 0.12 * baby);
      const invSx = (1 / armW).toFixed(3), invSy = (1 / fLenY).toFixed(3);
      g.setAttribute("transform", `translate(${paw[0]} ${paw[1]}) scale(${invSx} ${invSy}) rotate(${-worldAngle}) scale(${(sc * dirFlip).toFixed(3)} ${sc.toFixed(3)})`);
      g.setAttribute("opacity", propGrow > 0 ? easeOut(propGrow) : 0);
      const sway = g.querySelector("[data-sway]");
      if (sway) {
        const walkPropBob = gait * 5 * Math.sin(wTheta * 2);
        sway.setAttribute("transform", `rotate(${propSway(sway.dataset.sway, it, t) + walkPropBob})`);
      }
    };
    placeProp(p.propL, P.pawL, lean + kinL.worldForeDeg, activePropL, kinL.len2 * armS);
    placeProp(p.propR, P.pawR, lean + kinR.worldForeDeg, st.pose.propR || "", kinR.len2 * armS);

    // --- 9. FOLLOWING MICROPET ON THE SAME CLOCK (Spring-trails -sin(yaw)!) ---
    if (st.petKind && p.micropet.firstChild) {
      p.micropet.setAttribute("display", "inline");
      // Trail behind Happi's heading (-sYaw), offset slightly to side when facing front/back so it's always visible!
      const trailDir = Math.abs(sYaw) > 0.25 ? -Math.sign(sYaw) : -1;
      const targetPetX = 130 + shift + (-54 * sYaw) + (trailDir * 52 * Math.abs(cYaw));
      const targetPetZ = -cYaw; // <0 behind Happi when facing front, >0 in front when Happi faces away
      if (st.petX === undefined) { st.petX = targetPetX; st.petZ = targetPetZ; }
      st.petX += (targetPetX - st.petX) * (on ? 0.085 : 1);
      st.petZ += (targetPetZ - st.petZ) * (on ? 0.085 : 1);

      const petFaceFlip = (130 + shift - st.petX) >= 0 ? 1 : -1;
      const isGroundPet = st.petKind === "sprout" || st.petKind === "shroom";
      const hopBob = isGroundPet
        ? -(gait * 6.5 * Math.abs(Math.sin(wTheta * 2 - 0.9)) + on * 1.4 * Math.abs(wave(it, 1400, ph + 0.4)))
        : (on * 4.2 * wave(it, 1850, ph + 0.25) - gait * 2.5 * Math.sin(wTheta * 2 - 0.6));
      const petTilt = gait * 5 * Math.sin(wTheta * 2 - 0.8) * petFaceFlip;

      p.micropet.setAttribute("transform", `translate(${st.petX.toFixed(2)} 244)`);
      const pBody = p.micropet.querySelector("[data-pet-body]");
      const pShad = p.micropet.querySelector("[data-pet-shadow]");
      if (pBody) pBody.setAttribute("transform", `translate(0 ${hopBob.toFixed(2)}) rotate(${petTilt.toFixed(1)}) scale(${petFaceFlip} 1)`);
      if (pShad) pShad.setAttribute("transform", `scale(${(1 + hopBob * 0.012).toFixed(2)} 1)`);
      const beeWings = p.micropet.querySelector("[data-pet-wings]");
      if (beeWings) beeWings.setAttribute("transform", mat(0, 0, 0, 0, -48, 1, 0.55 + 0.45 * wave(it, 110)));

      // Z-sort micropet behind or in front of Happi's root group (keeping ground above shadow and fxOverlay on top!)
      const stageOrder = st.petZ > 0.22
        ? [p.shadow, p.ground, p.puffs, p.root, p.micropet, p.fxOverlay]
        : [p.shadow, p.ground, p.puffs, p.micropet, p.root, p.fxOverlay];
      syncOrder(p.stage, stageOrder);
    } else {
      p.micropet.setAttribute("display", "none");
    }

    detail(st, t, it, on);
  }

  function propSway(kind, it, t) {
    switch (kind) {
      case "lantern": return 4 * wave(it, 2600) + 1.5 * wave(it, 1500, .3);
      case "frame": return 3 * wave(it, 3400, .1);
      case "lens": return 2.5 * wave(it, 2400, .4);
      case "can": return -24 * clamp01((t - 900) / 400) + 2 * wave(it, 2000);
      case "jar": return 2 * wave(it, 3000, .2);
      case "flag": return 2 * wave(it, 3600, .5);
      case "notebook": return 1.5 * wave(it, 2800, .2);
      case "pencil": return 9 * wave(it, 320, 0);
      case "teaMug": return 2 * wave(it, 2600, .1);
      case "book": return 1.6 * wave(it, 3000, .3);
      case "bambooShoot": return 4 * wave(it, 440, 0);
      default: return 0;
    }
  }

  function detail(st, t, it, on) {
    const q = s => st.el.querySelector(`[data-${s}]`);
    const bob = q("bob"); if (bob) bob.setAttribute("transform", `translate(${1.2 * wave(it, 2600)} ${-2 * (wave(it, 1900) + 1) / 2})`);
    const glow = q("glow"); if (glow) glow.setAttribute("transform", mat(0, 0, 0, 0, 25, 1 + on * .04 * wave(it, 3200), 1 + on * .04 * wave(it, 3200)));
    const flame = q("flame"); if (flame) flame.setAttribute("transform", mat(0, 0, 3 * wave(it, 700) * on, 0, 29, 1, 1 + on * .05 * wave(it, 1100)));
    const cloth = q("cloth"); if (cloth) cloth.setAttribute("transform", mat(0, 0, 4 * wave(it, 900) * on, 1, -44, 1 + .06 * wave(it, 1300, .3) * on, 1));
    const drops = q("drops");
    if (drops) [...drops.children].forEach((d, i) => {
      const p = ((it + seeded(i) * 700) % 700) / 700, pour = clamp01((t - 1200) / 200) * on;
      d.setAttribute("transform", `translate(${-2 * p} ${4 + 42 * p * p})`);
      d.setAttribute("opacity", pour * Math.sin(Math.PI * p));
    });
    const sprout = q("sprout");
    if (sprout) {
      const g = .7 + .3 * easeOut(clamp01((t - 1400) / 1800));
      sprout.setAttribute("transform", `translate(40 244) rotate(${on * 2.5 * wave(it, 3600, .2)}) scale(${g})`);
    }
    const steam = q("steam");
    if (steam) {
      steam.setAttribute("transform", `translate(${(1.2 * wave(it, 1800)).toFixed(2)} ${(-2.5 - 2.5 * wave(it, 1500, .25)).toFixed(2)})`);
      steam.setAttribute("opacity", (0.55 + 0.35 * wave(it, 1500)).toFixed(2));
    }
    const bolster = q("bolster");
    if (bolster && st.keys && st.keys.yaw) {
      const yRad = (flow(t, st.keys.yaw) + shotValue(st, "yaw", t)) * Math.PI / 180;
      const gVal = clamp01(flow(t, st.keys.grow));
      const rAge = 1 - 0.22 * (1 - gVal);
      const bX = 130 + 25 * Math.sin(yRad - 0.68) * rAge;
      bolster.setAttribute("transform", `translate(${bX.toFixed(1)} 240) scale(${(0.86 + 0.14 * gVal).toFixed(2)} 1)`);
    }
    const zzz = q("zzz");
    if (zzz) {
      const yRad = st.keys && st.keys.yaw ? (flow(t, st.keys.yaw) + shotValue(st, "yaw", t)) * Math.PI / 180 : 0;
      const gVal = st.keys && st.keys.grow ? clamp01(flow(t, st.keys.grow)) : 1;
      const rAge = 1 - 0.22 * (1 - gVal);
      const zBaseX = 130 + (25 * Math.sin(yRad - 0.68) + 28) * rAge;
      const zBaseY = 244 - 118 * rAge;
      zzz.setAttribute("transform", `translate(${zBaseX.toFixed(1)} ${zBaseY.toFixed(1)})`);
      [0, 1, 2].forEach(i => {
        const zn = q(`z${i}`);
        if (!zn) return;
        const p = ((it + i * 950) % 2850) / 2850;
        zn.setAttribute("transform", `translate(${(Math.sin(p * Math.PI * 2 + i) * 4.5).toFixed(1)} ${(-p * 24).toFixed(1)})`);
        zn.setAttribute("opacity", (on ? Math.sin(p * Math.PI) * 0.96 : 0.85).toFixed(2));
      });
    }
    const notesFx = q("notes-fx");
    if (notesFx) {
      [0, 1, 2].forEach(i => {
        const nn = q(`n${i}`);
        if (!nn) return;
        const p = ((it + i * 620) % 1860) / 1860;
        nn.setAttribute("transform", `translate(${(Math.sin(p * Math.PI * 2 + i) * 6).toFixed(1)} ${(-p * 24).toFixed(1)})`);
        nn.setAttribute("opacity", (on ? Math.sin(p * Math.PI) * 0.95 : 0.8).toFixed(2));
      });
    }
  }

  function syncPropsDOM(st) {
    for (const s of ["L", "R"]) {
      const g = st.parts[`prop${s}`];
      const want = (s === "L" && st.walkPropOverride) ? st.walkPropOverride : (st.pose[`prop${s}`] || "");
      if (g.dataset.kind !== want) {
        g.dataset.kind = want;
        g.innerHTML = want ? PROPS[want] : "";
      }
    }
  }

  function syncGearDOM(st) {
    const p = st.parts, g = st.gear || {};
    if (p.hatGear.dataset.kind !== (g.hat || "")) {
      p.hatGear.dataset.kind = g.hat || "";
      p.hatGear.innerHTML = (g.hat && WARDROBE.hat[g.hat]) || "";
    }
    if (p.neckGear.dataset.kind !== (g.neck || "")) {
      p.neckGear.dataset.kind = g.neck || "";
      const nArt = g.neck && WARDROBE.neck[g.neck];
      p.neckCollar.innerHTML = nArt ? nArt.collar : "";
      p.neckFront.innerHTML = nArt ? nArt.frontTail : "";
    }
    if (p.torsoOutfit.dataset.kind !== (g.outfit || "")) {
      p.torsoOutfit.dataset.kind = g.outfit || "";
      const oArt = g.outfit && WARDROBE.outfit[g.outfit];
      p.torsoOutfit.innerHTML = oArt ? oArt.bodice : "";
      p.skirtFlare.innerHTML = oArt ? oArt.skirt : "";
      p.sleeveL.innerHTML = oArt ? oArt.sleeveL : "";
      p.sleeveR.innerHTML = oArt ? oArt.sleeveR : "";
      p.foreSleeveL.innerHTML = oArt ? (oArt.foreSleeveL || "") : "";
      p.foreSleeveR.innerHTML = oArt ? (oArt.foreSleeveR || "") : "";
    }
    if (p.backGear.dataset.kind !== (g.back || "")) {
      p.backGear.dataset.kind = g.back || "";
      const bArt = g.back && WARDROBE.back[g.back];
      p.chestStraps.innerHTML = bArt ? bArt.straps : "";
      p.backGear.innerHTML = bArt ? bArt.pack : "";
    }
    // Force footwear directional refresh on next pose()
    st.lastShoeKey = null;
  }

  function set(el, name) {
    const p = POSES[name];
    if (!p) return console.warn(`Happi: unknown pose "${name}"`);
    const initYaw = parseFloat(el.dataset.yaw || "0") || 0;
    const initStageInfo = resolveStage(el.dataset.stage !== undefined ? el.dataset.stage : el.dataset.days);
    const st = el._happi || (el._happi = {
      el, parts: build(el), phase: seeded(uid, 3),
      cur: { ...NEUTRAL, yaw: initYaw, grow: initStageInfo.grow },
      stageId: initStageInfo.id,
      walkPhase: 0, walkSpeed: 1.0, walkPropOverride: "", walkTask: null, stageX: 0,
      petKind: el.dataset.pet || "",
      gear: {
        hat: el.dataset.hat || "",
        glasses: el.dataset.glasses || "",
        neck: el.dataset.neck || "",
        outfit: el.dataset.outfit || "",
        back: el.dataset.back || "",
        shoes: el.dataset.shoes || ""
      }
    });
    if (st.keys) for (const c of CHANNELS) st.cur[c] = flow(st.t, st.keys[c]);
    st.pose = p; st.keys = keysFor(st.cur, p); st.t = 0;
    st.holdUntil = p.hold >= 1000 ? p.hold + 200 : 0;
    syncPropsDOM(st);
    syncGearDOM(st);
    if (st.parts.micropet.dataset.kind !== (st.petKind || "")) {
      st.parts.micropet.dataset.kind = st.petKind || "";
      st.parts.micropet.innerHTML = (st.petKind && MICROPETS[st.petKind]) || "";
    }
    st.parts.ground.innerHTML = GROUND[p.ground] || "";
    st.parts.fxOverlay.innerHTML = FX_OVERLAY[p.fx] || "";
    el.dataset.pose = name;
    draw(st);
  }

  function draw(st) {
    if (reduced.matches) return pose(st, st.pose.hold + 4000, null);
    pose(st, st.t, st.idle || 0);
  }

  let last = 0;
  function tick(now) {
    const dt = Math.min(64, last ? now - last : 16); last = now;
    if (!document.hidden && !reduced.matches) {
      for (const st of live) {
        st.t += dt;
        st.idle = (st.idle || 0) + dt;
        const curGait = st.keys ? flow(st.t, st.keys.gait) : 0;
        if (curGait > 0.01) {
          st.walkPhase = (st.walkPhase || 0) + (dt / 820) * (st.walkSpeed || 1.0);
        }
        if (st.walkTask) {
          const tk = st.walkTask;
          const rem = tk.targetX - st.stageX;
          const stepPx = (dt * 0.115) * (st.walkSpeed || 1.0);
          if (Math.abs(rem) <= stepPx) {
            st.stageX = tk.targetX;
            st.walkTask = null;
            if (tk.moverEl) tk.moverEl.style.transform = `translate3d(${st.stageX.toFixed(1)}px, 0, 0)`;
            set(st.el, tk.arrivePose || "rest");
            nod(st.el);
            if (tk.onArrive) tk.onArrive(st.stageX);
          } else {
            st.stageX += Math.sign(rem) * stepPx;
            if (tk.moverEl) tk.moverEl.style.transform = `translate3d(${st.stageX.toFixed(1)}px, 0, 0)`;
          }
        }
        draw(st);
      }
    }
    if (window._onHappiFrame) window._onHappiFrame(dt);
    requestAnimationFrame(tick);
  }
  const seen = new IntersectionObserver(es => es.forEach(e => e.target._happi && (e.isIntersecting ? live.add(e.target._happi) : live.delete(e.target._happi))));

  function mount(el) { set(el, el.dataset.pose || "wave"); seen.observe(el); }
  function replay(el) {
    const st = el._happi; if (!st) return;
    const keepYaw = flow(st.t, st.keys.yaw);
    const keepF = flow(st.t, st.keys.f);
    const keepGrow = flow(st.t, st.keys.grow);
    st.cur = { ...NEUTRAL, yaw: keepYaw, f: keepF, grow: keepGrow };
    st.keys = null;
    set(el, el.dataset.pose);
  }
  reduced.addEventListener("change", () => document.querySelectorAll(".happi").forEach(el => el._happi && draw(el._happi)));

  function at(el, name, ms, yawDeg) {
    if (!el._happi || el.dataset.pose !== name) set(el, name);
    if (yawDeg !== undefined) el._happi.keys.yaw = [[0, yawDeg], [1, yawDeg]];
    el._happi.walkPhase = ms / 820;
    live.delete(el._happi);
    pose(el._happi, ms, ms);
  }

  function splice(st, channel, value, dur) {
    const from = flow(st.t, st.keys[channel]);
    if (dur <= 0) {
      st.keys[channel] = [[st.t, value], [st.t + 1, value]];
    } else {
      st.keys[channel] = [[st.t, from], [st.t + dur, value]];
    }
  }
  function nudge(el, channel, value, dur = 400) {
    const st = el._happi; if (!st) return;
    splice(st, channel, value, dur);
    if (reduced.matches) draw(st);
  }

  function spin(el, targetDeg, dur = 600) {
    const st = el._happi; if (!st) return;
    const from = flow(st.t, st.keys.yaw);
    const delta = ((targetDeg - from) % 360 + 540) % 360 - 180;
    const dest = dur === 0 ? targetDeg : from + delta;
    el.dataset.yaw = String(((targetDeg % 360) + 360) % 360);
    splice(st, "yaw", dest, dur);
    if (reduced.matches || dur === 0) draw(st);
  }

  function walkSpeed(el, mult = 1.0) {
    const st = el._happi; if (!st) return;
    st.walkSpeed = Math.max(0.25, Math.min(2.5, mult));
  }

  function walkProp(el, propName = "") {
    const st = el._happi; if (!st) return;
    st.walkPropOverride = propName || "";
    syncPropsDOM(st);
    draw(st);
  }

  function walkTo(el, targetX, opts = {}) {
    const st = el._happi; if (!st) return;
    const moverEl = opts.moverEl || el;
    const dx = targetX - (st.stageX || 0);
    if (Math.abs(dx) < 3) {
      if (opts.onArrive) opts.onArrive(st.stageX || 0);
      return;
    }
    const faceAngle = dx >= 0 ? 90 : 270;
    if (el.dataset.pose !== "walk") set(el, "walk");
    spin(el, faceAngle, 340);
    st.walkTask = { targetX, moverEl, arrivePose: opts.arrivePose || "rest", onArrive: opts.onArrive };
  }

  function tailStyle(el, style = "white") {
    const st = el._happi; if (!st) return;
    const isInk = style === "ink";
    el.dataset.tail = isInk ? "ink" : "white";
    st.parts.tailBall.setAttribute("fill", isInk ? PATCH : WHITE);
    st.parts.tailDetail.setAttribute("stroke", isInk ? "#525252" : "#DCE5D7");
  }

  function dye(el, palette = {}) {
    if (!el) return;
    if (palette.patch) el.style.setProperty("--happi-patch", palette.patch); else el.style.removeProperty("--happi-patch");
    if (palette.fur) el.style.setProperty("--happi-fur", palette.fur); else el.style.removeProperty("--happi-fur");
    if (palette.heart) el.style.setProperty("--happi-heart", palette.heart); else el.style.removeProperty("--happi-heart");
    if (palette.ink) el.style.setProperty("--happi-ink", palette.ink); else el.style.removeProperty("--happi-ink");
    if (el._happi) draw(el._happi);
  }

  function micropet(el, kind = "") {
    const st = el._happi; if (!st) return;
    st.petKind = kind || "";
    if (kind) el.dataset.pet = kind; else delete el.dataset.pet;
    st.parts.micropet.dataset.kind = st.petKind;
    st.parts.micropet.innerHTML = (kind && MICROPETS[kind]) || "";
    draw(st);
  }

  function boop(el) {
    const st = el._happi; if (!st) return;
    st.shots = st.shots || {};
    st.shots.sy = { t0: st.t, keys: [[0, 0], [110, -0.055], [280, 0.035], [560, 0]] };
    st.shots.sink = { t0: st.t, keys: [[0, 0], [110, 4], [280, -2.5], [560, 0]] };
    st.shots.head = { t0: st.t, keys: [[0, 0], [120, -6], [320, 4], [580, 0]] };
  }

  function equip(el, slot, item = "") {
    const st = el._happi; if (!st || !GEAR_SLOTS.includes(slot)) return;
    st.gear[slot] = item || "";
    if (item) el.dataset[slot] = item; else delete el.dataset[slot];
    syncGearDOM(st);
    stretch(el);
    draw(st);
  }

  function outfit(el, map = {}) {
    const st = el._happi; if (!st) return;
    for (const slot of GEAR_SLOTS) {
      const val = map[slot] || "";
      st.gear[slot] = val;
      if (val) el.dataset[slot] = val; else delete el.dataset[slot];
    }
    syncGearDOM(st);
    stretch(el);
    draw(st);
  }

  function weather(el, f, slow = false) { nudge(el, "f", f, slow ? 1600 : 600); }
  function look(el, gx, gy, dur = 400) {
    const st = el._happi; if (!st || st.t < (st.holdUntil || 0)) return;
    splice(st, "gx", gx, dur); splice(st, "gy", gy, dur);
  }
  function nod(el) {
    const st = el._happi; if (!st) return;
    st.shots = st.shots || {}; st.shots.head = { t0: st.t, keys: [[0, 0], [160, 5], [460, 0]] };
  }
  function stretch(el) {
    const st = el._happi; if (!st) return;
    st.shots = st.shots || {};
    st.shots.sy = { t0: st.t, keys: [[0, 0], [260, .025], [700, 0]] };
    st.shots.sink = { t0: st.t, keys: [[0, 0], [260, -3], [700, 0]] };
  }
  function stage(el, stageOrDays, dur = 520) {
    const st = el._happi; if (!st) return null;
    const info = resolveStage(stageOrDays);
    const prevGrow = flow(st.t, st.keys.grow);
    st.stageId = info.id;
    el.dataset.stage = info.id;
    splice(st, "grow", info.grow, dur);
    if (dur > 0 && Math.abs(info.grow - prevGrow) > 0.05) {
      st.shots = st.shots || {};
      const dir = info.grow > prevGrow ? 1 : -0.7;
      st.shots.sy = { t0: st.t, keys: [[0, 0], [180, -0.05 * dir], [360, 0.055 * dir], [640, 0]] };
      st.shots.sink = { t0: st.t, keys: [[0, 0], [180, 3 * dir], [360, -4 * dir], [640, 0]] };
    }
    if (reduced.matches || dur === 0) draw(st);
    return info;
  }
  window.Happi = { POSES, STAGES, resolveStage, WARDROBE, MICROPETS, set, stage, replay, mount, at, weather, look, nudge, nod, stretch, spin, tailStyle, walkSpeed, walkProp, walkTo, equip, outfit, dye, micropet, boop };
  const start = () => { document.querySelectorAll(".happi").forEach(mount); requestAnimationFrame(tick); };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
})();
