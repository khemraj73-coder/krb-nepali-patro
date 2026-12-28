/* SPDX-License-Identifier: MIT */
/* KRB NEPALI-PATRO — Soft UI calendar. Plain JavaScript, offline, no network after first load. */
"use strict";

(function () {
  const NE_DIGITS = "०१२३४५६७८९";
  const MONTHS_EN = ["Baisakh", "Jestha", "Ashadh", "Shrawan", "Bhadra", "Ashwin", "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra"];
  const MONTHS_NE = ["वैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज", "कार्तिक", "मंसिर", "पुस", "माघ", "फागुन", "चैत"];
  const WEEKDAYS_FULL_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const WEEKDAYS_FULL_NE = ["आइतबार", "सोमबार", "मंगलबार", "बुधबार", "बिहीबार", "शुक्रबार", "शनिबार"];
  const WEEKDAYS_SHORT_EN = ["S", "M", "T", "W", "T", "F", "S"];
  const WEEKDAYS_SHORT_NE = ["आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि"];
  const AD_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const EVENTS_KEY = "krb-patro-events";
  const NOTIFIED_KEY = "krb-patro-notified";
  const LANG_KEY = "krb-patro-lang";
  const VIEW_KEY = "krb-patro-view";

  const I18N = {
    en: {
      week: "Week", month: "Month", nothingPlanned: "Nothing planned",
      settingsTitle: "Settings & Tools", langSetting: "Display Language", notifySetting: "Reminders",
      notifyOn: "On", notifyOff: "Turn on", notifyDenied: "Blocked", notifyUnsupported: "Not available",
      convHeading: "BS ↔ AD Converter", goToDate: "Go to date",
      exportHeading: "Export Personal Events", exportCsv: "Export CSV", exportIcs: "Export .ics",
      install: "Install app", jumpToday: "Jump to Today", addEvent: "Add Event",
      titleLbl: "Title", timeLbl: "Time", metaLbl: "Duration / Place", repeatLbl: "Repeat",
      repeatNone: "Once", repeatYearly: "Every BS year", reminderLbl: "Remind (min before)",
      saveEvent: "Save Event", titlePlaceholder: "e.g. Family dinner", metaPlaceholder: "e.g. 1h or Home",
      switchBtn: "नेपाली", noEventsYet: "No personal events saved for this day.",
      savedMsg: "Event saved", deletedMsg: "Event removed", exportedCsv: "CSV exported", exportedIcs: "iCalendar (.ics) exported",
      more: "more", yearly: "yearly", bs: "BS", coverage: (a, b) => `Dates available: BS ${a}–${b}. Calendar rows from the MIT-licensed NepDate data; personal events stay on this device.`,
      loadError: "Calendar data could not be loaded."
    },
    ne: {
      week: "हप्ता", month: "महिना", nothingPlanned: "कुनै कार्यक्रम छैन",
      settingsTitle: "सेटिङ र उपकरणहरू", langSetting: "भाषा छान्नुहोस्", notifySetting: "सम्झना सूचना",
      notifyOn: "सक्रिय", notifyOff: "खोल्नुहोस्", notifyDenied: "अनुमति छैन", notifyUnsupported: "उपलब्ध छैन",
      convHeading: "वि.सं. ↔ ई.सं. कन्भर्टर", goToDate: "यो मितिमा जानुहोस्",
      exportHeading: "व्यक्तिगत कार्यक्रम एक्सपोर्ट", exportCsv: "CSV एक्सपोर्ट", exportIcs: ".ics एक्सपोर्ट",
      install: "एप इन्स्टल गर्नुहोस्", jumpToday: "आजको मितिमा जानुहोस्", addEvent: "नयाँ कार्यक्रम थप्नुहोस्",
      titleLbl: "शीर्षक", timeLbl: "समय", metaLbl: "अवधि / स्थान", repeatLbl: "दोहोर्याउने",
      repeatNone: "एकपटक", repeatYearly: "हरेक वर्ष (वि.सं.)", reminderLbl: "सम्झना (मिनेट अगाडि)",
      saveEvent: "सेभ गर्नुहोस्", titlePlaceholder: "जस्तै: पारिवारिक भेटघाट", metaPlaceholder: "जस्तै: १ घण्टा वा घर",
      switchBtn: "English", noEventsYet: "यो दिनको लागि कुनै व्यक्तिगत कार्यक्रम छैन।",
      savedMsg: "कार्यक्रम सेभ भयो", deletedMsg: "कार्यक्रम हटाइयो", exportedCsv: "CSV एक्सपोर्ट भयो", exportedIcs: ".ics एक्सपोर्ट भयो",
      more: "थप", yearly: "वार्षिक", bs: "वि.सं.", coverage: (a, b) => `उपलब्ध मिति: वि.सं. ${a}–${b}। पात्रो डेटा MIT लाइसेन्सको NepDate बाट; व्यक्तिगत कार्यक्रम यही उपकरणमा रहन्छ।`,
      loadError: "पात्रो डेटा लोड हुन सकेन।"
    }
  };

  const $ = (id) => document.getElementById(id);
  const state = {
    calendar: null, years: [], view: readPref(VIEW_KEY, "month"), lang: readPref(LANG_KEY, "ne"),
    cursor: { year: 2083, month: 1 }, selected: null, today: null, installPrompt: null
  };

  function readPref(key, fallback) { try { return localStorage.getItem(key) || fallback; } catch { return fallback; } }
  function writePref(key, value) { try { localStorage.setItem(key, value); } catch { /* storage unavailable */ } }
  const t = () => I18N[state.lang];
  const digits = (n) => state.lang === "ne" ? String(n).replace(/\d/g, (d) => NE_DIGITS[Number(d)]) : String(n);
  const pad = (n) => String(n).padStart(2, "0");
  const keyOf = (bs) => `${bs.year}-${pad(bs.month)}-${pad(bs.day)}`;
  const monthName = (m) => (state.lang === "ne" ? MONTHS_NE : MONTHS_EN)[m - 1];
  const weekdayName = (d) => (state.lang === "ne" ? WEEKDAYS_FULL_NE : WEEKDAYS_FULL_EN)[d];
  const rowOf = (year) => state.calendar.years.find((r) => r.year === year);
  const monthLength = (year, month) => { const r = rowOf(year); return r ? r.month_lengths[month - 1] : 0; };
  const inRange = (year) => Boolean(rowOf(year));

  function bsToAd(bs) {
    const row = rowOf(bs.year);
    if (!row || bs.month < 1 || bs.month > 12 || bs.day < 1 || bs.day > row.month_lengths[bs.month - 1]) return null;
    const offset = row.month_lengths.slice(0, bs.month - 1).reduce((s, d) => s + d, 0) + bs.day - 1;
    const ad = new Date(row.ad_start + "T00:00:00Z");
    ad.setUTCDate(ad.getUTCDate() + offset);
    return ad;
  }

  function adToBs(ad) {
    for (const row of state.calendar.years) {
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

  function nepalTodayAd() {
    const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kathmandu", year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(new Date()).map((p) => [p.type, p.value]));
    return new Date(`${parts.year}-${parts.month}-${parts.day}T00:00:00Z`);
  }

  const formatAd = (ad) => `${AD_MONTHS[ad.getUTCMonth()]} ${ad.getUTCDate()}, ${ad.getUTCFullYear()}`;
  const formatBs = (bs) => `${monthName(bs.month)} ${digits(bs.day)}, ${digits(bs.year)}`;

  /* ---------- personal events (same storage format as earlier versions) ---------- */
  function readEvents() { try { const v = JSON.parse(localStorage.getItem(EVENTS_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } }
  function saveEvents(items) { try { localStorage.setItem(EVENTS_KEY, JSON.stringify(items)); } catch { /* storage unavailable */ } }
  function eventsOn(bs) {
    const key = keyOf(bs);
    const md = key.slice(5);
    return readEvents()
      .filter((ev) => ev.date === key || (ev.recurrence === "yearly_bs" && typeof ev.date === "string" && ev.date.slice(5) === md && ev.date <= key))
      .sort((a, b) => (a.time || "").localeCompare(b.time || ""));
  }

  /* ---------- grid ---------- */
  function shiftMonth(ym, delta) {
    let { year, month } = ym;
    month += delta;
    if (month < 1) { month = 12; year -= 1; }
    if (month > 12) { month = 1; year += 1; }
    return { year, month };
  }

  function monthCells(ym) {
    const len = monthLength(ym.year, ym.month);
    const startDow = bsToAd({ year: ym.year, month: ym.month, day: 1 }).getUTCDay();
    const cells = [];
    const prev = shiftMonth(ym, -1);
    const prevLen = inRange(prev.year) ? monthLength(prev.year, prev.month) : 0;
    for (let i = startDow - 1; i >= 0; i--) {
      cells.push(prevLen ? { year: prev.year, month: prev.month, day: prevLen - i, faded: true } : { faded: true, blank: true });
    }
    for (let d = 1; d <= len; d++) cells.push({ year: ym.year, month: ym.month, day: d, faded: false });
    const next = shiftMonth(ym, 1);
    const nextOk = inRange(next.year);
    for (let d = 1; cells.length % 7 !== 0; d++) cells.push(nextOk ? { year: next.year, month: next.month, day: d, faded: true } : { faded: true, blank: true });
    return cells;
  }

  function visibleCells() {
    const cells = monthCells(state.cursor);
    if (state.view !== "week") return cells;
    const sel = state.selected;
    let idx = cells.findIndex((c) => !c.faded && sel && c.month === sel.month && c.year === sel.year && c.day === sel.day);
    if (idx < 0) idx = cells.findIndex((c) => !c.faded);
    const start = Math.floor(idx / 7) * 7;
    return cells.slice(start, start + 7);
  }

  /* ---------- rendering ---------- */
  const daysStage = $("daysStage");
  const slider = $("selectionSlider");

  function updateSlider() {
    const cell = daysStage.querySelector(".day-cell.selected");
    if (!cell) { slider.style.opacity = "0"; return; }
    const stage = daysStage.getBoundingClientRect();
    const rect = cell.getBoundingClientRect();
    const size = Math.min(rect.width, rect.height, 44);
    const x = rect.left - stage.left + (rect.width - size) / 2;
    const y = rect.top - stage.top + (rect.height - size) / 2;
    slider.style.width = `${size}px`;
    slider.style.height = `${size}px`;
    slider.style.transform = `translate(${x}px, ${y}px)`;
    slider.style.opacity = "1";
  }

  function renderLabels() {
    const tr = t();
    document.documentElement.lang = state.lang;
    const toggle = $("viewToggle");
    toggle.dataset.view = state.view;
    toggle.querySelectorAll(".toggle-btn").forEach((btn) => {
      const active = btn.dataset.mode === state.view;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
      btn.textContent = btn.dataset.mode === "week" ? tr.week : tr.month;
    });
    $("quickLangBtn").textContent = tr.switchBtn;
    $("footerBrand").textContent = `krb-nepali-patro • ${tr.bs} ${digits(state.cursor.year)}`;
    const text = {
      settingsModalTitle: tr.settingsTitle, langSettingLabel: tr.langSetting, notifySettingLabel: tr.notifySetting,
      convHeading: tr.convHeading, convJumpBtn: tr.goToDate, exportHeading: tr.exportHeading,
      exportCsvBtn: tr.exportCsv, exportIcsBtn: tr.exportIcs, installBtn: tr.install, modalTodayBtn: tr.jumpToday,
      addEventTitle: tr.addEvent, evTitleLbl: tr.titleLbl, evTimeLbl: tr.timeLbl, evMetaLbl: tr.metaLbl,
      evRepeatLbl: tr.repeatLbl, evRepeatNone: tr.repeatNone, evRepeatYearly: tr.repeatYearly,
      evReminderLbl: tr.reminderLbl, evSaveBtn: tr.saveEvent, dayModalAddBtn: `+ ${tr.addEvent}`
    };
    Object.entries(text).forEach(([id, value]) => { $(id).textContent = value; });
    $("evTitleInput").placeholder = tr.titlePlaceholder;
    $("evMetaInput").placeholder = tr.metaPlaceholder;
    const years = state.years;
    $("coverageNote").textContent = tr.coverage(digits(years[0]), digits(years[years.length - 1]));
    renderNotifyButton();
  }

  function renderHero() {
    const sel = state.selected;
    const ad = bsToAd(sel);
    const dow = ad.getUTCDay();
    $("heroDayNum").textContent = digits(sel.day);
    $("heroWeekday").textContent = weekdayName(dow);
    $("heroWeekday").classList.toggle("weekend", dow === 6);
    $("heroMonthYear").textContent = `${monthName(state.cursor.month)} ${digits(state.cursor.year)}`;
    $("heroAdSub").textContent = formatAd(ad);
    $("prevMonthBtn").disabled = !inRange(shiftMonth(state.cursor, -1).year);
    $("nextMonthBtn").disabled = !inRange(shiftMonth(state.cursor, 1).year);
  }

  function renderWeekdays() {
    const labels = state.lang === "ne" ? WEEKDAYS_SHORT_NE : WEEKDAYS_SHORT_EN;
    $("weekdaysRow").replaceChildren(...labels.map((label, i) => {
      const span = document.createElement("span");
      span.className = "weekday-label" + (i === 6 ? " weekend" : "");
      span.textContent = label;
      return span;
    }));
  }

  function renderGrid() {
    daysStage.querySelectorAll(".day-cell").forEach((el) => el.remove());
    const sel = state.selected;
    const today = state.today;
    visibleCells().forEach((cell, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const classes = ["day-cell"];
      if (cell.faded) classes.push("faded");
      if (idx % 7 === 6) classes.push("weekend");
      const isSel = !cell.blank && sel && cell.year === sel.year && cell.month === sel.month && cell.day === sel.day;
      const isToday = !cell.blank && today && cell.year === today.year && cell.month === today.month && cell.day === today.day;
      if (isSel) classes.push("selected");
      if (isToday) classes.push("is-today");
      btn.className = classes.join(" ");
      if (cell.blank) { btn.disabled = true; btn.setAttribute("aria-hidden", "true"); daysStage.appendChild(btn); return; }
      const ad = bsToAd(cell);
      btn.setAttribute("aria-label", `${formatBs(cell)} — ${ad.toISOString().slice(0, 10)}`);
      btn.setAttribute("aria-pressed", String(Boolean(isSel)));
      const num = document.createElement("span");
      num.className = "day-num";
      num.textContent = digits(cell.day);
      const dots = document.createElement("span");
      dots.className = "event-dots";
      const count = Math.min(eventsOn(cell).length, 3);
      for (let i = 0; i < count; i++) { const d = document.createElement("span"); d.className = "event-dot"; dots.appendChild(d); }
      btn.append(num, dots);
      btn.addEventListener("click", () => selectDate({ year: cell.year, month: cell.month, day: cell.day }, btn));
      daysStage.appendChild(btn);
    });
    requestAnimationFrame(updateSlider);
  }

  function selectDate(bs, btn) {
    state.selected = bs;
    if (bs.year !== state.cursor.year || bs.month !== state.cursor.month) {
      state.cursor = { year: bs.year, month: bs.month };
      renderAll();
      return;
    }
    daysStage.querySelectorAll(".day-cell.selected").forEach((el) => { el.classList.remove("selected"); el.setAttribute("aria-pressed", "false"); });
    if (btn) { btn.classList.add("selected"); btn.setAttribute("aria-pressed", "true"); }
    renderHero();
    renderEventPill();
    if (state.view === "week") renderGrid(); else requestAnimationFrame(updateSlider);
  }

  function renderEventPill() {
    const tr = t();
    const pill = $("eventPillBtn");
    const list = eventsOn(state.selected);
    pill.replaceChildren();
    if (!list.length) {
      const empty = document.createElement("span");
      empty.className = "event-empty";
      empty.textContent = tr.nothingPlanned;
      pill.appendChild(empty);
      return;
    }
    const first = list[0];
    const bar = document.createElement("span");
    bar.className = "event-accent-bar";
    const row = document.createElement("div");
    row.className = "event-preview-row";
    if (first.time) { const time = document.createElement("span"); time.className = "event-time"; time.textContent = first.time; row.appendChild(time); }
    const title = document.createElement("span");
    title.className = "event-title";
    title.textContent = first.title;
    const meta = document.createElement("span");
    meta.className = "event-meta";
    meta.textContent = list.length > 1 ? `+${digits(list.length - 1)} ${tr.more}` : (first.meta || "");
    row.append(title, meta);
    pill.append(bar, row);
  }

  function renderDayEvents() {
    const tr = t();
    const list = eventsOn(state.selected);
    $("dayEventsTitle").textContent = formatBs(state.selected);
    const wrap = $("dayEventsList");
    wrap.replaceChildren();
    if (!list.length) {
      const p = document.createElement("p");
      p.className = "muted-note";
      p.textContent = tr.noEventsYet;
      wrap.appendChild(p);
      return;
    }
    list.forEach((ev) => {
      const item = document.createElement("div");
      item.className = "event-list-item";
      const bar = document.createElement("span");
      bar.className = "event-accent-bar";
      const info = document.createElement("div");
      info.className = "event-list-info";
      const title = document.createElement("div");
      title.className = "event-list-title";
      title.textContent = ev.title;
      const sub = document.createElement("div");
      sub.className = "event-list-sub";
      sub.textContent = [ev.time, ev.meta, ev.recurrence === "yearly_bs" ? tr.yearly : ""].filter(Boolean).join(" • ");
      info.append(title, sub);
      const del = document.createElement("button");
      del.type = "button";
      del.className = "delete-btn";
      del.setAttribute("aria-label", "Delete event");
      del.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14H6L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>';
      del.addEventListener("click", () => {
        saveEvents(readEvents().filter((x) => x.id !== ev.id));
        renderDayEvents();
        renderGrid();
        renderEventPill();
        toast(tr.deletedMsg);
      });
      item.append(bar, info, del);
      wrap.appendChild(item);
    });
  }

  function renderAll() {
    renderLabels();
    renderHero();
    renderWeekdays();
    renderGrid();
    renderEventPill();
  }

  /* ---------- converter ---------- */
  function fillSelect(select, values, label, chosen) {
    select.replaceChildren(...values.map((v) => {
      const opt = document.createElement("option");
      opt.value = String(v);
      opt.textContent = label(v);
      if (v === chosen) opt.selected = true;
      return opt;
    }));
  }

  function renderConverter(base) {
    const y = base ? base.year : Number($("convYear").value);
    const m = base ? base.month : Number($("convMonth").value);
    const max = monthLength(y, m);
    const d = Math.min(base ? base.day : Number($("convDay").value) || 1, max);
    fillSelect($("convYear"), state.years, digits, y);
    fillSelect($("convMonth"), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], monthName, m);
    fillSelect($("convDay"), Array.from({ length: max }, (_, i) => i + 1), digits, d);
    const ad = bsToAd({ year: y, month: m, day: d });
    $("convResult").textContent = `${formatBs({ year: y, month: m, day: d })} → ${WEEKDAYS_FULL_EN[ad.getUTCDay()].slice(0, 3)}, ${formatAd(ad)}`;
  }

  /* ---------- modals, toast, files ---------- */
  let toastTimer = null;
  function toast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2000);
  }
  function openModal(id) { const el = $(id); el.classList.add("open"); el.setAttribute("aria-hidden", "false"); }
  function closeModal(id) { const el = $(id); el.classList.remove("open"); el.setAttribute("aria-hidden", "true"); }
  function download(name, content, mime) {
    const url = URL.createObjectURL(new Blob([content], { type: mime }));
    const a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  function openAddEvent() {
    $("addEventDateLabel").textContent = `${formatBs(state.selected)} · ${formatAd(bsToAd(state.selected))}`;
    $("addEventForm").reset();
    openModal("addEventModal");
    setTimeout(() => $("evTitleInput").focus(), 120);
  }

  /* ---------- reminders ---------- */
  function renderNotifyButton() {
    const tr = t();
    const btn = $("notifyBtn");
    if (!("Notification" in window)) { btn.textContent = tr.notifyUnsupported; btn.disabled = true; return; }
    btn.disabled = false;
    btn.textContent = Notification.permission === "granted" ? tr.notifyOn : Notification.permission === "denied" ? tr.notifyDenied : tr.notifyOff;
  }

  function checkReminders() {
    if (!("Notification" in window) || Notification.permission !== "granted" || !state.calendar) return;
    const todayBs = adToBs(nepalTodayAd());
    if (!todayBs) return;
    let sent;
    try { sent = JSON.parse(localStorage.getItem(NOTIFIED_KEY) || "[]"); } catch { sent = []; }
    for (const ev of readEvents()) {
      let date = ev.date;
      if (ev.recurrence === "yearly_bs" && typeof ev.date === "string") date = `${todayBs.year}-${ev.date.slice(5)}`;
      const [y, m, d] = String(date).split("-").map(Number);
      const ad = bsToAd({ year: y, month: m, day: d });
      if (!ad) continue;
      const at = new Date(`${ad.toISOString().slice(0, 10)}T${ev.time || "09:00"}:00+05:45`).getTime() - Number(ev.reminder || 0) * 60000;
      const key = `${ev.id}-${date}`;
      if (Date.now() >= at && Date.now() < at + 60000 && !sent.includes(key)) {
        new Notification("KRB NEPALI-PATRO", { body: `${ev.title} · ${date}` });
        sent.push(key);
      }
    }
    try { localStorage.setItem(NOTIFIED_KEY, JSON.stringify(sent.slice(-300))); } catch { /* storage unavailable */ }
  }

  /* ---------- wiring ---------- */
  function goToday() {
    if (!state.today) return;
    state.selected = { ...state.today };
    state.cursor = { year: state.today.year, month: state.today.month };
    renderAll();
  }

  function moveMonth(delta) {
    const next = shiftMonth(state.cursor, delta);
    if (!inRange(next.year)) return;
    state.cursor = next;
    state.selected = { year: next.year, month: next.month, day: Math.min(state.selected.day, monthLength(next.year, next.month)) };
    renderAll();
  }

  function toggleLanguage() {
    state.lang = state.lang === "en" ? "ne" : "en";
    writePref(LANG_KEY, state.lang);
    renderAll();
    if ($("settingsModal").classList.contains("open")) renderConverter();
  }

  function wire() {
    $("viewToggle").querySelectorAll(".toggle-btn").forEach((btn) => btn.addEventListener("click", () => {
      if (state.view === btn.dataset.mode) return;
      state.view = btn.dataset.mode;
      writePref(VIEW_KEY, state.view);
      renderLabels();
      renderGrid();
    }));
    $("prevMonthBtn").addEventListener("click", () => moveMonth(-1));
    $("nextMonthBtn").addEventListener("click", () => moveMonth(1));
    $("jumpTodayBtn").addEventListener("click", goToday);
    $("modalTodayBtn").addEventListener("click", () => { goToday(); closeModal("settingsModal"); });
    $("quickLangBtn").addEventListener("click", toggleLanguage);
    $("modalLangToggle").addEventListener("click", toggleLanguage);
    $("settingsBtn").addEventListener("click", () => { renderConverter(state.selected); openModal("settingsModal"); });
    ["convYear", "convMonth", "convDay"].forEach((id) => $(id).addEventListener("change", () => renderConverter()));
    $("convJumpBtn").addEventListener("click", () => {
      const bs = { year: Number($("convYear").value), month: Number($("convMonth").value), day: Number($("convDay").value) };
      closeModal("settingsModal");
      state.cursor = { year: bs.year, month: bs.month };
      state.selected = bs;
      renderAll();
    });
    $("addEventBtn").addEventListener("click", openAddEvent);
    $("dayModalAddBtn").addEventListener("click", () => { closeModal("dayEventsModal"); openAddEvent(); });
    $("eventPillBtn").addEventListener("click", () => { renderDayEvents(); openModal("dayEventsModal"); });
    $("addEventForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const title = $("evTitleInput").value.trim();
      if (!title) return;
      const items = readEvents();
      items.push({
        id: Date.now(), title, date: keyOf(state.selected), time: $("evTimeInput").value || "09:00",
        meta: $("evMetaInput").value.trim(), recurrence: $("evRepeatInput").value,
        reminder: Math.max(0, Math.min(10080, Number($("evReminderInput").value) || 0))
      });
      saveEvents(items);
      closeModal("addEventModal");
      renderGrid();
      renderEventPill();
      toast(t().savedMsg);
    });
    $("notifyBtn").addEventListener("click", async () => {
      if (!("Notification" in window)) return;
      await Notification.requestPermission();
      renderNotifyButton();
    });
    $("exportCsvBtn").addEventListener("click", () => {
      const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      const rows = [["BS_Date", "AD_Date", "Time", "Title", "Note", "Repeat"].join(",")];
      readEvents().slice().sort((a, b) => String(a.date).localeCompare(String(b.date))).forEach((ev) => {
        const [y, m, d] = String(ev.date).split("-").map(Number);
        const ad = bsToAd({ year: y, month: m, day: d });
        rows.push([ev.date, ad ? ad.toISOString().slice(0, 10) : "", esc(ev.time), esc(ev.title), esc(ev.meta), esc(ev.recurrence)].join(","));
      });
      download("krb-nepali-patro-events.csv", "\uFEFF" + rows.join("\n"), "text/csv;charset=utf-8");
      toast(t().exportedCsv);
    });
    $("exportIcsBtn").addEventListener("click", () => {
      const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//KRB NEPALI-PATRO//PWA//EN"];
      const clean = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/[,;]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
      readEvents().forEach((ev) => {
        const [y, m, d] = String(ev.date).split("-").map(Number);
        const ad = bsToAd({ year: y, month: m, day: d });
        if (!ad) return;
        const ymd = ad.toISOString().slice(0, 10).replace(/-/g, "");
        const hm = (ev.time || "09:00").replace(":", "");
        lines.push("BEGIN:VEVENT", `UID:${ev.id}@krb-nepali-patro`, `DTSTART;TZID=Asia/Kathmandu:${ymd}T${hm}00`, `SUMMARY:${clean(ev.title)}`);
        if (ev.meta) lines.push(`DESCRIPTION:${clean(ev.meta)}`);
        if (ev.recurrence === "yearly_bs") lines.push(`X-KRB-BS-RECURRENCE:YEARLY;BSDATE=${ev.date}`);
        lines.push("END:VEVENT");
      });
      lines.push("END:VCALENDAR");
      download("krb-nepali-patro-events.ics", lines.join("\r\n"), "text/calendar;charset=utf-8");
      toast(t().exportedIcs);
    });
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
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") document.querySelectorAll(".modal-backdrop.open").forEach((bd) => closeModal(bd.id));
    });
    window.addEventListener("resize", () => requestAnimationFrame(updateSlider));
  }

  async function init() {
    const res = await fetch("data/bs_calendar.json");
    if (!res.ok) throw new Error(t().loadError);
    state.calendar = await res.json();
    state.years = state.calendar.years.map((r) => r.year).sort((a, b) => a - b);
    state.today = adToBs(nepalTodayAd());
    const start = state.today || { year: state.years[0], month: 1, day: 1 };
    state.selected = { ...start };
    state.cursor = { year: start.year, month: start.month };
    wire();
    renderAll();
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
    checkReminders();
    setInterval(checkReminders, 30000);
  }

  init().catch((err) => { $("heroMonthYear").textContent = err.message || I18N.ne.loadError; });
})();
