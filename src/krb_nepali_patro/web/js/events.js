/* SPDX-License-Identifier: MIT */
/* Personal events in localStorage "krb-patro-events".
   Original fields {id,title,date (BS YYYY-MM-DD),time,meta,recurrence,reminder} keep working;
   newer fields are optional: category, renewal_kind, reminders (minutes before, list). */
import { state, KEYS, CATEGORIES, RENEWAL_KINDS, RECURRENCES, MAX_REMINDER, readJSON, writeJSON, PUBLIC_URL } from "./state.js";
import { keyOf, parseKey, newId, pad } from "./util.js";
import { bsToAd, adToBs, isValidBs, dayDiff, monthLength } from "./calendar.js";

const listeners = [];
export const onEventsChanged = (fn) => listeners.push(fn);

export function readEvents() {
  if (state.events) return state.events;
  const v = readJSON(KEYS.events, []);
  state.events = Array.isArray(v) ? v.filter((e) => e && typeof e === "object") : [];
  return state.events;
}
export function saveEvents(items) {
  state.events = items;
  writeJSON(KEYS.events, items);
  listeners.forEach((fn) => fn());
}
export const categoryOf = (ev) => CATEGORIES.includes(ev.category) ? ev.category : "personal";

export function reminderOffsets(ev) {
  if (Array.isArray(ev.reminders)) {
    return [...new Set(ev.reminders.map(Number).filter((n) => Number.isFinite(n) && n >= 0 && n <= MAX_REMINDER))].sort((a, b) => b - a);
  }
  return [Math.max(0, Math.min(MAX_REMINDER, Number(ev.reminder) || 0))];
}

/* Does the event fall on this BS date? Recurring events start on their own date. */
export function occursOn(ev, bs, key = keyOf(bs)) {
  if (typeof ev.date !== "string") return false;
  if (ev.date === key) return true;
  const rec = ev.recurrence;
  if (!rec || rec === "none" || ev.date > key) return false;
  const start = parseKey(ev.date);
  if (!start) return false;
  if (rec === "daily") return true;
  if (rec === "weekly") return isValidBs(start) && dayDiff(start, bs) % 7 === 0;
  if (rec === "monthly_bs") return bs.day === Math.min(start.day, monthLength(bs.year, bs.month));
  if (rec === "yearly_bs") return ev.date.slice(5) === key.slice(5);
  return false;
}

export function eventsOn(bs) {
  const key = keyOf(bs);
  return readEvents().filter((ev) => occursOn(ev, bs, key)).sort((a, b) => (a.time || "").localeCompare(b.time || ""));
}

export function normalizeEvent(raw) {
  if (!raw || typeof raw !== "object") return null;
  const title = typeof raw.title === "string" ? raw.title.trim().slice(0, 120) : "";
  if (!title || typeof raw.date !== "string" || !isValidBs(parseKey(raw.date))) return null;
  const ev = {
    id: (typeof raw.id === "number" && Number.isFinite(raw.id)) || (typeof raw.id === "string" && raw.id && raw.id.length <= 120) ? raw.id : newId(),
    title, date: raw.date,
    time: typeof raw.time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(raw.time) ? raw.time : "",
    meta: typeof raw.meta === "string" ? raw.meta.slice(0, 120) : "",
    recurrence: RECURRENCES.includes(raw.recurrence) ? raw.recurrence : "none",
    reminder: Math.max(0, Math.min(MAX_REMINDER, Math.round(Number(raw.reminder) || 0)))
  };
  if (CATEGORIES.includes(raw.category)) ev.category = raw.category;
  if (ev.category === "renewal" && RENEWAL_KINDS.includes(raw.renewal_kind)) ev.renewal_kind = raw.renewal_kind;
  if (Array.isArray(raw.reminders)) ev.reminders = reminderOffsets(raw).slice(0, 8);
  return ev;
}

const signature = (ev) => `${ev.title}|${ev.date}|${ev.time || ""}|${ev.recurrence || "none"}`;
export function mergeEvents(incoming) {
  const items = readEvents().slice();
  const ids = new Set(items.map((e) => String(e.id)));
  const sigs = new Set(items.map(signature));
  let added = 0, dup = 0;
  for (const ev of incoming) {
    if (sigs.has(signature(ev))) { dup++; continue; }
    const copy = { ...ev };
    if (ids.has(String(copy.id))) copy.id = newId();
    items.push(copy); ids.add(String(copy.id)); sigs.add(signature(copy)); added++;
  }
  saveEvents(items);
  return { added, dup };
}

/* ---------- Google Calendar link (opened only when the user taps it) ---------- */
export function googleCalendarUrl(ev, occurrence) {
  const bs = occurrence || parseKey(ev.date);
  const ad = bsToAd(bs);
  const ymd = ad.toISOString().slice(0, 10).replace(/-/g, "");
  let dates;
  if (ev.time) {
    const [h, m] = ev.time.split(":").map(Number);
    const start = new Date(Date.UTC(ad.getUTCFullYear(), ad.getUTCMonth(), ad.getUTCDate(), h, m));
    const end = new Date(start.getTime() + 3600000);
    const fmt = (d) => d.toISOString().slice(0, 16).replace(/[-:]/g, "") + "00";
    dates = `${fmt(start)}/${fmt(end)}`;
  } else {
    dates = `${ymd}/${new Date(ad.getTime() + 86400000).toISOString().slice(0, 10).replace(/-/g, "")}`;
  }
  const repeatNote = { daily: "Repeats daily", weekly: "Repeats weekly", monthly_bs: "Repeats every Bikram Sambat month", yearly_bs: "Repeats every Bikram Sambat year" }[ev.recurrence];
  const details = [ev.meta, `BS ${keyOf(bs)}`, repeatNote ? `${repeatNote} (KRB Nepali Patro)` : ""].filter(Boolean).join("\n");
  const params = new URLSearchParams({ action: "TEMPLATE", text: ev.title, dates, ctz: "Asia/Kathmandu", details });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/* ---------- share an event as a link (event kept in the URL fragment) ---------- */
function b64urlEncode(str) {
  let bin = "";
  new TextEncoder().encode(str).forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64urlDecode(s) {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}
export function eventShareUrl(ev) {
  const payload = { v: 1, t: ev.title, d: ev.date, tm: ev.time || "", m: ev.meta || "", r: ev.recurrence || "none", c: categoryOf(ev) };
  if (ev.renewal_kind) payload.k = ev.renewal_kind;
  const base = /^https?:$/.test(location.protocol) ? location.href.split("#")[0] : PUBLIC_URL;
  return `${base}#add=${b64urlEncode(JSON.stringify(payload))}`;
}
export function decodeSharedHash(hash) {
  const m = /^#add=([A-Za-z0-9_-]{4,4000})$/.exec(hash);
  if (!m) return undefined;
  try {
    const p = JSON.parse(b64urlDecode(m[1]));
    return normalizeEvent({ id: newId(), title: p.t, date: p.d, time: p.tm, meta: p.m, recurrence: p.r, category: p.c, renewal_kind: p.k });
  } catch { return null; }
}

/* ---------- .ics export / import ---------- */
export function eventsToIcs(items) {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//KRB NEPALI-PATRO//PWA//EN"];
  const clean = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/[,;]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
  items.forEach((ev) => {
    const ad = bsToAd(parseKey(ev.date));
    if (!ad) return;
    const ymd = ad.toISOString().slice(0, 10).replace(/-/g, "");
    const hm = (ev.time || "09:00").replace(":", "");
    lines.push("BEGIN:VEVENT", `UID:${ev.id}@krb-nepali-patro`, `DTSTART;TZID=Asia/Kathmandu:${ymd}T${hm}00`, `SUMMARY:${clean(ev.title)}`);
    if (ev.meta) lines.push(`DESCRIPTION:${clean(ev.meta)}`);
    if (ev.category) lines.push(`CATEGORIES:${clean(ev.category.toUpperCase())}`);
    if (ev.recurrence === "daily") lines.push("RRULE:FREQ=DAILY");
    if (ev.recurrence === "weekly") lines.push("RRULE:FREQ=WEEKLY");
    /* BS months and years have variable lengths, so they are not Gregorian RRULEs. */
    if (ev.recurrence === "monthly_bs") lines.push(`X-KRB-BS-RECURRENCE:MONTHLY;BSDATE=${ev.date}`);
    if (ev.recurrence === "yearly_bs") lines.push(`X-KRB-BS-RECURRENCE:YEARLY;BSDATE=${ev.date}`);
    lines.push("END:VEVENT");
  });
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

function unescapeIcs(v) { return v.replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1"); }
function parseIcs(text) {
  const lines = text.replace(/\r\n?/g, "\n").replace(/\n[ \t]/g, "").split("\n");
  const out = [];
  let cur = null;
  for (const line of lines) {
    if (/^BEGIN:VEVENT$/i.test(line.trim())) { cur = {}; continue; }
    if (/^END:VEVENT$/i.test(line.trim())) { if (cur) out.push(cur); cur = null; continue; }
    if (!cur) continue;
    const i = line.indexOf(":");
    if (i < 0) continue;
    const [name, ...params] = line.slice(0, i).split(";");
    cur[name.toUpperCase()] = { value: line.slice(i + 1), params: params.map((p) => p.toUpperCase()) };
  }
  return out;
}
export function icsToEvents(text) {
  const result = { events: [], skipped: 0, total: 0 };
  for (const v of parseIcs(text)) {
    if (!v.DTSTART || !v.SUMMARY) continue;
    result.total++;
    const title = unescapeIcs(v.SUMMARY.value).trim().slice(0, 120);
    const meta = v.DESCRIPTION ? unescapeIcs(v.DESCRIPTION.value).split("\n")[0].trim().slice(0, 60) : "";
    let bs = null, time = "", recurrence = "none";
    const krb = v["X-KRB-BS-RECURRENCE"] && /^(MONTHLY|YEARLY);BSDATE=(\d{4}-\d{2}-\d{2})/.exec(v["X-KRB-BS-RECURRENCE"].value);
    const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(v.DTSTART.value.trim());
    if (m) {
      let y = +m[1], mo = +m[2], d = +m[3];
      if (m[4] !== undefined) {
        let h = +m[4], mi = +m[5];
        if (m[7]) {
          const np = new Date(Date.UTC(y, mo - 1, d, h, mi) + 345 * 60000); /* UTC → Nepal (UTC+05:45) */
          y = np.getUTCFullYear(); mo = np.getUTCMonth() + 1; d = np.getUTCDate(); h = np.getUTCHours(); mi = np.getUTCMinutes();
        }
        time = `${pad(h)}:${pad(mi)}`;
      }
      bs = adToBs(new Date(Date.UTC(y, mo - 1, d)));
    }
    const rrule = v.RRULE && /FREQ=(DAILY|WEEKLY)/i.exec(v.RRULE.value);
    if (rrule) recurrence = rrule[1].toUpperCase() === "DAILY" ? "daily" : "weekly";
    if (krb) { const k = parseKey(krb[2]); if (isValidBs(k)) { bs = k; recurrence = krb[1] === "MONTHLY" ? "monthly_bs" : "yearly_bs"; } }
    if (!bs) { result.skipped++; continue; }
    const ev = normalizeEvent({ title, date: keyOf(bs), time, meta, recurrence, category: "other" });
    if (ev) result.events.push(ev); else result.skipped++;
  }
  return result;
}
