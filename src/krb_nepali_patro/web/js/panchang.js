/* SPDX-License-Identifier: MIT */
/* Daily panchang and computed festivals (parva) for Nepal, from the project's own astronomy in astro.js.
   No festival or tithi table is bundled: every date is calculated on this device from rules.
   Conventions (documented in docs/DECISIONS.md):
   - Place: Kathmandu (27.7172 N, 85.3240 E), Nepal Standard Time UTC+05:45.
   - Daily tithi: the tithi prevailing at local sunrise (udaya tithi).
   - Lunar months: amanta lunations (new moon to new moon) named by the sidereal sign (Lahiri ayanamsa)
     the Sun occupies at the opening new moon; a lunation with no sankranti is adhik (extra).
   - Month names shown with a paksha follow the purnimanta usage of Nepali panchangs: the krishna paksha
     takes the name of the following month (e.g. Laxmi Puja = Kartik krishna aunsi).
   - Festivals: each rule names month, paksha, tithi and the time of day at which the tithi must prevail
     (sunrise, midday, afternoon, sunset, or midnight); see RULES. Results may differ by a day from the
     official panchang or government notice. */
import * as A from "./astro.js";

const NPT = A.KATHMANDU.offsetMin * 60000;
let activePlace = A.KATHMANDU;
export const getPlace = () => activePlace;
export function setPlace(placeOrId) {
  const next = typeof placeOrId === "string" ? A.locationById(placeOrId) : (placeOrId || A.KATHMANDU);
  if (next.id !== activePlace.id) {
    activePlace = next;
    sunCache.clear();
    dayCache.clear();
    moonCache.clear();
  }
  return activePlace;
}
const pad = (n) => String(n).padStart(2, "0");
export const isoOf = (dayUtcMs) => new Date(dayUtcMs).toISOString().slice(0, 10);
export const dayOfIso = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
/* Nepal civil date (as UTC midnight ms) containing an instant. */
export const civilDay = (ms) => { const d = new Date(ms + NPT); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
export const nptClock = (ms) => { const d = new Date(ms + NPT); return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };

/* ---------- lunations ---------- */
let LUN = [];          /* [{ nm, next, month (amanta, 0 = Chaitra), adhik, starts: null | number[31] }] */
let LUN_RANGE = [0, 0];

export function prepare(startMs, endMs) {
  if (LUN.length && startMs >= LUN_RANGE[0] && endMs <= LUN_RANGE[1]) return;
  const from = startMs - 45 * A.DAY_MS, to = endMs + 45 * A.DAY_MS;
  const nms = A.newMoonsBetween(from, to);
  LUN = [];
  for (let i = 0; i < nms.length - 1; i++) {
    const r0 = Math.floor(A.siderealSun(nms[i]) / 30), r1 = Math.floor(A.siderealSun(nms[i + 1]) / 30);
    LUN.push({ nm: nms[i], next: nms[i + 1], month: (r0 + 1) % 12, adhik: r0 === r1, kshayaAfter: (r1 - r0 + 12) % 12 === 2, starts: null });
  }
  LUN_RANGE = [A.msFromJd(LUN[0].nm), A.msFromJd(LUN[LUN.length - 1].next)];
  sunCache.clear(); dayCache.clear(); moonCache.clear(); festCache = null;
}
export const lunations = () => LUN;

function lunationAt(jd) {
  let lo = 0, hi = LUN.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (jd < LUN[mid].nm) hi = mid - 1; else if (jd >= LUN[mid].next) lo = mid + 1; else return mid;
  }
  return -1;
}
/* Start instants (JD) of tithi 1..30 of a lunation, plus the next new moon at index 30. */
function starts(L) {
  if (!L.starts) {
    L.starts = [L.nm];
    for (let k = 1; k < 30; k++) L.starts.push(A.tithiStartJd(L.nm, k));
    L.starts.push(L.next);
  }
  return L.starts;
}

/* Tithi (1..30) prevailing at an instant, with its lunation and the instant it ends. */
export function tithiAt(ms) {
  const jd = A.jdFromMs(ms);
  const li = lunationAt(jd);
  if (li < 0) return null;
  const L = LUN[li];
  const n = Math.min(30, Math.floor(A.elongation(jd) / 12) + 1);
  const s = starts(L);
  let k = n;
  if (jd < s[k - 1]) k = Math.max(1, k - 1); else if (jd >= s[k]) k = Math.min(30, k + 1);
  return { n: k, lunation: li, start: A.msFromJd(s[k - 1]), end: A.msFromJd(s[k]) };
}

/* ---------- day info ---------- */
const sunCache = new Map();
const moonCache = new Map();
export function sunTimes(dayUtcMs) {
  let v = sunCache.get(dayUtcMs);
  if (!v) { v = { rise: A.sunEvent(dayUtcMs, true, activePlace), set: A.sunEvent(dayUtcMs, false, activePlace) }; sunCache.set(dayUtcMs, v); }
  return v;
}
export function moonTimes(dayUtcMs) {
  let v = moonCache.get(dayUtcMs);
  if (!v) { v = A.moonRiseSet(dayUtcMs, activePlace); moonCache.set(dayUtcMs, v); }
  return v;
}
const AT = {
  sunrise: (d) => sunTimes(d).rise,
  madhyahna: (d) => { const s = sunTimes(d); return s.rise + (s.set - s.rise) * 0.5; },
  aparahna: (d) => { const s = sunTimes(d); return s.rise + (s.set - s.rise) * 0.7; },
  sunset: (d) => sunTimes(d).set,
  pradosh: (d) => sunTimes(d).set + 30 * 60000,
  nishita: (d) => (sunTimes(d).set + sunTimes(d + A.DAY_MS).rise) / 2
};

export const purnimantaMonth = (amanta, n) => n > 15 ? (amanta + 1) % 12 : amanta;

/* Rahu Kaal, Yamaganda, Gulika Kaal: daytime split into eight equal parts; index depends on weekday (0=Sun..6=Sat). */
const RAHU_PART = [7, 1, 6, 4, 5, 3, 2];
const YAMA_PART = [4, 3, 2, 1, 0, 6, 5];
const GULIKA_PART = [6, 5, 4, 3, 2, 1, 0];
function dayPart(rise, set, idx) {
  const part = (set - rise) / 8;
  const start = Math.round(rise + idx * part);
  return { start, end: Math.round(start + part) };
}
export const rahuKaal = (rise, set, dow) => dayPart(rise, set, RAHU_PART[dow]);
export const yamaganda = (rise, set, dow) => dayPart(rise, set, YAMA_PART[dow]);
export const gulikaKaal = (rise, set, dow) => dayPart(rise, set, GULIKA_PART[dow]);
/* Abhijit Muhurat: middle 48-minute window (8th of 15 daytime muhurtas). */
export function abhijitMuhurat(rise, set) {
  const muhurta = (set - rise) / 15;
  const start = Math.round(rise + 7 * muhurta);
  return { start, end: Math.round(start + muhurta) };
}

/* Choghadiya: 8 daytime and 8 nighttime slots based on weekday ruler. */
const CHOG_NAMES = [
  { id: "udveg", ne: "उद्वेग", en: "Udveg", quality: "bad" },
  { id: "chal", ne: "चर", en: "Chal", quality: "neutral" },
  { id: "labh", ne: "लाभ", en: "Labh", quality: "good" },
  { id: "amrit", ne: "अमृत", en: "Amrit", quality: "best" },
  { id: "kaal", ne: "काल", en: "Kaal", quality: "bad" },
  { id: "shubh", ne: "शुभ", en: "Shubh", quality: "good" },
  { id: "rog", ne: "रोग", en: "Rog", quality: "bad" }
];
const DAY_CHOG_START = [0, 3, 6, 2, 5, 1, 4]; /* Sun..Sat */
const NIGHT_CHOG_START = [5, 1, 4, 0, 3, 6, 2];
export function choghadiya(rise, set, nextRise, dow) {
  const dayLen = (set - rise) / 8;
  const nightLen = (nextRise - set) / 8;
  const day = [];
  const night = [];
  for (let i = 0; i < 8; i++) {
    const dc = CHOG_NAMES[(DAY_CHOG_START[dow] + i) % 7];
    day.push({ ...dc, start: Math.round(rise + i * dayLen), end: Math.round(rise + (i + 1) * dayLen) });
    const nc = CHOG_NAMES[(NIGHT_CHOG_START[dow] + i) % 7];
    night.push({ ...nc, start: Math.round(set + i * nightLen), end: Math.round(set + (i + 1) * nightLen) });
  }
  return { day, night };
}

const dayCache = new Map();
/* Panchang for a Nepal civil date given as UTC-midnight ms. */
export function dayInfo(dayUtcMs) {
  let v = dayCache.get(dayUtcMs);
  if (v !== undefined) return v;
  const { rise, set } = sunTimes(dayUtcMs);
  const t = tithiAt(rise);
  if (!t) { dayCache.set(dayUtcMs, null); return null; }
  const L = LUN[t.lunation];
  const jd = A.jdFromMs(rise);
  const nak = Math.floor(A.siderealMoon(jd) / (360 / 27)) % 27;
  const elong = A.elongation(jd);
  const nakEnd = A.msFromJd(A.solve(A.siderealMoon, ((nak + 1) * 360 / 27) % 360, jd + (((nak + 1) * 360 / 27 - A.siderealMoon(jd) + 360) % 360) / 13.18, 13.18));
  const yAng = A.yogaAngle(jd);
  const yoga = Math.floor(yAng / (360 / 27)) % 27;
  const yogaEnd = A.msFromJd(A.solve(A.yogaAngle, ((yoga + 1) * 360 / 27) % 360, jd + (((yoga + 1) * 360 / 27 - yAng + 360) % 360) / 14.17, 14.17));
  const half = Math.min(59, Math.floor(elong / 6));
  const karanaEnd = A.msFromJd(A.solve(A.elongation, ((half + 1) * 6) % 360, jd + (((half + 1) * 6 - elong + 360) % 360) / 12.19, 12.19));
  const nextRise = sunTimes(dayUtcMs + A.DAY_MS).rise;
  const next = tithiAt(nextRise);
  const dow = new Date(dayUtcMs).getUTCDay();
  const phase = A.lunarPhaseInfo(elong);
  v = {
    place: activePlace.id,
    sunrise: rise, sunset: set,
    tithi: t.n, paksha: t.n <= 15 ? "shukla" : "krishna", tithiEnd: t.end,
    /* a tithi that begins and ends between two sunrises is kshaya (skipped) */
    kshayaNext: Boolean(next && next.n !== (t.n % 30) + 1 && next.n !== t.n),
    vriddhi: Boolean(next && next.n === t.n),
    amanta: L.month, adhik: L.adhik, month: purnimantaMonth(L.month, t.n),
    nakshatra: nak, nakshatraEnd: nakEnd, yoga, yogaEnd, karana: half, karanaEnd,
    moonRashi: Math.floor(A.siderealMoon(jd) / 30) % 12, sunRashi: Math.floor(A.siderealSun(jd) / 30) % 12,
    rahuKaal: rahuKaal(rise, set, dow),
    yamaganda: yamaganda(rise, set, dow),
    gulikaKaal: gulikaKaal(rise, set, dow),
    abhijit: abhijitMuhurat(rise, set),
    choghadiya: choghadiya(rise, set, nextRise, dow),
    illumination: (1 - Math.cos(elong * Math.PI / 180)) / 2,
    lunarPhase: phase,
    elongation: elong
  };
  dayCache.set(dayUtcMs, v);
  return v;
}

/* ---------- festival rules ---------- */
/* m: lunar month (0 = Chaitra … 11 = Falgun, purnimanta naming); p: S (shukla) / K (krishna);
   t: 1–15 (15 = purnima in S, aunsi in K); at: time of day the tithi must prevail; pick: first/last day if two qualify;
   major: shown in red like Saturdays (a computed marker, not an official holiday list). */
export const RULES = [
  { id: "ram_navami", m: 0, p: "S", t: 9, at: "sunrise", ne: "रामनवमी", en: "Ram Navami", major: true },
  { id: "chaite_dashain", m: 0, p: "S", t: 8, at: "sunrise", ne: "चैते दशैं", en: "Chaite Dashain" },
  { id: "ghode_jatra", m: 0, p: "K", t: 15, at: "sunrise", ne: "घोडेजात्रा", en: "Ghode Jatra" },
  { id: "akshaya_tritiya", m: 1, p: "S", t: 3, at: "sunrise", ne: "अक्षय तृतीया", en: "Akshaya Tritiya" },
  { id: "buddha_jayanti", m: 1, p: "S", t: 15, at: "sunrise", ne: "बुद्ध जयन्ती / उभौली", en: "Buddha Jayanti / Ubhauli", major: true },
  { id: "mata_tirtha", m: 1, p: "K", t: 15, at: "sunrise", ne: "माता तीर्थ औंसी (आमाको मुख हेर्ने दिन)", en: "Mata Tirtha Aunsi (Mother's Day)" },
  { id: "harishayani", m: 3, p: "S", t: 11, at: "sunrise", ne: "हरिशयनी एकादशी", en: "Harishayani Ekadashi" },
  { id: "guru_purnima", m: 3, p: "S", t: 15, at: "sunrise", ne: "गुरु पूर्णिमा", en: "Guru Purnima" },
  { id: "naag_panchami", m: 4, p: "S", t: 5, at: "sunrise", ne: "नागपञ्चमी", en: "Naag Panchami" },
  { id: "janai_purnima", m: 4, p: "S", t: 15, at: "sunrise", ne: "जनै पूर्णिमा / रक्षाबन्धन", en: "Janai Purnima / Raksha Bandhan", major: true },
  { id: "gai_jatra", m: 5, p: "K", t: 1, at: "sunrise", ne: "गाईजात्रा", en: "Gai Jatra" },
  { id: "janmashtami", m: 5, p: "K", t: 8, at: "sunrise", ne: "श्रीकृष्ण जन्माष्टमी", en: "Shree Krishna Janmashtami", major: true },
  { id: "kushe_aunsi", m: 5, p: "K", t: 15, at: "sunrise", ne: "कुशे औंसी (बुवाको मुख हेर्ने दिन)", en: "Kushe Aunsi (Father's Day)" },
  { id: "teej", m: 5, p: "S", t: 3, at: "sunrise", ne: "हरितालिका तीज", en: "Haritalika Teej", major: true },
  { id: "ganesh_chaturthi", m: 5, p: "S", t: 4, at: "madhyahna", ne: "गणेश चतुर्थी", en: "Ganesh Chaturthi" },
  { id: "rishi_panchami", m: 5, p: "S", t: 5, at: "madhyahna", ne: "ऋषिपञ्चमी", en: "Rishi Panchami" },
  { id: "indra_jatra", m: 5, p: "S", t: 14, at: "sunrise", ne: "इन्द्रजात्रा", en: "Indra Jatra" },
  { id: "ghatasthapana", m: 6, p: "S", t: 1, at: "sunrise", ne: "घटस्थापना", en: "Ghatasthapana", major: true },
  { id: "fulpati", m: 6, p: "S", t: 7, at: "sunrise", ne: "फूलपाती", en: "Fulpati", major: true },
  { id: "maha_ashtami", m: 6, p: "S", t: 8, at: "sunrise", ne: "महाअष्टमी", en: "Maha Ashtami", major: true },
  { id: "maha_navami", m: 6, p: "S", t: 9, at: "madhyahna", ne: "महानवमी", en: "Maha Navami", major: true },
  { id: "vijaya_dashami", m: 6, p: "S", t: 10, at: "aparahna", ne: "विजया दशमी", en: "Vijaya Dashami", major: true },
  { id: "kojagrat_purnima", m: 6, p: "S", t: 15, at: "nishita", ne: "कोजाग्रत पूर्णिमा", en: "Kojagrat Purnima" },
  { id: "laxmi_puja", m: 7, p: "K", t: 15, at: "pradosh", ne: "लक्ष्मी पूजा", en: "Laxmi Puja", major: true },
  { id: "kukur_tihar", m: 7, p: "K", t: 14, at: "sunrise", ne: "कुकुर तिहार / नरक चतुर्दशी", en: "Kukur Tihar / Narak Chaturdashi", major: true },
  { id: "govardhan_puja", m: 7, p: "S", t: 1, at: "sunrise", ne: "गोवर्धन पूजा / म्ह पूजा", en: "Govardhan Puja / Mha Puja", major: true },
  { id: "bhai_tika", m: 7, p: "S", t: 2, at: "sunrise", ne: "भाइटीका", en: "Bhai Tika", major: true },
  { id: "chhath", m: 7, p: "S", t: 6, at: "sunset", ne: "छठ पर्व", en: "Chhath Parva", major: true },
  { id: "haribodhini", m: 7, p: "S", t: 11, at: "sunrise", ne: "हरिबोधिनी एकादशी", en: "Haribodhini Ekadashi" },
  { id: "bala_chaturdashi", m: 8, p: "K", t: 14, at: "sunrise", ne: "बाला चतुर्दशी", en: "Bala Chaturdashi" },
  { id: "bibaha_panchami", m: 8, p: "S", t: 5, at: "sunrise", ne: "विवाह पञ्चमी", en: "Bibaha Panchami" },
  { id: "udhauli", m: 8, p: "S", t: 15, at: "sunrise", ne: "उधौली / योमरी पुन्ही", en: "Udhauli / Yomari Punhi" },
  { id: "sonam_lhosar", m: 10, p: "S", t: 1, at: "sunrise", ne: "सोनाम ल्होसार", en: "Sonam Lhosar", major: true },
  { id: "shree_panchami", m: 10, p: "S", t: 5, at: "madhyahna", ne: "श्रीपञ्चमी / सरस्वती पूजा", en: "Shree Panchami / Saraswati Puja", major: true },
  { id: "shivaratri", m: 11, p: "K", t: 14, at: "nishita", ne: "महाशिवरात्रि", en: "Maha Shivaratri", major: true },
  { id: "holi_hills", m: 11, p: "S", t: 15, at: "pradosh", ne: "फागु पूर्णिमा (पहाड)", en: "Fagu Purnima (Hills)", major: true }
];
/* Rules defined relative to another computed festival (days offset). */
export const RELATIVE = [
  { id: "kag_tihar", of: "kukur_tihar", days: -1, ne: "काग तिहार", en: "Kag Tihar" },
  { id: "holi_terai", of: "holi_hills", days: 1, ne: "फागु पूर्णिमा (तराई)", en: "Fagu Purnima (Terai)", major: true }
];
/* Fixed Bikram Sambat dates (public facts about national days). */
export const FIXED_BS = [
  { id: "new_year", month: 1, day: 1, ne: "नयाँ वर्ष", en: "Nepali New Year", major: true },
  { id: "loktantra", month: 1, day: 11, ne: "लोकतन्त्र दिवस", en: "Loktantra Diwas (Democracy Day)" },
  { id: "ganatantra", month: 2, day: 15, ne: "गणतन्त्र दिवस", en: "Ganatantra Diwas (Republic Day)", major: true },
  { id: "saune_sankranti", month: 4, day: 1, ne: "साउने संक्रान्ति", en: "Saune Sankranti" },
  { id: "sambidhan", month: 6, day: 3, ne: "संविधान दिवस", en: "Constitution Day", major: true },
  { id: "tamu_lhosar", month: 9, day: 15, ne: "तमु ल्होसार", en: "Tamu Lhosar", major: true },
  { id: "prithvi_jayanti", month: 9, day: 27, ne: "पृथ्वी जयन्ती", en: "Prithvi Jayanti", major: true },
  { id: "maghe_sankranti", month: 10, day: 1, ne: "माघे संक्रान्ति", en: "Maghe Sankranti", major: true },
  { id: "shahid_diwas", month: 10, day: 16, ne: "शहीद दिवस", en: "Martyrs' Day" },
  { id: "prajatantra", month: 11, day: 7, ne: "प्रजातन्त्र दिवस", en: "Prajatantra Diwas (Democracy Day)", major: true }
];
/* Fixed AD (Gregorian) observances. */
export const FIXED_AD = [
  { id: "womens_day", month: 3, day: 8, ne: "अन्तर्राष्ट्रिय नारी दिवस", en: "International Women's Day" },
  { id: "labour_day", month: 5, day: 1, ne: "मजदुर दिवस", en: "International Labour Day" },
  { id: "christmas", month: 12, day: 25, ne: "क्रिसमस", en: "Christmas Day" }
];

/* Civil day on which a rule's tithi is observed, for one lunation. */
function observeDay(rule, L) {
  const k = rule.p === "S" ? rule.t : 15 + rule.t;
  const s = starts(L);
  const start = A.msFromJd(s[k - 1]), end = A.msFromJd(s[k]);
  const at = AT[rule.at];
  const first = civilDay(start) - 2 * A.DAY_MS, last = civilDay(end) + A.DAY_MS;
  const hits = [];
  for (let d = first; d <= last; d += A.DAY_MS) { const x = at(d); if (x >= start && x < end) hits.push(d); }
  if (hits.length) return rule.pick === "last" ? hits[hits.length - 1] : hits[0];
  /* the tithi never covers that time of day (kshaya): observe on the day it begins after that time */
  for (let d = first; d <= last; d += A.DAY_MS) if (at(d) < start && at(d + A.DAY_MS) >= end) return d;
  return null;
}

let festCache = null;
/* All computed festivals and national days between two instants: Map ISO date → [{ id, ne, en, major, kind }].
   bsToAdMs(year, month, day) → UTC-midnight ms or null; bsYears: the supported BS years. */
export function buildFestivals(startMs, endMs, bsToAdMs, bsYears) {
  prepare(startMs, endMs);
  if (festCache && festCache.key === `${startMs}:${endMs}`) return festCache.map;
  const map = new Map();
  const byId = new Map();
  const add = (d, f, kind) => {
    if (d === null || d < startMs || d > endMs) return;
    const iso = isoOf(d);
    if (!map.has(iso)) map.set(iso, []);
    map.get(iso).push({ id: f.id, ne: f.ne, en: f.en, major: Boolean(f.major), kind });
    if (!byId.has(f.id)) byId.set(f.id, []);
    byId.get(f.id).push(d);
  };
  for (const rule of RULES) {
    const amanta = rule.p === "S" ? rule.m : (rule.m + 11) % 12;
    for (const L of LUN) if (L.month === amanta && !L.adhik) add(observeDay(rule, L), rule, "parva");
  }
  for (const r of RELATIVE) for (const d of byId.get(r.of) || []) add(d + r.days * A.DAY_MS, r, "parva");
  for (const y of bsYears) for (const f of FIXED_BS) { const d = bsToAdMs(y, f.month, f.day); if (d !== null) add(d, f, "diwas"); }
  const y0 = new Date(startMs).getUTCFullYear(), y1 = new Date(endMs).getUTCFullYear();
  for (let y = y0; y <= y1; y++) for (const f of FIXED_AD) add(Date.UTC(y, f.month - 1, f.day), f, "diwas");
  for (const list of map.values()) list.sort((a, b) => Number(b.major) - Number(a.major));
  festCache = { key: `${startMs}:${endMs}`, map };
  return map;
}

/* Sidereal sankranti instants (ms) between two instants, with the rashi entered (0 = Mesha). */
export function sankrantis(startMs, endMs) {
  const out = [];
  let jd = A.jdFromMs(startMs);
  const endJd = A.jdFromMs(endMs);
  let r = Math.floor(A.siderealSun(jd) / 30);
  for (;;) {
    r = (r + 1) % 12;
    const guess = jd + ((r * 30 - A.siderealSun(jd) + 360) % 360) / 0.9856;
    const x = A.sankrantiJd(r, guess);
    if (x > endJd) break;
    out.push({ ms: A.msFromJd(x), rashi: r });
    jd = x + 1;
  }
  return out;
}
