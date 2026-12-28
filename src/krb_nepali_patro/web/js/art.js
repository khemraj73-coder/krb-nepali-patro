/* SPDX-License-Identifier: MIT */
/* Monthly cover art: original, code-drawn seasonal Himalaya and nature scenes, one per BS month.
   Simple shapes only; no third-party artwork. Shown faintly behind the hero date. */

const SCENES = [
  /* 1 Baisakh: spring, rhododendron blossoms */ { sky: ["#fbe3d6", "#f3f6f8"], sun: ["#f59a6b", 300, 52, 22], hills: ["#b9d3b4", "#8fbf8a"], extra: "blossom" },
  /* 2 Jestha: early summer sun and haze */ { sky: ["#fde7c8", "#f6f2ea"], sun: ["#f4a742", 320, 46, 28], hills: ["#c9d7a6", "#a5c27e"], extra: "haze" },
  /* 3 Ashadh: monsoon arrives, rice seedlings */ { sky: ["#d5dee6", "#eef2f5"], sun: null, hills: ["#9fc3a0", "#6fa77a"], extra: "rain seedlings" },
  /* 4 Shrawan: steady rain, deep green */ { sky: ["#cfd9e2", "#e9eff3"], sun: null, hills: ["#8db88f", "#5c9a6b"], extra: "rain" },
  /* 5 Bhadra: terraced fields */ { sky: ["#dfe9ee", "#f1f5f7"], sun: ["#f2c46b", 310, 50, 18], hills: ["#a9cf8e", "#7fb36d"], extra: "terraces" },
  /* 6 Ashwin: clear skies, birds over peaks */ { sky: ["#cfe4f5", "#f2f7fb"], sun: ["#f6b65a", 300, 48, 20], hills: ["#b7cfa0", "#93b882"], extra: "birds" },
  /* 7 Kartik: crisp autumn evening, first stars */ { sky: ["#d9d6ee", "#f1eff7"], sun: ["#f08a5d", 320, 70, 18], hills: ["#b5b8a3", "#8f9a84"], extra: "stars" },
  /* 8 Mangsir: golden harvest */ { sky: ["#f6e6c8", "#f7f3ea"], sun: ["#efb04f", 305, 50, 20], hills: ["#e2c77f", "#c9a55a"], extra: "harvest" },
  /* 9 Poush: winter mist, snow peaks */ { sky: ["#e1e8ee", "#f4f7f9"], sun: ["#f3d2b0", 300, 46, 16], hills: ["#c4d0d8", "#a7b6c2"], extra: "mist" },
  /* 10 Magh: snowfall */ { sky: ["#dde6ee", "#f4f7fa"], sun: ["#f5d7b8", 310, 42, 15], hills: ["#cdd8e0", "#b2c1cc"], extra: "snow" },
  /* 11 Falgun: spring wind and petals */ { sky: ["#e7eef3", "#f6f8f5"], sun: ["#f3b98a", 300, 48, 19], hills: ["#c3d6b0", "#a3c28f"], extra: "wind petals" },
  /* 12 Chaitra: warm days, red rhododendron hills */ { sky: ["#fbe1d4", "#f6f3ef"], sun: ["#f28c5c", 315, 50, 22], hills: ["#c7d2a4", "#a9bb83"], extra: "blossom" }
];

function rand(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

export function coverArtSvg(month) {
  const sc = SCENES[month - 1] || SCENES[0];
  const r = rand(month * 97 + 13);
  const parts = [];
  parts.push(`<defs><linearGradient id="sky${month}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sc.sky[0]}"/><stop offset="1" stop-color="${sc.sky[1]}"/></linearGradient></defs>`);
  parts.push(`<rect width="400" height="170" fill="url(#sky${month})"/>`);
  if (sc.sun) parts.push(`<circle cx="${sc.sun[1]}" cy="${sc.sun[2]}" r="${sc.sun[3]}" fill="${sc.sun[0]}" opacity="0.85"/>`);
  if (sc.extra.includes("stars")) for (let i = 0; i < 14; i++) parts.push(`<circle cx="${(r() * 380 + 10).toFixed(1)}" cy="${(r() * 50 + 6).toFixed(1)}" r="${(r() * 1.2 + 0.6).toFixed(2)}" fill="#ffffff" opacity="0.9"/>`);
  /* far snow peaks */
  parts.push('<path d="M0 110 L48 62 L78 84 L122 40 L160 78 L196 52 L236 90 L276 46 L318 82 L352 60 L400 96 L400 170 L0 170 Z" fill="#cdd6de"/>');
  parts.push('<path d="M122 40 L108 54 L118 52 L126 58 L134 50 L142 56 Z M276 46 L262 60 L272 58 L280 64 L288 56 L296 62 Z M48 62 L38 72 L46 71 L54 75 L60 70 Z M196 52 L186 62 L194 61 L200 66 L208 60 Z" fill="#ffffff"/>');
  if (sc.extra.includes("mist")) for (let i = 0; i < 3; i++) parts.push(`<rect x="${-20 + i * 40}" y="${84 + i * 12}" width="${300 - i * 30}" height="7" rx="3.5" fill="#ffffff" opacity="0.55"/>`);
  /* hills */
  parts.push(`<path d="M0 128 C60 100 110 118 160 106 C220 92 270 120 330 104 C360 96 384 100 400 104 L400 170 L0 170 Z" fill="${sc.hills[0]}"/>`);
  parts.push(`<path d="M0 150 C70 128 130 146 200 134 C260 124 320 146 400 132 L400 170 L0 170 Z" fill="${sc.hills[1]}"/>`);
  if (sc.extra.includes("terraces")) for (let i = 0; i < 5; i++) parts.push(`<path d="M${10 + i * 6} ${140 + i * 6} C120 ${128 + i * 6} 260 ${150 + i * 5} 400 ${136 + i * 6}" stroke="#ffffff" stroke-opacity="0.5" stroke-width="1.6" fill="none"/>`);
  if (sc.extra.includes("harvest")) for (let i = 0; i < 6; i++) { const x = 30 + i * 62 + r() * 14; parts.push(`<path d="M${x} 158 L${x + 9} 140 L${x + 18} 158 Z" fill="#d9a948"/>`); }
  if (sc.extra.includes("seedlings")) for (let i = 0; i < 26; i++) { const x = 8 + i * 15; parts.push(`<path d="M${x} 166 l-3 -9 M${x} 166 l0 -11 M${x} 166 l3 -9" stroke="#5f9a63" stroke-width="1.4" stroke-linecap="round"/>`); }
  if (sc.extra.includes("rain")) {
    parts.push('<ellipse cx="90" cy="30" rx="70" ry="18" fill="#ffffff" opacity="0.8"/><ellipse cx="300" cy="24" rx="80" ry="20" fill="#ffffff" opacity="0.75"/>');
    for (let i = 0; i < 46; i++) { const x = r() * 400, y = r() * 120 + 30; parts.push(`<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x - 4).toFixed(1)}" y2="${(y + 11).toFixed(1)}" stroke="#7f98ad" stroke-opacity="0.55" stroke-width="1.2" stroke-linecap="round"/>`); }
  }
  if (sc.extra.includes("snow")) for (let i = 0; i < 60; i++) parts.push(`<circle cx="${(r() * 400).toFixed(1)}" cy="${(r() * 160).toFixed(1)}" r="${(r() * 1.6 + 0.8).toFixed(2)}" fill="#ffffff" opacity="0.95"/>`);
  if (sc.extra.includes("birds")) for (let i = 0; i < 5; i++) { const x = 70 + i * 34 + r() * 10, y = 34 + r() * 26; parts.push(`<path d="M${x} ${y} q5 -5 10 0 q5 -5 10 0" stroke="#5d6b78" stroke-width="1.4" fill="none" stroke-linecap="round"/>`); }
  if (sc.extra.includes("haze")) for (let i = 0; i < 3; i++) parts.push(`<path d="M${40 + i * 30} ${70 + i * 9} q20 -6 40 0 t40 0 t40 0" stroke="#ffffff" stroke-opacity="0.6" stroke-width="2" fill="none"/>`);
  if (sc.extra.includes("wind")) for (let i = 0; i < 3; i++) parts.push(`<path d="M${30 + i * 110} ${40 + i * 14} c30 -14 60 10 90 -4 c10 -5 8 -14 0 -12" stroke="#ffffff" stroke-opacity="0.75" stroke-width="2" fill="none" stroke-linecap="round"/>`);
  if (sc.extra.includes("petals")) for (let i = 0; i < 16; i++) { const x = r() * 400, y = r() * 140 + 10; parts.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="2.6" ry="1.4" fill="#f2a3b5" transform="rotate(${Math.round(r() * 180)} ${x.toFixed(1)} ${y.toFixed(1)})" opacity="0.9"/>`); }
  if (sc.extra.includes("blossom")) {
    parts.push('<path d="M400 18 C350 30 330 54 300 70 M352 34 C344 46 338 50 326 52" stroke="#7a5a48" stroke-width="3" fill="none" stroke-linecap="round"/>');
    [[300, 70], [326, 52], [340, 40], [318, 62], [362, 28], [384, 22], [332, 46]].forEach(([x, y], i) => {
      parts.push(`<circle cx="${x}" cy="${y}" r="${5 + (i % 3)}" fill="#d9434f" opacity="0.9"/><circle cx="${x}" cy="${y}" r="1.6" fill="#f7d36b"/>`);
    });
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${parts.join("")}</svg>`;
}
