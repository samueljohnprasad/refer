/* happi-worlds.js — five more Adventure scenes for World.mount (Aurora Fjord, Cliff Coast, Starlight Dunes, Mushroom Glen, Cloud Harbor).
   The scene art is copied unchanged from happi_360_2_5d_studio_adventures-v8 (renderXWorld, 5 parallax planes, day / sunset / night);
   the adapter at the bottom captures each renderer's layers and hands them to happi-den.js as World art: ids namespaced per mount,
   sky padded upward, the front plane split into canopy (pinned to the top of the host) and floor (bottom), motes animated by the den's CSS.
   Load after happi-den.js. The den's own Bamboo Trail and Sakura Summit are not replaced. */
(() => {
  const { World } = window;
  if (!World || !World.add) return;

  function renderCelestialDefs(s, isNight, isSunset) {
    const glowCol = isNight ? "#DCE8FF" : (isSunset ? "#FF9E6D" : "#FFF3B0");
    return `
      <radialGradient id="orbCorona" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${s.sunCore}" stop-opacity="${isNight ? 0.42 : 0.55}"/>
        <stop offset="45%" stop-color="${glowCol}" stop-opacity="${isNight ? 0.16 : 0.24}"/>
        <stop offset="100%" stop-color="${glowCol}" stop-opacity="0"/>
      </radialGradient>`;
  }

  function renderCelestialOrb(cx, cy, s, isNight, isSunset, skyMaskCol) {
    const stars = (isNight || isSunset)
      ? [[52, 28, 1.0], [118, 44, 0.75], [196, 24, 1.1], [274, 38, 0.8], [348, 22, 1.05], [488, 34, 0.9], [528, 58, 0.75]]
          .map(([sx, sy, sc]) => `<path d="M${sx} ${(sy - 3.6 * sc).toFixed(1)} L${(sx + 0.9 * sc).toFixed(1)} ${(sy - 0.9 * sc).toFixed(1)} L${(sx + 3.6 * sc).toFixed(1)} ${sy} L${(sx + 0.9 * sc).toFixed(1)} ${(sy + 0.9 * sc).toFixed(1)} L${sx} ${(sy + 3.6 * sc).toFixed(1)} L${(sx - 0.9 * sc).toFixed(1)} ${(sy + 0.9 * sc).toFixed(1)} L${(sx - 3.6 * sc).toFixed(1)} ${sy} L${(sx - 0.9 * sc).toFixed(1)} ${(sy - 0.9 * sc).toFixed(1)} Z" fill="#FFFFFF" opacity="${isNight ? 0.86 : 0.38}"/>`)
          .join("")
      : "";
    const moonCutout = isNight
      ? `<circle cx="${cx + 6}" cy="${cy - 4}" r="13.5" fill="${skyMaskCol}"/>`
      : "";
    return `
      ${stars}
      <circle cx="${cx}" cy="${cy}" r="58" fill="url(#orbCorona)"/>
      <circle cx="${cx}" cy="${cy}" r="26" fill="${s.sun}" opacity="${isNight ? 0.24 : 0.34}"/>
      <circle cx="${cx}" cy="${cy}" r="${isNight ? 15 : 17.5}" fill="${s.sunCore}"/>
      ${moonCutout}`;
  }

  // =====================================================================
  // CRAFTED SCENE 4: LOFOTEN AURORA FJORD & NORDIC LODGE (5 PARALLAX PLANES)
  // =====================================================================
  function renderAuroraWorld(pal) {
    const s = pal.sky;
    const isNight = timeOfDay === "night";
    const isSunset = timeOfDay === "sunset";
    const skyTop = isNight ? "#081226" : (isSunset ? "#454B7A" : "#8CC4E4");
    const haloCol = isNight ? "#1E2D3D" : (isSunset ? "#DCE2EE" : "#E6F1F7");
    const shadCol = isNight ? "#22344A" : (isSunset ? "#9DA9C2" : "#9FBAD4");
    setVar("--happi-halo", haloCol);
    setVar("--happi-shadow", shadCol);
    studioTurntableRing.setAttribute("opacity", "0");

    pxDefs.innerHTML = `
      ${renderCelestialDefs(s, isNight, isSunset)}
      <linearGradient id="aurSkyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${skyTop}"/>
        <stop offset="56%" stop-color="${isNight ? "#14294A" : (isSunset ? "#B584A3" : "#C8E6F5")}"/>
        <stop offset="100%" stop-color="${isNight ? "#234663" : (isSunset ? "#F4CFC4" : "#F2FAFD")}"/>
      </linearGradient>
      <linearGradient id="aurCurtainA" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stop-color="#56CFE1" stop-opacity="${isNight ? 0.62 : (isSunset ? 0.34 : 0.24)}"/>
        <stop offset="45%" stop-color="#72EFDD" stop-opacity="${isNight ? 0.32 : 0.14}"/>
        <stop offset="100%" stop-color="#80FFDB" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="aurCurtainB" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stop-color="#9D4EDD" stop-opacity="${isNight ? 0.46 : 0.18}"/>
        <stop offset="55%" stop-color="#48BFE3" stop-opacity="${isNight ? 0.22 : 0.10}"/>
        <stop offset="100%" stop-color="#48BFE3" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="aurMist" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
        <stop offset="100%" stop-color="${isNight ? "#48CAE4" : "#FFFFFF"}" stop-opacity="${isNight ? 0.16 : 0.52}"/>
      </linearGradient>
      <linearGradient id="aurPathGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${isNight ? "#465870" : "#E1ECF5"}"/>
        <stop offset="100%" stop-color="${isNight ? "#354459" : "#C6D8E8"}"/>
      </linearGradient>`;

    const mtnSun = isNight ? "#355370" : (isSunset ? "#C9B8CC" : "#DCEBF5");
    const mtnShade = isNight ? "#1B3047" : (isSunset ? "#6E6E94" : "#7FA6C4");
    const mtnFar = isNight ? "#15263B" : (isSunset ? "#847DA1" : "#9DC0DA");

    pxSkyLayer.innerHTML = `
      <rect x="-120" y="0" width="800" height="256" fill="url(#aurSkyGrad)"/>
      <!-- Vertical-Fade Sinuous Aurora Borealis Curtains -->
      <g data-aurora-curtain>
        <path d="M-40 128 C55 88 145 138 245 102 C345 66 445 118 595 82 L595 14 C445 44 345 4 245 34 C145 64 55 18 -40 48 Z" fill="url(#aurCurtainA)"/>
        <path d="M10 108 C125 74 225 118 335 84 C435 52 515 92 610 68 L610 8 C515 28 435 0 335 24 C225 52 125 14 10 42 Z" fill="url(#aurCurtainB)"/>
      </g>
      ${renderCelestialOrb(446, s.sunY + 4, s, isNight, isSunset, skyTop)}
      <!-- Distant Fjord Range -->
      <path d="M-90 232 L-10 158 L68 196 L154 128 L238 194 L322 146 L418 192 L512 124 L630 232 Z" fill="${mtnFar}" opacity="0.72"/>
      <!-- Sculpted Dual-Facet Lofoten Peaks (Sunlit Left / Glacier-Shadow Right) -->
      <polygon points="-45,232 48,126 132,232" fill="${mtnShade}"/>
      <polygon points="-45,232 48,126 32,232" fill="${mtnSun}"/>
      <polygon points="104,232 198,112 286,232" fill="${mtnShade}"/>
      <polygon points="104,232 198,112 182,232" fill="${mtnSun}"/>
      <polygon points="318,232 412,122 508,232" fill="${mtnShade}"/>
      <polygon points="318,232 412,122 394,232" fill="${mtnSun}"/>
      <rect x="-120" y="172" width="800" height="64" fill="url(#aurMist)"/>`;

    const farTile = `
      <!-- Mirror Fjord Water & Shimmering Reflections -->
      <rect x="-1" y="210" width="562" height="42" fill="${isNight ? "#12273D" : (isSunset ? "#787B9C" : "#90BCD6")}"/>
      ${[38, 148, 258, 372, 474].map((rx, idx) =>
        `<line x1="${rx}" y1="${220 + (idx % 3) * 6}" x2="${rx + 56}" y2="${220 + (idx % 3) * 6}" stroke="${isNight ? "#72EFDD" : "#FFFFFF"}" stroke-opacity="${isNight ? 0.36 : 0.55}" stroke-width="1.5" stroke-linecap="round"/>`
      ).join("")}
      <path d="M-2 250 Q92 216 206 232 Q328 246 442 218 Q512 204 562 228 V256 H-2 Z" fill="${isNight ? "#263F57" : "#DCEBF5"}"/>`;
    pxFarLayer.innerHTML = tileFn(farTile);

    // Scalloped Organic Snow-Laden Nordic Spruce (Zero flat triangles!)
    const nordicSpruce = (tx, sc = 1) => `
      <g transform="translate(${tx} 250) scale(${sc})">
        <ellipse cx="0" cy="1" rx="18" ry="4" fill="#000000" opacity="0.12"/>
        <rect x="-4" y="-14" width="8" height="14" rx="1.5" fill="#594036"/>
        <path d="M0 -46 C-12 -32 -22 -20 -27 -12 Q-14 -7 0 -10 Q14 -7 27 -12 C22 -20 12 -32 0 -46 Z" fill="${isNight ? "#1E3F40" : "#3B6B63"}"/>
        <path d="M0 -66 C-10 -52 -18 -40 -23 -32 Q-11 -27 0 -30 Q11 -27 23 -32 C18 -40 10 -52 0 -66 Z" fill="${isNight ? "#264F4F" : "#4A7F75"}"/>
        <path d="M0 -86 C-8 -72 -14 -60 -18 -52 Q-9 -48 0 -50 Q9 -48 18 -52 C14 -60 8 -72 0 -86 Z" fill="${isNight ? "#306160" : "#5B9489"}"/>
        <!-- Pillowy Snow Caps -->
        <path d="M0 -86 C-6 -76 -11 -66 -15 -58 Q-7 -55 0 -58 Q7 -55 15 -58 C11 -66 6 -76 0 -86 Z" fill="#F6FBFE"/>
        <path d="M-15 -42 C-18 -37 -20 -34 -22 -32 Q-12 -29 -3 -32 Q-9 -36 -15 -42 Z M15 -42 C18 -37 20 -34 22 -32 Q12 -29 3 -32 Q9 -36 15 -42 Z" fill="#F0F8FD" opacity="0.92"/>
      </g>`;

    const midTile = `
      ${nordicSpruce(64, 1.06)}
      ${nordicSpruce(128, 0.84)}
      ${nordicSpruce(520, 0.90)}

      <!-- Wrought-Iron Shepherd's Crook Fjord Lantern (Flanked Left) -->
      <g transform="translate(178 250)">
        <rect x="-2" y="-48" width="4" height="48" rx="1.5" fill="#374352"/>
        <path d="M0 -46 C0 -56 14 -56 14 -45" fill="none" stroke="#374352" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="14" cy="-38" r="14" fill="#FFE28A" opacity="${isNight ? 0.55 : 0.26}"/>
        <path d="M10 -44 H18 L16.5 -33 H11.5 Z" fill="#FFF3B0" stroke="#374352" stroke-width="1.3"/>
      </g>

      <!-- Crafted Scandinavian Rorbuer Timber Lodge on Pilings (Flanked Right at x=444) -->
      <g transform="translate(444 250)">
        <ellipse cx="0" cy="2" rx="46" ry="5" fill="#FFE28A" opacity="${isNight ? 0.24 : 0.08}"/>
        <!-- Timber Deck & Pilings -->
        <rect x="-38" y="-6" width="76" height="4" rx="1.5" fill="#6E5041"/>
        <rect x="-32" y="-2" width="5" height="5" fill="#543C30"/><rect x="0" y="-2" width="5" height="5" fill="#543C30"/><rect x="27" y="-2" width="5" height="5" fill="#543C30"/>
        <!-- Cedar-Red Plank Walls & White Corner Trim -->
        <rect x="-34" y="-42" width="68" height="36" rx="2" fill="${isNight ? "#8F3638" : "#C4453E"}"/>
        <rect x="-34" y="-42" width="4" height="36" fill="#F2F7FA" opacity="0.88"/>
        <rect x="30" y="-42" width="4" height="36" fill="#F2F7FA" opacity="0.88"/>
        <!-- Stone Chimney & Curling Smoke -->
        <rect x="15" y="-64" width="9" height="24" rx="1.5" fill="#696E78"/>
        <path d="M19.5 -68 C16 -75 23 -81 19 -88 M22 -67 C26 -73 20 -79 24 -84" fill="none" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="1.8" stroke-linecap="round"/>
        <!-- Steep Nordic Gable Roof & Overhanging Snow Blanket -->
        <polygon points="-43,-39 0,-68 43,-39" fill="#2F3645"/>
        <path d="M-44 -39 L0 -69 L44 -39 C38 -35 28 -37 22 -41 L0 -57 L-22 -41 C-28 -37 -38 -35 -44 -39 Z" fill="#F6FBFE"/>
        <!-- Glowing Mullioned Windows & Timber Door -->
        <rect x="-24" y="-30" width="16" height="15" rx="2" fill="#FFE48F" stroke="#F2F7FA" stroke-width="1.8"/>
        <line x1="-16" y1="-30" x2="-16" y2="-15" stroke="#5C3A32" stroke-width="1.2"/>
        <line x1="-24" y1="-22.5" x2="-8" y2="-22.5" stroke="#5C3A32" stroke-width="1.2"/>
        <rect x="11" y="-30" width="14" height="15" rx="2" fill="#FFE48F" stroke="#F2F7FA" stroke-width="1.8"/>
        <line x1="18" y1="-30" x2="18" y2="-15" stroke="#5C3A32" stroke-width="1.2"/>
        <rect x="-3" y="-27" width="10" height="21" rx="2" fill="#5C3D31" stroke="#F2F7FA" stroke-width="1.4"/>
        <circle cx="4.5" cy="-16" r="1.1" fill="#FFD166"/>
      </g>`;
    pxMidLayer.innerHTML = tileFn(midTile);

    const groundTile = `
      <rect x="-1" y="246" width="562" height="98" fill="${isNight ? "#25384D" : "#EAF3FA"}"/>
      <rect x="-1" y="263" width="562" height="45" fill="url(#aurPathGrad)"/>
      <line x1="-1" y1="263" x2="561" y2="263" stroke="${isNight ? "#5D7591" : "#FFFFFF"}" stroke-width="3.2"/>
      <line x1="-1" y1="308" x2="561" y2="308" stroke="${isNight ? "#5D7591" : "#FFFFFF"}" stroke-width="3.2"/>
      ${[[54, 285, 24, 6.2], [154, 289, 20, 5.5], [254, 283, 25, 6.4], [358, 288, 21, 5.8], [462, 284, 24, 6.2]].map(([sx, sy, rx, ry]) => `
        <ellipse cx="${sx}" cy="${sy + 1.8}" rx="${rx}" ry="${ry}" fill="#000000" opacity="0.10"/>
        <ellipse cx="${sx}" cy="${sy}" rx="${rx}" ry="${ry}" fill="${isNight ? "#586E87" : "#B5C9DC"}"/>
        <ellipse cx="${sx - 3}" cy="${sy - 1.2}" rx="${(rx * 0.58).toFixed(1)}" ry="${(ry * 0.45).toFixed(1)}" fill="#FFFFFF" opacity="0.38"/>
      `).join("")}`;
    pxGroundLayer.innerHTML = tileFn(groundTile);

    const frontTile = `
      <g opacity="0.92">
        <path d="M-10 0 Q24 18 54 22 Q28 6 12 0 Z" fill="${isNight ? "#1B3637" : "#3B6B63"}"/>
        <path d="M570 0 Q536 18 506 22 Q532 6 548 0 Z" fill="${isNight ? "#1B3637" : "#3B6B63"}"/>
        <ellipse cx="46" cy="342" rx="58" ry="13" fill="${isNight ? "#324963" : "#FFFFFF"}"/>
        <ellipse cx="514" cy="342" rx="58" ry="13" fill="${isNight ? "#324963" : "#FFFFFF"}"/>
      </g>`;
    pxFrontLayer.innerHTML = tileFn(frontTile);

    pxParticlesLayer.innerHTML = "";
    pxBackMotesLayer.innerHTML = particles.map((_, i) =>
      `<circle data-part="${i}" cx="0" cy="0" r="${i % 2 ? 2.4 : 1.7}" fill="#FFFFFF" opacity="0.88"/>`
    ).join("");
  }

  // =====================================================================
  // CRAFTED SCENE 5: AMALFI SUNLIT COAST & VIETRI TERRACE (5 PARALLAX PLANES)
  // =====================================================================
  function renderCoastalWorld(pal) {
    const s = pal.sky;
    const isNight = timeOfDay === "night";
    const isSunset = timeOfDay === "sunset";
    const skyTop = isNight ? "#101F3B" : (isSunset ? "#D96B59" : "#62BFE8");
    const haloCol = isNight ? "#1F314D" : (isSunset ? "#F7DEC9" : "#E5F6F8");
    const shadCol = isNight ? "#333146" : (isSunset ? "#C4A893" : "#C7B69E");
    setVar("--happi-halo", haloCol);
    setVar("--happi-shadow", shadCol);
    studioTurntableRing.setAttribute("opacity", "0");

    pxDefs.innerHTML = `
      ${renderCelestialDefs(s, isNight, isSunset)}
      <linearGradient id="coastSkyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${skyTop}"/>
        <stop offset="56%" stop-color="${isNight ? "#203A63" : (isSunset ? "#F4A261" : "#B5E7F7")}"/>
        <stop offset="100%" stop-color="${isNight ? "#325380" : (isSunset ? "#FDE5BA" : "#F4FCFE")}"/>
      </linearGradient>
      <linearGradient id="coastSeaGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${isNight ? "#122E4D" : (isSunset ? "#2E6A80" : "#1B8CB0")}"/>
        <stop offset="52%" stop-color="${isNight ? "#1B4168" : (isSunset ? "#498999" : "#2DB7C4")}"/>
        <stop offset="100%" stop-color="${isNight ? "#25537D" : (isSunset ? "#72AEB5" : "#78DCE3")}"/>
      </linearGradient>
      <linearGradient id="coastPathGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${isNight ? "#5C5968" : "#FCF6EC"}"/>
        <stop offset="100%" stop-color="${isNight ? "#474452" : "#EADAC3"}"/>
      </linearGradient>`;

    pxSkyLayer.innerHTML = `
      <rect x="-120" y="0" width="800" height="252" fill="url(#coastSkyGrad)"/>
      ${renderCelestialOrb(422, s.sunY + 4, s, isNight, isSunset, skyTop)}
      <!-- Soft Mediterranean Horizon Cumulus Clouds -->
      <path d="M236 184 Q256 170 278 179 Q302 164 328 178 Q348 171 364 184 Z" fill="#FFFFFF" opacity="${isNight ? 0.14 : 0.68}"/>
      <!-- Sculpted Amalfi Limestone Promontory, Cypresses, Positano Villas & Tapered Lighthouse -->
      <path d="M-20 208 C22 168 78 158 138 172 C172 180 198 194 218 208 Z" fill="${isNight ? "#263B57" : (isSunset ? "#9E7876" : "#89B396")}"/>
      <path d="M58 166 C98 162 138 172 178 192 L128 208 L48 208 Z" fill="#000000" opacity="0.08"/>
      <!-- Slender Italian Cypresses -->
      <path d="M62 172 C59 156 61 144 64 138 C67 144 69 156 66 172 Z M76 174 C74 161 75 151 77.5 146 C80 151 81 161 79 174 Z" fill="${isNight ? "#1A3336" : "#3E6E58"}"/>
      <!-- Terraced Pastel Cliff Villas -->
      <g transform="translate(96 172)">
        <rect x="-12" y="-11" width="16" height="11" rx="1" fill="${isNight ? "#8E7A8A" : "#FCEADE"}"/>
        <polygon points="-13,-11 -4,-17 5,-11" fill="#D96B52"/>
        <rect x="6" y="-8" width="14" height="8" rx="1" fill="${isNight ? "#7E8299" : "#FFE5EC"}"/>
        <polygon points="5,-8 13,-13 21,-8" fill="#E07A5F"/>
      </g>
      <!-- Architectural Coastal Lighthouse -->
      <g transform="translate(148 178)">
        ${isNight || isSunset ? `<polygon points="0,-42 -105,-68 -105,-20" fill="#FFF3B0" opacity="${isNight ? 0.30 : 0.18}"/><polygon points="0,-42 105,-68 105,-20" fill="#FFF3B0" opacity="${isNight ? 0.30 : 0.18}"/>` : ""}
        <rect x="-9.5" y="-4" width="19" height="6" rx="1.5" fill="${isNight ? "#6D7A8F" : "#E6E1D6"}"/>
        <path d="M-7.5 -4 L-5 -36 H5 L7.5 -4 Z" fill="#FFFFFF"/>
        <path d="M-6.8 -13 L-6.1 -22 H6.1 L6.8 -13 Z M-5.5 -28 L-5 -36 H5 L5.5 -28 Z" fill="#DF5645"/>
        <rect x="-7" y="-38.5" width="14" height="3" rx="1" fill="#3B4252"/>
        <rect x="-5" y="-45" width="10" height="6.5" rx="1" fill="#FFF3B0"/>
        <path d="M-6.8 -45 Q0 -53 6.8 -45 Z" fill="#DF5645"/>
      </g>`;

    const sailboat = (sx, sy, sc = 1) => `
      <g data-sailboat transform="translate(${sx} ${sy}) scale(${sc})">
        <path d="M0 0 L0 -22 C7 -16 11 -8 12 -2 Z" fill="#FFFFFF" opacity="0.95"/>
        <path d="M-1.5 -2 L-10 -3 C-8 -10 -5 -15 -1.5 -19 Z" fill="#FFF0E3" opacity="0.9"/>
        <path d="M-11 0 H13 L10 4.2 H-8.5 Z" fill="#C85640"/>
        <line x1="-9" y1="6.2" x2="9" y2="6.2" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="1.3" stroke-linecap="round"/>
      </g>`;

    const farTile = `
      <rect x="-1" y="202" width="562" height="50" fill="url(#coastSeaGrad)"/>
      <path d="M-1 244 Q70 240 140 244 T280 244 T420 244 T561 244" fill="none" stroke="#FFFFFF" stroke-opacity="${isNight ? 0.25 : 0.65}" stroke-width="2"/>
      ${[32, 134, 246, 352, 462].map((wx, idx) =>
        `<line x1="${wx}" y1="${214 + (idx % 3) * 8}" x2="${wx + 40}" y2="${214 + (idx % 3) * 8}" stroke="#FFFFFF" stroke-opacity="${isNight ? 0.30 : 0.58}" stroke-width="1.5" stroke-linecap="round"/>`
      ).join("")}
      ${sailboat(226, 214, 0.95)}
      ${sailboat(386, 209, 0.72)}`;
    pxFarLayer.innerHTML = tileFn(farTile);

    const vietriUrnTree = (tx, flip = 1) => `
      <g transform="translate(${tx} 250) scale(${flip} 1)">
        <ellipse cx="0" cy="2" rx="20" ry="4" fill="#000000" opacity="0.12"/>
        <!-- Hand-Painted Vietri Majolica Urn -->
        <path d="M-14 -24 H14 C16 -14 13 -4 10 0 H-10 C-13 -4 -16 -14 -14 -24 Z" fill="#DE7B58"/>
        <path d="M2 -24 H14 C16 -14 13 -4 10 0 H2 Z" fill="#000000" opacity="0.09"/>
        <path d="M-14.2 -16 H14.2" stroke="#FFFDF9" stroke-width="3.4"/>
        <path d="M-14.2 -16 H14.2" stroke="#2B6CB0" stroke-width="1.8" stroke-dasharray="3.5 3.5"/>
        <rect x="-16.5" y="-28" width="33" height="5" rx="2.5" fill="#E88E6D"/>
        <!-- Gnarled Citrus Trunk & Layered Olive-Sage Canopy -->
        <path d="M-3 -28 C-4 -39 -1 -46 -6 -55 L0 -56 C3 -46 2 -38 4 -28 Z" fill="#78533D"/>
        <circle cx="-15" cy="-60" r="16" fill="${isNight ? "#2B5949" : "#4E8F5E"}"/>
        <circle cx="15" cy="-58" r="15" fill="${isNight ? "#2B5949" : "#4E8F5E"}"/>
        <circle cx="0" cy="-72" r="19" fill="${isNight ? "#366E5B" : "#62A872"}"/>
        <circle cx="-6" cy="-75" r="13" fill="${isNight ? "#43806B" : "#77BE86"}"/>
        <!-- Shaded Amalfi Lemons & Cascading Magenta Bougainvillea -->
        <g><ellipse cx="-12" cy="-58" rx="4" ry="2.8" transform="rotate(-18 -12 -58)" fill="#FFD166"/><circle cx="-10" cy="-59" r="1" fill="#FFF8D6"/></g>
        <g><ellipse cx="11" cy="-62" rx="4" ry="2.8" transform="rotate(15 11 -62)" fill="#FFD166"/><circle cx="10" cy="-63" r="1" fill="#FFF8D6"/></g>
        <g><ellipse cx="1" cy="-73" rx="4" ry="2.8" fill="#FFD166"/></g>
        <circle cx="-16" cy="-26" r="5.5" fill="#E65C8A"/><circle cx="-11" cy="-23" r="4.5" fill="#FF85A9"/><circle cx="-18" cy="-20" r="4" fill="#F26B97"/>
      </g>`;

    const midTile = `
      <!-- Arched Travertine Cliffside Colonnade Balustrade -->
      <g>
        <rect x="-1" y="219" width="562" height="5.5" fill="${isNight ? "#8E9BB0" : "#FFFDF9"}"/>
        <line x1="-1" y1="224.5" x2="561" y2="224.5" stroke="${isNight ? "#626E82" : "#DFD5C5"}" stroke-width="1.4"/>
        <rect x="-1" y="244" width="562" height="6" fill="${isNight ? "#78859B" : "#EFE7DA"}"/>
        ${[20, 56, 92, 128, 164, 200, 236, 272, 308, 344, 380, 416, 452, 488, 524].map(bx => `
          <path d="M${bx - 3.5} 225 H${bx + 3.5} C${bx + 1.8} 231 ${bx + 4.5} 237 ${bx + 3.5} 244 H${bx - 3.5} C${bx - 4.5} 237 ${bx - 1.8} 231 ${bx - 3.5} 225 Z" fill="${isNight ? "#7F8CA1" : "#FAF5EC"}"/>
        `).join("")}
      </g>
      ${vietriUrnTree(78, 1)}
      ${vietriUrnTree(476, -1)}`;
    pxMidLayer.innerHTML = tileFn(midTile);

    const groundTile = `
      <rect x="-1" y="246" width="562" height="98" fill="${isNight ? "#2F4744" : "#8EC088"}"/>
      <rect x="-1" y="261" width="562" height="47" fill="url(#coastPathGrad)"/>
      <line x1="-1" y1="261" x2="561" y2="261" stroke="${isNight ? "#746F82" : "#DFCCB4"}" stroke-width="2.8"/>
      <line x1="-1" y1="308" x2="561" y2="308" stroke="${isNight ? "#746F82" : "#DFCCB4"}" stroke-width="2.8"/>
      ${[48, 142, 236, 330, 424, 518].map((tx, idx) => `
        <polygon points="${tx},275 ${tx + 15},284.5 ${tx},294 ${tx - 15},284.5" fill="${idx % 2 ? "#E59F71" : "#5FA8D3"}" opacity="${isNight ? 0.35 : 0.52}"/>
        <polygon points="${tx},278.5 ${tx + 8},284.5 ${tx},290.5 ${tx - 8},284.5" fill="#FFFDF9" opacity="${isNight ? 0.20 : 0.55}"/>
      `).join("")}`;
    pxGroundLayer.innerHTML = tileFn(groundTile);

    // Organic Overhanging Bougainvillea & Olive Boughs (Zero clipped flat circles!)
    const frontTile = `
      <g opacity="0.94">
        <path d="M-10 4 Q28 16 68 8" fill="none" stroke="#6E4E3A" stroke-width="3" stroke-linecap="round"/>
        <path d="M6 0 C14 16 32 18 42 6 C30 2 18 0 6 0 Z" fill="#4E8F5E"/>
        <path d="M36 0 C44 14 60 15 70 4 C58 0 46 0 36 0 Z" fill="#62A872"/>
        <path d="M18 10 C12 20 24 26 30 16 C36 24 46 18 40 9 Z" fill="#E65C8A"/>
        <circle cx="28" cy="14" r="2" fill="#FFF3B0"/>

        <path d="M570 4 Q532 16 492 8" fill="none" stroke="#6E4E3A" stroke-width="3" stroke-linecap="round"/>
        <path d="M554 0 C546 16 528 18 518 6 C530 2 542 0 554 0 Z" fill="#4E8F5E"/>
        <path d="M524 0 C516 14 500 15 490 4 C502 0 514 0 524 0 Z" fill="#62A872"/>
        <path d="M542 10 C548 20 536 26 530 16 C524 24 514 18 520 9 Z" fill="#E65C8A"/>
        <circle cx="532" cy="14" r="2" fill="#FFF3B0"/>
      </g>`;
    pxFrontLayer.innerHTML = tileFn(frontTile);

    pxParticlesLayer.innerHTML = "";
    pxBackMotesLayer.innerHTML = particles.map((_, i) =>
      `<circle data-part="${i}" cx="0" cy="0" r="${i % 2 ? 2.1 : 1.5}" fill="${i % 3 === 0 ? "#FFD166" : "#FFFFFF"}" opacity="0.78"/>`
    ).join("");
  }

  // =====================================================================
  // CRAFTED SCENE 6: ERG CHEBBI DUNES & MOROCCAN OASIS (5 PARALLAX PLANES)
  // =====================================================================
  function renderDesertWorld(pal) {
    const s = pal.sky;
    const isNight = timeOfDay === "night";
    const isSunset = timeOfDay === "sunset";
    const skyTop = isNight ? "#14102E" : (isSunset ? "#8E4370" : "#78BCE0");
    const haloCol = isNight ? "#2A2344" : (isSunset ? "#F4D1B8" : "#FBF0D9");
    const shadCol = isNight ? "#3A2C4F" : (isSunset ? "#B88568" : "#C49E6C");
    setVar("--happi-halo", haloCol);
    setVar("--happi-shadow", shadCol);
    studioTurntableRing.setAttribute("opacity", "0");

    pxDefs.innerHTML = `
      ${renderCelestialDefs(s, isNight, isSunset)}
      <linearGradient id="desSkyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${skyTop}"/>
        <stop offset="56%" stop-color="${isNight ? "#2B2257" : (isSunset ? "#E57C63" : "#F5DDA4")}"/>
        <stop offset="100%" stop-color="${isNight ? "#48376E" : (isSunset ? "#FCD59C" : "#FFF6DC")}"/>
      </linearGradient>
      <linearGradient id="oasisWater" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="${isNight ? "#1E4E68" : "#2EC4B6"}"/>
        <stop offset="55%" stop-color="${isNight ? "#2B6A85" : "#64DFDF"}"/>
        <stop offset="100%" stop-color="${isNight ? "#1B4359" : "#26A69A"}"/>
      </linearGradient>
      <linearGradient id="desPathGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${isNight ? "#614F66" : "#F6E3BF"}"/>
        <stop offset="100%" stop-color="${isNight ? "#4A3B50" : "#E2C28E"}"/>
      </linearGradient>`;

    const duneSun = isNight ? "#4E3D6E" : (isSunset ? "#EB9E72" : "#F2CE8D");
    const duneShade = isNight ? "#372A52" : (isSunset ? "#C46D61" : "#DDA86A");

    pxSkyLayer.innerHTML = `
      <rect x="-120" y="0" width="800" height="256" fill="url(#desSkyGrad)"/>
      ${renderCelestialOrb(428, s.sunY + 4, s, isNight, isSunset, skyTop)}
      <!-- Distant Sandstone Mesa & Dual-Facet Pyramids -->
      <path d="M24 240 L42 196 H96 L114 240 Z" fill="${isNight ? "#2F244A" : (isSunset ? "#B56A63" : "#DEC098")}" opacity="0.72"/>
      <polygon points="154,240 208,158 262,240" fill="${duneSun}"/>
      <polygon points="208,158 262,240 222,240" fill="${duneShade}"/>
      <polygon points="236,240 276,180 316,240" fill="${duneSun}" opacity="0.82"/>
      <polygon points="276,180 316,240 286,240" fill="${duneShade}" opacity="0.82"/>`;

    const farTile = `
      <!-- Wind-Carved S-Crest Erg Sand Dunes -->
      <path d="M-2 252 V214 Q95 184 210 212 T435 196 Q505 188 562 208 V252 Z" fill="${duneSun}"/>
      <path d="M210 212 Q155 228 118 252 H325 Q270 226 210 212 Z M435 196 Q478 218 518 252 H562 V208 Q505 188 435 196 Z" fill="${duneShade}" opacity="0.78"/>
      <!-- Nestled Turquoise Oasis Lagoon & Reeds (Flanked Left at x=122) -->
      <ellipse cx="122" cy="242" rx="68" ry="8.5" fill="${duneShade}"/>
      <ellipse cx="122" cy="243" rx="62" ry="7" fill="url(#oasisWater)"/>
      <line x1="94" y1="242" x2="138" y2="242" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="1.3" stroke-linecap="round"/>
      <line x1="112" y1="245.5" x2="152" y2="245.5" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="1.1" stroke-linecap="round"/>`;
    pxFarLayer.innerHTML = tileFn(farTile);

    const curvedPalm = (tx, sc = 1, leanDir = 1) => `
      <g transform="translate(${tx} 250) scale(${leanDir * sc} ${sc})">
        <ellipse cx="0" cy="1" rx="14" ry="3.5" fill="#000000" opacity="0.12"/>
        <!-- Curved Segmented Date-Palm Trunk -->
        <path d="M-4.5 0 C-7 -30 -2 -60 8 -88 L13.5 -86 C4.5 -58 0 -30 4 0 Z" fill="#8C5B42"/>
        <path d="M-4.2 -16 H2.2 M-4.2 -32 H2.2 M-2.2 -48 H4.2 M1.5 -64 H7.5 M5.5 -78 H11" stroke="#6E4430" stroke-width="1.5" stroke-linecap="round"/>
        <!-- Ripe Golden Date Clusters -->
        <circle cx="8" cy="-83" r="3" fill="#E9A94C"/><circle cx="13" cy="-82" r="3" fill="#D99238"/>
        <!-- Feathery Arched Pinnate Fronds -->
        <path d="M11 -87 C-8 -102 -28 -96 -40 -78 C-24 -84 -6 -88 11 -87 Z" fill="${isNight ? "#2B5E53" : "#569A68"}"/>
        <path d="M11 -87 C-14 -88 -30 -74 -36 -56 C-22 -68 -6 -80 11 -87 Z" fill="${isNight ? "#224B42" : "#448054"}"/>
        <path d="M11 -87 C-2 -108 14 -116 26 -104 C18 -98 14 -92 11 -87 Z" fill="${isNight ? "#367063" : "#6EB37E"}"/>
        <path d="M11 -87 C28 -102 46 -92 54 -74 C38 -82 24 -86 11 -87 Z" fill="${isNight ? "#2B5E53" : "#569A68"}"/>
        <path d="M11 -87 C28 -84 42 -68 44 -52 C32 -66 20 -78 11 -87 Z" fill="${isNight ? "#224B42" : "#448054"}"/>
      </g>`;

    const midTile = `
      ${curvedPalm(66, 1.02, 1)}
      ${curvedPalm(158, 0.84, -1)}

      <!-- Hand-Thrown Terracotta Amphorae -->
      <g transform="translate(394 250)">
        <ellipse cx="0" cy="-10" rx="8" ry="11" fill="#C96E52"/>
        <rect x="-3.5" y="-24" width="7" height="5" rx="1.5" fill="#C96E52"/>
        <path d="M-8 -12 H8" stroke="#F4DFBA" stroke-width="1.8"/>
        <ellipse cx="12" cy="-7" rx="6" ry="8" fill="#DE8765"/>
      </g>

      <!-- Ornate Moroccan Keyhole Horseshoe Riad Pavilion & Pierced Brass Lantern (Flanked Right at x=456) -->
      <g transform="translate(456 250)">
        <ellipse cx="0" cy="2" rx="42" ry="4.5" fill="#000000" opacity="0.12"/>
        <rect x="-36" y="-62" width="72" height="62" rx="3" fill="${isNight ? "#6E526E" : "#E5AE7E"}"/>
        <!-- Crenellated Merlons & Turquoise Zellige Spandrel Trim -->
        ${[-34, -20, -6, 8, 22].map(mx => `<rect x="${mx}" y="-68" width="9" height="7" rx="1.5" fill="${isNight ? "#6E526E" : "#E5AE7E"}"/>`).join("")}
        <rect x="-31" y="-56" width="62" height="4" rx="1.5" fill="${isNight ? "#388E9C" : "#2EC4B6"}"/>
        <!-- Moroccan Horseshoe Keyhole Cutout -->
        <path d="M-18 0 V-22 C-24 -28 -23 -45 0 -49 C23 -45 24 -28 18 -22 V0 Z" fill="${isNight ? "#241C47" : (isSunset ? "#C97562" : "#F5DDA4")}"/>
        <path d="M-18 0 V-22 C-24 -28 -23 -45 0 -49 C23 -45 24 -28 18 -22 V0" fill="none" stroke="#FFF6DC" stroke-width="1.8" opacity="0.75"/>
        <!-- Hanging Pierced-Brass Moroccan Star Lantern -->
        <line x1="0" y1="-49" x2="0" y2="-36" stroke="#8C5B42" stroke-width="1.6"/>
        <circle cx="0" cy="-30" r="16" fill="#FFE28A" opacity="${isNight ? 0.62 : 0.32}"/>
        <polygon points="0,-38 5.5,-30 0,-21 -5.5,-30" fill="#FFD166" stroke="#9C6639" stroke-width="1.2"/>
        <circle cx="0" cy="-30" r="2.2" fill="#FFFFFF"/>
      </g>`;
    pxMidLayer.innerHTML = tileFn(midTile);

    const groundTile = `
      <rect x="-1" y="246" width="562" height="98" fill="${isNight ? "#382B4D" : "#E6BF7E"}"/>
      <rect x="-1" y="262" width="562" height="46" fill="url(#desPathGrad)"/>
      <path d="M-1 262 Q140 259 280 262 T561 262" fill="none" stroke="${isNight ? "#7A6280" : "#D1A66C"}" stroke-width="2.6"/>
      <path d="M-1 308 Q140 311 280 308 T561 308" fill="none" stroke="${isNight ? "#7A6280" : "#D1A66C"}" stroke-width="2.6"/>
      ${[[58, 285], [174, 288], [290, 283], [406, 287], [514, 284]].map(([sx, sy]) => `
        <rect x="${sx - 18}" y="${sy - 4.5}" width="36" height="9" rx="4" fill="${isNight ? "#765F7A" : "#D9B077"}" opacity="0.68"/>
        <line x1="${sx - 12}" y1="${sy - 2.5}" x2="${sx + 10}" y2="${sy - 2.5}" stroke="#FFF8E6" stroke-opacity="0.35" stroke-width="1.2" stroke-linecap="round"/>
      `).join("")}`;
    pxGroundLayer.innerHTML = tileFn(groundTile);

    const frontTile = `
      <g opacity="0.9">
        <!-- Desert Agave Succulents in Lower Corners -->
        <g transform="translate(36 342)" fill="${isNight ? "#244D47" : "#4E8C6F"}">
          <path d="M0 0 C-8 -18 -22 -24 -30 -18 C-18 -12 -10 -4 0 0 Z"/>
          <path d="M0 0 C-4 -24 0 -34 6 -28 C6 -16 4 -6 0 0 Z"/>
          <path d="M0 0 C10 -18 24 -22 30 -14 C18 -10 8 -4 0 0 Z"/>
        </g>
        <g transform="translate(524 342)" fill="${isNight ? "#244D47" : "#4E8C6F"}">
          <path d="M0 0 C-8 -18 -22 -24 -30 -18 C-18 -12 -10 -4 0 0 Z"/>
          <path d="M0 0 C-4 -24 0 -34 6 -28 C6 -16 4 -6 0 0 Z"/>
          <path d="M0 0 C10 -18 24 -22 30 -14 C18 -10 8 -4 0 0 Z"/>
        </g>
      </g>`;
    pxFrontLayer.innerHTML = tileFn(frontTile);

    pxParticlesLayer.innerHTML = "";
    pxBackMotesLayer.innerHTML = particles.map((_, i) =>
      `<polygon data-part="${i}" points="0,-3 1.2,-1.2 3,0 1.2,1.2 0,3 -1.2,1.2 -3,0 -1.2,-1.2" fill="#FFE48F" opacity="0.84"/>`
    ).join("");
  }

  // =====================================================================
  // CRAFTED SCENE 7: ENCHANTED BIOLUMINESCENT MUSHROOM GLEN (5 PARALLAX PLANES)
  // =====================================================================
  function renderMeadowWorld(pal) {
    const s = pal.sky;
    const isNight = timeOfDay === "night";
    const isSunset = timeOfDay === "sunset";
    const skyTop = isNight ? "#0D2026" : (isSunset ? "#736287" : "#AEE0C2");
    const haloCol = isNight ? "#1E3338" : (isSunset ? "#EAE0CE" : "#E4F2DF");
    const shadCol = isNight ? "#1D2E2B" : (isSunset ? "#ACA08E" : "#9DB090");
    setVar("--happi-halo", haloCol);
    setVar("--happi-shadow", shadCol);
    studioTurntableRing.setAttribute("opacity", "0");

    pxDefs.innerHTML = `
      ${renderCelestialDefs(s, isNight, isSunset)}
      <linearGradient id="medSkyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${skyTop}"/>
        <stop offset="56%" stop-color="${isNight ? "#193840" : (isSunset ? "#DA9E84" : "#D9F2DA")}"/>
        <stop offset="100%" stop-color="${isNight ? "#284F52" : (isSunset ? "#F8E0B4" : "#F5FCEE")}"/>
      </linearGradient>
      <linearGradient id="capRedGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${isNight ? "#D65C6A" : "#EE6C5D"}"/>
        <stop offset="100%" stop-color="${isNight ? "#963646" : "#C4453E"}"/>
      </linearGradient>
      <linearGradient id="capLavGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${isNight ? "#9882C9" : "#B09EE0"}"/>
        <stop offset="100%" stop-color="${isNight ? "#655296" : "#806EB3"}"/>
      </linearGradient>
      <linearGradient id="medPathGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${isNight ? "#4E4B45" : "#EDE2CC"}"/>
        <stop offset="100%" stop-color="${isNight ? "#3B3833" : "#D4C1A1"}"/>
      </linearGradient>`;

    pxSkyLayer.innerHTML = `
      <rect x="-120" y="0" width="800" height="256" fill="url(#medSkyGrad)"/>
      ${renderCelestialOrb(426, s.sunY + 4, s, isNight, isSunset, skyTop)}
      <!-- Volumetric Cathedral Sunbeams / Moon-Rays -->
      <polygon points="105,-10 185,-10 285,252 165,252" fill="#FFFDF0" opacity="${isNight ? 0.08 : 0.26}"/>
      <polygon points="325,-10 390,-10 475,252 380,252" fill="#FFFDF0" opacity="${isNight ? 0.06 : 0.20}"/>`;

    // Full-Height Ancient Forest Cathedral Trunks (Extending y=-15..256 — Zero Chopped Tops!)
    const farTile = `
      ${[[48, 18], [186, 14], [352, 20], [492, 15]].map(([tx, tw]) => `
        <g opacity="0.46" fill="${isNight ? "#163032" : "#7FB088"}">
          <path d="M${tx - 4} 252 Q${tx} 140 ${tx} -15 H${tx + tw} Q${tx + tw} 140 ${tx + tw + 5} 252 Z"/>
          <path d="M${tx + 2} 52 Q${tx - 24} 26 ${tx - 42} 18 L${tx - 38} 12 Q${tx - 18} 20 ${tx + 3} 42 Z"/>
          <path d="M${tx + tw - 2} 68 Q${tx + tw + 24} 42 ${tx + tw + 44} 34 L${tx + tw + 40} 28 Q${tx + tw + 18} 36 ${tx + tw - 3} 58 Z"/>
        </g>
      `).join("")}
      <path d="M-2 252 Q96 204 214 228 Q336 246 446 208 Q512 196 562 224 V258 H-2 Z" fill="${isNight ? "#224542" : "#96C795"}"/>`;
    pxFarLayer.innerHTML = tileFn(farTile);

    const botanicalMushroom = (tx, gradId, sc = 1, lean = 1) => `
      <g transform="translate(${tx} 250) scale(${sc})">
        <ellipse cx="0" cy="2" rx="28" ry="5" fill="${isNight ? "#80FFDB" : "#000000"}" opacity="${isNight ? 0.20 : 0.11}"/>
        <!-- Curved Organic Stem -->
        <path d="M-10 0 C-11 -22 ${-5 * lean} -44 ${-2 * lean} -58 H${8 * lean} C${11 * lean} -44 12 -22 10 0 Z" fill="#FFF9ED"/>
        <path d="M0 0 C1 -22 ${4 * lean} -44 ${6 * lean} -58 H${8 * lean} C${11 * lean} -44 12 -22 10 0 Z" fill="#E6DAC6" opacity="0.65"/>
        <!-- Ribbed Creamy Gills Under Cap -->
        <ellipse cx="${3 * lean}" cy="-53" rx="37" ry="8.5" fill="#F2E4CE"/>
        ${[-24, -14, -4, 6, 16, 26].map(gx => `<line x1="${3 * lean}" y1="-56" x2="${3 * lean + gx}" y2="-47" stroke="#D4C0A3" stroke-width="1.2"/>`).join("")}
        <!-- Glossy Gradient-Shaded Cap & Organic Cream Spots -->
        <path d="M${-36 + 3 * lean} -53 C${-38 + 3 * lean} -92 ${38 + 3 * lean} -92 ${36 + 3 * lean} -53 Q${3 * lean} -46 ${-36 + 3 * lean} -53 Z" fill="url(#${gradId})"/>
        <ellipse cx="${-15 + 3 * lean}" cy="-68" rx="5.5" ry="4" transform="rotate(-18 ${-15 + 3 * lean} -68)" fill="#FFFDF9" opacity="0.9"/>
        <ellipse cx="${4 + 3 * lean}" cy="-76" rx="6.5" ry="4.5" fill="#FFFDF9" opacity="0.9"/>
        <ellipse cx="${20 + 3 * lean}" cy="-65" rx="5" ry="3.6" transform="rotate(18 ${20 + 3 * lean} -65)" fill="#FFFDF9" opacity="0.9"/>
        <!-- Baby Bioluminescent Mycena Companion -->
        <path d="M20 0 Q22 -12 25 -20" fill="none" stroke="#FFF9ED" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M16 -19 C16 -29 34 -29 34 -19 Z" fill="${isNight ? "#80FFDB" : "#FFD166"}"/>
      </g>`;

    const midTile = `
      ${botanicalMushroom(84, "capRedGrad", 1.02, 1)}
      ${botanicalMushroom(474, "capLavGrad", 0.90, -1)}

      <!-- Mossy Stone Kodama Lantern Shrine & Fern Cluster (Flanked Left-Mid at x=168) -->
      <g transform="translate(168 250)">
        <ellipse cx="0" cy="-2" rx="18" ry="6" fill="${isNight ? "#2B4D46" : "#6D9E69"}"/>
        <rect x="-8" y="-22" width="16" height="16" rx="3" fill="#8C9990"/>
        <circle cx="0" cy="-14" r="14" fill="#80FFDB" opacity="${isNight ? 0.52 : 0.24}"/>
        <circle cx="0" cy="-14" r="4.2" fill="#D8FFF3"/>
        <path d="M-14 -21 Q0 -33 14 -21 Z" fill="#6E8275"/>
        <path d="M-9 -25 Q-2 -29 5 -26" fill="none" stroke="#85B86E" stroke-width="2.5" stroke-linecap="round"/>
      </g>`;
    pxMidLayer.innerHTML = tileFn(midTile);

    const groundTile = `
      <rect x="-1" y="246" width="562" height="98" fill="${isNight ? "#1F3831" : "#78AB70"}"/>
      <rect x="-1" y="263" width="562" height="45" fill="url(#medPathGrad)"/>
      <line x1="-1" y1="263" x2="561" y2="263" stroke="${isNight ? "#36574C" : "#62945B"}" stroke-width="2.6"/>
      <line x1="-1" y1="308" x2="561" y2="308" stroke="${isNight ? "#36574C" : "#62945B"}" stroke-width="2.6"/>
      <!-- Rounded Cobblestones & Lily-of-the-Valley Bell Flowers -->
      ${[[62, 285, 22, 6], [168, 289, 19, 5.4], [274, 283, 24, 6.2], [382, 288, 20, 5.6], [486, 284, 22, 6]].map(([sx, sy, rx, ry]) =>
        `<ellipse cx="${sx}" cy="${sy}" rx="${rx}" ry="${ry}" fill="${isNight ? "#5D5A52" : "#C9B799"}" opacity="0.62"/>`
      ).join("")}
      ${[44, 196, 398, 522].map(fx => `
        <g transform="translate(${fx} 261)">
          <path d="M0 0 Q-3 -10 4 -15" fill="none" stroke="#53854F" stroke-width="1.8" stroke-linecap="round"/>
          <circle cx="4" cy="-14" r="2.5" fill="#FFFFFF"/><circle cx="1" cy="-10" r="2.2" fill="#FFFFFF"/>
        </g>
      `).join("")}`;
    pxGroundLayer.innerHTML = tileFn(groundTile);

    const frontTile = `
      <g opacity="0.92">
        <path d="M-8 0 C18 22 48 26 76 10 C48 2 22 0 -8 0 Z" fill="${isNight ? "#1A3832" : "#4A7F52"}"/>
        <path d="M568 0 C542 22 512 26 484 10 C512 2 538 0 568 0 Z" fill="${isNight ? "#1A3832" : "#4A7F52"}"/>
        <!-- Curled Fern Fiddleheads in Bottom Corners -->
        <path d="M28 342 Q34 316 46 318 A5 5 0 1 1 41 324" fill="none" stroke="${isNight ? "#2B594E" : "#4E8552"}" stroke-width="3" stroke-linecap="round"/>
        <path d="M532 342 Q526 316 514 318 A5 5 0 1 0 519 324" fill="none" stroke="${isNight ? "#2B594E" : "#4E8552"}" stroke-width="3" stroke-linecap="round"/>
      </g>`;
    pxFrontLayer.innerHTML = tileFn(frontTile);

    pxParticlesLayer.innerHTML = "";
    pxBackMotesLayer.innerHTML = particles.map((_, i) =>
      `<circle data-part="${i}" cx="0" cy="0" r="${i % 2 ? 2.5 : 1.8}" fill="${isNight ? "#80FFDB" : "#FFF6AD"}" opacity="0.86"/>`
    ).join("");
  }

  // =====================================================================
  // CRAFTED SCENE 8: CLOUD HARBOR SKYWALK & OBSERVATORY (5 PARALLAX PLANES)
  // =====================================================================
  function renderCloudWorld(pal) {
    const s = pal.sky;
    const isNight = timeOfDay === "night";
    const isSunset = timeOfDay === "sunset";
    const skyTop = isNight ? "#161433" : (isSunset ? "#9C6E9C" : "#8FBDF7");
    const haloCol = isNight ? "#28264A" : (isSunset ? "#F9DFDF" : "#F0F4FD");
    const shadCol = isNight ? "#332E5C" : (isSunset ? "#C9B0CC" : "#BCB6E6");
    setVar("--happi-halo", haloCol);
    setVar("--happi-shadow", shadCol);
    studioTurntableRing.setAttribute("opacity", "0");

    pxDefs.innerHTML = `
      ${renderCelestialDefs(s, isNight, isSunset)}
      <linearGradient id="cldSkyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${skyTop}"/>
        <stop offset="56%" stop-color="${isNight ? "#2D285C" : (isSunset ? "#F2A2B8" : "#D4E4FC")}"/>
        <stop offset="100%" stop-color="${isNight ? "#453E7D" : (isSunset ? "#FDE4CF" : "#FAFBFD")}"/>
      </linearGradient>
      <linearGradient id="cldPathGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${isNight ? "#585280" : "#FFFFFF"}"/>
        <stop offset="100%" stop-color="${isNight ? "#433D66" : "#E8E4F8"}"/>
      </linearGradient>`;

    pxSkyLayer.innerHTML = `
      <rect x="-120" y="0" width="800" height="258" fill="url(#cldSkyGrad)"/>
      ${renderCelestialOrb(428, s.sunY + 4, s, isNight, isSunset, skyTop)}
      <!-- Soft 5-Spectrum Translucent Rainbow Arc -->
      <g opacity="${isNight ? 0.20 : 0.46}" fill="none" stroke-width="6.5">
        <path d="M84 246 A196 170 0 0 1 476 246" stroke="#FFADAD"/>
        <path d="M90.5 246 A189.5 163.5 0 0 1 469.5 246" stroke="#FFD6A5"/>
        <path d="M97 246 A183 157 0 0 1 463 246" stroke="#FDFFB6"/>
        <path d="M103.5 246 A176.5 150.5 0 0 1 456.5 246" stroke="#CAFFBF"/>
        <path d="M110 246 A170 144 0 0 1 450 246" stroke="#BDB2FF"/>
      </g>
      <!-- Distant Floating Sky-Islands with Misty Waterfalls -->
      <g transform="translate(202 162)" opacity="0.86">
        <path d="M-26 0 L-14 18 L-2 12 L6 22 L18 8 L26 0 Z" fill="${isNight ? "#4B4678" : "#B8B2D8"}"/>
        <ellipse cx="0" cy="0" rx="28" ry="5.5" fill="${isNight ? "#3A5E5C" : "#95C99E"}"/>
        <rect x="-3" y="2" width="5" height="32" fill="#FFFFFF" opacity="0.55"/>
      </g>`;

    // Volumetric Cumulus Cloudscape (Shaded Periwinkle Base + Sunlit Ivory Billows)
    const farTile = `
      <path d="M-10 254 V224 C20 202 68 206 94 224 C124 196 184 198 214 224 C248 202 312 202 344 224 C378 196 438 198 468 224 C498 204 540 206 570 224 V254 Z" fill="${isNight ? "#393463" : (isSunset ? "#EED2DF" : "#E4EAFA")}"/>
      <path d="M-10 250 V228 C22 208 66 212 94 228 C126 202 182 204 214 228 C250 208 310 208 344 228 C380 202 436 204 468 228 C498 210 538 212 570 228 V250 Z" fill="${isNight ? "#494378" : "#FFFFFF"}"/>`;
    pxFarLayer.innerHTML = tileFn(farTile);

    const midTile = `
      <!-- Gently Bobbing Pastel Hot-Air Balloon in Right Vista -->
      <g data-sky-balloon transform="translate(502 118)">
        <ellipse cx="0" cy="0" rx="14" ry="17" fill="#FFB5C2"/>
        <path d="M-6 -16 C-3 -6 -3 6 -6 16 H6 C3 6 3 -6 6 -16 Z" fill="#FFFDF9"/>
        <line x1="-4" y1="16" x2="-2.5" y2="22" stroke="#9C7A65" stroke-width="1"/>
        <line x1="4" y1="16" x2="2.5" y2="22" stroke="#9C7A65" stroke-width="1"/>
        <rect x="-4" y="22" width="8" height="5" rx="1.2" fill="#C99E72"/>
      </g>

      <!-- Celestial Ivory-Stone Windmill & Domed Brass Observatory (Flanked Left at x=88) -->
      <g transform="translate(88 250)">
        <ellipse cx="0" cy="2" rx="28" ry="4.5" fill="#000000" opacity="0.10"/>
        <!-- Tapered Fluted Masonry Tower -->
        <path d="M-20 0 L-13 -58 H13 L20 0 Z" fill="${isNight ? "#6D6799" : "#FFFDF9"}"/>
        <path d="M2 -58 H13 L20 0 H4 Z" fill="#000000" opacity="0.07"/>
        <rect x="-22" y="-5" width="44" height="5" rx="2" fill="${isNight ? "#585280" : "#E5E0F5"}"/>
        <path d="M-5 -20 V-33 A5 5 0 0 1 5 -33 V-20 Z" fill="#FFE48F"/>
        <!-- Copper-Periwinkle Observatory Dome & Golden Finial -->
        <path d="M-15 -58 A15 15 0 0 1 15 -58 Z" fill="#8C96CC"/>
        <rect x="-16.5" y="-60" width="33" height="3.5" rx="1.7" fill="#E6B85C"/>
        <circle cx="0" cy="-76" r="2.5" fill="#FFD166"/>
        <!-- Live-Spinning Lattice Canvas Windmill Sails -->
        <g transform="translate(0 -46)">
          <g data-windmill-sails>
            <line x1="-32" y1="0" x2="32" y2="0" stroke="#B88B5E" stroke-width="2.6" stroke-linecap="round"/>
            <line x1="0" y1="-32" x2="0" y2="32" stroke="#B88B5E" stroke-width="2.6" stroke-linecap="round"/>
            <rect x="7" y="-7" width="22" height="6.5" rx="1.5" fill="#FFF8E6" stroke="#D4A872" stroke-width="1"/>
            <rect x="-29" y="0.5" width="22" height="6.5" rx="1.5" fill="#FFF8E6" stroke="#D4A872" stroke-width="1"/>
            <rect x="-7" y="-29" width="6.5" height="22" rx="1.5" fill="#FFF8E6" stroke="#D4A872" stroke-width="1"/>
            <rect x="0.5" y="7" width="6.5" height="22" rx="1.5" fill="#FFF8E6" stroke="#D4A872" stroke-width="1"/>
            <circle cx="0" cy="0" r="3.5" fill="#E6B85C"/>
          </g>
        </g>
      </g>

      <!-- Classical Fluted-Column Marble Sky-Gazebo Arch (Flanked Right at x=458) -->
      <g transform="translate(458 250)">
        <ellipse cx="0" cy="2" rx="36" ry="4" fill="#000000" opacity="0.09"/>
        <rect x="-32" y="-5" width="64" height="5" rx="2" fill="${isNight ? "#585280" : "#E5E0F5"}"/>
        <rect x="-26" y="-44" width="7" height="39" rx="2" fill="${isNight ? "#7A74A8" : "#FFFDF9"}"/>
        <rect x="19" y="-44" width="7" height="39" rx="2" fill="${isNight ? "#7A74A8" : "#FFFDF9"}"/>
        <path d="M-30 -44 Q0 -64 30 -44 L26 -39 Q0 -56 -26 -39 Z" fill="${isNight ? "#8C85BD" : "#FFFDF9"}"/>
        <path d="M-28 -43 Q0 -61 28 -43" fill="none" stroke="#E6B85C" stroke-width="2" stroke-linecap="round"/>
        <polygon points="0,-63 2,-58 7,-58 3,-55 4.5,-50 0,-53 -4.5,-50 -3,-55 -7,-58 -2,-58" fill="#FFD166"/>
      </g>`;
    pxMidLayer.innerHTML = tileFn(midTile);

    const groundTile = `
      <rect x="-1" y="246" width="562" height="98" fill="${isNight ? "#322D59" : "#DCE6FA"}"/>
      <rect x="-1" y="262" width="562" height="46" fill="url(#cldPathGrad)"/>
      <line x1="-1" y1="262" x2="561" y2="262" stroke="#C5BCE6" stroke-width="2.6"/>
      <line x1="-1" y1="308" x2="561" y2="308" stroke="#C5BCE6" stroke-width="2.6"/>
      <!-- Golden Constellation Inlay Lines Along Marble Sky-Bridge -->
      <path d="M40 285 L95 278 L150 289 M320 282 L385 290 L445 279" fill="none" stroke="#E6C26E" stroke-opacity="0.55" stroke-width="1.3" stroke-dasharray="3 3"/>
      ${[40, 95, 150, 320, 385, 445].map(cx => `<circle cx="${cx}" cy="284" r="2.2" fill="#F2CD6D"/>`).join("")}
      <!-- Pillowy Cloud Curbs -->
      ${[[58, 259, 24], [178, 311, 28], [312, 259, 22], [452, 311, 26]].map(([cx, cy, r]) =>
        `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="7" fill="#FFFFFF" opacity="${isNight ? 0.25 : 0.88}"/>`
      ).join("")}`;
    pxGroundLayer.innerHTML = tileFn(groundTile);

    const frontTile = `
      <g opacity="0.92">
        <ellipse cx="38" cy="340" rx="60" ry="16" fill="${isNight ? "#484178" : "#FFFFFF"}"/>
        <ellipse cx="82" cy="342" rx="36" ry="12" fill="${isNight ? "#484178" : "#FFFFFF"}"/>
        <ellipse cx="522" cy="340" rx="60" ry="16" fill="${isNight ? "#484178" : "#FFFFFF"}"/>
        <ellipse cx="478" cy="342" rx="36" ry="12" fill="${isNight ? "#484178" : "#FFFFFF"}"/>
      </g>`;
    pxFrontLayer.innerHTML = tileFn(frontTile);

    pxParticlesLayer.innerHTML = "";
    pxBackMotesLayer.innerHTML = particles.map((_, i) =>
      `<polygon data-part="${i}" points="0,-3.5 1,-1 3.5,0 1,1 0,3.5 -1,1 -3.5,0 -1,-1" fill="#FFE066" opacity="0.86"/>`
    ).join("");
  }


  /* ---------- adapter: the Studio renderers write into layer groups; capture those as den World art ---------- */
  const SKYPAL = {
    day: { top: "#BCE0F5", mid: "#E0F2F1", bot: "#F7FBEF", sun: "#FFF2B2", sunCore: "#FFD166", sunY: 64, stars: 0, beam: "#FFFDF0", beamOp: 0.24 },
    sunset: { top: "#846B8A", mid: "#E58F7C", bot: "#FDE2B8", sun: "#FFB76B", sunCore: "#FF7B54", sunY: 102, stars: 0.25, beam: "#FFE0B5", beamOp: 0.26 },
    night: { top: "#161B33", mid: "#263159", bot: "#3A4A6B", sun: "#FFF6D6", sunCore: "#FFFDF2", sunY: 58, stars: 0.95, beam: "#DCE8FF", beamOp: 0.14 }
  };
  const SLOT_TOD = { morning: "day", day: "day", sunset: "sunset", night: "night" };
  let timeOfDay = "day", tileFn = null, vars = {};
  let pxDefs, pxSkyLayer, pxFarLayer, pxMidLayer, pxGroundLayer, pxFrontLayer, pxParticlesLayer, pxBackMotesLayer;
  const studioTurntableRing = { setAttribute() {} };
  const particles = [...Array(14)];
  const setVar = (k, v) => { vars[k] = v; };

  // The Studio nudges four details every frame (aurora curtain, balloon, sailboats, windmill sails). SMIL with additive="sum" rides on top of
  // each element's own transform attribute, which a CSS transform animation would replace. Skipped under reduced motion.
  const still = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const smil = (type, values, dur) => `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1" additive="sum"/>`;
  const LIFE = [
    [/<g data-aurora-curtain>/g, smil("translate", "-10 0;10 0;-10 0", 4.5)],
    [/<g data-sailboat [^>]*>/g, smil("translate", "0 -2.2;0 2.2;0 -2.2", 2.9) + smil("rotate", "-2.4;2.4;-2.4", 2.9)],
    [/<g data-sky-balloon [^>]*>/g, smil("translate", "0 -3.8;0 3.8;0 -3.8", 3.5)],
    [/<g data-windmill-sails>/g, `<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="20s" repeatCount="indefinite"/>`]
  ];
  const alive = s => (still ? s : LIFE.reduce((o, [re, anim]) => o.replace(re, m => m + anim), s));

  function capture(render, slot, id, tile, rot) {
    timeOfDay = SLOT_TOD[slot] || "day"; tileFn = tile; vars = {};
    [pxDefs, pxSkyLayer, pxFarLayer, pxMidLayer, pxGroundLayer, pxFrontLayer, pxParticlesLayer, pxBackMotesLayer] = Array.from({ length: 8 }, () => ({ innerHTML: "" }));
    render({ sky: SKYPAL[timeOfDay] });
    const L = { defs: pxDefs.innerHTML, sky: alive(pxSkyLayer.innerHTML), far: alive(pxFarLayer.innerHTML), mid: alive(pxMidLayer.innerHTML), ground: pxGroundLayer.innerHTML, front: pxFrontLayer.innerHTML };

    // unique ids per mount: two Worlds (or a thumbnail and a World) on one page must not share gradients
    const ids = new Set([...Object.values(L).join("").matchAll(/ id="([^"]+)"/g)].map(m => m[1]));
    const ns = s => { let o = s; ids.forEach(i => { o = o.split(` id="${i}"`).join(` id="d${id}-${i}"`).split(`url(#${i})`).join(`url(#d${id}-${i})`); }); return o; };

    // the Studio sky stops at y=0; the den view reaches above it, so pad upward in the sky's own top colour
    const g = /fill="url\(#([^)]+)\)"/.exec(L.sky), top = g && new RegExp(`<linearGradient id="${g[1]}"[^>]*>\\s*<stop[^>]*stop-color="([^"]+)"`).exec(L.defs);
    const pad = `<rect x="-300" y="-500" width="1200" height="501" fill="${top ? top[1] : SKYPAL[timeOfDay].top}"/>`;

    // front plane: canopy (y < 170) rides the top of the host, the floor bits stay at the bottom
    const clip = (n, y, h) => `<clipPath id="d${id}-${n}"><rect x="-800" y="${y}" width="2400" height="${h}"/></clipPath>`;

    const parts = pxBackMotesLayer.innerHTML.replace(/<(\w+) data-part="(\d+)"([^>]*?)\/>/g, (_, tag, n, rest) => {
      const i = +n, px = 90 + ((i * 53 + 17) % 380), py = rot ? -120 + ((i * 53) % 310) : 40 + ((i * 41 + 9) % 270);
      const css = rot
        ? `--dx:${-(70 + (i % 4) * 22)}px;--dy:${300 + (i % 3) * 30}px;--rot:${(i % 2 ? 1 : -1) * (300 + (i % 3) * 90)}deg;--dur:${(10 + (i % 5) * 2.2).toFixed(1)}s;--del:${-(i * 2.3).toFixed(1)}s`
        : `--dx:${(i % 2 ? 1 : -1) * (10 + (i % 4) * 5)}px;--dy:${-(14 + (i % 3) * 8)}px;--dur:${6 + (i % 5)}s;--del:${-(i * 1.1).toFixed(1)}s`;
      return `<g transform="translate(${px} ${py})"><${tag} class="${rot ? "world-petal" : "world-fly"}"${rest} style="${css}"/></g>`;
    });

    return {
      halo: vars["--happi-halo"] || "#DCEAD7", shadow: vars["--happi-shadow"],
      defs: ns(L.defs) + clip("ft", -600, 770) + clip("fb", 170, 600),
      sky: pad + ns(L.sky), far: ns(L.far), mid: ns(L.mid), ground: ns(L.ground),
      top: `<g clip-path="url(#d${id}-ft)">${ns(L.front)}</g>`, bot: `<g clip-path="url(#d${id}-fb)">${ns(L.front)}</g>`, parts
    };
  }

  // [name, renderer, falling/turning motes]
  const WORLDS = {
    aurora: ["Aurora Fjord", renderAuroraWorld, false], coastal: ["Cliff Coast", renderCoastalWorld, false],
    desert: ["Starlight Dunes", renderDesertWorld, true], meadow: ["Mushroom Glen", renderMeadowWorld, false], cloud: ["Cloud Harbor", renderCloudWorld, true]
  };
  Object.entries(WORLDS).forEach(([k, [name, fn, rot]]) => World.add(k, name, (slot, id, tile) => capture(fn, slot, id, tile, rot)));
})();
