/* SPDX-License-Identifier: MIT */
/* Reminders: Capacitor LocalNotifications in the Android/iOS apps, the web Notification API elsewhere.
   Each event may carry several offsets (e.g. 1 day and 1 hour before). */
import { state, KEYS, readJSON, writeJSON } from "./state.js";
import { keyOf } from "./util.js";
import { addDays, nepalTime, adToBs, nepalTodayAd } from "./calendar.js";
import { eventsOn, reminderOffsets } from "./events.js";
import { t, digits, formatBs } from "./i18n.js";

export const nativeNotifications = () => (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) || null;

function hashId(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0; return Math.abs(h) % 2000000000 + 1; }

function body(ev, bs, offset) {
  const tr = t();
  const when = offset ? ` · ${tr.reminderPreset(offset).replace(/\d+/g, (n) => digits(n))}` : "";
  return `${ev.title} · ${formatBs(bs)}${ev.time ? " · " + digits(ev.time) : ""}${when}`;
}

/* Upcoming (event, date, offset) triggers in time order, starting today in Nepal. */
export function upcomingTriggers(days, limit) {
  const now = Date.now();
  const list = [];
  for (let i = 0; i < days; i++) {
    const bs = addDays(state.today, i);
    if (!bs) break;
    for (const ev of eventsOn(bs)) {
      const base = nepalTime(bs, ev.time);
      for (const off of reminderOffsets(ev)) {
        const at = base - off * 60000;
        if (at > now + 5000) list.push({ ev, bs, off, at });
      }
    }
  }
  list.sort((a, b) => a.at - b.at);
  return limit ? list.slice(0, limit) : list;
}

let nativeTimer = null;
export function scheduleNativeSoon() {
  if (!nativeNotifications()) return;
  clearTimeout(nativeTimer);
  nativeTimer = setTimeout(() => { scheduleNative().catch(() => {}); }, 300);
}
export async function scheduleNative() {
  const ln = nativeNotifications();
  if (!ln || !state.calendar || !state.today) return;
  const perm = await ln.checkPermissions();
  if (perm.display !== "granted") return;
  const pending = await ln.getPending();
  if (pending && pending.notifications && pending.notifications.length) await ln.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });
  /* iOS keeps at most 64 pending notifications, so the soonest 60 are scheduled and refreshed on every change and launch. */
  const list = upcomingTriggers(400, 60).map(({ ev, bs, off, at }) => ({
    id: hashId(`${ev.id}-${keyOf(bs)}-${off}`), title: "KRB NEPALI-PATRO", body: body(ev, bs, off), schedule: { at: new Date(at), allowWhileIdle: true }
  }));
  if (list.length) await ln.schedule({ notifications: list });
}

export function checkWebReminders() {
  if (nativeNotifications()) return;
  if (!("Notification" in window) || Notification.permission !== "granted" || !state.calendar) return;
  const today = adToBs(nepalTodayAd());
  if (!today) return;
  const sent = readJSON(KEYS.notified, []);
  const now = Date.now();
  for (let i = 0; i <= 61; i++) {
    const bs = addDays(today, i);
    if (!bs) break;
    for (const ev of eventsOn(bs)) {
      const base = nepalTime(bs, ev.time);
      for (const off of reminderOffsets(ev)) {
        const at = base - off * 60000;
        const key = `${ev.id}-${keyOf(bs)}-${off}`;
        if (now >= at && now < at + 60000 && !sent.includes(key)) {
          new Notification("KRB NEPALI-PATRO", { body: body(ev, bs, off) });
          sent.push(key);
        }
      }
    }
  }
  writeJSON(KEYS.notified, sent.slice(-500));
}

export async function notifyStatus() {
  const ln = nativeNotifications();
  if (ln) {
    try { return (await ln.checkPermissions()).display; } catch { return "unsupported"; }
  }
  if (!("Notification" in window)) return "unsupported";
  return Notification.permission;
}

export async function requestNotify() {
  const ln = nativeNotifications();
  if (ln) {
    try { await ln.requestPermissions(); await scheduleNative(); } catch { /* permission flow failed */ }
    return;
  }
  if ("Notification" in window) await Notification.requestPermission();
}
