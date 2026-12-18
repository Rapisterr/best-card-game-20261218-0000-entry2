// Original SVG illustration for every card: sky-suit scenes, shard landscapes, portraits.
// Each scene is drawn from the card's suit and value, so no two lots look quite alike.

export const SUITS = {
  comet:   { glyph: "✧", label: "Comet",   deep: "#3a2405", mid: "#8a5410", glow: "#ffc94d", ink: "#ffe9a8" },
  moon:    { glyph: "☾", label: "Moon",    deep: "#0d2240", mid: "#2c5a8a", glow: "#a8d8ff", ink: "#dff2ff" },
  star:    { glyph: "✦", label: "Star",    deep: "#2a1050", mid: "#6a34b8", glow: "#c99aff", ink: "#f0e2ff" },
  eclipse: { glyph: "◐", label: "Eclipse", deep: "#3d0d18", mid: "#96263f", glow: "#ff8a7a", ink: "#ffe0d6" },
};
export const SUIT_KEYS = Object.keys(SUITS);

function seededStars(seed, n, w, h) {
  let s = seed * 2654435761 % 4294967296;
  const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  let out = "";
  for (let i = 0; i < n; i++) {
    const x = (rnd() * w).toFixed(1), y = (rnd() * h * 0.72).toFixed(1);
    const r = (0.8 + rnd() * 1.7).toFixed(1), o = (0.35 + rnd() * 0.65).toFixed(2);
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${o}"/>`;
  }
  return out;
}

function suitEmblem(suit, cx, cy, scale) {
  const c = SUITS[suit];
  if (suit === "comet") {
    return `<g transform="translate(${cx} ${cy}) scale(${scale})">
      <path d="M18 -14 Q -34 -30 -58 -6 Q -30 -12 -16 2 Q -38 2 -54 18 Q -24 14 6 12 Z" fill="${c.glow}" opacity=".55"/>
      <path d="M20 -10 Q -22 -20 -44 -4 Q -20 -8 -8 4 Q -24 6 -38 16 Q -12 10 10 10 Z" fill="#fff3cf" opacity=".8"/>
      <circle cx="20" cy="0" r="17" fill="${c.glow}"/>
      <circle cx="20" cy="0" r="11" fill="#fff7dd"/>
      <circle cx="15" cy="-4" r="3.4" fill="${c.mid}" opacity=".55"/>
      <circle cx="25" cy="5" r="2.4" fill="${c.mid}" opacity=".5"/>
    </g>`;
  }
  if (suit === "moon") {
    return `<g transform="translate(${cx} ${cy}) scale(${scale})">
      <path d="M26 -34 A40 40 0 1 0 26 34 A31 31 0 1 1 26 -34 Z" fill="${c.glow}"/>
      <path d="M20 -28 A33 33 0 1 0 20 28 A25 25 0 1 1 20 -28 Z" fill="#eaf7ff"/>
      <circle cx="-16" cy="-12" r="5" fill="${c.mid}" opacity=".45"/>
      <circle cx="-22" cy="10" r="3.6" fill="${c.mid}" opacity=".4"/>
      <path d="M34 -20 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z" fill="#fff"/>
    </g>`;
  }
  if (suit === "star") {
    return `<g transform="translate(${cx} ${cy}) scale(${scale})">
      <path d="M0 -46 L9 -12 L44 -16 L15 4 L26 38 L0 16 L-26 38 L-15 4 L-44 -16 L-9 -12 Z" fill="${c.glow}"/>
      <path d="M0 -34 L6 -9 L32 -12 L11 3 L19 28 L0 12 L-19 28 L-11 3 L-32 -12 L-6 -9 Z" fill="#f6ecff"/>
      <circle cx="0" cy="0" r="7" fill="#fff"/>
      <circle cx="-38" cy="-30" r="3" fill="#fff"/><circle cx="40" cy="26" r="2.6" fill="#fff"/>
    </g>`;
  }
  return `<g transform="translate(${cx} ${cy}) scale(${scale})">
    <circle cx="0" cy="0" r="34" fill="none" stroke="${c.glow}" stroke-width="5" opacity=".85"/>
    <circle cx="0" cy="0" r="27" fill="#160409"/>
    <path d="M-27 0 A27 27 0 0 1 27 0 A34 20 0 0 0 -27 0 Z" fill="${c.glow}" opacity=".9"/>
    <g stroke="${c.glow}" stroke-width="3.4" stroke-linecap="round" opacity=".9">
      <path d="M0 -46 V-38"/><path d="M33 -33 L27 -27"/><path d="M46 0 H38"/>
      <path d="M33 33 L27 27"/><path d="M0 46 V38"/><path d="M-33 33 L-27 27"/>
      <path d="M-46 0 H-38"/><path d="M-33 -33 L-27 -27"/>
    </g>
  </g>`;
}

function horizon(seed, w, h, colour) {
  const base = h * 0.82;
  const peaks = [0.06, 0.2, 0.34, 0.5, 0.66, 0.8, 0.94].map((f, i) => {
    const lift = ((seed * (i + 3) * 37) % 26) + 8;
    return `${(f * w).toFixed(0)},${(base - lift).toFixed(0)}`;
  });
  return `<polygon points="0,${h} 0,${base} ${peaks.join(" ")} ${w},${base} ${w},${h}" fill="${colour}"/>`;
}

/** Art for a bid card (118x158 viewBox). */
export function bidCardArt(card) {
  const c = SUITS[card.suit];
  const seed = card.value * 7 + SUIT_KEYS.indexOf(card.suit) * 31 + 5;
  return `<svg class="art" viewBox="0 0 118 158" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="bg${seed}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${c.mid}"/><stop offset=".55" stop-color="${c.deep}"/><stop offset="1" stop-color="#07071c"/>
    </linearGradient></defs>
    <rect width="118" height="158" fill="url(#bg${seed})"/>
    ${seededStars(seed, 16, 118, 158)}
    ${suitEmblem(card.suit, 59, 74, 0.92)}
    ${horizon(seed, 118, 158, "rgba(4,4,20,.82)")}
    <rect x="4" y="4" width="110" height="150" rx="10" fill="none" stroke="${c.glow}" stroke-width="1.6" opacity=".65"/>
  </svg>`;
}

/** Art for the big centre shard card (196x196 viewBox). */
export function shardArt(shard) {
  const c = SUITS[shard.suit];
  const seed = shard.value * 13 + SUIT_KEYS.indexOf(shard.suit) * 47 + 11;
  const rays = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    const x1 = 98 + Math.cos(a) * 56, y1 = 88 + Math.sin(a) * 56;
    const x2 = 98 + Math.cos(a) * 76, y2 = 88 + Math.sin(a) * 76;
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c.glow}" stroke-width="3" stroke-linecap="round" opacity=".55"/>`;
  }).join("");
  return `<svg class="art" viewBox="0 0 196 196" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><radialGradient id="sg${seed}" cx=".5" cy=".42" r=".85">
      <stop offset="0" stop-color="${c.mid}"/><stop offset=".6" stop-color="${c.deep}"/><stop offset="1" stop-color="#07071c"/>
    </radialGradient></defs>
    <rect width="196" height="196" fill="url(#sg${seed})"/>
    ${seededStars(seed, 34, 196, 196)}
    ${rays}
    ${suitEmblem(shard.suit, 98, 88, 1.35)}
    ${horizon(seed + 3, 196, 196, "rgba(4,4,20,.88)")}
    <g fill="#0a0a26">
      <rect x="150" y="140" width="26" height="34"/><path d="M146 142 A17 17 0 0 1 180 142 Z"/>
      <rect x="158" y="116" width="7" height="26" transform="rotate(24 161 140)"/>
    </g>
    <circle cx="163" cy="152" r="3.4" fill="#ffe9a8"/>
    <rect x="5" y="5" width="186" height="186" rx="14" fill="none" stroke="${c.glow}" stroke-width="2" opacity=".7"/>
  </svg>`;
}

/** Collector and player portraits: hooded sky-bidders in suit colours. */
export function portraitArt(kind) {
  const palettes = {
    vesper:  { robe: "#6a34b8", trim: "#c99aff", skin: "#f2c9a0", hat: "#2a1050" },
    ledger:  { robe: "#2c5a8a", trim: "#a8d8ff", skin: "#e8b48c", hat: "#0d2240" },
    mirror:  { robe: "#96263f", trim: "#ff8a7a", skin: "#f6d3b3", hat: "#3d0d18" },
    player:  { robe: "#8a5410", trim: "#ffc94d", skin: "#f2c9a0", hat: "#3a2405" },
  };
  const p = palettes[kind] || palettes.player;
  const mask = kind === "mirror"
    ? `<path d="M34 44 Q50 34 66 44 Q64 62 50 66 Q36 62 34 44 Z" fill="#f6ecff"/>
       <circle cx="43" cy="49" r="2.6" fill="#160409"/><circle cx="57" cy="49" r="2.6" fill="#160409"/>
       <path d="M43 60 Q50 64 57 60" stroke="#96263f" stroke-width="2" fill="none"/>`
    : `<circle cx="43" cy="49" r="2.6" fill="#241408"/><circle cx="57" cy="49" r="2.6" fill="#241408"/>
       <path d="M44 60 Q50 ${kind === "vesper" ? 65 : 62} 56 60" stroke="#7a4a28" stroke-width="2" fill="none"/>
       ${kind === "ledger" ? `<circle cx="43" cy="49" r="7" fill="none" stroke="${p.trim}" stroke-width="1.8"/><circle cx="57" cy="49" r="7" fill="none" stroke="${p.trim}" stroke-width="1.8"/><path d="M50 49 H50" stroke="${p.trim}"/>` : ""}`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="47" fill="#141331"/>
    ${seededStars(kind.length * 17, 12, 100, 100)}
    <path d="M18 100 Q22 70 50 68 Q78 70 82 100 Z" fill="${p.robe}"/>
    <path d="M38 72 L50 92 L62 72 L56 70 L50 82 L44 70 Z" fill="${p.trim}"/>
    <circle cx="50" cy="50" r="19" fill="${p.skin}"/>
    ${mask}
    <path d="M28 44 Q30 20 50 18 Q70 20 72 44 Q60 34 50 34 Q40 34 28 44 Z" fill="${p.hat}"/>
    <path d="M50 18 Q66 4 82 10 Q68 16 60 28 Z" fill="${p.hat}"/>
    <circle cx="80" cy="11" r="4" fill="${p.trim}"/>
    <path d="M30 42 Q50 32 70 42" stroke="${p.trim}" stroke-width="3" fill="none"/>
  </svg>`;
}
