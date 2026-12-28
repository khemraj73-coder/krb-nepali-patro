// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Khemraj Bhattarai
// Desktop shell: serves the offline web app from a private app:// origin so fetch(), ES modules and storage work.
// Tray / menu-bar item shows today's BS date (Electron Tray API, no extra dependency).
// Auto-update uses electron-updater (MIT) against this project's GitHub Releases, in packaged builds only.
const { app, BrowserWindow, Menu, Tray, nativeImage, protocol, net, shell } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

protocol.registerSchemesAsPrivileged([
  { scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true } }
]);

const WEB_ROOT = path.join(__dirname, "web");
const MONTHS_NE = ["वैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज", "कार्तिक", "मंसिर", "पुस", "माघ", "फागुन", "चैत"];
const NE_DIGITS = "०१२३४५६७८९";
const neDigits = (n) => String(n).replace(/\d/g, (d) => NE_DIGITS[Number(d)]);

let win = null;
let tray = null;
let quitting = false;

/* ---------- today's BS date from the bundled MIT calendar rows (same data as the web app) ---------- */
let calendar = null;
function loadCalendar() {
  if (calendar) return calendar;
  try { calendar = JSON.parse(fs.readFileSync(path.join(WEB_ROOT, "data", "bs_calendar.json"), "utf8")); } catch { calendar = { years: [] }; }
  return calendar;
}
function nepalTodayUtcMidnight() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu", year: "numeric", month: "2-digit", day: "2-digit" })
    .formatToParts(new Date()).map((p) => [p.type, p.value]));
  return new Date(`${parts.year}-${parts.month}-${parts.day}T00:00:00Z`);
}
function todayBs() {
  const ad = nepalTodayUtcMidnight();
  for (const row of loadCalendar().years) {
    const offset = Math.round((ad - new Date(row.ad_start + "T00:00:00Z")) / 86400000);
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
function todayLabel() {
  const bs = todayBs();
  return bs ? `${MONTHS_NE[bs.month - 1]} ${neDigits(bs.day)}, ${neDigits(bs.year)}` : "KRB Nepali Patro";
}

/* ---------- settings (auto-update on/off), stored in the user's app data folder ---------- */
const settingsFile = () => path.join(app.getPath("userData"), "desktop-settings.json");
function readSettings() { try { return { autoUpdate: true, ...JSON.parse(fs.readFileSync(settingsFile(), "utf8")) }; } catch { return { autoUpdate: true }; } }
function writeSettings(s) { try { fs.writeFileSync(settingsFile(), JSON.stringify(s, null, 2)); } catch { /* read-only profile */ } }

function showWindow() {
  if (!win) { createWindow(); return; }
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

function createWindow() {
  win = new BrowserWindow({
    width: 480,
    height: 860,
    minWidth: 380,
    minHeight: 640,
    backgroundColor: "#e8eef2",
    title: "KRB Nepali Patro",
    icon: path.join(WEB_ROOT, "icon-512.png"),
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false }
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^(https?|mailto):/.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith("app://")) { event.preventDefault(); if (/^(https?|mailto):/.test(url)) shell.openExternal(url); }
  });
  // With a tray icon, closing the window hides it; Quit lives in the tray menu.
  win.on("close", (event) => {
    if (tray && !quitting) { event.preventDefault(); win.hide(); }
  });
  win.on("closed", () => { win = null; });
  win.loadURL("app://patro/index.html");
}

function buildTrayMenu() {
  const settings = readSettings();
  return Menu.buildFromTemplate([
    { label: todayLabel(), enabled: false },
    { type: "separator" },
    { label: "Open KRB Nepali Patro", click: showWindow },
    { label: "Check for updates automatically", type: "checkbox", checked: settings.autoUpdate, visible: app.isPackaged,
      click: (item) => { writeSettings({ ...readSettings(), autoUpdate: item.checked }); if (item.checked) checkForUpdates(); } },
    { type: "separator" },
    { label: "Quit", click: () => { quitting = true; app.quit(); } }
  ]);
}

function refreshTray() {
  if (!tray) return;
  const label = todayLabel();
  tray.setToolTip(`KRB Nepali Patro — ${label}`);
  if (process.platform === "darwin") tray.setTitle(` ${label}`);
  tray.setContextMenu(buildTrayMenu());
}

function createTray() {
  const size = process.platform === "darwin" ? 18 : 16;
  const image = nativeImage.createFromPath(path.join(WEB_ROOT, "icon-192.png")).resize({ width: size, height: size });
  tray = new Tray(image);
  tray.on("click", showWindow);
  refreshTray();
  // Keep the date current across midnight in Nepal.
  setInterval(refreshTray, 60 * 1000);
}

function checkForUpdates() {
  if (!app.isPackaged || !readSettings().autoUpdate) return;
  try {
    const { autoUpdater } = require("electron-updater");
    autoUpdater.checkForUpdatesAndNotify().catch(() => { /* offline or no release yet */ });
  } catch { /* updater unavailable in this build */ }
}

app.whenReady().then(() => {
  protocol.handle("app", (request) => {
    const { pathname } = new URL(request.url);
    const target = path.normalize(path.join(WEB_ROOT, decodeURIComponent(pathname)));
    if (!target.startsWith(WEB_ROOT)) return new Response("Not found", { status: 404 });
    return net.fetch(pathToFileURL(target).toString());
  });
  createWindow();
  try { createTray(); } catch { tray = null; /* some Linux desktops have no tray */ }
  checkForUpdates();
  app.on("activate", showWindow);
});

app.on("before-quit", () => { quitting = true; });
app.on("window-all-closed", () => { if (process.platform !== "darwin" && !tray) app.quit(); });
