/* SPDX-License-Identifier: MIT */
"use strict";

const state = { calendar: null, year: 2083, month: 1, selected: null, locale: "ne", installPrompt: null };
const $ = (id) => document.getElementById(id);
const NE = ["वैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज", "कार्तिक", "मंसिर", "पुस", "माघ", "फागुन", "चैत"];
const EN = ["Baisakh", "Jestha", "Ashadh", "Shrawan", "Bhadra", "Ashwin", "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra"];
const WD = ["सोम", "मङ्गल", "बुध", "बिही", "शुक्र", "शनि", "आइत"];
const num = (n) => state.locale === "ne" ? String(n).replace(/[0-9]/g, d => "०१२३४५६७८९"[Number(d)]) : String(n);

function parse(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) throw new Error("मिति YYYY-MM-DD ढाँचामा लेख्नुहोस्।");
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
}

function coverageLabel() {
  if (!state.calendar) return "";
  const years = state.calendar.years.map(row => row.year).sort((a, b) => a - b);
  if (!years.length) return "";
  return ` उपलब्ध वर्ष: वि.सं. ${years[0]}-${years[years.length - 1]}।`;
}

function bsToAd(value) {
  const row = state.calendar.years.find(item => item.year === value.year);
  if (!row || value.month < 1 || value.month > 12 || value.day < 1 || value.day > row.month_lengths[value.month - 1]) {
    throw new Error("यो वि.सं. मितिको रूपान्तरण उपलब्ध छैन।" + coverageLabel());
  }
  const offset = row.month_lengths.slice(0, value.month - 1).reduce((sum, days) => sum + days, 0) + value.day - 1;
  const result = new Date(row.ad_start + "T00:00:00Z");
  result.setUTCDate(result.getUTCDate() + offset);
  return result;
}

function adToBs(ad) {
  for (const row of state.calendar.years) {
    const start = new Date(row.ad_start + "T00:00:00Z");
    const offset = Math.round((ad - start) / 86400000);
    if (offset >= 0 && offset < row.days_in_year) {
      let remaining = offset;
      for (let month = 0; month < 12; month++) {
        if (remaining < row.month_lengths[month]) return { year: row.year, month: month + 1, day: remaining + 1 };
        remaining -= row.month_lengths[month];
      }
    }
  }
  throw new Error("यो ईस्वी मितिको वि.सं. रूपान्तरण उपलब्ध छैन।" + coverageLabel());
}

function render() {
  const names = state.locale === "ne" ? NE : EN;
  const weekdays = state.locale === "ne" ? WD : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  $("month-title").textContent = names[state.month - 1] + " " + num(state.year);
  $("weekdays").replaceChildren(...weekdays.map((label, index) => {
    const item = document.createElement("div");
    item.textContent = label;
    if (index === 5) item.className = "saturday";
    return item;
  }));

  const row = state.calendar.years.find(item => item.year === state.year);
  const length = row.month_lengths[state.month - 1];
  const firstWeekday = bsToAd({ year: state.year, month: state.month, day: 1 }).getUTCDay();
  const padding = (firstWeekday + 6) % 7;
  const days = $("days");
  days.replaceChildren();
  for (let index = 0; index < padding; index++) {
    const blank = document.createElement("button");
    blank.disabled = true;
    blank.setAttribute("aria-hidden", "true");
    days.append(blank);
  }
  for (let day = 1; day <= length; day++) {
    const bs = { year: state.year, month: state.month, day };
    const ad = bsToAd(bs);
    const button = document.createElement("button");
    button.type = "button";
    const isSelected = Boolean(state.selected && state.selected.year === state.year &&
      state.selected.month === state.month && state.selected.day === day);
    button.setAttribute("aria-label", `${day} ${names[state.month - 1]} ${state.year}, Gregorian ${ad.toISOString().slice(0, 10)}`);
    button.setAttribute("aria-pressed", String(isSelected));
    const bsLabel = document.createElement("span");
    bsLabel.textContent = num(day);
    const adLabel = document.createElement("small");
    adLabel.textContent = String(ad.getUTCDate());
    button.replaceChildren(bsLabel, adLabel);
    if (ad.getUTCDay() === 6) button.classList.add("saturday");
    if (state.selected && state.selected.day === day && state.selected.month === state.month) button.classList.add("selected");
    button.addEventListener("click", () => { state.selected = bs; render(); });
    days.append(button);
  }

  const selected = state.selected || { year: state.year, month: state.month, day: 1 };
  const ad = bsToAd(selected);
  $("selected-title").textContent = `${num(selected.day)} ${names[selected.month - 1]} ${num(selected.year)}`;
  $("selected-ad").textContent = "ईस्वी मिति: " + ad.toISOString().slice(0, 10);
}

function shiftMonth(delta) {
  let month = state.month + delta;
  let year = state.year;
  if (month < 1) { month = 12; year--; }
  if (month > 12) { month = 1; year++; }
  if (!state.calendar.years.some(row => row.year === year)) return;
  state.month = month;
  state.year = year;
  state.selected = { year, month, day: 1 };
  render();
}

function readEvents() {
  try { return JSON.parse(localStorage.getItem("krb-patro-events") || "[]"); }
  catch { return []; }
}
function saveEvents(items) { localStorage.setItem("krb-patro-events", JSON.stringify(items)); }
function renderEvents() {
  $("events-list").replaceChildren(...readEvents().map(event => {
    const item = document.createElement("li");
    item.textContent = `${event.date} · ${event.time} · ${event.title}`;
    return item;
  }));
}

function nepalNow() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kathmandu", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  const ad = new Date(`${values.year}-${values.month}-${values.day}T00:00:00Z`);
  return { ad: `${values.year}-${values.month}-${values.day}`, bs: adToBs(ad) };
}

function checkReminders() {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  let now;
  try { now = nepalNow(); } catch { return; }
  const sent = JSON.parse(localStorage.getItem("krb-patro-notified") || "[]");
  for (const event of readEvents()) {
    let date = event.date;
    if (event.recurrence === "yearly_bs") {
      const original = parse(event.date);
      date = `${now.bs.year}-${String(original.month).padStart(2, "0")}-${String(original.day).padStart(2, "0")}`;
    }
    let ad;
    try { ad = bsToAd(parse(date)); } catch { continue; }
    const target = new Date(`${ad.toISOString().slice(0, 10)}T${event.time}:00+05:45`);
    const reminderAt = target.getTime() - Number(event.reminder || 0) * 60000;
    const key = event.id + "-" + date;
    if (Date.now() >= reminderAt && Date.now() < reminderAt + 60000 && !sent.includes(key)) {
      new Notification("KRB NEPALI-PATRO", { body: event.title + " · " + date });
      sent.push(key);
    }
  }
  localStorage.setItem("krb-patro-notified", JSON.stringify(sent.slice(-300)));
}

async function init() {
  state.calendar = await fetch("data/bs_calendar.json").then(response => {
    if (!response.ok) throw new Error("पात्रो डेटा लोड हुन सकेन।");
    return response.json();
  });
  try {
    state.selected = nepalNow().bs;
    state.year = state.selected.year;
    state.month = state.selected.month;
  } catch {
    state.selected = { year: 2083, month: 1, day: 1 };
  }
  $("today-label").textContent = "नेपाल समय अनुसार आज: " + state.selected.year + "-" +
    String(state.selected.month).padStart(2, "0") + "-" + String(state.selected.day).padStart(2, "0");
  render();
  renderEvents();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  checkReminders();
  setInterval(checkReminders, 30000);
}

$("prev").addEventListener("click", () => shiftMonth(-1));
$("next").addEventListener("click", () => shiftMonth(1));
$("today").addEventListener("click", () => {
  try { state.selected = nepalNow().bs; state.year = state.selected.year; state.month = state.selected.month; render(); }
  catch (error) { $("conversion-result").textContent = error.message; }
});
$("language").addEventListener("click", () => { state.locale = state.locale === "ne" ? "en" : "ne"; render(); });
$("converter").addEventListener("submit", event => {
  event.preventDefault();
  try { $("conversion-result").textContent = bsToAd(parse($("bs-input").value)).toISOString().slice(0, 10); }
  catch (error) { $("conversion-result").textContent = error.message; }
});
$("event-form").addEventListener("submit", event => {
  event.preventDefault();
  const item = {
    id: Date.now(), title: $("event-title").value.trim(), date: $("event-date").value,
    time: $("event-time").value, recurrence: $("event-recurrence").value,
    reminder: Number($("event-reminder").value)
  };
  try { bsToAd(parse(item.date)); }
  catch (error) { $("events-list").textContent = error.message; return; }
  const items = readEvents();
  items.push(item);
  saveEvents(items);
  renderEvents();
  event.target.reset();
});
$("notifications").addEventListener("click", async () => {
  if (!("Notification" in window)) { $("conversion-result").textContent = "यस ब्राउजरमा सूचना उपलब्ध छैन।"; return; }
  const permission = await Notification.requestPermission();
  $("notifications").textContent = permission === "granted" ? "सूचना सक्रिय भयो" : "सूचना अनुमति दिइएन";
});
$("install").addEventListener("click", async () => {
  if (!state.installPrompt) return;
  state.installPrompt.prompt();
  await state.installPrompt.userChoice;
  state.installPrompt = null;
  $("install").hidden = true;
});
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  state.installPrompt = event;
  $("install").hidden = false;
});
init().catch(error => { $("month-title").textContent = error.message; });
