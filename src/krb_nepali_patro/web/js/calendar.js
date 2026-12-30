/* SPDX-License-Identifier: MIT */
/* BS ↔ AD conversion over the bundled MIT-attributed BS 2080-2089 rows. Never extrapolates. */
import { state } from "./state.js";
import { MONTHS_EN, MONTHS_NE, WEEKDAYS_FULL_EN, WEEKDAYS_FULL_NE, NE_DIGITS } from "./i18n.js";

let _cachedSource = null;
let _yearMap = new Map();
let _indexedRows = [];

function ensureIndex() {
  if (!state.calendar || state.calendar === _cachedSource) return;
  _cachedSource = state.calendar;
  _yearMap = new Map();
  _indexedRows = state.calendar.years
    .map((row) => {
      _yearMap.set(row.year, row);
      return { row, startMs: Date.parse(row.ad_start + "T00:00:00Z") };
    })
    .sort((a, b) => a.startMs - b.startMs);
}

export const rowOf = (year) => { if (!state.calendar) return undefined; ensureIndex(); return _yearMap.get(year); };
export const monthLength = (year, month) => { const r = rowOf(year); return r ? r.month_lengths[month - 1] : 0; };
export const inRange = (year) => Boolean(state.calendar && rowOf(year));

export function bsToAd(bs) {
  if (!bs || !state.calendar) return null;
  const row = rowOf(bs.year);
  if (!row || bs.month < 1 || bs.month > 12 || bs.day < 1 || bs.day > row.month_lengths[bs.month - 1]) return null;
  const offset = row.month_lengths.slice(0, bs.month - 1).reduce((s, d) => s + d, 0) + bs.day - 1;
  const ad = new Date(row.ad_start + "T00:00:00Z");
  ad.setUTCDate(ad.getUTCDate() + offset);
  return ad;
}

export function adToBs(ad) {
  if (!state.calendar || !ad) return null;
  ensureIndex();
  const target = ad.getTime();
  let lo = 0, hi = _indexedRows.length - 1, found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (_indexedRows[mid].startMs <= target) { found = mid; lo = mid + 1; } else { hi = mid - 1; }
  }
  if (found >= 0) {
    const { row, startMs } = _indexedRows[found];
    const offset = Math.round((target - startMs) / 86400000);
    if (offset >= 0 && offset < row.days_in_year) {
      let rest = offset;
      for (let m = 0; m < 12; m++) {
        if (rest < row.month_lengths[m]) return { year: row.year, month: m + 1, day: rest + 1 };
        rest -= row.month_lengths[m];
      }
    }
  }
  return null;
}

export const isValidBs = (bs) => Boolean(bsToAd(bs));
export function addDays(bs, n) { const ad = bsToAd(bs); return ad ? adToBs(new Date(ad.getTime() + n * 86400000)) : null; }
export function dayDiff(a, b) { return Math.round((bsToAd(b) - bsToAd(a)) / 86400000); }

export function shiftMonth(ym, delta) {
  let { year, month } = ym;
  month += delta;
  while (month < 1) { month += 12; year -= 1; }
  while (month > 12) { month -= 12; year += 1; }
  return { year, month };
}

export function clampBs(bs) {
  const years = state.years;
  const year = Math.min(Math.max(bs.year, years[0]), years[years.length - 1]);
  const month = Math.min(Math.max(bs.month, 1), 12);
  return { year, month, day: Math.min(Math.max(bs.day, 1), monthLength(year, month)) };
}

export function nepalParts(date) {
  return Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kathmandu", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
  }).formatToParts(date).map((p) => [p.type, p.value]));
}
export function nepalTodayAd() {
  const parts = nepalParts(new Date());
  return new Date(`${parts.year}-${parts.month}-${parts.day}T00:00:00Z`);
}

/* Epoch ms of a Nepal wall-clock time on a BS date. */
export function nepalTime(bs, hhmm) {
  const ad = bsToAd(bs);
  return ad ? new Date(`${ad.toISOString().slice(0, 10)}T${hhmm || "09:00"}:00+05:45`).getTime() : null;
}

/* ---------- date in words (days 1-32 and years BS 2080-2089 only) ---------- */
const NE_DAY_WORDS = ["", "एक", "दुई", "तीन", "चार", "पाँच", "छ", "सात", "आठ", "नौ", "दस", "एघार", "बाह्र", "तेह्र", "चौध", "पन्ध्र", "सोह्र", "सत्र", "अठार", "उन्नाइस", "बीस", "एक्काइस", "बाइस", "तेइस", "चौबीस", "पच्चीस", "छब्बीस", "सत्ताइस", "अट्ठाइस", "उनन्तीस", "तीस", "एकतीस", "बत्तीस"];
const NE_EIGHTIES = ["असी", "एकासी", "बयासी", "त्रियासी", "चौरासी", "पचासी", "छयासी", "सतासी", "अठासी", "उनान्नब्बे"];
const EN_ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const EN_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

export function enNumberWords(n) {
  if (n < 20) return EN_ONES[n];
  if (n < 100) return EN_TENS[Math.floor(n / 10)] + (n % 10 ? "-" + EN_ONES[n % 10] : "");
  if (n < 1000) return EN_ONES[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + enNumberWords(n % 100) : "");
  return enNumberWords(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + enNumberWords(n % 1000) : "");
}
function neYearWords(year) {
  if (year >= 2080 && year <= 2089) return `दुई हजार ${NE_EIGHTIES[year - 2080]}`;
  return String(year).replace(/\d/g, (d) => NE_DIGITS[Number(d)]);
}
export function dateWords(bs) {
  const dow = bsToAd(bs).getUTCDay();
  return {
    ne: `विक्रम संवत् ${neYearWords(bs.year)} साल ${MONTHS_NE[bs.month - 1]} ${NE_DAY_WORDS[bs.day]} गते ${WEEKDAYS_FULL_NE[dow]}`,
    en: `Bikram Sambat ${enNumberWords(bs.year)}, ${MONTHS_EN[bs.month - 1]} ${enNumberWords(bs.day)}, ${WEEKDAYS_FULL_EN[dow]}`
  };
}
