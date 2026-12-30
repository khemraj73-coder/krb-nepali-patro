/* SPDX-License-Identifier: MIT */
/* Own panchang computation for Kathmandu: Sun and Moon longitudes, sunrise/sunset, tithi, paksha,
   lunar month (with adhik maas), nakshatra and sankranti. Everything runs offline on this device.
   Methods: Jean Meeus, "Astronomical Algorithms" (2nd ed.) — chapter 25 (Sun, low accuracy),
   chapter 47 (Moon), chapter 15 style rise/set with the equation of time.
   The periodic-term table MOON_L for the Moon's longitude is taken from astronomia
   (https://github.com/commenthol/astronomia, src/moonposition.js, v4.3.1),
   MIT License, Copyright (c) 2013 Sonia Keys, Copyright (c) 2016 Commenthol. See THIRD_PARTY_NOTICES.md. */

const D2R = Math.PI / 180;
const norm = (x) => ((x % 360) + 360) % 360;
const wrap180 = (x) => { const v = norm(x); return v > 180 ? v - 360 : v; };

/* Kathmandu, Nepal Standard Time UTC+05:45 */
export const KATHMANDU = { id: "kathmandu", nameNe: "काठमाडौं", nameEn: "Kathmandu", lat: 27.7172, lon: 85.3240, offsetMin: 345 };
export const NEPAL_LOCATIONS = [
  KATHMANDU,
  { id: "pokhara", nameNe: "पोखरा", nameEn: "Pokhara", lat: 28.2096, lon: 83.9856, offsetMin: 345 },
  { id: "dang", nameNe: "दाङ (घोराही)", nameEn: "Dang (Ghorahi)", lat: 28.0402, lon: 82.4876, offsetMin: 345 },
  { id: "butwal", nameNe: "बुटवल", nameEn: "Butwal", lat: 27.7006, lon: 83.4484, offsetMin: 345 },
  { id: "biratnagar", nameNe: "विराटनगर", nameEn: "Biratnagar", lat: 26.4525, lon: 87.2718, offsetMin: 345 },
  { id: "nepalgunj", nameNe: "नेपालगञ्ज", nameEn: "Nepalgunj", lat: 28.0500, lon: 81.6167, offsetMin: 345 },
  { id: "lalitpur", nameNe: "ललितपुर", nameEn: "Lalitpur", lat: 27.6644, lon: 85.3188, offsetMin: 345 },
  { id: "bhaktapur", nameNe: "भक्तपुर", nameEn: "Bhaktapur", lat: 27.6710, lon: 85.4298, offsetMin: 345 },
  { id: "dharan", nameNe: "धरान", nameEn: "Dharan", lat: 26.8065, lon: 87.2846, offsetMin: 345 },
  { id: "janakpur", nameNe: "जनकपुर", nameEn: "Janakpur", lat: 26.7288, lon: 85.9263, offsetMin: 345 },
  { id: "bharatpur", nameNe: "भरतपुर", nameEn: "Bharatpur", lat: 27.6833, lon: 84.4333, offsetMin: 345 },
  { id: "birgunj", nameNe: "वीरगञ्ज", nameEn: "Birgunj", lat: 27.0104, lon: 84.8774, offsetMin: 345 },
  { id: "hetauda", nameNe: "हेटौंडा", nameEn: "Hetauda", lat: 27.4284, lon: 85.0322, offsetMin: 345 },
  { id: "dhangadhi", nameNe: "धनगढी", nameEn: "Dhangadhi", lat: 28.6852, lon: 80.5898, offsetMin: 345 }
];
export const locationById = (id) => NEPAL_LOCATIONS.find((p) => p.id === id) || KATHMANDU;
export const DAY_MS = 86400000;

/* [D, M, M', F, Σl × 1e-6 degrees] — Meeus table 47.A (longitude column) via astronomia (MIT). */
const MOON_L = [
  [0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314], [0, 0, 2, 0, 213618],
  [0, 1, 0, 0, -185116], [0, 0, 0, 2, -114332], [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066],
  [2, 0, 1, 0, 53322], [2, -1, 0, 0, 45758], [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720],
  [0, 1, 1, 0, -30383], [2, 0, 0, -2, 15327], [0, 0, 1, 2, -12528], [0, 0, 1, -2, 10980],
  [4, 0, -1, 0, 10675], [0, 0, 3, 0, 10034], [4, 0, -2, 0, 8548], [2, 1, -1, 0, -7888],
  [2, 1, 0, 0, -6766], [1, 0, -1, 0, -5163], [1, 1, 0, 0, 4987], [2, -1, 1, 0, 4036],
  [2, 0, 2, 0, 3994], [4, 0, 0, 0, 3861], [2, 0, -3, 0, 3665], [0, 1, -2, 0, -2689],
  [2, 0, -1, 2, -2602], [2, -1, -2, 0, 2390], [1, 0, 1, 0, -2348], [2, -2, 0, 0, 2236],
  [0, 1, 2, 0, -2120], [0, 2, 0, 0, -2069], [2, -2, -1, 0, 2048], [2, 0, 1, -2, -1773],
  [2, 0, 0, 2, -1595], [4, -1, -1, 0, 1215], [0, 0, 2, 2, -1110], [3, 0, -1, 0, -892],
  [2, 1, 1, 0, -810], [4, -1, -2, 0, 759], [0, 2, -1, 0, -713], [2, 2, -1, 0, -700],
  [2, 1, -2, 0, 691], [2, -1, 0, -2, 596], [4, 0, 1, 0, 549], [0, 0, 4, 0, 537],
  [4, -1, 0, 0, 520], [1, 0, -2, 0, -487], [2, 1, 0, -2, -399], [0, 0, 2, -2, -381],
  [1, 1, 1, 0, 351], [3, 0, -2, 0, -340], [4, 0, -3, 0, 330], [2, -1, 2, 0, 327],
  [0, 2, 1, 0, -323], [1, 1, -1, 0, 299], [2, 0, 3, 0, 294], [2, 0, -1, -2, 0]
];

export const jdFromMs = (ms) => ms / DAY_MS + 2440587.5;
export const msFromJd = (jd) => (jd - 2440587.5) * DAY_MS;

/* ΔT = TT − UT in seconds, Espenak & Meeus polynomial for 2005–2050. */
function deltaT(jd) {
  const t = (jd - 2451544.5) / 365.25;
  return 62.92 + 0.32217 * t + 0.005589 * t * t;
}
const centuries = (jd) => (jd + deltaT(jd) / 86400 - 2451545.0) / 36525;

/* Apparent geocentric longitude of the Sun, degrees (Meeus ch. 25, accuracy ≈ 0.01°). */
export function sunLongitude(jd) {
  const T = centuries(jd);
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * D2R;
  const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
  const omega = (125.04 - 1934.136 * T) * D2R;
  return norm(L0 + C - 0.00569 - 0.00478 * Math.sin(omega));
}

/* Apparent geocentric longitude of the Moon, degrees (Meeus ch. 47, accuracy ≈ 10″). */
export function moonLongitude(jd) {
  const T = centuries(jd);
  const Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T + T * T * T / 538841 - T ** 4 / 65194000;
  const D = (297.8501921 + 445267.1114034 * T - 0.0018819 * T * T + T * T * T / 545868 - T ** 4 / 113065000) * D2R;
  const M = (357.5291092 + 35999.0502909 * T - 0.0001536 * T * T + T * T * T / 24490000) * D2R;
  const Mp = (134.9633964 + 477198.8675055 * T + 0.0087414 * T * T + T * T * T / 69699 - T ** 4 / 14712000) * D2R;
  const F = (93.272095 + 483202.0175233 * T - 0.0036539 * T * T - T * T * T / 3526000 + T ** 4 / 863310000) * D2R;
  const A1 = (119.75 + 131.849 * T) * D2R;
  const A2 = (53.09 + 479264.29 * T) * D2R;
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;
  let sl = 3958 * Math.sin(A1) + 1962 * Math.sin(Lp * D2R - F) + 318 * Math.sin(A2);
  for (const [d, m, mp, f, l] of MOON_L) {
    const e = m === 0 ? 1 : Math.abs(m) === 1 ? E : E * E;
    sl += l * e * Math.sin(d * D + m * M + mp * Mp + f * F);
  }
  const omega = (125.04452 - 1934.136261 * T) * D2R;
  return norm(Lp + sl / 1e6 - 0.00478 * Math.sin(omega));
}

/* Moon − Sun elongation in degrees [0, 360). */
export const elongation = (jd) => norm(moonLongitude(jd) - sunLongitude(jd));

/* Lahiri (Chitrapaksha) ayanamsa, mean value: 23.857° at J2000.0 + 50.2878″ per year. */
export function ayanamsa(jd) {
  return 23.857 + ((jd - 2451545.0) / 365.25) * 50.2878 / 3600;
}
export const siderealSun = (jd) => norm(sunLongitude(jd) - ayanamsa(jd));
export const siderealMoon = (jd) => norm(moonLongitude(jd) - ayanamsa(jd));
/* Yoga angle: sum of the sidereal longitudes of the Sun and the Moon (27 yogas of 13°20′). */
export const yogaAngle = (jd) => norm(siderealSun(jd) + siderealMoon(jd));

/* Solve f(jd) = target (degrees, circular) near a guess; f advances at ~rate °/day. */
export function solve(f, target, guess, rate) {
  let jd = guess;
  for (let i = 0; i < 40; i++) {
    const diff = wrap180(f(jd) - target);
    if (Math.abs(diff) < 1e-6) break;
    const h = 0.01;
    const slope = wrap180(f(jd + h) - f(jd)) / h || rate;
    jd -= diff / slope;
  }
  return jd;
}

/* New moons (elongation 0) between two instants, as Julian days (UT). */
const SYNODIC = 29.530588853;
export function newMoonsBetween(startMs, endMs) {
  const startJd = jdFromMs(startMs), endJd = jdFromMs(endMs);
  let k = Math.floor((startJd - 2451550.09766) / SYNODIC) - 1;
  const out = [];
  for (;;) {
    const jd = solve(elongation, 0, 2451550.09766 + k * SYNODIC, 12.19);
    if (jd > endJd) break;
    if (jd >= startJd) out.push(jd);
    k++;
  }
  return out;
}

/* Instant when the elongation reaches 12·k degrees within a lunation that starts at newMoonJd. */
export const tithiStartJd = (newMoonJd, k) => k === 0 ? newMoonJd : solve(elongation, 12 * k, newMoonJd + k * SYNODIC / 30, 12.19);

/* Sidereal solar ingress (sankranti) into rashi r (0 = Mesha) near a guess. */
export const sankrantiJd = (rashi, guessJd) => solve(siderealSun, rashi * 30, guessJd, 0.9856);

/* ---------- sunrise and sunset at Kathmandu ---------- */
function sunEquatorial(jd) {
  const T = centuries(jd);
  const L0 = norm(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const lambda = sunLongitude(jd) * D2R;
  const omega = (125.04 - 1934.136 * T) * D2R;
  const eps = (23.439291 - 0.0130042 * T + 0.00256 * Math.cos(omega)) * D2R;
  const dec = Math.asin(Math.sin(eps) * Math.sin(lambda));
  const ra = norm(Math.atan2(Math.cos(eps) * Math.sin(lambda), Math.cos(lambda)) / D2R);
  const eqTimeMin = 4 * wrap180(L0 - 0.0057183 - ra);
  return { dec, eqTimeMin };
}

/* Sunrise or sunset (upper limb with refraction, h0 = −0.833°) on a Nepal civil date.
   dayUtcMs is Date.UTC(year, month, day) of that civil date. Returns epoch ms. */
export function sunEvent(dayUtcMs, rising, place = KATHMANDU) {
  const phi = place.lat * D2R;
  const h0 = -0.833 * D2R;
  let minutes = 720 - 4 * place.lon + (rising ? -360 : 360);
  for (let i = 0; i < 3; i++) {
    const { dec, eqTimeMin } = sunEquatorial(jdFromMs(dayUtcMs + minutes * 60000));
    const cosH = (Math.sin(h0) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec));
    const H = Math.acos(Math.max(-1, Math.min(1, cosH))) / D2R;
    const noon = 720 - 4 * place.lon - eqTimeMin;
    minutes = rising ? noon - 4 * H : noon + 4 * H;
  }
  return Math.round(dayUtcMs + minutes * 60000);
}

/* ---------- names ---------- */
export const TITHI_NE = ["प्रतिपदा", "द्वितीया", "तृतीया", "चतुर्थी", "पञ्चमी", "षष्ठी", "सप्तमी", "अष्टमी", "नवमी", "दशमी", "एकादशी", "द्वादशी", "त्रयोदशी", "चतुर्दशी", "पूर्णिमा", "औंसी"];
export const TITHI_EN = ["Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Purnima", "Aunsi"];
/* Lunar months, index 0 = Chaitra. */
export const LUNAR_MONTH_NE = ["चैत्र", "वैशाख", "ज्येष्ठ", "आषाढ", "श्रावण", "भाद्र", "आश्विन", "कार्तिक", "मार्गशीर्ष", "पौष", "माघ", "फाल्गुन"];
export const LUNAR_MONTH_EN = ["Chaitra", "Baisakh", "Jestha", "Ashadh", "Shrawan", "Bhadra", "Ashwin", "Kartik", "Mangsir", "Poush", "Magh", "Falgun"];
export const NAKSHATRA_NE = ["अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृगशिरा", "आर्द्रा", "पुनर्वसु", "पुष्य", "आश्लेषा", "मघा", "पूर्वफाल्गुनी", "उत्तरफाल्गुनी", "हस्त", "चित्रा", "स्वाती", "विशाखा", "अनुराधा", "ज्येष्ठा", "मूल", "पूर्वाषाढा", "उत्तराषाढा", "श्रवण", "धनिष्ठा", "शतभिषा", "पूर्वभाद्रपद", "उत्तरभाद्रपद", "रेवती"];
export const NAKSHATRA_EN = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];

/* Yogas, index 0 = Vishkambha (sum of sidereal Sun and Moon, 13°20′ each). */
export const YOGA_NE = ["विष्कम्भ", "प्रीति", "आयुष्मान्", "सौभाग्य", "शोभन", "अतिगण्ड", "सुकर्मा", "धृति", "शूल", "गण्ड", "वृद्धि", "ध्रुव", "व्याघात", "हर्षण", "वज्र", "सिद्धि", "व्यतीपात", "वरीयान्", "परिघ", "शिव", "सिद्ध", "साध्य", "शुभ", "शुक्ल", "ब्रह्म", "ऐन्द्र", "वैधृति"];
export const YOGA_EN = ["Vishkambha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda", "Sukarma", "Dhriti", "Shula", "Ganda", "Vriddhi", "Dhruva", "Vyaghata", "Harshana", "Vajra", "Siddhi", "Vyatipata", "Variyana", "Parigha", "Shiva", "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma", "Indra", "Vaidhriti"];
/* Karanas: 7 movable (repeating) then 4 fixed. */
export const KARANA_NE = ["बव", "बालव", "कौलव", "तैतिल", "गर", "वणिज", "विष्टि", "शकुनि", "चतुष्पद", "नाग", "किंस्तुघ्न"];
export const KARANA_EN = ["Bava", "Balava", "Kaulava", "Taitila", "Gara", "Vanija", "Vishti (Bhadra)", "Shakuni", "Chatushpada", "Naga", "Kimstughna"];
/* Half-tithi number 0–59 (elongation / 6°) → index into KARANA_NE/EN. */
export const karanaNameIndex = (k) => k === 0 ? 10 : k >= 57 ? 7 + (k - 57) : (k - 1) % 7;
/* Sidereal signs (rashi), index 0 = Mesha. */
export const RASHI_NE = ["मेष", "वृष", "मिथुन", "कर्कट", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुम्भ", "मीन"];
export const RASHI_EN = ["Mesha (Aries)", "Vrisha (Taurus)", "Mithuna (Gemini)", "Karkata (Cancer)", "Simha (Leo)", "Kanya (Virgo)", "Tula (Libra)", "Vrishchika (Scorpio)", "Dhanu (Sagittarius)", "Makara (Capricorn)", "Kumbha (Aquarius)", "Meena (Pisces)"];

/* Tithi number 1–30 (1–15 shukla, 16–29 krishna, 30 aunsi) → index into TITHI_NE/EN. */
export const tithiNameIndex = (n) => n === 30 ? 15 : (n - 1) % 15;

/* ---------- moonrise and moonset (Meeus ch. 15 horizon crossing) ---------- */
function moonEquatorial(jd) {
  const T = centuries(jd);
  const lambda = moonLongitude(jd) * D2R;
  const F = (93.272095 + 483202.0175233 * T) * D2R;
  const D = (297.8501921 + 445267.1114034 * T) * D2R;
  const Mp = (134.9633964 + 477198.8675055 * T) * D2R;
  /* Leading Meeus table 47.B latitude terms (accurate to ~0.05° for rise/set) */
  const beta = (5.128122 * Math.sin(F) + 0.280602 * Math.sin(Mp + F) + 0.277693 * Math.sin(Mp - F) + 0.173237 * Math.sin(2 * D - F)) * D2R;
  const omega = (125.04452 - 1934.136261 * T) * D2R;
  const eps = (23.439291 - 0.0130042 * T + 0.00256 * Math.cos(omega)) * D2R;
  const sinDec = Math.sin(beta) * Math.cos(eps) + Math.cos(beta) * Math.sin(eps) * Math.sin(lambda);
  const dec = Math.asin(Math.max(-1, Math.min(1, sinDec)));
  const ra = norm(Math.atan2(Math.sin(lambda) * Math.cos(eps) - Math.tan(beta) * Math.sin(eps), Math.cos(lambda)) / D2R);
  return { ra, dec };
}

function gmstDeg(jd) {
  const T = (jd - 2451545.0) / 36525;
  return norm(280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T - T * T * T / 38710000);
}

function moonAltitude(ms, place) {
  const jd = jdFromMs(ms);
  const { ra, dec } = moonEquatorial(jd);
  const lst = norm(gmstDeg(jd) + place.lon);
  const H = (lst - ra) * D2R;
  const phi = place.lat * D2R;
  const sinAlt = Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H);
  return Math.asin(Math.max(-1, Math.min(1, sinAlt))) / D2R;
}

/* Compute moonrise and moonset epoch ms within a local civil day (returns null if no crossing). */
export function moonRiseSet(dayUtcMs, place = KATHMANDU) {
  const offsetMs = (place.offsetMin || 345) * 60000;
  const localMidnightUtc = dayUtcMs - offsetMs;
  const h0 = 0.125; /* standard apparent altitude accounting for parallax and refraction */
  let rise = null, set = null;
  const stepMs = 30 * 60000;
  let prevMs = localMidnightUtc;
  let prevAlt = moonAltitude(prevMs, place) - h0;
  for (let m = stepMs; m <= DAY_MS; m += stepMs) {
    const curMs = localMidnightUtc + m;
    const curAlt = moonAltitude(curMs, place) - h0;
    if ((prevAlt < 0 && curAlt >= 0) || (prevAlt >= 0 && curAlt < 0)) {
      let lo = prevMs, hi = curMs, aLo = prevAlt;
      for (let i = 0; i < 8; i++) {
        const mid = (lo + hi) / 2;
        const aMid = moonAltitude(mid, place) - h0;
        if ((aLo < 0 && aMid < 0) || (aLo >= 0 && aMid >= 0)) { lo = mid; aLo = aMid; } else { hi = mid; }
      }
      const crossing = Math.round((lo + hi) / 2);
      if (prevAlt < 0 && rise === null) rise = crossing;
      if (prevAlt >= 0 && set === null) set = crossing;
    }
    prevMs = curMs;
    prevAlt = curAlt;
  }
  return { rise, set };
}

/* Human-readable lunar phase name and illumination percentage from elongation [0, 360). */
export function lunarPhaseInfo(elong) {
  const e = norm(elong);
  const illumination = Math.round(((1 - Math.cos(e * D2R)) / 2) * 100);
  if (e < 11.25 || e >= 348.75) return { id: "new", ne: "औंसी (अमावस्या)", en: "New Moon", illumination };
  if (e < 78.75) return { id: "waxing_crescent", ne: "बढ्दो अर्धचन्द्र", en: "Waxing Crescent", illumination };
  if (e < 101.25) return { id: "first_quarter", ne: "प्रथम चतुर्थांश", en: "First Quarter", illumination };
  if (e < 168.75) return { id: "waxing_gibbous", ne: "बढ्दो चन्द्र", en: "Waxing Gibbous", illumination };
  if (e < 191.25) return { id: "full", ne: "पूर्णिमा", en: "Full Moon", illumination };
  if (e < 258.75) return { id: "waning_gibbous", ne: "घट्दो चन्द्र", en: "Waning Gibbous", illumination };
  if (e < 281.25) return { id: "last_quarter", ne: "अन्तिम चतुर्थांश", en: "Last Quarter", illumination };
  return { id: "waning_crescent", ne: "घट्दो अर्धचन्द्र", en: "Waning Crescent", illumination };
}
