/* SPDX-License-Identifier: MIT */
/* Shared app state and local-storage keys. Everything stays on this device. */

export const GITHUB_PROFILE = "https://github.com/khemraj73-coder";
export const RELEASES_URL = "https://github.com/khemraj73-coder/krb-nepali-patro/releases";
export const PUBLIC_URL = "https://khemraj73-coder.github.io/krb-nepali-patro/";

export const KEYS = {
  events: "krb-patro-events",
  notified: "krb-patro-notified",
  lang: "krb-patro-lang",
  view: "krb-patro-view",
  theme: "krb-patro-theme",
  accent: "krb-patro-accent",
  text: "krb-patro-text",
  adNumbers: "krb-patro-ad-numbers",
  intro: "krb-patro-intro-seen",
  coverArt: "krb-patro-cover-art",
  haptics: "krb-patro-haptics",
  todos: "krb-patro-todos",
  diary: "krb-patro-diary",
  pin: "krb-patro-diary-pin",
  money: "krb-patro-money",
  festivals: "krb-patro-festivals",
  tithi: "krb-patro-tithi",
  location: "krb-patro-location",
  widgetSize: "krb-patro-widget-size",
  widgetTheme: "krb-patro-widget-theme"
};

export const CATEGORIES = ["personal", "birthday", "work", "renewal", "other"];
export const RENEWAL_KINDS = ["insurance", "vehicle_tax", "visa", "licence", "other"];
export const RECURRENCES = ["none", "daily", "weekly", "monthly_bs", "yearly_bs"];
export const REMINDER_PRESETS = [0, 10, 60, 1440, 10080, 43200];
export const MAX_REMINDER = 86400; /* 60 days, in minutes */
export const ACCENTS = ["orange", "blue", "green"];
export const THEMES = ["auto", "light", "dark", "minimal", "glass"];
export const EXPENSE_CATS = ["food", "transport", "housing", "bills", "health", "education", "shopping", "other"];
export const INCOME_CATS = ["salary", "business", "gift", "other"];

export function readPref(key, fallback) { try { return localStorage.getItem(key) || fallback; } catch { return fallback; } }
export function writePref(key, value) { try { localStorage.setItem(key, value); } catch { /* storage unavailable */ } }
export function readJSON(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
}
export function writeJSON(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ } }

const pick = (value, allowed, fallback) => allowed.includes(value) ? value : fallback;

export const state = {
  calendar: null, years: [],
  view: pick(readPref(KEYS.view, "month"), ["week", "month", "year"], "month"),
  lang: pick(readPref(KEYS.lang, "ne"), ["ne", "en"], "ne"),
  theme: pick(readPref(KEYS.theme, "auto"), THEMES, "auto"),
  accent: pick(readPref(KEYS.accent, "orange"), ACCENTS, "orange"),
  textSize: pick(readPref(KEYS.text, "normal"), ["normal", "large"], "normal"),
  adNumbers: readPref(KEYS.adNumbers, "0") === "1",
  coverArt: readPref(KEYS.coverArt, "1") === "1",
  haptics: readPref(KEYS.haptics, "1") === "1",
  festivals: readPref(KEYS.festivals, "1") === "1",
  showTithi: readPref(KEYS.tithi, "1") === "1",
  location: readPref(KEYS.location, "kathmandu"),
  widgetSize: pick(readPref(KEYS.widgetSize, "medium"), ["small", "medium", "large"], "medium"),
  widgetTheme: pick(readPref(KEYS.widgetTheme, "solid"), ["solid", "glass", "minimal"], "solid"),
  cursor: { year: 2083, month: 1 }, selected: null, today: null, installPrompt: null,
  events: null, editingId: null, settingsTab: "general", pendingImport: null, pendingShared: null, animating: false,
  moneyMonth: null, diaryUnlocked: false
};
