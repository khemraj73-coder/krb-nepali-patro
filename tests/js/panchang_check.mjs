// SPDX-License-Identifier: MIT
// Checks the app's own tithi/festival computation against dates widely reported in Nepali news and
// published holiday notices (facts only; no tables copied). Run: node tests/js/panchang_check.mjs [--json]
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import * as P from "../../src/krb_nepali_patro/web/js/panchang.js";

const here = dirname(fileURLToPath(import.meta.url));
const cal = JSON.parse(readFileSync(join(here, "../../src/krb_nepali_patro/data/bs_calendar.json"), "utf8"));
const rows = cal.years;
const DAY = 86400000;
const bsToAdMs = (y, m, d) => {
  const r = rows.find((x) => x.year === y);
  if (!r || d < 1 || d > r.month_lengths[m - 1]) return null;
  return Date.parse(r.ad_start + "T00:00:00Z") + (r.month_lengths.slice(0, m - 1).reduce((a, b) => a + b, 0) + d - 1) * DAY;
};
const start = Date.parse(rows[0].ad_start + "T00:00:00Z");
const end = Date.parse(rows[rows.length - 1].ad_start + "T00:00:00Z") + (rows[rows.length - 1].days_in_year - 1) * DAY;
const fest = P.buildFestivals(start, end, bsToAdMs, rows.map((r) => r.year));
const dateOf = (id, year) => [...fest.entries()].filter(([iso, l]) => iso.startsWith(String(year)) && l.some((f) => f.id === id)).map(([iso]) => iso).sort();

// [festival id, expected AD date, source]
export const EXPECTED = [
  ["laxmi_puja", "2023-11-12", "The Rising Nepal 2024-11-05 (Laxmi Puja fell on November 12, 2023)"],
  ["shivaratri", "2024-03-08", "timeanddate.com Nepal 2024 / python-holidays"],
  ["holi_hills", "2024-03-24", "timeanddate.com Nepal 2024"],
  ["holi_terai", "2024-03-25", "timeanddate.com Nepal 2024"],
  ["sonam_lhosar", "2024-02-10", "timeanddate.com Nepal 2024"],
  ["ram_navami", "2024-04-17", "Nepal Rastra Bank 2081 holiday list"],
  ["buddha_jayanti", "2024-05-23", "Nepal Rastra Bank 2081 holiday list"],
  ["janai_purnima", "2024-08-19", "Nepal Rastra Bank 2081 holiday list"],
  ["gai_jatra", "2024-08-20", "Nepal Rastra Bank 2081 holiday list"],
  ["janmashtami", "2024-08-26", "Nepal Rastra Bank 2081 holiday list"],
  ["teej", "2024-09-06", "Radio Nepal 2024-09-06"],
  ["indra_jatra", "2024-09-17", "Nepal Rastra Bank 2081 holiday list"],
  ["ghatasthapana", "2024-10-03", "Hamrakura news 2024-10-03"],
  ["fulpati", "2024-10-10", "timeanddate.com Nepal 2024"],
  ["maha_ashtami", "2024-10-11", "khatain.com 2081 holidays (Ashtami & Navami Oct 11)"],
  ["maha_navami", "2024-10-11", "timeanddate.com Nepal 2024"],
  ["vijaya_dashami", "2024-10-12", "timeanddate.com Nepal 2024"],
  ["kag_tihar", "2024-10-30", "The Rising Nepal 2024-10-30 (calendar committee)"],
  ["kukur_tihar", "2024-10-31", "The Rising Nepal 2024-10-31"],
  ["laxmi_puja", "2024-10-31", "The Rising Nepal / Himalayan Times 2024-10-31; committee statement 2024-11-01"],
  ["govardhan_puja", "2024-11-02", "The Himalayan Times 2024-11-01 (committee: Gai Puja Saturday)"],
  ["bhai_tika", "2024-11-03", "The Himalayan Times 2024-11-01"],
  ["chhath", "2024-11-07", "Nepal Rastra Bank 2081 holiday list"],
  ["sonam_lhosar", "2025-01-30", "timeanddate.com Nepal 2025"],
  ["shree_panchami", "2025-02-02", "publicholidayfinder.com Nepal 2025"],
  ["shivaratri", "2025-02-26", "Embassy of Bangladesh Kathmandu 2025 holiday list; NRB"],
  ["holi_hills", "2025-03-13", "Embassy of Bangladesh Kathmandu 2025; NRB"],
  ["holi_terai", "2025-03-14", "Nepal Rastra Bank 2081 holiday list"],
  ["ghode_jatra", "2025-03-29", "publicholidayfinder.com Nepal 2025"],
  ["ram_navami", "2025-04-06", "publicholidayfinder.com Nepal 2025"],
  ["buddha_jayanti", "2025-05-12", "timeanddate.com Nepal 2025; MCA-Nepal 2025 list"],
  ["janai_purnima", "2025-08-09", "holical.com Nepal 2025"],
  ["janmashtami", "2025-08-16", "Ministry of Home Affairs 2082 notice via Pradhan & Associates"],
  ["teej", "2025-08-26", "Ministry of Home Affairs 2082 notice via Pradhan & Associates"],
  ["indra_jatra", "2025-09-06", "Ministry of Home Affairs 2082 notice via Pradhan & Associates"],
  ["ghatasthapana", "2025-09-22", "The Himalayan Times 2025-09-22"],
  ["fulpati", "2025-09-29", "The Himalayan Times 2025-09-16 (committee)"],
  ["maha_ashtami", "2025-09-30", "The Himalayan Times 2025-09-16 (committee)"],
  ["maha_navami", "2025-10-01", "The Himalayan Times 2025-09-16 (committee)"],
  ["vijaya_dashami", "2025-10-02", "The Himalayan Times 2025-09-16 (committee)"],
  ["kojagrat_purnima", "2025-10-06", "The Himalayan Times 2025-09-16 (committee)"],
  ["laxmi_puja", "2025-10-20", "timeanddate.com Nepal 2025; Wikipedia 2025 in Nepal"],
  ["govardhan_puja", "2025-10-22", "Wikipedia 2025 in Nepal; timeanddate.com"],
  ["bhai_tika", "2025-10-23", "The Kathmandu Post 2025-10-23"],
  ["chhath", "2025-10-27", "The Rising Nepal 2025-10-27"],
  ["prithvi_jayanti", "2025-01-11", "timeanddate.com Nepal 2025"],
  ["prajatantra", "2025-02-19", "timeanddate.com Nepal 2025"],
  ["sambidhan", "2024-09-19", "Nepal Rastra Bank 2081 holiday list"],
  ["ganatantra", "2024-05-28", "Nepal Rastra Bank 2081 holiday list"]
];

const results = EXPECTED.map(([id, want, source]) => {
  const got = dateOf(id, want.slice(0, 4));
  const near = got.find((g) => Math.abs(Date.parse(g) - Date.parse(want)) <= 40 * DAY) || got[0] || null;
  return { id, want, got: near, pass: near === want, source };
});

// adhik maas: Shrawan 2023 (amanta Jul 18 – Aug 16) and Jestha 2026 (May 17 – Jun 15) are widely reported.
const adhik = P.lunations().filter((L) => L.adhik).map((L) => ({ month: L.month, start: new Date(P.civilDay((L.nm - 2440587.5) * DAY)).toISOString().slice(0, 10) }));
const adhikChecks = [["2023", 4], ["2026", 2]].map(([y, m]) => ({ year: y, month: m, pass: adhik.some((a) => a.start.startsWith(y) && a.month === m) }));

// Sankranti vs BS month starts: the computed sidereal ingress should fall on BS day 1 or the evening before.
let sank = 0, sankOk = 0;
for (const s of P.sankrantis(start, end)) {
  const day = P.civilDay(s.ms);
  const m = ((s.rashi) % 12) + 1;
  let ok = false;
  for (const r of rows) { const d1 = bsToAdMs(r.year, m, 1); if (d1 !== null && Math.abs(d1 - day) <= DAY) ok = true; }
  sank++; if (ok) sankOk++;
}

// Full panchang self-consistency on every day of BS 2080–2089 (yoga, karana, nakshatra end, rashi, Rahu Kaal).
// These are checks of the app's own computation (ends after sunrise and within the expected span, Rahu Kaal
// inside daylight and on the weekday's eighth part, karana sequence follows the tithi), not copied data.
const panchangErrors = [];
let days = 0;
const RAHU_PART = [7, 1, 6, 4, 5, 3, 2];
for (let d = start; d <= end; d += DAY) {
  const i = P.dayInfo(d);
  if (!i) { panchangErrors.push([P.isoOf(d), "no info"]); continue; }
  days++;
  const iso = P.isoOf(d);
  const span = (a, b, maxH) => a > i.sunrise && a - i.sunrise <= maxH * 3600000;
  if (!span(i.nakshatraEnd, 0, 27)) panchangErrors.push([iso, "nakshatraEnd", i.nakshatraEnd - i.sunrise]);
  if (!span(i.yogaEnd, 0, 26)) panchangErrors.push([iso, "yogaEnd", i.yogaEnd - i.sunrise]);
  if (!span(i.karanaEnd, 0, 14)) panchangErrors.push([iso, "karanaEnd", i.karanaEnd - i.sunrise]);
  if (i.karanaEnd > i.tithiEnd + 60000) panchangErrors.push([iso, "karana outlasts tithi"]);
  if (Math.floor(i.karana / 2) + 1 !== i.tithi) panchangErrors.push([iso, "karana/tithi mismatch", i.karana, i.tithi]);
  if (!(i.yoga >= 0 && i.yoga < 27 && i.moonRashi >= 0 && i.moonRashi < 12 && i.sunRashi >= 0 && i.sunRashi < 12)) panchangErrors.push([iso, "index range"]);
  if (Math.floor(i.nakshatra * 4 / 9) !== i.moonRashi && Math.floor((i.nakshatra + 1) * 4 / 9 - 1e-9) !== i.moonRashi) panchangErrors.push([iso, "rashi/nakshatra mismatch"]);
  const part = (i.sunset - i.sunrise) / 8, dow = new Date(d).getUTCDay();
  if (Math.abs(i.rahuKaal.start - (i.sunrise + RAHU_PART[dow] * part)) > 1000 || i.rahuKaal.end > i.sunset + 1000 || i.rahuKaal.start < i.sunrise) panchangErrors.push([iso, "rahuKaal"]);
}
// Kathmandu day length should stay between about 10 h 10 min (winter) and 13 h 55 min (summer).
const dayLen = [...Array(366).keys()].map((k) => { const i = P.dayInfo(start + k * DAY); return (i.sunset - i.sunrise) / 60000; });
const dayLength = { min: Math.min(...dayLen), max: Math.max(...dayLen) };
if (dayLength.min < 600 || dayLength.max > 840) panchangErrors.push(["year", "day length", dayLength]);

const passed = results.filter((r) => r.pass).length;
const out = { passed, total: results.length, results, adhik, adhikChecks, sankranti: { total: sank, withinOneDay: sankOk }, fullPanchang: { days, errors: panchangErrors.slice(0, 20), errorCount: panchangErrors.length, dayLength } };
if (process.argv.includes("--json")) console.log(JSON.stringify(out, null, 1));
else {
  for (const r of results) console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.id.padEnd(18)} want ${r.want}  got ${r.got}`);
  console.log(`festival dates: ${passed}/${results.length}`);
  console.log("adhik:", JSON.stringify(adhik), JSON.stringify(adhikChecks));
  console.log(`sankranti within one day of BS month start: ${sankOk}/${sank}`);
  console.log(`full panchang days checked: ${days}, errors: ${panchangErrors.length}`, JSON.stringify(panchangErrors.slice(0, 5)), JSON.stringify(dayLength));
}
