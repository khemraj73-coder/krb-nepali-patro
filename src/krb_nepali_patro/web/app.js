/* SPDX-License-Identifier: MIT */
/* KRB NEPALI-PATRO — Soft UI calendar. Plain JavaScript ES modules, offline, no network after first load. */
import { state, KEYS, CATEGORIES, RENEWAL_KINDS, RECURRENCES, REMINDER_PRESETS, ACCENTS, THEMES, RELEASES_URL, GITHUB_PROFILE, readPref, writePref } from "./js/state.js";
import { META } from "./js/meta.js";
import { $, el, keyOf, parseKey, sameDay, newId, toast, announce, download, copyText, csvEscape, haptic } from "./js/util.js";
import { t, digits, monthName, weekdayName, shortWeekdays, formatAd, formatBs, AD_MONTHS, WEEKDAYS_FULL_EN, loadErrorText } from "./js/i18n.js";
import { bsToAd, adToBs, monthLength, inRange, isValidBs, addDays, dayDiff, shiftMonth, nepalParts, nepalTodayAd, dateWords } from "./js/calendar.js";
import { readEvents, saveEvents, onEventsChanged, categoryOf, eventsOn, normalizeEvent, mergeEvents, reminderOffsets, googleCalendarUrl, eventShareUrl, decodeSharedHash, eventsToIcs, icsToEvents } from "./js/events.js";
import { scheduleNativeSoon, checkWebReminders, notifyStatus, requestNotify } from "./js/reminders.js";
import { openModal, closeModal, onModalOpen, onModalClose, anyModalOpen, modalKeydown, iconButton, ICONS, makePicker, pickers, listRow } from "./js/ui.js";
import { initPlanner, openTodosOn, hasDiary, readTodos, saveTodos, normalizeTodo, readDiary, saveDiary, readMoney, saveMoney, normalizeMoney, pinEnabled, openPin, openDiary, renderTodo } from "./js/planner.js";
import { initUpdates } from "./js/update.js";
import { coverArtSvg } from "./js/art.js";
import { shareDateImage, printCurrentView } from "./js/share.js";
import { initParva, panchangOn, moonTimesOn, nepalSambatOn, setPanchangPlace, festivalsOn, isMajorDay, isWeekendDow, festName, tithiName, tithiLine, lunarMonthName, nakshatraName, yogaName, karanaName, rashiName, pakshaName, clock, moonSvg, upcomingFestivals, searchFestivals, festivalsIcs } from "./js/parva.js";
import { NEPAL_LOCATIONS } from "./js/astro.js";
import { openWidgetDashboard, wireWidgets } from "./js/widgets.js";
import { openInfoCenter } from "./js/info_center.js";

const root = document.documentElement;
const darkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
const reducedMotion = () => Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const catColor = (ev) => `var(--cat-${categoryOf(ev)})`;
const FEST_COLOR = "var(--holiday)";
const festColor = (f) => f.major ? FEST_COLOR : "var(--fest-minor)";

/* ---------------- grid ---------------- */
function monthCells(ym) {
  const len = monthLength(ym.year, ym.month);
  const startDow = bsToAd({ year: ym.year, month: ym.month, day: 1 }).getUTCDay();
  const cells = [];
  const prev = shiftMonth(ym, -1);
  const prevLen = inRange(prev.year) ? monthLength(prev.year, prev.month) : 0;
  for (let i = startDow - 1; i >= 0; i--) cells.push(prevLen ? { year: prev.year, month: prev.month, day: prevLen - i, faded: true } : { faded: true, blank: true });
  for (let d = 1; d <= len; d++) cells.push({ year: ym.year, month: ym.month, day: d, faded: false });
  const next = shiftMonth(ym, 1);
  const nextOk = inRange(next.year);
  for (let d = 1; cells.length % 7 !== 0; d++) cells.push(nextOk ? { year: next.year, month: next.month, day: d, faded: true } : { faded: true, blank: true });
  return cells;
}
function visibleCells() {
  const cells = monthCells(state.cursor);
  if (state.view !== "week") return cells;
  let idx = cells.findIndex((c) => !c.faded && sameDay(c, state.selected));
  if (idx < 0) idx = cells.findIndex((c) => !c.faded);
  const start = Math.floor(idx / 7) * 7;
  return cells.slice(start, start + 7);
}

const daysStage = $("daysStage");
const yearStage = $("yearStage");
const slider = $("selectionSlider");
const activeStage = () => state.view === "year" ? yearStage : daysStage;

function updateSlider() {
  const cell = daysStage.querySelector(".day-cell.selected");
  if (!cell || state.view === "year") { slider.style.opacity = "0"; return; }
  const stage = daysStage.getBoundingClientRect();
  const rect = cell.getBoundingClientRect();
  const size = Math.min(rect.width, rect.height, 46);
  slider.style.width = `${size}px`;
  slider.style.height = `${size}px`;
  slider.style.transform = `translate(${rect.left - stage.left + (rect.width - size) / 2}px, ${rect.top - stage.top + (rect.height - size) / 2}px)`;
  slider.style.opacity = "1";
}

function setSegmented(node, attr, value) {
  const buttons = [...node.querySelectorAll(".toggle-btn")];
  const idx = Math.max(0, buttons.findIndex((b) => b.dataset[attr] === value));
  node.style.setProperty("--seg-index", String(idx));
  buttons.forEach((b, i) => { b.classList.toggle("active", i === idx); b.setAttribute("aria-selected", String(i === idx)); b.tabIndex = i === idx ? 0 : -1; });
}

/* ---------------- labels ---------------- */
function renderLabels() {
  const tr = t();
  root.lang = state.lang;
  setSegmented($("viewToggle"), "mode", state.view);
  $("viewToggle").querySelectorAll(".toggle-btn").forEach((btn) => { btn.textContent = tr[btn.dataset.mode]; });
  setSegmented($("settingsTabs"), "tab", state.settingsTab);
  $("quickLangBtn").textContent = tr.switchBtn;
  $("footerBrand").textContent = `krb-nepali-patro • ${tr.bs} ${digits(state.cursor.year)}`;
  const text = {
    settingsModalTitle: tr.settingsTitle, tabBtnGeneral: tr.tabGeneral, tabBtnTools: tr.tabTools, tabBtnData: tr.tabData,
    clockNepalLbl: tr.clockNepal, clockLocalLbl: tr.clockLocal,
    langSettingLabel: tr.langSetting, themeSettingLabel: tr.themeSetting, accentSettingLabel: tr.accentSetting,
    largeTextLabel: tr.largeText, adNumbersLabel: tr.adNumbers, coverArtLabel: tr.coverArt, hapticsLabel: tr.hapticsLbl,
    notifySettingLabel: tr.notifySetting, pinSettingLabel: tr.pinSetting, pinSettingNote: tr.pinDisclaimer,
    replayIntroBtn: tr.replayIntro, installBtn: tr.install, modalTodayBtn: tr.jumpToday,
    aboutHeading: tr.aboutHeading, aboutVersion: tr.versionLbl(digits(META.version)), aboutMadeByLbl: tr.madeBy,
    aboutLicense: tr.license(digits(META.year)), aboutReleases: tr.releasesLink, aboutNote: tr.aboutNote,
    convHeading: tr.convHeading, convJumpBtn: tr.goToDate, diffHeading: tr.diffHeading, diffFromLbl: tr.from, diffToLbl: tr.to,
    ageHeading: tr.ageHeading, ageBirthLbl: tr.ageBirth, ageNote: tr.ageNote,
    exportHeading: tr.exportHeading, exportCsvBtn: tr.exportCsv, exportIcsBtn: tr.exportIcs, importIcsBtn: tr.importIcs,
    backupHeading: tr.backupHeading, backupBtn: tr.backup, restoreBtn: tr.restore, printHeading: tr.printHeading, printBtn: tr.print,
    dataNote: tr.dataNote, evTitleLbl: tr.titleLbl, evCatLbl: tr.catLbl, evRenewalKindLbl: tr.renewalKindLbl, evTimeLbl: tr.timeLbl, evMetaLbl: tr.metaLbl,
    evRepeatLbl: tr.repeatLbl, evRemindersLbl: tr.remindersLbl, evSaveBtn: tr.saveEvent, evDeleteBtn: tr.deleteEvent, dayModalAddBtn: `+ ${tr.addEvent}`,
    dayModalUpcomingBtn: tr.upcoming, dayTodoBtn: tr.todo, dayDiaryBtn: tr.diary, upcomingTitle: tr.upcomingTitle(digits(30)), searchTitle: tr.searchTitle,
    shareDateBtn: tr.shareImage, dateInfoPrintBtn: tr.print, importChoiceTitle: tr.importTitle, importMergeBtn: tr.merge,
    importReplaceBtn: tr.replace, importCancelBtn: tr.cancel, sharedEventTitle: tr.sharedTitle, sharedAddBtn: tr.add,
    sharedDismissBtn: tr.dismiss, introSkipBtn: tr.skip, introHeading: tr.welcome, todoAddBtn: tr.addTask,
    festivalsSettingLabel: tr.festivalsSetting, tithiSettingLabel: tr.tithiSetting, aboutFestHeading: tr.festivalsTitle, aboutFestNote: tr.festivalNote,
    shortcutsHeading: tr.shortcutsHeading, adToBsHeading: tr.adToBsHeading, adInputLbl: tr.adInputLbl, adJumpBtn: tr.goToDate,
    exportFestIcsBtn: tr.exportFestIcs, parvaTitle: tr.festivalsTitle, parvaFilterAll: tr.festFilterAll, parvaFilterMajor: tr.festFilterMajor,
    parvaNote: tr.festivalNote, panchangHeading: tr.panchangHeading
  };
  Object.entries(text).forEach(([id, value]) => { const n = $(id); if (n) n.textContent = value; });
  $("evDateLbl").textContent = formCategory === "renewal" ? tr.expiryLbl : tr.dateLbl;
  tr.intro.forEach(([title, body], i) => { $(`intro${i + 1}Title`).textContent = title; $(`intro${i + 1}Text`).textContent = body; });
  document.querySelectorAll("[data-theme-choice]").forEach((b) => {
    const v = b.dataset.themeChoice;
    b.textContent = v === "auto" ? tr.themeAuto : v === "light" ? tr.themeLight : v === "dark" ? tr.themeDark : v === "minimal" ? (state.lang === "ne" ? "मिनिमल" : "Minimal") : (state.lang === "ne" ? "ग्लास" : "Glass");
    b.setAttribute("aria-checked", String(state.theme === v));
  });
  const locLbl = $("locationSettingLabel");
  if (locLbl) locLbl.textContent = state.lang === "ne" ? "पञ्चाङ्ग स्थान" : "Panchang location";
  const wBtn = $("openWidgetsBtn");
  if (wBtn) wBtn.textContent = state.lang === "ne" ? "विजेट ड्यासबोर्ड" : "Widget Dashboard";
  const iBtn = $("openInfoCenterBtn");
  if (iBtn) iBtn.textContent = state.lang === "ne" ? "दैनिक सूचना" : "Daily Info";
  document.querySelectorAll("#accentSwatches .swatch").forEach((b) => {
    b.setAttribute("aria-label", tr.accentNames[b.dataset.accent]);
    b.setAttribute("aria-checked", String(state.accent === b.dataset.accent));
  });
  [["largeTextSwitch", state.textSize === "large"], ["adNumbersSwitch", state.adNumbers], ["coverArtSwitch", state.coverArt], ["hapticsSwitch", state.haptics], ["festivalsSwitch", state.festivals], ["tithiSwitch", state.showTithi]]
    .forEach(([id, on]) => $(id).setAttribute("aria-checked", String(on)));
  $("pinSettingBtn").textContent = pinEnabled() ? tr.removePin : tr.setPin;
  [...$("evRepeatInput").options].forEach((o) => { o.textContent = tr.repeat[o.value]; });
  [...$("evRenewalKind").options].forEach((o) => { o.textContent = tr.renewalKinds[o.value]; });
  $("evTitleInput").placeholder = tr.titlePlaceholder;
  $("evMetaInput").placeholder = tr.metaPlaceholder;
  $("searchInput").placeholder = tr.searchPlaceholder;
  $("todoInput").placeholder = tr.todoPlaceholder;
  $("parvaSearch").placeholder = tr.festSearchPlaceholder;
  $("shortcutList").replaceChildren(...tr.shortcuts.map(([k, v]) => el("div", { className: "shortcut-row" }, el("kbd", { text: k }), el("span", { text: v }))));
  const aria = { jumpTodayBtn: tr.jumpTodayAria, searchBtn: tr.searchAria, settingsBtn: tr.settingsAria, plannerBtn: tr.plannerAria, upcomingBtn: tr.upcomingAria,
    addEventBtn: tr.addAria, parvaBtn: tr.festivalsAria, copyWordsNe: tr.copyNe, copyWordsEn: tr.copyEn, copyPanchang: tr.copyPanchang, pinBackKey: tr.backspace };
  Object.entries(aria).forEach(([id, value]) => $(id).setAttribute("aria-label", value));
  document.querySelectorAll(".modal-close").forEach((b) => b.setAttribute("aria-label", tr.close));
  document.querySelectorAll("#pinPad [data-key]").forEach((b) => { if (/^\d$/.test(b.dataset.key)) b.textContent = digits(b.dataset.key); });
  renderCategoryChips();
  renderReminderChips();
  $("coverageNote").textContent = tr.coverage(digits(state.years[0]), digits(state.years[state.years.length - 1]));
  renderNotifyButton();
  Object.values(pickers).forEach((p) => p.render());
}

function renderAbout() {
  $("aboutName").textContent = META.appName;
  $("aboutTagline").textContent = META.tagline;
  $("aboutAuthor").textContent = META.author;
  $("aboutEmail").textContent = META.email;
  $("aboutEmail").href = `mailto:${META.email}`;
  $("aboutGithub").textContent = GITHUB_PROFILE.replace(/^https:\/\//, "");
  $("aboutGithub").href = GITHUB_PROFILE;
  $("aboutReleases").href = RELEASES_URL;
}

function renderHero() {
  const tr = t();
  const sel = state.selected;
  const ad = bsToAd(sel);
  const dow = ad.getUTCDay();
  $("heroDayNum").textContent = digits(sel.day);
  $("heroWeekdayText").textContent = weekdayName(dow);
  $("heroWeekday").classList.toggle("weekend", isWeekendDow(dow) || isMajorDay(sel));
  $("heroWeekday").setAttribute("aria-label", `${weekdayName(dow)}, ${formatBs(sel)} — ${tr.dateDetails}`);
  $("heroMonthYear").textContent = state.view === "year" ? `${tr.bs} ${digits(state.cursor.year)}` : `${monthName(state.cursor.month)} ${digits(state.cursor.year)}`;
  $("heroMonthYear").setAttribute("aria-label", `${$("heroMonthYear").textContent} — ${tr.openYear}`);
  $("heroAdSub").textContent = formatAd(ad);
  renderHeroPanchang();
  $("prevMonthBtn").disabled = !canNavigate(-1);
  $("nextMonthBtn").disabled = !canNavigate(1);
  $("prevMonthBtn").setAttribute("aria-label", tr.prev[state.view]);
  $("nextMonthBtn").setAttribute("aria-label", tr.nextNav[state.view]);
  renderCoverArt();
}

function renderHeroPanchang() {
  const info = panchangOn(state.selected);
  const node = $("heroPanchang");
  node.hidden = !info;
  if (!info) return;
  const fests = festivalsOn(state.selected);
  const text = el("span", { className: "hp-text" }, el("span", { className: "hp-tithi", text: tithiLine(info) }));
  if (fests.length) text.append(el("span", { className: "hp-fest" + (fests[0].major ? " major" : ""), text: festName(fests[0]) + (fests.length > 1 ? ` +${digits(fests.length - 1)}` : "") }));
  node.replaceChildren(el("span", { className: "hp-moon", html: moonSvg(info.elongation, 18) }), text);
  node.setAttribute("aria-label", [tithiLine(info), ...fests.map(festName), t().dateDetails].join(", "));
}

let artMonth = 0;
function renderCoverArt() {
  const art = $("heroArt");
  art.hidden = !state.coverArt;
  if (!state.coverArt) return;
  const m = state.cursor.month;
  if (artMonth === m) return;
  artMonth = m;
  art.innerHTML = coverArtSvg(m);
}

function renderWeekdays() {
  $("weekdaysRow").replaceChildren(...shortWeekdays().map((label, i) => el("span", { className: "weekday-label" + (isWeekendDow(i) ? " weekend" : ""), text: label })));
}

function renderGrid() {
  const isYear = state.view === "year";
  $("weekdaysRow").hidden = isYear;
  daysStage.hidden = isYear;
  yearStage.hidden = !isYear;
  $("gridShell").classList.toggle("with-ad", state.adNumbers);
  $("gridShell").classList.toggle("with-tithi", state.showTithi || state.festivals);
  if (isYear) { renderYear(); return; }
  daysStage.querySelectorAll(".day-cell").forEach((n) => n.remove());
  const tr = t();
  daysStage.setAttribute("aria-label", `${monthName(state.cursor.month)} ${digits(state.cursor.year)}`);
  visibleCells().forEach((cell, idx) => {
    const btn = el("button", { type: "button" });
    const classes = ["day-cell"];
    if (cell.faded) classes.push("faded");
    if (isWeekendDow(idx % 7)) classes.push("weekend");
    const fests = cell.blank ? [] : festivalsOn(cell);
    if (fests.some((f) => f.major)) classes.push("holiday");
    const isSel = !cell.blank && sameDay(cell, state.selected);
    const isToday = !cell.blank && sameDay(cell, state.today);
    if (isSel) classes.push("selected");
    if (isToday) classes.push("is-today");
    btn.className = classes.join(" ");
    if (cell.blank) { btn.disabled = true; btn.setAttribute("aria-hidden", "true"); btn.tabIndex = -1; daysStage.appendChild(btn); return; }
    const ad = bsToAd(cell);
    const evs = eventsOn(cell);
    const todos = openTodosOn(cell);
    const label = [weekdayName(ad.getUTCDay()), formatBs(cell), formatAd(ad)];
    if (isToday) label.push(tr.todayWord);
    const info = state.showTithi || fests.length ? panchangOn(cell) : null;
    if (info) label.push(tithiLine(info));
    fests.forEach((f) => label.push(festName(f)));
    if (evs.length) label.push(tr.eventsCount(digits(evs.length)));
    if (todos) label.push(tr.tasksCount(digits(todos)));
    btn.setAttribute("aria-label", label.join(", "));
    btn.setAttribute("aria-pressed", String(Boolean(isSel)));
    if (isToday) btn.setAttribute("aria-current", "date");
    btn.tabIndex = isSel ? 0 : -1;
    btn.appendChild(el("span", { className: "day-num", text: digits(cell.day) }));
    if (state.adNumbers) btn.appendChild(el("span", { className: "day-ad", text: ad.getUTCDate() === 1 ? `${AD_MONTHS[ad.getUTCMonth()]} 1` : String(ad.getUTCDate()) }));
    if (fests.length) btn.appendChild(el("span", { className: "day-fest" + (fests[0].major ? " major" : ""), "aria-hidden": "true", text: festName(fests[0]) }));
    else if (state.showTithi && info) btn.appendChild(el("span", { className: "day-tithi" + (info.tithi === 15 || info.tithi === 30 ? " special" : ""), "aria-hidden": "true", text: tithiName(info.tithi) }));
    const dots = el("span", { className: "event-dots", "aria-hidden": "true" });
    evs.slice(0, 3).forEach((ev) => dots.appendChild(el("span", { className: "event-dot", style: `background:${catColor(ev)}` })));
    if (todos) dots.appendChild(el("span", { className: "todo-dot" }));
    btn.appendChild(dots);
    btn.addEventListener("click", () => { haptic(state.haptics); selectDate({ year: cell.year, month: cell.month, day: cell.day }, btn); });
    daysStage.appendChild(btn);
  });
  requestAnimationFrame(updateSlider);
}

function renderYear() {
  const y = state.cursor.year;
  const nodes = [];
  for (let m = 1; m <= 12; m++) {
    const btn = el("button", { type: "button", className: "mini-month" + (m === state.cursor.month ? " current" : ""), "aria-label": `${monthName(m)} ${digits(y)}` });
    if (m === state.cursor.month) btn.setAttribute("aria-current", "true");
    const grid = el("span", { className: "mini-grid", "aria-hidden": "true" });
    const startDow = bsToAd({ year: y, month: m, day: 1 }).getUTCDay();
    for (let i = 0; i < startDow; i++) grid.appendChild(el("span"));
    const len = monthLength(y, m);
    for (let d = 1; d <= len; d++) {
      const cell = { year: y, month: m, day: d };
      const cls = [];
      if (isWeekendDow((startDow + d - 1) % 7) || isMajorDay(cell)) cls.push("sat");
      if (eventsOn(cell).length) cls.push("has-event");
      if (sameDay(cell, state.today)) cls.push("today");
      grid.appendChild(el("span", { className: cls.join(" "), text: digits(d) }));
    }
    btn.append(el("span", { className: "mini-title", text: monthName(m) }), grid);
    btn.addEventListener("click", () => {
      haptic(state.haptics);
      state.view = "month";
      writePref(KEYS.view, state.view);
      state.cursor = { year: y, month: m };
      state.selected = state.today && state.today.year === y && state.today.month === m ? { ...state.today } : { year: y, month: m, day: Math.min(state.selected.day, len) };
      renderAll();
      announce($("heroMonthYear").textContent);
    });
    nodes.push(btn);
  }
  yearStage.setAttribute("aria-label", `${t().bs} ${digits(y)}`);
  yearStage.replaceChildren(...nodes);
}

function selectDate(bs, btn) {
  state.selected = bs;
  if (bs.year !== state.cursor.year || bs.month !== state.cursor.month) {
    state.cursor = { year: bs.year, month: bs.month };
    renderAll();
    return;
  }
  daysStage.querySelectorAll(".day-cell.selected").forEach((n) => { n.classList.remove("selected"); n.setAttribute("aria-pressed", "false"); n.tabIndex = -1; });
  if (btn) { btn.classList.add("selected"); btn.setAttribute("aria-pressed", "true"); btn.tabIndex = 0; }
  renderHero();
  renderEventPill();
  if (state.view === "week") renderGrid(); else requestAnimationFrame(updateSlider);
}

function renderEventPill() {
  const tr = t();
  const pill = $("eventPillBtn");
  const list = eventsOn(state.selected);
  const todos = openTodosOn(state.selected);
  pill.replaceChildren();
  pill.setAttribute("aria-label", `${formatBs(state.selected)}: ${list.length ? tr.eventsCount(digits(list.length)) : tr.nothingPlanned}${todos ? ", " + tr.tasksCount(digits(todos)) : ""}`);
  if (!list.length) {
    const fests = festivalsOn(state.selected);
    if (fests.length) {
      pill.append(el("span", { className: "event-accent-bar", style: `background:${festColor(fests[0])}` }),
        el("div", { className: "event-preview-row" }, el("span", { className: "event-title", text: fests.map(festName).join(" · ") }),
          el("span", { className: "event-meta", text: todos ? tr.tasksCount(digits(todos)) : fests[0].kind === "diwas" ? tr.nationalTag : tr.festivalTag })));
      return;
    }
    pill.appendChild(el("span", { className: "event-empty", text: todos ? tr.tasksCount(digits(todos)) : tr.nothingPlanned }));
    return;
  }
  const first = list[0];
  const extra = list.length - 1 + (todos ? 1 : 0);
  pill.append(
    el("span", { className: "event-accent-bar", style: `background:${catColor(first)}` }),
    el("div", { className: "event-preview-row" },
      first.time ? el("span", { className: "event-time", text: digits(first.time) }) : null,
      el("span", { className: "event-title", text: first.title }),
      el("span", { className: "event-meta", text: extra > 0 ? `+${digits(extra)} ${tr.more}` : (first.meta || "") }))
  );
}

function eventSubline(ev) {
  const tr = t();
  return [ev.time ? digits(ev.time) : "", tr.cats[categoryOf(ev)], ev.renewal_kind ? tr.renewalKinds[ev.renewal_kind] : "", ev.meta, tr.repeatShort[ev.recurrence] || ""].filter(Boolean).join(" • ");
}

function renderDayEvents() {
  const tr = t();
  const list = eventsOn(state.selected);
  $("dayEventsTitle").textContent = formatBs(state.selected);
  const todos = openTodosOn(state.selected);
  $("dayTodoBtn").textContent = todos ? `${tr.todo} (${digits(todos)})` : tr.todo;
  $("dayDiaryBtn").textContent = hasDiary(state.selected) && !(pinEnabled() && !state.diaryUnlocked) ? `${tr.diary} ✓` : tr.diary;
  const wrap = $("dayEventsList");
  const festRows = festivalsOn(state.selected).map((f) => listRow({ color: festColor(f), title: festName(f), sub: f.kind === "diwas" ? tr.nationalTag : tr.festivalTag }));
  if (!list.length) { wrap.replaceChildren(...festRows, el("p", { className: "muted-note", text: tr.noEventsYet })); return; }
  wrap.replaceChildren(...festRows, ...list.map((ev) => {
    const gcal = el("a", { className: "icon-btn", href: googleCalendarUrl(ev, state.selected), target: "_blank", rel: "noopener noreferrer", "aria-label": tr.gcal, title: tr.gcal, html: ICONS.gcal });
    return listRow({
      color: catColor(ev), title: ev.title, sub: eventSubline(ev),
      trailing: [el("div", { className: "event-actions" },
        iconButton("edit", tr.edit, () => { closeModal("dayEventsModal"); openEventForm(ev); }),
        gcal,
        iconButton("share", tr.shareLink, () => shareEventLink(ev)),
        iconButton("del", tr.del, () => deleteEvent(ev.id, renderDayEvents)))]
    });
  }));
}

function deleteEvent(id, after) {
  saveEvents(readEvents().filter((x) => x.id !== id));
  if (after) after();
  toast(t().deletedMsg);
}

function renderAll() {
  renderLabels();
  renderHero();
  renderWeekdays();
  renderGrid();
  renderEventPill();
}
const refresh = () => { renderGrid(); renderEventPill(); };

/* ---------------- tools ---------------- */
function renderConverter() {
  const bs = pickers.conv.get();
  const ad = bsToAd(bs);
  $("convResult").textContent = `${formatBs(bs)} → ${WEEKDAYS_FULL_EN[ad.getUTCDay()].slice(0, 3)}, ${formatAd(ad)}`;
}
function workingDays(a, b) {
  const [start, end] = dayDiff(a, b) >= 0 ? [a, b] : [b, a];
  const total = dayDiff(start, end) + 1;
  const startDow = bsToAd(start).getUTCDay();
  let count = 0;
  for (let i = 0; i < total; i++) if (!isWeekendDow((startDow + i) % 7)) count++;
  return count;
}
function renderDiff() {
  const tr = t();
  const a = pickers.diffFrom.get(), b = pickers.diffTo.get();
  $("diffResult").replaceChildren(tr.diffResult(digits(Math.abs(dayDiff(a, b))), digits(workingDays(a, b))), el("span", { className: "sub", text: tr.diffSub }));
}
function ageBetween(birth, today) {
  let y = today.year - birth.year, m = today.month - birth.month, d = today.day - birth.day;
  if (d < 0) { m -= 1; const prev = shiftMonth(today, -1); d += inRange(prev.year) ? monthLength(prev.year, prev.month) : 30; }
  if (m < 0) { y -= 1; m += 12; }
  return { y, m, d };
}
function renderAge() {
  const tr = t();
  const birth = pickers.age.get();
  const out = $("ageResult");
  if (!state.today) { out.replaceChildren(); return; }
  if (dayDiff(birth, state.today) < 0) { out.textContent = tr.ageFuture; return; }
  const { y, m, d } = ageBetween(birth, state.today);
  out.replaceChildren(tr.ageResult(digits(y), digits(m), digits(d)), el("span", { className: "sub", text: tr.ageTotal(digits(dayDiff(birth, state.today))) }));
}
const renderTools = () => { renderConverter(); renderDiff(); renderAge(); renderAdToBs(); };

/* ---------------- event form ---------------- */
let formCategory = "personal";
let formReminders = [0];
let remindersTouched = false;
function renderCategoryChips() {
  const tr = t();
  $("evCategoryChips").replaceChildren(...CATEGORIES.map((c) => el("button", {
    type: "button", className: "chip", role: "radio", "aria-checked": String(c === formCategory),
    onclick: () => {
      formCategory = c;
      if (c === "renewal" && !remindersTouched) formReminders = [43200, 10080, 1440];
      renderCategoryChips(); renderReminderChips(); updateRenewalFields();
    }
  }, el("span", { className: `cat-dot cat-${c}` }), tr.cats[c])));
}
function renderReminderChips() {
  const tr = t();
  $("evReminderChips").replaceChildren(...REMINDER_PRESETS.map((min) => el("button", {
    type: "button", className: "chip", role: "checkbox", "aria-checked": String(formReminders.includes(min)),
    text: tr.reminderPreset(min).replace(/\d+/g, (n) => digits(n)),
    onclick: () => {
      remindersTouched = true;
      formReminders = formReminders.includes(min) ? formReminders.filter((x) => x !== min) : [...formReminders, min];
      renderReminderChips();
    }
  })));
}
function updateRenewalFields() {
  const isRenewal = formCategory === "renewal";
  $("evRenewalRow").hidden = !isRenewal;
  $("evDateLbl").textContent = isRenewal ? t().expiryLbl : t().dateLbl;
}
function updateFormDateLabel() {
  const bs = pickers.evDate.get();
  $("addEventDateLabel").textContent = `${weekdayName(bsToAd(bs).getUTCDay())} · ${formatAd(bsToAd(bs))}`;
}
function openEventForm(ev) {
  const tr = t();
  state.editingId = ev ? ev.id : null;
  $("addEventForm").reset();
  $("addEventTitle").textContent = ev ? tr.editEvent : tr.addEvent;
  $("evDeleteBtn").hidden = !ev;
  pickers.evDate.set(ev ? (parseKey(ev.date) || state.selected) : state.selected);
  $("evTitleInput").value = ev ? ev.title || "" : "";
  $("evTimeInput").value = ev ? ev.time || "" : "09:00";
  $("evMetaInput").value = ev ? ev.meta || "" : "";
  $("evRepeatInput").value = ev && RECURRENCES.includes(ev.recurrence) ? ev.recurrence : "none";
  $("evRenewalKind").value = ev && RENEWAL_KINDS.includes(ev.renewal_kind) ? ev.renewal_kind : "insurance";
  formCategory = ev ? categoryOf(ev) : "personal";
  formReminders = ev ? reminderOffsets(ev) : [0];
  remindersTouched = Boolean(ev);
  renderCategoryChips();
  renderReminderChips();
  updateRenewalFields();
  updateFormDateLabel();
  openModal("addEventModal", "evTitleInput");
}
function submitEventForm(e) {
  e.preventDefault();
  const tr = t();
  const title = $("evTitleInput").value.trim();
  if (!title) return;
  const bs = pickers.evDate.get();
  const reminders = [...new Set(formReminders)].sort((a, b) => b - a);
  const fields = {
    title, date: keyOf(bs), time: $("evTimeInput").value || "",
    meta: $("evMetaInput").value.trim(), recurrence: RECURRENCES.includes($("evRepeatInput").value) ? $("evRepeatInput").value : "none",
    reminders, reminder: reminders.length ? Math.min(...reminders) : 0, category: formCategory
  };
  if (formCategory === "renewal") fields.renewal_kind = $("evRenewalKind").value;
  const items = readEvents().slice();
  const idx = state.editingId !== null ? items.findIndex((x) => x.id === state.editingId) : -1;
  if (idx >= 0) {
    const merged = { ...items[idx], ...fields };
    if (formCategory !== "renewal") delete merged.renewal_kind;
    items[idx] = merged;
  } else items.push({ id: newId(), ...fields });
  state.editingId = null;
  closeModal("addEventModal");
  state.selected = bs;
  state.cursor = { year: bs.year, month: bs.month };
  saveEvents(items);
  renderAll();
  toast(idx >= 0 ? tr.updatedMsg : tr.savedMsg);
}

/* ---------------- upcoming, search, sharing ---------------- */
function renderUpcoming() {
  const tr = t();
  const start = state.today || state.selected;
  const rows = [];
  for (let i = 0; i < 30; i++) {
    const bs = addDays(start, i);
    if (!bs) break;
    festivalsOn(bs).forEach((f) => rows.push(listRow({
      tag: "button", color: festColor(f), title: festName(f), sub: [formatBs(bs), f.kind === "diwas" ? tr.nationalTag : tr.festivalTag].join(" • "),
      trailing: [el("span", { className: "countdown-badge", text: tr.countdown(i).replace(/\d+/g, (n) => digits(n)) })],
      onClick: () => { closeModal("upcomingModal"); goTo(bs); }
    })));
    eventsOn(bs).forEach((ev) => rows.push(listRow({
      tag: "button", color: catColor(ev), title: ev.title, sub: [formatBs(bs), eventSubline(ev)].filter(Boolean).join(" • "),
      trailing: [el("span", { className: "countdown-badge", text: (categoryOf(ev) === "renewal" ? tr.expiresIn(i) : tr.countdown(i)).replace(/\d+/g, (n) => digits(n)) })],
      onClick: () => { closeModal("upcomingModal"); goTo(bs); }
    })));
  }
  $("upcomingList").replaceChildren(...(rows.length ? rows : [el("p", { className: "muted-note", text: tr.noUpcoming })]));
}

function renderSearch() {
  const tr = t();
  const q = $("searchInput").value.trim().toLocaleLowerCase();
  const wrap = $("searchResults");
  if (!q) { wrap.replaceChildren(); return; }
  const hits = readEvents().filter((ev) => String(ev.title || "").toLocaleLowerCase().includes(q)).sort((a, b) => String(a.date).localeCompare(String(b.date))).slice(0, 50);
  const festHits = state.festivals ? searchFestivals($("searchInput").value, 20) : [];
  if (!hits.length && !festHits.length) { wrap.replaceChildren(el("p", { className: "muted-note", text: tr.noResults })); return; }
  const festRows = festHits.map(({ bs, f }) => {
    const row = listRow({ tag: "button", color: festColor(f), title: festName(f), sub: [formatBs(bs), formatAd(bsToAd(bs))].join(" • "), onClick: () => { closeModal("searchModal"); goTo(bs); } });
    row.setAttribute("role", "listitem");
    return row;
  });
  wrap.replaceChildren(...festRows, ...hits.map((ev) => {
    const bs = parseKey(ev.date);
    const row = listRow({ tag: "button", color: catColor(ev), title: ev.title, sub: [isValidBs(bs) ? formatBs(bs) : ev.date, eventSubline(ev)].filter(Boolean).join(" • "),
      onClick: () => { if (isValidBs(bs)) { closeModal("searchModal"); goTo(bs); } } });
    row.setAttribute("role", "listitem");
    return row;
  }));
}

function goTo(bs) {
  state.selected = { ...bs };
  state.cursor = { year: bs.year, month: bs.month };
  if (state.view === "year") { state.view = "month"; writePref(KEYS.view, state.view); }
  renderAll();
}

async function shareEventLink(ev) {
  const url = eventShareUrl(ev);
  if (navigator.share) {
    try { await navigator.share({ title: ev.title, text: `${ev.title} — ${formatBs(parseKey(ev.date))}`, url }); return; } catch (err) { if (err && err.name === "AbortError") return; }
  }
  if (await copyText(url)) toast(t().linkCopied);
}
function checkSharedHash() {
  const ev = decodeSharedHash(location.hash);
  if (ev === undefined) return;
  history.replaceState(null, "", location.pathname + location.search);
  if (!ev) { toast(t().sharedInvalid); return; }
  state.pendingShared = ev;
  const bs = parseKey(ev.date);
  $("sharedEventName").textContent = ev.title;
  $("sharedEventText").textContent = [formatBs(bs), formatAd(bsToAd(bs)), eventSubline(ev)].filter(Boolean).join(" • ");
  $("sharedEventBar").style.background = catColor(ev);
  openModal("sharedEventModal", "sharedAddBtn");
}

function openDateInfo() {
  const sel = state.selected;
  const ad = bsToAd(sel);
  const words = dateWords(sel);
  $("dateInfoTitle").textContent = `${weekdayName(ad.getUTCDay())}, ${formatBs(sel)}`;
  $("dateInfoAd").textContent = `${WEEKDAYS_FULL_EN[ad.getUTCDay()]}, ${formatAd(ad)} · ${t().bs} ${digits(keyOf(sel))}`;
  $("wordsNe").textContent = words.ne;
  $("wordsEn").textContent = words.en;
  renderPanchangCard(sel);
  openModal("dateInfoModal");
}

function renderPanchangCard(sel) {
  const tr = t();
  const info = panchangOn(sel);
  const fests = festivalsOn(sel, true);
  $("dateInfoFests").replaceChildren(...fests.map((f) => el("span", { className: "fest-chip" + (f.major ? " major" : ""), text: festName(f) })));
  $("dateInfoFests").hidden = !fests.length;
  $("panchangCard").hidden = !info;
  if (!info) return;
  const rows = panchangRows(sel, info);
  $("panchangGrid").replaceChildren(...rows.flatMap(([k, v, before, after]) => [el("dt", { text: k }), el("dd", null, ...(before || []), v, ...(after || []))]));
  if (info.kshayaNext) $("panchangGrid").append(el("dt", { text: "" }), el("dd", { className: "muted", text: tr.kshayaNote }));
}

/* Rows of the panchang card: [label, text, nodes before, nodes after]. Also used for "copy panchang". */
function panchangRows(sel, info) {
  const tr = t();
  const dayAd = bsToAd(sel).getUTCDate();
  const until = (ms) => new Date(ms + 345 * 60000).getUTCDate() !== dayAd ? tr.tithiNextDay(clock(ms)) : tr.tithiUntil(clock(ms));
  const dayMin = Math.round((info.sunset - info.sunrise) / 60000);
  const now = Date.now();
  const rahuNow = now >= info.rahuKaal.start && now < info.rahuKaal.end;
  const moon = moonTimesOn(sel);
  const ns = nepalSambatOn(sel);
  const ne = state.lang === "ne";
  const rows = [
    ...(ns ? [[ne ? "नेपाल संवत्" : "Nepal Sambat", digits(ns.year) + (ns.isNewYear ? (ne ? " (न्हू दँ)" : " (New Year)") : "")]] : []),
    [tr.tithiLbl, `${tithiName(info.tithi)} · ${until(info.tithiEnd)}`],
    [tr.pakshaLbl, pakshaName(info.paksha)],
    [tr.lunarMonthLbl, (info.adhik ? `${tr.adhik} ` : "") + lunarMonthName(info.month)],
    [tr.nakshatraLbl, `${nakshatraName(info.nakshatra)} · ${until(info.nakshatraEnd)}`],
    [tr.yogaLbl, `${yogaName(info.yoga)} · ${until(info.yogaEnd)}`],
    [tr.karanaLbl, `${karanaName(info.karana)} · ${until(info.karanaEnd)}`],
    [tr.moonRashiLbl, rashiName(info.moonRashi)],
    [tr.sunRashiLbl, rashiName(info.sunRashi)],
    [tr.sunriseLbl, clock(info.sunrise)],
    [tr.sunsetLbl, clock(info.sunset)],
    [ne ? "चन्द्रोदय / चन्द्रास्त" : "Moonrise / Moonset", `${moon && moon.rise ? clock(moon.rise) : "—"} / ${moon && moon.set ? clock(moon.set) : "—"}`],
    [tr.dayLengthLbl, tr.hoursMinutes(digits(Math.floor(dayMin / 60)), digits(dayMin % 60))],
    [ne ? "अभिजित मुहूर्त" : "Abhijit Muhurat", `${clock(info.abhijit.start)} – ${clock(info.abhijit.end)}`],
    [tr.rahuLbl, `${clock(info.rahuKaal.start)} – ${clock(info.rahuKaal.end)}`, null, rahuNow ? [el("span", { className: "rahu-now", text: tr.rahuNow })] : null],
    [ne ? "यमगण्ड" : "Yamaganda", `${clock(info.yamaganda.start)} – ${clock(info.yamaganda.end)}`],
    [ne ? "गुलिक काल" : "Gulika Kaal", `${clock(info.gulikaKaal.start)} – ${clock(info.gulikaKaal.end)}`],
    [tr.moonLbl, `${info.lunarPhase ? (ne ? info.lunarPhase.ne : info.lunarPhase.en) + " · " : ""}${tr.illumination(digits(Math.round(info.illumination * 100)))}`, [el("span", { className: "hp-moon", html: moonSvg(info.elongation, 16) })]]
  ];
  if (sel.day === 1) rows.push([tr.sankranti, monthName(sel.month)]);
  return rows;
}

function panchangText(sel) {
  const info = panchangOn(sel);
  if (!info) return "";
  const ad = bsToAd(sel);
  const head = `${weekdayName(ad.getUTCDay())}, ${formatBs(sel)} (${formatAd(ad)})`;
  const fests = festivalsOn(sel, true).map(festName);
  const lines = panchangRows(sel, info).map(([k, v]) => `${k}: ${v}`);
  return [head, `${t().panchangHeading}`, ...lines, ...(fests.length ? [fests.join(", ")] : []), `— ${t().festivalNote}`].join("\n");
}

/* ---------------- festivals (parva) ---------------- */
let parvaFilter = "all";
function renderParva() {
  const tr = t();
  const from = state.today || state.selected;
  const next = upcomingFestivals(from, 400, true)[0];
  const card = $("parvaCountdown");
  card.hidden = !next;
  if (next) {
    card.replaceChildren(el("span", { className: "cd-days", text: digits(next.days) }), el("span", { className: "cd-text" },
      el("b", { text: tr.nextBig(festName(next.f), digits(next.days)) }), el("span", { text: `${formatBs(next.bs)} · ${formatAd(bsToAd(next.bs))}` })));
    card.onclick = () => { closeModal("parvaModal"); goTo(next.bs); };
  }
  document.querySelectorAll("#parvaFilter .chip").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.filter === parvaFilter)));
  const q = $("parvaSearch").value.trim();
  const items = q ? searchFestivals(q, 60).map((x) => ({ ...x, days: dayDiff(from, x.bs) })) : upcomingFestivals(from, 400, parvaFilter === "major");
  const filtered = q && parvaFilter === "major" ? items.filter((x) => x.f.major) : items;
  $("parvaList").replaceChildren(...(filtered.length ? filtered.slice(0, 120).map(({ bs, f, days }) => {
    const row = listRow({ tag: "button", color: festColor(f), title: festName(f), sub: [formatBs(bs), formatAd(bsToAd(bs)), weekdayName(bsToAd(bs).getUTCDay())].join(" • "),
      trailing: [el("span", { className: "countdown-badge", text: days >= 0 ? tr.countdown(days).replace(/\d+/g, (n) => digits(n)) : "" })],
      onClick: () => { closeModal("parvaModal"); goTo(bs); } });
    row.setAttribute("role", "listitem");
    return row;
  }) : [el("p", { className: "muted-note", text: tr.noFestivals })]));
}

function renderAdToBs() {
  const tr = t();
  const v = $("adDateInput").value;
  const out = $("adToBsResult");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) { out.textContent = ""; $("adJumpBtn").disabled = true; return; }
  const bs = adToBs(new Date(v + "T00:00:00Z"));
  $("adJumpBtn").disabled = !bs;
  if (!bs) { out.textContent = tr.adOutOfRange; return; }
  const info = panchangOn(bs);
  out.textContent = `${weekdayName(bsToAd(bs).getUTCDay())}, ${formatBs(bs)}${info ? " · " + tithiLine(info) : ""}`;
}

/* ---------------- backup / restore / import ---------------- */
function currentSettings() {
  return { lang: state.lang, view: state.view, theme: state.theme, accent: state.accent, textSize: state.textSize, adNumbers: state.adNumbers, coverArt: state.coverArt, haptics: state.haptics, festivals: state.festivals, showTithi: state.showTithi };
}
function exportBackup() {
  const data = { format: "krb-nepali-patro-backup", version: 2, exported_at: new Date().toISOString(), events: readEvents(), todos: readTodos(), diary: readDiary(), money: readMoney(), settings: currentSettings() };
  download(`krb-nepali-patro-backup-${keyOf(state.today || state.selected)}.json`, JSON.stringify(data, null, 2), "application/json");
  toast(t().backupSaved);
}
function validateSettings(raw) {
  if (!raw || typeof raw !== "object") return null;
  const out = {};
  if (["ne", "en"].includes(raw.lang)) out.lang = raw.lang;
  if (["week", "month", "year"].includes(raw.view)) out.view = raw.view;
  if (THEMES.includes(raw.theme)) out.theme = raw.theme;
  if (ACCENTS.includes(raw.accent)) out.accent = raw.accent;
  if (["normal", "large"].includes(raw.textSize)) out.textSize = raw.textSize;
  ["adNumbers", "coverArt", "haptics", "festivals", "showTithi"].forEach((k) => { if (typeof raw[k] === "boolean") out[k] = raw[k]; });
  return Object.keys(out).length ? out : null;
}
function parseBackup(text) {
  let data;
  try { data = JSON.parse(text); } catch { return null; }
  const list = Array.isArray(data) ? data : data && Array.isArray(data.events) ? data.events : null;
  if (!list) return null;
  if (!Array.isArray(data) && data.format && data.format !== "krb-nepali-patro-backup") return null;
  const events = [];
  let invalid = 0;
  list.forEach((raw) => { const ev = normalizeEvent(raw); if (ev) events.push(ev); else invalid++; });
  const obj = Array.isArray(data) ? {} : data;
  const todos = Array.isArray(obj.todos) ? obj.todos.map(normalizeTodo).filter(Boolean) : [];
  const money = Array.isArray(obj.money) ? obj.money.map(normalizeMoney).filter(Boolean) : [];
  const diary = {};
  if (obj.diary && typeof obj.diary === "object" && !Array.isArray(obj.diary)) {
    Object.entries(obj.diary).forEach(([k, v]) => { if (isValidBs(parseKey(k)) && typeof v === "string" && v.trim()) diary[k] = v.slice(0, 5000); });
  }
  return { events, invalid, todos, money, diary, settings: validateSettings(obj.settings) };
}
function applySettings(s) {
  if (!s) return;
  const map = { lang: KEYS.lang, view: KEYS.view, theme: KEYS.theme, accent: KEYS.accent, textSize: KEYS.text };
  Object.entries(map).forEach(([k, key]) => { if (s[k]) { state[k] = s[k]; writePref(key, s[k]); } });
  [["adNumbers", KEYS.adNumbers], ["coverArt", KEYS.coverArt], ["haptics", KEYS.haptics], ["festivals", KEYS.festivals], ["showTithi", KEYS.tithi]].forEach(([k, key]) => {
    if (typeof s[k] === "boolean") { state[k] = s[k]; writePref(key, s[k] ? "1" : "0"); }
  });
  artMonth = 0;
  applyAppearance();
}
function mergeById(current, incoming) {
  const ids = new Set(current.map((x) => String(x.id)));
  return [...current, ...incoming.filter((x) => !ids.has(String(x.id)))];
}
function finishRestore(mode) {
  const p = state.pendingImport;
  if (!p) return;
  let count;
  if (mode === "replace") {
    saveEvents(p.events.map((e) => ({ ...e })));
    saveTodos(p.todos); saveMoney(p.money); saveDiary(p.diary);
    count = p.events.length;
  } else {
    count = mergeEvents(p.events).added;
    saveTodos(mergeById(readTodos(), p.todos));
    saveMoney(mergeById(readMoney(), p.money));
    saveDiary({ ...p.diary, ...readDiary() });
  }
  applySettings(p.settings);
  closeModal("importChoiceModal");
  closeModal("settingsModal");
  renderAll();
  toast(t().restoredMsg(digits(count)));
}

/* ---------------- reminders button ---------------- */
async function renderNotifyButton() {
  const tr = t();
  const btn = $("notifyBtn");
  const status = await notifyStatus();
  btn.disabled = status === "unsupported";
  btn.textContent = status === "granted" ? tr.notifyOn : status === "denied" ? tr.notifyDenied : status === "unsupported" ? tr.notifyUnsupported : tr.notifyOff;
}

/* ---------------- clock with call-Nepal hint ---------------- */
let clockTimer = null;
const localTime = (d) => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d);
function tickClock() {
  const tr = t();
  const now = new Date();
  const np = nepalParts(now);
  $("clockNepal").textContent = digits(`${np.hour}:${np.minute}:${np.second}`);
  $("clockLocal").textContent = digits(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).format(now));
  $("clockLocalZone").textContent = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  /* Good calling hours in Nepal: 07:00-22:00 Nepal time. */
  const h = Number(np.hour), m = Number(np.minute), s = Number(np.second);
  const nowMin = h * 60 + m;
  const hint = $("callHint");
  if (h >= 7 && h < 22) {
    const until = new Date(now.getTime() + ((22 * 60 - nowMin) * 60 - s) * 1000);
    hint.textContent = tr.callGood(digits(localTime(until)));
    hint.classList.remove("waiting");
  } else {
    const minsTo7 = ((7 * 60 - nowMin) + 1440) % 1440;
    const at = new Date(now.getTime() + (minsTo7 * 60 - s) * 1000);
    hint.textContent = tr.callWait(digits(localTime(at)), tr.hm(digits(Math.floor(minsTo7 / 60)), digits(minsTo7 % 60)));
    hint.classList.add("waiting");
  }
}
function startClock() { tickClock(); clearInterval(clockTimer); clockTimer = setInterval(tickClock, 1000); }
function stopClock() { clearInterval(clockTimer); clockTimer = null; }

/* ---------------- appearance ---------------- */
function applyAppearance() {
  const dark = state.theme === "dark" || (state.theme === "auto" && darkQuery && darkQuery.matches);
  root.dataset.theme = (state.theme === "minimal" || state.theme === "glass") ? state.theme : (dark ? "dark" : "light");
  root.dataset.accent = state.accent;
  root.dataset.text = state.textSize;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", dark ? "#23272d" : "#e8eef2");
  if (state.calendar) requestAnimationFrame(updateSlider);
}

/* ---------------- navigation ---------------- */
function canNavigate(delta) {
  if (!state.calendar || !state.selected) return false;
  if (state.view === "year") return inRange(state.cursor.year + delta);
  if (state.view === "week") return Boolean(addDays(state.selected, 7 * delta));
  return inRange(shiftMonth(state.cursor, delta).year);
}
function applyNav(delta) {
  if (state.view === "year") {
    const y = state.cursor.year + delta;
    state.cursor = { year: y, month: state.cursor.month };
    state.selected = { year: y, month: state.selected.month, day: Math.min(state.selected.day, monthLength(y, state.selected.month)) };
  } else if (state.view === "week") {
    const bs = addDays(state.selected, 7 * delta);
    state.selected = bs;
    state.cursor = { year: bs.year, month: bs.month };
  } else {
    const next = shiftMonth(state.cursor, delta);
    state.cursor = next;
    state.selected = { year: next.year, month: next.month, day: Math.min(state.selected.day, monthLength(next.year, next.month)) };
  }
  renderAll();
  announce($("heroMonthYear").textContent);
}
function navigate(delta, fromOffset) {
  const stage = activeStage();
  const offset = fromOffset || 0;
  const settle = () => { stage.style.transform = ""; stage.style.opacity = ""; };
  if (!canNavigate(delta)) {
    if (offset && stage.animate) stage.animate([{ transform: `translateX(${offset}px)` }, { transform: "translateX(0)" }], { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    settle();
    return;
  }
  haptic(state.haptics);
  if (reducedMotion() || !stage.animate) { settle(); applyNav(delta); return; }
  if (state.animating) return;
  state.animating = true;
  const guard = setTimeout(() => { state.animating = false; }, 900);
  const startOpacity = stage.style.opacity || "1";
  settle();
  const out = stage.animate([{ transform: `translateX(${offset}px)`, opacity: startOpacity }, { transform: `translateX(${-delta * 64}px)`, opacity: 0 }], { duration: 150, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" });
  out.onfinish = () => {
    applyNav(delta);
    const inAnim = stage.animate([{ transform: `translateX(${delta * 64}px)`, opacity: 0 }, { transform: "translateX(0)", opacity: 1 }], { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    out.cancel();
    inAnim.onfinish = () => { clearTimeout(guard); state.animating = false; updateSlider(); };
  };
}

function setupSwipe() {
  const shell = $("gridShell");
  let drag = null;
  let suppressClick = false;
  shell.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, dx: 0, active: false };
  });
  window.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.active) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) { drag.active = true; shell.classList.add("dragging"); }
      else if (Math.abs(dy) > 14) { drag = null; return; }
      else return;
    }
    drag.dx = dx;
    const stage = activeStage();
    stage.style.transform = `translateX(${dx * 0.45}px)`;
    stage.style.opacity = String(1 - Math.min(Math.abs(dx) / 700, 0.35));
  });
  window.addEventListener("pointerup", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    shell.classList.remove("dragging");
    if (!d.active) return;
    suppressClick = true;
    setTimeout(() => { suppressClick = false; }, 80);
    const offset = d.dx * 0.45;
    if (Math.abs(d.dx) > 50) navigate(d.dx < 0 ? 1 : -1, offset);
    else {
      const stage = activeStage();
      stage.style.transform = ""; stage.style.opacity = "";
      if (stage.animate) stage.animate([{ transform: `translateX(${offset}px)` }, { transform: "translateX(0)" }], { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    }
  });
  window.addEventListener("pointercancel", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
    shell.classList.remove("dragging");
    const stage = activeStage();
    stage.style.transform = ""; stage.style.opacity = "";
  });
  shell.addEventListener("click", (e) => { if (suppressClick) { e.stopPropagation(); e.preventDefault(); } }, true);
}

function onKeydown(e) {
  if (modalKeydown(e) || anyModalOpen() || !state.calendar) return;
  const tag = (e.target && e.target.tagName) || "";
  if (["INPUT", "SELECT", "TEXTAREA"].includes(tag) || e.altKey || e.ctrlKey || e.metaKey) return;
  const inGrid = daysStage.contains(document.activeElement) && state.view !== "year";
  if (inGrid && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) {
    e.preventDefault();
    let bs;
    if (e.key === "Home") bs = { ...state.selected, day: 1 };
    else if (e.key === "End") bs = { ...state.selected, day: monthLength(state.selected.year, state.selected.month) };
    else bs = addDays(state.selected, { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]);
    if (!bs) return;
    selectDate(bs, null);
    if (state.view === "month") renderGrid();
    const cell = daysStage.querySelector(".day-cell.selected");
    if (cell) cell.focus();
    announce(cell ? cell.getAttribute("aria-label") : formatBs(bs));
    return;
  }
  if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); navigate(-1); return; }
  if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); navigate(1); return; }
  const shortcuts = {
    t: goToday, n: () => openEventForm(null), "/": () => $("searchBtn").click(), f: () => $("parvaBtn").click(),
    w: () => setView("week"), m: () => setView("month"), y: () => setView("year"), s: () => $("settingsBtn").click(), l: toggleLanguage
  };
  const fn = shortcuts[e.key.toLowerCase()];
  if (fn && !e.shiftKey) { e.preventDefault(); fn(); }
}

/* ---------------- intro & splash ---------------- */
let introIndex = 0;
function updateIntro() {
  const track = $("introTrack");
  introIndex = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
  $("introDots").querySelectorAll(".intro-dot").forEach((d, i) => d.classList.toggle("active", i === introIndex));
  $("introNextBtn").textContent = introIndex >= 2 ? t().start : t().next;
}
function openIntro() {
  openModal("introModal", "introNextBtn");
  $("introTrack").scrollTo({ left: 0, behavior: "auto" });
  introIndex = 0;
  updateIntro();
}

function showSplash() {
  const splash = $("splash");
  $("splashName").textContent = META.appName;
  $("splashTagline").textContent = state.lang === "ne" ? t().taglineNe : META.tagline;
  $("splashCredit").textContent = `${META.author} © ${META.year}`;
  return new Promise((resolve) => {
    if (reducedMotion()) { splash.remove(); resolve(); return; }
    setTimeout(() => {
      splash.classList.add("leaving");
      setTimeout(() => { splash.remove(); resolve(); }, 220);
    }, 300);
  });
}

/* ---------------- wiring ---------------- */
function goToday() {
  if (!state.today) return;
  state.selected = { ...state.today };
  state.cursor = { year: state.today.year, month: state.today.month };
  if (state.view === "year") { state.view = "month"; writePref(KEYS.view, state.view); }
  renderAll();
}
function setView(mode) {
  if (state.view === mode) return;
  haptic(state.haptics);
  state.view = mode;
  writePref(KEYS.view, mode);
  renderAll();
}
function toggleLanguage() {
  state.lang = state.lang === "en" ? "ne" : "en";
  writePref(KEYS.lang, state.lang);
  renderAll();
  if ($("settingsModal").classList.contains("open")) { renderTools(); tickClock(); }
  if ($("introModal").classList.contains("open")) updateIntro();
}
function setSettingsTab(tab) {
  state.settingsTab = tab;
  setSegmented($("settingsTabs"), "tab", tab);
  $("tabGeneral").hidden = tab !== "general";
  $("tabTools").hidden = tab !== "tools";
  $("tabData").hidden = tab !== "data";
  if (tab === "tools") renderTools();
}
function readFile(input, handler) {
  const file = input.files && input.files[0];
  input.value = "";
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) { toast(t().invalidFile); return; }
  file.text().then(handler).catch(() => toast(t().invalidFile));
}
function toggleSwitch(id, key, prop, after) {
  $(id).addEventListener("click", () => {
    state[prop] = !state[prop];
    writePref(key, state[prop] ? "1" : "0");
    renderLabels();
    if (after) after();
  });
}

function wire() {
  $("viewToggle").querySelectorAll(".toggle-btn").forEach((btn) => btn.addEventListener("click", () => setView(btn.dataset.mode)));
  $("viewToggle").addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault(); e.stopPropagation();
    const modes = ["week", "month", "year"];
    const next = modes[(modes.indexOf(state.view) + (e.key === "ArrowRight" ? 1 : 2)) % 3];
    setView(next);
    $("viewToggle").querySelector(`[data-mode="${next}"]`).focus();
  });
  $("prevMonthBtn").addEventListener("click", () => navigate(-1));
  $("nextMonthBtn").addEventListener("click", () => navigate(1));
  $("heroMonthYear").addEventListener("click", () => setView(state.view === "year" ? "month" : "year"));
  $("heroWeekday").addEventListener("click", openDateInfo);
  $("jumpTodayBtn").addEventListener("click", goToday);
  $("modalTodayBtn").addEventListener("click", () => { closeModal("settingsModal"); goToday(); });
  $("quickLangBtn").addEventListener("click", toggleLanguage);
  $("modalLangToggle").addEventListener("click", toggleLanguage);
  $("settingsBtn").addEventListener("click", () => { pickers.conv.set(state.selected); setSettingsTab(state.settingsTab); openModal("settingsModal"); });
  onModalOpen("settingsModal", startClock);
  onModalClose("settingsModal", stopClock);
  onModalClose("importChoiceModal", () => { state.pendingImport = null; });
  onModalClose("sharedEventModal", () => { state.pendingShared = null; });
  $("settingsTabs").querySelectorAll(".toggle-btn").forEach((b) => b.addEventListener("click", () => setSettingsTab(b.dataset.tab)));
  document.querySelectorAll("[data-theme-choice]").forEach((b) => b.addEventListener("click", () => { state.theme = b.dataset.themeChoice; writePref(KEYS.theme, state.theme); applyAppearance(); renderLabels(); }));
  document.querySelectorAll("#accentSwatches .swatch").forEach((b) => b.addEventListener("click", () => { state.accent = b.dataset.accent; writePref(KEYS.accent, state.accent); applyAppearance(); renderLabels(); }));
  $("largeTextSwitch").addEventListener("click", () => { state.textSize = state.textSize === "large" ? "normal" : "large"; writePref(KEYS.text, state.textSize); applyAppearance(); renderLabels(); });
  toggleSwitch("adNumbersSwitch", KEYS.adNumbers, "adNumbers", renderGrid);
  toggleSwitch("coverArtSwitch", KEYS.coverArt, "coverArt", () => { artMonth = 0; renderCoverArt(); });
  toggleSwitch("hapticsSwitch", KEYS.haptics, "haptics", () => haptic(state.haptics));
  toggleSwitch("festivalsSwitch", KEYS.festivals, "festivals", () => { renderHero(); refresh(); });
  toggleSwitch("tithiSwitch", KEYS.tithi, "showTithi", renderGrid);
  $("parvaBtn").addEventListener("click", () => { renderParva(); openModal("parvaModal", "parvaSearch"); });
  $("parvaSearch").addEventListener("input", renderParva);
  document.querySelectorAll("#parvaFilter .chip").forEach((b) => b.addEventListener("click", () => { parvaFilter = b.dataset.filter; renderParva(); }));
  $("heroPanchang").addEventListener("click", openDateInfo);
  $("adDateInput").addEventListener("input", renderAdToBs);
  $("adJumpBtn").addEventListener("click", () => { const bs = adToBs(new Date($("adDateInput").value + "T00:00:00Z")); if (bs) { closeModal("settingsModal"); goTo(bs); } });
  $("exportFestIcsBtn").addEventListener("click", () => {
    const y = state.cursor.year;
    download(`krb-nepali-patro-parva-${y}.ics`, festivalsIcs(y), "text/calendar;charset=utf-8");
    toast(t().festIcsSaved);
  });
  $("pinSettingBtn").addEventListener("click", () => openPin(pinEnabled() ? "remove" : "set"));
  if (darkQuery) {
    const onScheme = () => { if (state.theme === "auto") applyAppearance(); };
    if (darkQuery.addEventListener) darkQuery.addEventListener("change", onScheme); else if (darkQuery.addListener) darkQuery.addListener(onScheme);
  }
  $("replayIntroBtn").addEventListener("click", () => { closeModal("settingsModal"); openIntro(); });
  $("convJumpBtn").addEventListener("click", () => { closeModal("settingsModal"); goTo(pickers.conv.get()); });

  $("addEventBtn").addEventListener("click", () => openEventForm(null));
  $("plannerBtn").addEventListener("click", () => openModal("plannerModal"));
  $("dayModalAddBtn").addEventListener("click", () => { closeModal("dayEventsModal"); openEventForm(null); });
  $("dayModalUpcomingBtn").addEventListener("click", () => { closeModal("dayEventsModal"); renderUpcoming(); openModal("upcomingModal"); });
  $("dayTodoBtn").addEventListener("click", () => { closeModal("dayEventsModal"); renderTodo(); openModal("todoModal", "todoInput"); });
  $("dayDiaryBtn").addEventListener("click", () => { closeModal("dayEventsModal"); openDiary(); });
  $("eventPillBtn").addEventListener("click", () => { renderDayEvents(); openModal("dayEventsModal"); });
  $("upcomingBtn").addEventListener("click", () => { renderUpcoming(); openModal("upcomingModal"); });
  $("searchBtn").addEventListener("click", () => { renderSearch(); openModal("searchModal", "searchInput"); });
  $("searchInput").addEventListener("input", renderSearch);
  $("addEventForm").addEventListener("submit", submitEventForm);
  $("evDeleteBtn").addEventListener("click", () => {
    if (state.editingId === null) return;
    const id = state.editingId;
    state.editingId = null;
    closeModal("addEventModal");
    deleteEvent(id);
  });

  $("copyWordsNe").addEventListener("click", async () => { if (await copyText($("wordsNe").textContent)) toast(t().copied); });
  $("copyWordsEn").addEventListener("click", async () => { if (await copyText($("wordsEn").textContent)) toast(t().copied); });
  $("copyPanchang").addEventListener("click", async () => { if (await copyText(panchangText(state.selected))) toast(t().panchangCopied); });
  $("shareDateBtn").addEventListener("click", () => { shareDateImage().catch(() => {}); });
  $("dateInfoPrintBtn").addEventListener("click", () => { closeModal("dateInfoModal"); printCurrentView(); });
  $("printBtn").addEventListener("click", () => { closeModal("settingsModal"); printCurrentView(); });

  $("notifyBtn").addEventListener("click", async () => { await requestNotify(); renderNotifyButton(); });
  $("exportCsvBtn").addEventListener("click", () => {
    const rows = [["BS_Date", "AD_Date", "Time", "Title", "Note", "Repeat", "Category", "Reminders_min_before"].join(",")];
    readEvents().slice().sort((a, b) => String(a.date).localeCompare(String(b.date))).forEach((ev) => {
      const ad = bsToAd(parseKey(ev.date));
      rows.push([ev.date, ad ? ad.toISOString().slice(0, 10) : "", csvEscape(ev.time), csvEscape(ev.title), csvEscape(ev.meta), csvEscape(ev.recurrence), csvEscape(categoryOf(ev)), csvEscape(reminderOffsets(ev).join(" "))].join(","));
    });
    download("krb-nepali-patro-events.csv", "\uFEFF" + rows.join("\n"), "text/csv;charset=utf-8");
    toast(t().exportedCsv);
  });
  $("exportIcsBtn").addEventListener("click", () => {
    download("krb-nepali-patro-events.ics", eventsToIcs(readEvents()), "text/calendar;charset=utf-8");
    toast(t().exportedIcs);
  });
  $("importIcsBtn").addEventListener("click", () => $("icsFileInput").click());
  $("icsFileInput").addEventListener("change", () => readFile($("icsFileInput"), (text) => {
    const r = icsToEvents(text);
    if (!r.total) { toast(t().icsInvalid); return; }
    const { added, dup } = mergeEvents(r.events);
    renderAll();
    toast(t().icsImported(digits(added), digits(r.skipped), digits(dup)));
  }));
  $("backupBtn").addEventListener("click", exportBackup);
  $("restoreBtn").addEventListener("click", () => $("backupFileInput").click());
  $("backupFileInput").addEventListener("change", () => readFile($("backupFileInput"), (text) => {
    const parsed = parseBackup(text);
    if (!parsed) { toast(t().invalidFile); return; }
    state.pendingImport = parsed;
    const tr = t();
    const extra = tr.extraParts(parsed.todos.length && digits(parsed.todos.length), Object.keys(parsed.diary).length && digits(Object.keys(parsed.diary).length), parsed.money.length && digits(parsed.money.length), Boolean(parsed.settings));
    $("importChoiceText").textContent = tr.importSummary(digits(parsed.events.length), parsed.invalid ? digits(parsed.invalid) : 0, extra);
    openModal("importChoiceModal", "importMergeBtn");
  }));
  $("importMergeBtn").addEventListener("click", () => finishRestore("merge"));
  $("importReplaceBtn").addEventListener("click", () => finishRestore("replace"));
  $("sharedAddBtn").addEventListener("click", () => {
    const ev = state.pendingShared;
    if (!ev) return;
    mergeEvents([ev]);
    closeModal("sharedEventModal");
    goTo(parseKey(ev.date));
    toast(t().savedMsg);
  });

  $("introTrack").addEventListener("scroll", () => requestAnimationFrame(updateIntro), { passive: true });
  $("introNextBtn").addEventListener("click", () => {
    if (introIndex >= 2) { closeModal("introModal"); return; }
    const track = $("introTrack");
    track.scrollTo({ left: (introIndex + 1) * track.clientWidth, behavior: "smooth" });
  });
  $("introSkipBtn").addEventListener("click", () => closeModal("introModal"));

  $("installBtn").addEventListener("click", async () => {
    if (!state.installPrompt) return;
    state.installPrompt.prompt();
    await state.installPrompt.userChoice;
    state.installPrompt = null;
    $("installBtn").hidden = true;
  });
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); state.installPrompt = e; $("installBtn").hidden = false; });
  document.querySelectorAll("[data-close]").forEach((btn) => btn.addEventListener("click", () => closeModal(btn.dataset.close)));
  document.querySelectorAll(".modal-backdrop").forEach((bd) => bd.addEventListener("click", (e) => { if (e.target === bd) closeModal(bd.id); }));
  document.addEventListener("keydown", onKeydown);
  window.addEventListener("resize", () => requestAnimationFrame(updateSlider));
  window.addEventListener("hashchange", checkSharedHash);
  window.addEventListener("storage", (e) => { if (e.key === KEYS.events) { state.events = null; refresh(); } });
  onEventsChanged(() => { refresh(); scheduleNativeSoon(); });
  setupSwipe();
}

async function init() {
  applyAppearance();
  const splashDone = showSplash();
  const res = await fetch("data/bs_calendar.json");
  if (!res.ok) throw new Error(t().loadError);
  state.calendar = await res.json();
  state.years = state.calendar.years.map((r) => r.year).sort((a, b) => a - b);
  state.today = adToBs(nepalTodayAd());
  setPanchangPlace(state.location);
  initParva();
  const locSelect = $("locationSelect");
  if (locSelect) {
    locSelect.replaceChildren(...NEPAL_LOCATIONS.map((loc) => el("option", { value: loc.id, text: `${loc.nameNe} (${loc.nameEn})` })));
    locSelect.value = state.location;
    locSelect.addEventListener("change", () => {
      state.location = locSelect.value;
      writePref(KEYS.location, state.location);
      setPanchangPlace(state.location);
      renderAll();
    });
  }
  const widgetHooks = { goTo, openDateInfo, openFestivals: () => { renderParva(); openModal("parvaModal"); }, openDayEvents: () => { renderDayEvents(); openModal("dayEventsModal"); } };
  wireWidgets(widgetHooks);
  const openW = $("openWidgetsBtn");
  if (openW) openW.addEventListener("click", () => { closeModal("settingsModal"); openWidgetDashboard(widgetHooks); });
  const openI = $("openInfoCenterBtn");
  if (openI) openI.addEventListener("click", () => { closeModal("settingsModal"); openInfoCenter(); });
  const start = state.today || { year: state.years[0], month: 1, day: 1 };
  state.selected = { ...start };
  state.cursor = { year: start.year, month: start.month };
  makePicker("conv", "convPicker", renderConverter);
  makePicker("diffFrom", "diffFromPicker", renderDiff);
  makePicker("diffTo", "diffToPicker", renderDiff);
  makePicker("age", "agePicker", renderAge);
  makePicker("evDate", "evDatePicker", updateFormDateLabel);
  initPlanner({ goTo, refresh, openEventForm, refreshSettings: renderLabels });
  pickers.conv.set(start);
  pickers.diffFrom.set(start);
  pickers.diffTo.set(addDays(start, 30) || start);
  pickers.age.set({ year: state.years[0], month: 1, day: 1 });
  pickers.evDate.set(start);
  pickers.moneyDate.set(start);
  const todayAd = bsToAd(start);
  if (todayAd) $("adDateInput").value = todayAd.toISOString().slice(0, 10);
  renderAbout();
  wire();
  renderAll();
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    const regSw = () => navigator.serviceWorker.register("sw.js").catch(() => {});
    if (document.readyState === "complete") regSw(); else window.addEventListener("load", regSw, { once: true });
  }
  initUpdates();
  await splashDone;
  if (readPref(KEYS.intro, "") !== "1" && !/^#add=/.test(location.hash)) openIntro();
  checkSharedHash();
  checkWebReminders();
  setInterval(checkWebReminders, 30000);
  setInterval(() => {
    const today = adToBs(nepalTodayAd());
    if (today && !sameDay(today, state.today)) { state.today = today; renderGrid(); }
  }, 60000);
  scheduleNativeSoon();
}

init().catch((err) => {
  const splash = $("splash");
  if (splash) splash.remove();
  $("heroMonthYear").textContent = (err && err.message) || loadErrorText();
});
