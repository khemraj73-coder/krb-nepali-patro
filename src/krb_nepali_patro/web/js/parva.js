/* SPDX-License-Identifier: MIT */
/* Glue between the calendar UI and the computed panchang (panchang.js): tithi per BS date,
   festivals (parva) and national days, moon phase icons and the festivals .ics export. */
import { state } from "./state.js";
import { digits, t } from "./i18n.js";
import { bsToAd, adToBs, addDays } from "./calendar.js";
import { keyOf } from "./util.js";
import * as P from "./panchang.js";
import { TITHI_NE, TITHI_EN, LUNAR_MONTH_NE, LUNAR_MONTH_EN, NAKSHATRA_NE, NAKSHATRA_EN, YOGA_NE, YOGA_EN, KARANA_NE, KARANA_EN, RASHI_NE, RASHI_EN, tithiNameIndex, karanaNameIndex, DAY_MS } from "./astro.js";

let festMap = null;
let range = null;

export function initParva() {
  const years = state.years;
  const first = bsToAd({ year: years[0], month: 1, day: 1 }).getTime();
  const lastRow = state.calendar.years.find((r) => r.year === years[years.length - 1]);
  const last = new Date(lastRow.ad_start + "T00:00:00Z").getTime() + (lastRow.days_in_year - 1) * DAY_MS;
  range = [first, last];
  P.prepare(first, last);
}

function festivals() {
  if (!festMap) {
    festMap = P.buildFestivals(range[0], range[1], (y, m, d) => { const ad = bsToAd({ year: y, month: m, day: d }); return ad ? ad.getTime() : null; }, state.years);
  }
  return festMap;
}

const adMs = (bs) => { const ad = bsToAd(bs); return ad ? ad.getTime() : null; };

/* Panchang for a BS date, or null outside the computed range. */
export function panchangOn(bs) {
  const ms = adMs(bs);
  return ms === null ? null : P.dayInfo(ms);
}

/* Moonrise/moonset for a BS date (lazy, cached per location). */
export function moonTimesOn(bs) {
  const ms = adMs(bs);
  return ms === null ? null : P.moonTimes(ms);
}

export const getPanchangPlace = () => P.getPlace();
export function setPanchangPlace(placeId) {
  return P.setPlace(placeId);
}

/* Nepal Sambat year for a BS date, anchored to computed Kartik Shukla Pratipada (Mha Puja / NS New Year). */
export function nepalSambatOn(bs) {
  const ad = bsToAd(bs);
  if (!ad) return null;
  const adYear = ad.getUTCFullYear();
  const iso = ad.toISOString().slice(0, 10);
  /* Find Mha Puja / Govardhan Puja (Kartik Shukla Pratipada) in this Gregorian year */
  let newYearIso = null;
  for (const [dIso, list] of festivals()) {
    if (dIso.startsWith(`${adYear}-`) && list.some((f) => f.id === "govardhan_puja")) {
      newYearIso = dIso;
      break;
    }
  }
  const nsYear = newYearIso ? (iso >= newYearIso ? adYear - 880 : adYear - 881) : (ad.getUTCMonth() >= 10 ? adYear - 880 : adYear - 881);
  return { year: nsYear, isNewYear: newYearIso === iso };
}

/* Festivals and national days on a BS date (empty when the festival setting is off). */
export function festivalsOn(bs, force = false) {
  if (!state.festivals && !force) return [];
  const ad = bsToAd(bs);
  return ad ? festivals().get(ad.toISOString().slice(0, 10)) || [] : [];
}
export const isMajorDay = (bs) => festivalsOn(bs).some((f) => f.major);
/* Nepal's weekly holidays: Saturday and Sunday (0 = Sunday, 6 = Saturday). Shown in red. */
export const isWeekendDow = (dow) => dow === 0 || dow === 6;
export const festName = (f) => state.lang === "ne" ? f.ne : f.en;

export function tithiName(n) { return (state.lang === "ne" ? TITHI_NE : TITHI_EN)[tithiNameIndex(n)]; }
export function lunarMonthName(m) { return (state.lang === "ne" ? LUNAR_MONTH_NE : LUNAR_MONTH_EN)[m]; }
export function nakshatraName(i) { return (state.lang === "ne" ? NAKSHATRA_NE : NAKSHATRA_EN)[i]; }
export function yogaName(i) { return (state.lang === "ne" ? YOGA_NE : YOGA_EN)[i]; }
export function karanaName(k) { return (state.lang === "ne" ? KARANA_NE : KARANA_EN)[karanaNameIndex(k)]; }
export function rashiName(i) { return (state.lang === "ne" ? RASHI_NE : RASHI_EN)[i]; }
export const pakshaName = (p) => t().paksha[p];
export const clock = (ms) => digits(P.nptClock(ms));

/* "Kartik Shukla Panchami" style line (purnimanta month with paksha). */
export function tithiLine(info) {
  if (!info) return "";
  const adhik = info.adhik ? `${t().adhik} ` : "";
  return `${adhik}${lunarMonthName(info.month)} ${pakshaName(info.paksha)} ${tithiName(info.tithi)}`;
}

/* Small moon-phase SVG from the Moon–Sun elongation (0 = new, 180 = full). */
export function moonSvg(elong, size = 18) {
  const r = 9, c = 10;
  const phase = ((elong % 360) + 360) % 360;
  const k = Math.cos(phase * Math.PI / 180); /* 1 new … -1 full */
  const waxing = phase < 180;
  const rx = Math.abs(k) * r;
  /* lit part: half disc on the lit side plus/minus an ellipse */
  const sweepOuter = waxing ? 1 : 0;
  const sweepInner = (k > 0) === waxing ? 0 : 1;
  const d = `M${c} ${c - r} A${r} ${r} 0 0 ${sweepOuter} ${c} ${c + r} A${rx.toFixed(2)} ${r} 0 0 ${sweepInner} ${c} ${c - r} Z`;
  return `<svg class="moon-icon" width="${size}" height="${size}" viewBox="0 0 20 20" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r}" class="moon-dark"/><path d="${d}" class="moon-lit"/><circle cx="${c}" cy="${c}" r="${r}" class="moon-ring"/></svg>`;
}

/* Upcoming festivals from a BS date for n days: [{ bs, f, days }] in date order. */
export function upcomingFestivals(fromBs, n, majorOnly = false) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const bs = addDays(fromBs, i);
    if (!bs) break;
    for (const f of festivalsOn(bs, true)) if (!majorOnly || f.major) out.push({ bs, f, days: i });
  }
  return out;
}

/* Search festival names in both languages across the bundled range. */
export function searchFestivals(q, limit = 40) {
  const needle = q.trim().toLocaleLowerCase();
  if (!needle) return [];
  const out = [];
  const today = state.today || state.selected;
  const todayMs = adMs(today);
  for (const [iso, list] of festivals()) {
    for (const f of list) if (f.ne.includes(q.trim()) || f.en.toLocaleLowerCase().includes(needle)) {
      const bs = adToBs(new Date(iso + "T00:00:00Z"));
      if (bs) out.push({ bs, f, ms: Date.parse(iso + "T00:00:00Z") });
    }
  }
  /* upcoming first (nearest), then past (most recent) */
  out.sort((a, b) => {
    const fa = a.ms >= todayMs, fb = b.ms >= todayMs;
    if (fa !== fb) return fa ? -1 : 1;
    return fa ? a.ms - b.ms : b.ms - a.ms;
  });
  return out.slice(0, limit);
}

/* RFC 5545 all-day events for the festivals of one BS year. */
export function festivalsIcs(year) {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//KRB Nepali Patro//Computed festivals//EN", "CALSCALE:GREGORIAN",
    "X-WR-CALNAME:KRB Nepali Patro — पर्व तथा दिवस (गणना गरिएको)"];
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/[,;]/g, (m) => "\\" + m);
  let bs = { year, month: 1, day: 1 };
  while (bs && bs.year === year) {
    for (const f of festivalsOn(bs, true)) {
      const ad = bsToAd(bs);
      const ymd = ad.toISOString().slice(0, 10).replace(/-/g, "");
      const next = new Date(ad.getTime() + DAY_MS).toISOString().slice(0, 10).replace(/-/g, "");
      lines.push("BEGIN:VEVENT", `UID:${f.id}-${keyOf(bs)}@krb-nepali-patro`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${ymd}`, `DTEND;VALUE=DATE:${next}`,
        `SUMMARY:${esc(`${f.ne} / ${f.en}`)}`, `DESCRIPTION:${esc(`BS ${keyOf(bs)}. Computed by KRB Nepali Patro; may differ by a day from the official panchang.`)}`,
        "TRANSP:TRANSPARENT", "END:VEVENT");
    }
    bs = addDays(bs, 1);
  }
  lines.push("END:VCALENDAR");
  const enc = new TextEncoder();
  const fold = (line) => {
    const parts = [];
    let cur = "", bytes = 0;
    for (const ch of line) {
      const n = enc.encode(ch).length;
      if (bytes + n > (parts.length ? 74 : 75)) { parts.push(cur); cur = ""; bytes = 0; }
      cur += ch; bytes += n;
    }
    parts.push(cur);
    return parts.join("\r\n ");
  };
  return lines.map(fold).join("\r\n") + "\r\n";
}
