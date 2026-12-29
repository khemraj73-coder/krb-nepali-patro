/* SPDX-License-Identifier: MIT */
/* Quiet update check against the public GitHub Releases API. No account, no telemetry, never blocks startup. */
import { state } from "./state.js";
import { META } from "./meta.js";
import { toast } from "./util.js";

const API = "https://api.github.com/repos/khemraj73-coder/krb-nepali-patro/releases/latest";
const SKIP_KEY = "krb.update.skip";
const EVERY_MS = 6 * 60 * 60 * 1000;
const TIMEOUT_MS = 6000;
let busy = false;
let shownFor = "";
let backoff = 15000;
let retryTimer = 0;
let noticed = false;

const L = {
  ne: { title: "नयाँ संस्करण आयो", now: "अहिले अपडेट गर्नुहोस्", later: "पछि", skip: "यो संस्करण छोड्नुहोस्", offline: "इन्टरनेट छैन — जोडिएपछि आफैं हुन्छ", ready: "नयाँ संस्करण तयार छ", reload: "रिलोड गर्नुहोस्", cur: "हालको" },
  en: { title: "A new version is available", now: "Update now", later: "Later", skip: "Skip this version", offline: "No internet — it will happen automatically once connected", ready: "A new version is ready", reload: "Reload", cur: "Current" },
};
const lang = () => L[state.lang === "en" ? "en" : "ne"];
const num = (v) => String(v).replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0);
export function isNewer(a, b) {
  const x = num(a), y = num(b);
  for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); }
  return false;
}
const isNative = () => Boolean(window.Capacitor || /Electron/i.test(navigator.userAgent));

function pickAsset(assets) {
  const ua = navigator.userAgent;
  const want = /Android/i.test(ua) ? /\.apk$/i : /iPhone|iPad|iPod/i.test(ua) ? null : /Windows/i.test(ua) ? /\.exe$/i : /Mac/i.test(ua) ? /\.dmg$/i : /Linux|X11/i.test(ua) ? /\.AppImage$/i : null;
  if (!want) return "";
  const hit = (assets || []).find((a) => want.test(a.name || ""));
  return hit ? hit.browser_download_url : "";
}

function button(row, txt, cls, fn) {
  const b = document.createElement("button");
  b.type = "button"; b.className = cls; b.textContent = txt;
  b.addEventListener("click", fn);
  row.append(b);
}

function dialog(rel) {
  const tr = lang();
  const ver = String(rel.tag_name || "").replace(/^v/i, "");
  const old = document.getElementById("updateDialog");
  if (old) old.remove();
  const box = document.createElement("div");
  box.id = "updateDialog";
  box.className = "update-dialog";
  box.setAttribute("role", "alertdialog");
  const h = document.createElement("strong");
  h.textContent = `${tr.title} · v${ver}`;
  const p = document.createElement("p");
  const body = String(rel.body || "").split(/\r?\n/).map((s) => s.replace(/^[#>*\-\s]+/, "").trim()).filter(Boolean);
  p.textContent = `${tr.cur}: v${META.version}` + (body[0] ? ` — ${body[0].slice(0, 110)}` : "");
  const row = document.createElement("div");
  row.className = "update-actions";
  button(row, tr.now, "update-primary", () => {
    box.remove();
    if (isNative()) window.open(pickAsset(rel.assets) || rel.html_url, "_blank", "noopener");
    else if (/^https?:/.test(location.protocol)) applyWebUpdate(rel.html_url);
    else window.open(rel.html_url, "_blank", "noopener");
  });
  button(row, tr.later, "update-ghost", () => box.remove());
  button(row, tr.skip, "update-ghost", () => { try { localStorage.setItem(SKIP_KEY, ver); } catch (e) { /* ignore */ } box.remove(); });
  box.append(h, p, row);
  document.body.append(box);
}

async function applyWebUpdate(fallback) {
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    if (reg) await reg.update();
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
    location.reload();
  } catch (e) { window.open(fallback, "_blank", "noopener"); }
}

export async function checkForUpdate() {
  if (busy) return;
  busy = true;
  clearTimeout(retryTimer);
  try {
    if (navigator.onLine === false) throw new Error("offline");
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
    const res = await fetch(API, { signal: ctl.signal, headers: { Accept: "application/vnd.github+json" }, cache: "no-store" });
    clearTimeout(timer);
    if (!res.ok) throw new Error(String(res.status));
    const rel = await res.json();
    backoff = 15000; noticed = false;
    const ver = String(rel.tag_name || "").replace(/^v/i, "");
    let skipped = "";
    try { skipped = localStorage.getItem(SKIP_KEY) || ""; } catch (e) { /* ignore */ }
    if (ver && isNewer(ver, META.version) && ver !== skipped && ver !== shownFor && !document.getElementById("updateDialog")) { shownFor = ver; dialog(rel); }
  } catch (e) {
    if (!noticed && navigator.onLine === false) { noticed = true; toast(lang().offline); }
    retryTimer = setTimeout(checkForUpdate, backoff);
    backoff = Math.min(backoff * 2, EVERY_MS);
  } finally { busy = false; }
}

function readyBar() {
  if (document.getElementById("updateDialog")) return;
  const tr = lang();
  const box = document.createElement("div");
  box.id = "updateDialog"; box.className = "update-dialog"; box.setAttribute("role", "status");
  const h = document.createElement("strong"); h.textContent = tr.ready;
  const row = document.createElement("div"); row.className = "update-actions";
  button(row, tr.reload, "update-primary", () => location.reload());
  button(row, tr.later, "update-ghost", () => box.remove());
  box.append(h, row); document.body.append(box);
}

export function initUpdates() {
  const start = () => checkForUpdate();
  if ("requestIdleCallback" in window) setTimeout(() => requestIdleCallback(start, { timeout: 8000 }), 3000); else setTimeout(start, 5000);
  setInterval(checkForUpdate, EVERY_MS);
  window.addEventListener("online", () => { backoff = 15000; setTimeout(checkForUpdate, 1500); });
  window.addEventListener("offline", () => { noticed = false; });
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.ready.then((reg) => {
      const had = Boolean(navigator.serviceWorker.controller);
      reg.addEventListener("updatefound", () => {
        const nw = reg.installing;
        if (!nw || !had) return;
        nw.addEventListener("statechange", () => { if (nw.state === "installed") readyBar(); });
      });
    }).catch(() => {});
  }
}
