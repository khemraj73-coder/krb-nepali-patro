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
  /* Number words used for "date in words" (days 1-32 and the BS 2080-2089 year range only). */
  const NE_DAY_WORDS = ["", "एक", "दुई", "तीन", "चार", "पाँच", "छ", "सात", "आठ", "नौ", "दस", "एघार", "बाह्र", "तेह्र", "चौध", "पन्ध्र", "सोह्र", "सत्र", "अठार", "उन्नाइस", "बीस", "एक्काइस", "बाइस", "तेइस", "चौबीस", "पच्चीस", "छब्बीस", "सत्ताइस", "अट्ठाइस", "उनन्तीस", "तीस", "एकतीस", "बत्तीस"];
  const NE_EIGHTIES = ["असी", "एकासी", "बयासी", "त्रियासी", "चौरासी", "पचासी", "छयासी", "सतासी", "अठासी", "उनान्नब्बे"];
  const EN_ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const EN_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  const CATEGORIES = ["personal", "birthday", "work", "other"];
  const ACCENTS = ["orange", "blue", "green"];
  const THEMES = ["auto", "light", "dark"];
  const PUBLIC_URL = "https://khemraj73-coder.github.io/krb-nepali-patro/";

  const EVENTS_KEY = "krb-patro-events";
  const NOTIFIED_KEY = "krb-patro-notified";
  const LANG_KEY = "krb-patro-lang";
  const VIEW_KEY = "krb-patro-view";
  const THEME_KEY = "krb-patro-theme";
  const ACCENT_KEY = "krb-patro-accent";
  const TEXT_KEY = "krb-patro-text";
  const ADNUM_KEY = "krb-patro-ad-numbers";
  const INTRO_KEY = "krb-patro-intro-seen";

  const I18N = {
    en: {
      week: "Week", month: "Month", year: "Year", nothingPlanned: "Nothing planned",
      settingsTitle: "Settings & Tools", tabGeneral: "General", tabTools: "Tools", tabData: "Data",
      clockNepal: "Nepal time", clockLocal: "This device",
      langSetting: "Display Language", themeSetting: "Appearance", themeAuto: "Auto", themeLight: "Light", themeDark: "Dark",
      accentSetting: "Accent colour", accentNames: { orange: "Orange", blue: "Blue", green: "Green" },
      largeText: "Large text", adNumbers: "Show AD day numbers",
      notifySetting: "Reminders", notifyOn: "On", notifyOff: "Turn on", notifyDenied: "Blocked", notifyUnsupported: "Not available",
      replayIntro: "Show intro", jumpToday: "Jump to Today", install: "Install app",
      convHeading: "BS ↔ AD Converter", goToDate: "Go to date",
      diffHeading: "Days between dates", from: "From", to: "To",
      diffResult: (d, w) => `${d} days apart · ${w} working days`,
      diffSub: "Working days count both dates and leave out Saturdays.",
      ageHeading: "Age calculator", ageBirth: "Birth date (BS)",
      ageResult: (y, m, d) => `${y} years, ${m} months, ${d} days`, ageTotal: (n) => `${n} days in total`,
      ageFuture: "The birth date is after today.",
      ageNote: "Birth dates from BS 2080 onwards (the bundled data range). Age is counted to today in Nepal time.",
      exportHeading: "Export Personal Events", exportCsv: "Export CSV", exportIcs: "Export .ics", importIcs: "Import .ics",
      backupHeading: "Backup & restore", backup: "Backup (JSON)", restore: "Restore", printHeading: "Print", print: "Print / PDF",
      dataNote: "Files are created and read on this device only; nothing is uploaded.",
      addEvent: "Add Event", editEvent: "Edit Event", titleLbl: "Title", dateLbl: "Date (BS)", catLbl: "Category",
      cats: { personal: "Personal", birthday: "Birthday", work: "Work", other: "Other" },
      timeLbl: "Time", metaLbl: "Duration / Place", repeatLbl: "Repeat",
      repeatNone: "Once", repeatYearly: "Every BS year", reminderLbl: "Remind (min before)",
      saveEvent: "Save Event", deleteEvent: "Delete", titlePlaceholder: "e.g. Family dinner", metaPlaceholder: "e.g. 1h or Home",
      switchBtn: "नेपाली", noEventsYet: "No personal events saved for this day.",
      savedMsg: "Event saved", updatedMsg: "Event updated", deletedMsg: "Event removed",
      exportedCsv: "CSV exported", exportedIcs: "iCalendar (.ics) exported",
      more: "more", yearly: "yearly", bs: "BS",
      upcoming: "Upcoming", upcomingTitle: (n) => `Next ${n} days`, noUpcoming: "Nothing planned in the next 30 days.",
      countdown: (n) => n === 0 ? "Today" : n === 1 ? "Tomorrow" : `in ${n} days`,
      searchTitle: "Search events", searchPlaceholder: "Type part of a title", noResults: "No matching events.",
      dateDetails: "Date details", copied: "Copied", shareImage: "Share image", imageSaved: "Image saved",
      gcal: "Add to Google Calendar", shareLink: "Share as link", linkCopied: "Link copied", edit: "Edit", del: "Delete",
      sharedTitle: "Add this shared event?", add: "Add", dismiss: "Dismiss", sharedInvalid: "This shared link is not valid or is outside BS 2080–2089.",
      importTitle: "Restore backup",
      importSummary: (n, bad, s) => `Found ${n} valid events${bad ? `, ${bad} invalid skipped` : ""}${s ? " and saved settings" : ""}. Merge keeps your current events; Replace deletes them first.`,
      merge: "Merge", replace: "Replace", cancel: "Cancel",
      restoredMsg: (n) => `${n} events restored`, invalidFile: "This is not a valid KRB Nepali Patro backup.", backupSaved: "Backup saved",
      icsImported: (a, s, d) => `Imported ${a}` + (s ? ` · ${s} outside BS 2080–2089 skipped` : "") + (d ? ` · ${d} duplicates` : ""),
      icsInvalid: "No events found in this .ics file.",
      intro: [
        ["Your Nepali calendar", "Bikram Sambat dates for BS 2080–2089, with the AD date alongside."],
        ["Swipe to move", "Swipe the grid left or right to change month. Tap the month name to see the whole year."],
        ["Private by design", "Your events stay on this device. No account, no tracking, and it works offline."]
      ],
      skip: "Skip", next: "Next", start: "Get started", welcome: "Welcome",
      prev: { month: "Previous month", week: "Previous week", year: "Previous year" },
      nextNav: { month: "Next month", week: "Next week", year: "Next year" },
      jumpTodayAria: "Jump to today", searchAria: "Search events", settingsAria: "Settings and tools",
      upcomingAria: "Upcoming events", addAria: "Add personal event", close: "Close", openYear: "Open year view",
      eventsCount: (n) => `${n} event${n === 1 ? "" : "s"}`, todayWord: "today", copyNe: "Copy Nepali words", copyEn: "Copy English words",
      coverage: (a, b) => `Dates available: BS ${a}–${b}. Calendar rows from the MIT-licensed NepDate data; personal events stay on this device.`,
      loadError: "Calendar data could not be loaded."
    },
    ne: {
      week: "हप्ता", month: "महिना", year: "वर्ष", nothingPlanned: "कुनै कार्यक्रम छैन",
      settingsTitle: "सेटिङ र उपकरणहरू", tabGeneral: "सामान्य", tabTools: "उपकरण", tabData: "डेटा",
      clockNepal: "नेपाल समय", clockLocal: "यो उपकरण",
      langSetting: "भाषा छान्नुहोस्", themeSetting: "रूप", themeAuto: "स्वतः", themeLight: "उज्यालो", themeDark: "अँध्यारो",
      accentSetting: "मुख्य रङ", accentNames: { orange: "सुन्तला", blue: "नीलो", green: "हरियो" },
      largeText: "ठूलो अक्षर", adNumbers: "ई.सं. गते देखाउनुहोस्",
      notifySetting: "सम्झना सूचना", notifyOn: "सक्रिय", notifyOff: "खोल्नुहोस्", notifyDenied: "अनुमति छैन", notifyUnsupported: "उपलब्ध छैन",
      replayIntro: "परिचय हेर्नुहोस्", jumpToday: "आजको मितिमा जानुहोस्", install: "एप इन्स्टल गर्नुहोस्",
      convHeading: "वि.सं. ↔ ई.सं. कन्भर्टर", goToDate: "यो मितिमा जानुहोस्",
      diffHeading: "दुई मितिबीचका दिन", from: "देखि", to: "सम्म",
      diffResult: (d, w) => `${d} दिनको फरक · ${w} कार्य दिन`,
      diffSub: "कार्य दिनमा दुवै मिति गनिन्छ र शनिबार गनिँदैन।",
      ageHeading: "उमेर गणना", ageBirth: "जन्म मिति (वि.सं.)",
      ageResult: (y, m, d) => `${y} वर्ष, ${m} महिना, ${d} दिन`, ageTotal: (n) => `जम्मा ${n} दिन`,
      ageFuture: "जन्म मिति आजभन्दा पछि छ।",
      ageNote: "वि.सं. २०८० देखिका जन्म मिति मात्र (समावेश डेटाको दायरा)। उमेर नेपाल समयको आजसम्म गनिन्छ।",
      exportHeading: "व्यक्तिगत कार्यक्रम एक्सपोर्ट", exportCsv: "CSV एक्सपोर्ट", exportIcs: ".ics एक्सपोर्ट", importIcs: ".ics इम्पोर्ट",
      backupHeading: "ब्याकअप र रिस्टोर", backup: "ब्याकअप (JSON)", restore: "रिस्टोर", printHeading: "प्रिन्ट", print: "प्रिन्ट / PDF",
      dataNote: "फाइलहरू यही उपकरणमा मात्र बन्छन् र पढिन्छन्; केही पनि अपलोड हुँदैन।",
      addEvent: "नयाँ कार्यक्रम थप्नुहोस्", editEvent: "कार्यक्रम सम्पादन", titleLbl: "शीर्षक", dateLbl: "मिति (वि.सं.)", catLbl: "वर्ग",
      cats: { personal: "व्यक्तिगत", birthday: "जन्मदिन", work: "काम", other: "अन्य" },
      timeLbl: "समय", metaLbl: "अवधि / स्थान", repeatLbl: "दोहोर्याउने",
      repeatNone: "एकपटक", repeatYearly: "हरेक वर्ष (वि.सं.)", reminderLbl: "सम्झना (मिनेट अगाडि)",
      saveEvent: "सेभ गर्नुहोस्", deleteEvent: "मेटाउनुहोस्", titlePlaceholder: "जस्तै: पारिवारिक भेटघाट", metaPlaceholder: "जस्तै: १ घण्टा वा घर",
      switchBtn: "English", noEventsYet: "यो दिनको लागि कुनै व्यक्तिगत कार्यक्रम छैन।",
      savedMsg: "कार्यक्रम सेभ भयो", updatedMsg: "कार्यक्रम अपडेट भयो", deletedMsg: "कार्यक्रम हटाइयो",
      exportedCsv: "CSV एक्सपोर्ट भयो", exportedIcs: ".ics एक्सपोर्ट भयो",
      more: "थप", yearly: "वार्षिक", bs: "वि.सं.",
      upcoming: "आगामी", upcomingTitle: (n) => `आगामी ${n} दिन`, noUpcoming: "आगामी ३० दिनमा कुनै कार्यक्रम छैन।",
      countdown: (n) => n === 0 ? "आज" : n === 1 ? "भोलि" : `${n} दिनपछि`,
      searchTitle: "कार्यक्रम खोज्नुहोस्", searchPlaceholder: "शीर्षकको केही भाग लेख्नुहोस्", noResults: "मिल्ने कार्यक्रम भेटिएन।",
      dateDetails: "मिति विवरण", copied: "कपी भयो", shareImage: "तस्बिर सेयर", imageSaved: "तस्बिर सेभ भयो",
      gcal: "Google Calendar मा थप्नुहोस्", shareLink: "लिंकको रूपमा सेयर", linkCopied: "लिंक कपी भयो", edit: "सम्पादन", del: "मेटाउनुहोस्",
      sharedTitle: "सेयर गरिएको कार्यक्रम थप्ने?", add: "थप्नुहोस्", dismiss: "रद्द", sharedInvalid: "यो सेयर लिंक मान्य छैन वा वि.सं. २०८०–२०८९ बाहिर छ।",
      importTitle: "ब्याकअप रिस्टोर",
      importSummary: (n, bad, s) => `${n} मान्य कार्यक्रम भेटियो${bad ? `, ${bad} अमान्य छोडियो` : ""}${s ? " र सेटिङ पनि" : ""}। "मिलाउनुहोस्" ले अहिलेका कार्यक्रम राख्छ; "बदल्नुहोस्" ले पहिले तिनलाई मेटाउँछ।`,
      merge: "मिलाउनुहोस्", replace: "बदल्नुहोस्", cancel: "रद्द",
      restoredMsg: (n) => `${n} कार्यक्रम रिस्टोर भयो`, invalidFile: "यो मान्य KRB नेपाली पात्रो ब्याकअप होइन।", backupSaved: "ब्याकअप सेभ भयो",
      icsImported: (a, s, d) => `${a} इम्पोर्ट भयो` + (s ? ` · वि.सं. २०८०–२०८९ बाहिरका ${s} छोडियो` : "") + (d ? ` · ${d} दोहोरिएका` : ""),
      icsInvalid: "यो .ics फाइलमा कुनै कार्यक्रम भेटिएन।",
      intro: [
        ["तपाईंको नेपाली पात्रो", "वि.सं. २०८०–२०८९ का मितिहरू, साथमा ई.सं. मिति।"],
        ["स्वाइप गरेर सार्नुहोस्", "महिना बदल्न ग्रिडलाई दायाँ वा बायाँ स्वाइप गर्नुहोस्। पूरा वर्ष हेर्न महिनाको नाममा थिच्नुहोस्।"],
        ["गोपनीयता पहिलो", "तपाईंका कार्यक्रम यही उपकरणमा रहन्छन्। खाता छैन, ट्र्याकिङ छैन, अफलाइनमा पनि चल्छ।"]
      ],
      skip: "छोड्नुहोस्", next: "अर्को", start: "सुरु गरौं", welcome: "स्वागत छ",
      prev: { month: "अघिल्लो महिना", week: "अघिल्लो हप्ता", year: "अघिल्लो वर्ष" },
      nextNav: { month: "अर्को महिना", week: "अर्को हप्ता", year: "अर्को वर्ष" },
      jumpTodayAria: "आजको मितिमा जानुहोस्", searchAria: "कार्यक्रम खोज्नुहोस्", settingsAria: "सेटिङ र उपकरणहरू",
      upcomingAria: "आगामी कार्यक्रम", addAria: "नयाँ कार्यक्रम थप्नुहोस्", close: "बन्द गर्नुहोस्", openYear: "वर्ष दृश्य खोल्नुहोस्",
      eventsCount: (n) => `${n} कार्यक्रम`, todayWord: "आज", copyNe: "नेपाली शब्द कपी", copyEn: "अंग्रेजी शब्द कपी",
      coverage: (a, b) => `उपलब्ध मिति: वि.सं. ${a}–${b}। पात्रो डेटा MIT लाइसेन्सको NepDate बाट; व्यक्तिगत कार्यक्रम यही उपकरणमा रहन्छ।`,
      loadError: "पात्रो डेटा लोड हुन सकेन।"
    }
  };

  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const darkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  const pick = (value, allowed, fallback) => allowed.includes(value) ? value : fallback;
  const state = {
    calendar: null, years: [], view: pick(readPref(VIEW_KEY, "month"), ["week", "month", "year"], "month"),
    lang: pick(readPref(LANG_KEY, "ne"), ["ne", "en"], "ne"),
    theme: pick(readPref(THEME_KEY, "auto"), THEMES, "auto"),
    accent: pick(readPref(ACCENT_KEY, "orange"), ACCENTS, "orange"),
    textSize: pick(readPref(TEXT_KEY, "normal"), ["normal", "large"], "normal"),
    adNumbers: readPref(ADNUM_KEY, "0") === "1",
    cursor: { year: 2083, month: 1 }, selected: null, today: null, installPrompt: null,
    events: null, editingId: null, settingsTab: "general", pendingImport: null, pendingShared: null, animating: false
  };

  function readPref(key, fallback) { try { return localStorage.getItem(key) || fallback; } catch { return fallback; } }
  function writePref(key, value) { try { localStorage.setItem(key, value); } catch { /* storage unavailable */ } }
  const t = () => I18N[state.lang];
  const digits = (n) => state.lang === "ne" ? String(n).replace(/\d/g, (d) => NE_DIGITS[Number(d)]) : String(n);
  const pad = (n) => String(n).padStart(2, "0");
  const keyOf = (bs) => `${bs.year}-${pad(bs.month)}-${pad(bs.day)}`;
  const parseKey = (key) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key)); return m ? { year: +m[1], month: +m[2], day: +m[3] } : null; };
  const sameDay = (a, b) => Boolean(a && b && a.year === b.year && a.month === b.month && a.day === b.day);
  const monthName = (m) => (state.lang === "ne" ? MONTHS_NE : MONTHS_EN)[m - 1];
  const weekdayName = (d) => (state.lang === "ne" ? WEEKDAYS_FULL_NE : WEEKDAYS_FULL_EN)[d];
  const rowOf = (year) => state.calendar.years.find((r) => r.year === year);
  const monthLength = (year, month) => { const r = rowOf(year); return r ? r.month_lengths[month - 1] : 0; };
  const inRange = (year) => Boolean(rowOf(year));

  function bsToAd(bs) {
    if (!bs) return null;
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

  const isValidBs = (bs) => Boolean(bsToAd(bs));
  function addDays(bs, n) { const ad = bsToAd(bs); return ad ? adToBs(new Date(ad.getTime() + n * 86400000)) : null; }
  function dayDiff(a, b) { return Math.round((bsToAd(b) - bsToAd(a)) / 86400000); }

  function nepalParts(date) {
    return Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kathmandu", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
    }).formatToParts(date).map((p) => [p.type, p.value]));
  }
  function nepalTodayAd() {
    const parts = nepalParts(new Date());
    return new Date(`${parts.year}-${parts.month}-${parts.day}T00:00:00Z`);
  }

  const formatAd = (ad) => `${AD_MONTHS[ad.getUTCMonth()]} ${ad.getUTCDate()}, ${ad.getUTCFullYear()}`;
  const formatBs = (bs) => `${monthName(bs.month)} ${digits(bs.day)}, ${digits(bs.year)}`;

  /* ---------- date in words ---------- */
  function enNumberWords(n) {
    if (n < 20) return EN_ONES[n];
    if (n < 100) return EN_TENS[Math.floor(n / 10)] + (n % 10 ? "-" + EN_ONES[n % 10] : "");
    if (n < 1000) return EN_ONES[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + enNumberWords(n % 100) : "");
    return enNumberWords(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + enNumberWords(n % 1000) : "");
  }
  function neYearWords(year) {
    if (year >= 2080 && year <= 2089) return `दुई हजार ${NE_EIGHTIES[year - 2080]}`;
    return String(year).replace(/\d/g, (d) => NE_DIGITS[Number(d)]);
  }
  function dateWords(bs) {
    const dow = bsToAd(bs).getUTCDay();
    return {
      ne: `विक्रम संवत् ${neYearWords(bs.year)} साल ${MONTHS_NE[bs.month - 1]} ${NE_DAY_WORDS[bs.day]} गते ${WEEKDAYS_FULL_NE[dow]}`,
      en: `Bikram Sambat ${enNumberWords(bs.year)}, ${MONTHS_EN[bs.month - 1]} ${enNumberWords(bs.day)}, ${WEEKDAYS_FULL_EN[dow]}`
    };
  }

  /* ---------- personal events (same storage format as earlier versions; new fields optional) ---------- */
  let idSeq = 0;
  const newId = () => Date.now() * 100 + (idSeq++ % 100);
  function readEvents() {
    if (state.events) return state.events;
    try { const v = JSON.parse(localStorage.getItem(EVENTS_KEY) || "[]"); state.events = Array.isArray(v) ? v.filter((e) => e && typeof e === "object") : []; } catch { state.events = []; }
    return state.events;
  }
  function saveEvents(items) {
    state.events = items;
    try { localStorage.setItem(EVENTS_KEY, JSON.stringify(items)); } catch { /* storage unavailable */ }
    scheduleNativeSoon();
  }
  const categoryOf = (ev) => CATEGORIES.includes(ev.category) ? ev.category : "personal";
  function eventsOn(bs) {
    const key = keyOf(bs);
    const md = key.slice(5);
    return readEvents()
      .filter((ev) => ev.date === key || (ev.recurrence === "yearly_bs" && typeof ev.date === "string" && ev.date.slice(5) === md && ev.date <= key))
      .sort((a, b) => (a.time || "").localeCompare(b.time || ""));
  }

  function normalizeEvent(raw) {
    if (!raw || typeof raw !== "object") return null;
    const title = typeof raw.title === "string" ? raw.title.trim().slice(0, 120) : "";
    if (!title || typeof raw.date !== "string" || !isValidBs(parseKey(raw.date))) return null;
    const ev = {
      id: (typeof raw.id === "number" && Number.isFinite(raw.id)) || (typeof raw.id === "string" && raw.id && raw.id.length <= 120) ? raw.id : newId(),
      title, date: raw.date,
      time: typeof raw.time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(raw.time) ? raw.time : "",
      meta: typeof raw.meta === "string" ? raw.meta.slice(0, 120) : "",
      recurrence: raw.recurrence === "yearly_bs" ? "yearly_bs" : "none",
      reminder: Math.max(0, Math.min(10080, Math.round(Number(raw.reminder) || 0)))
    };
    if (CATEGORIES.includes(raw.category)) ev.category = raw.category;
    return ev;
  }
  const signature = (ev) => `${ev.title}|${ev.date}|${ev.time || ""}|${ev.recurrence || "none"}`;
  function mergeEvents(incoming) {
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

  /* ---------- grid ---------- */
  function shiftMonth(ym, delta) {
    let { year, month } = ym;
    month += delta;
    while (month < 1) { month += 12; year -= 1; }
    while (month > 12) { month -= 12; year += 1; }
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
    let idx = cells.findIndex((c) => !c.faded && sameDay(c, sel));
    if (idx < 0) idx = cells.findIndex((c) => !c.faded);
    const start = Math.floor(idx / 7) * 7;
    return cells.slice(start, start + 7);
  }

  /* ---------- rendering ---------- */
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
    const x = rect.left - stage.left + (rect.width - size) / 2;
    const y = rect.top - stage.top + (rect.height - size) / 2;
    slider.style.width = `${size}px`;
    slider.style.height = `${size}px`;
    slider.style.transform = `translate(${x}px, ${y}px)`;
    slider.style.opacity = "1";
  }

  function setSegmented(el, attr, value) {
    const buttons = [...el.querySelectorAll(".toggle-btn")];
    const idx = Math.max(0, buttons.findIndex((b) => b.dataset[attr] === value));
    el.style.setProperty("--seg-index", String(idx));
    buttons.forEach((b, i) => { b.classList.toggle("active", i === idx); b.setAttribute("aria-selected", String(i === idx)); b.tabIndex = i === idx ? 0 : -1; });
  }

  function renderLabels() {
    const tr = t();
    root.lang = state.lang;
    const toggle = $("viewToggle");
    setSegmented(toggle, "mode", state.view);
    toggle.querySelectorAll(".toggle-btn").forEach((btn) => { btn.textContent = tr[btn.dataset.mode]; });
    setSegmented($("settingsTabs"), "tab", state.settingsTab);
    $("quickLangBtn").textContent = tr.switchBtn;
    $("footerBrand").textContent = `krb-nepali-patro • ${tr.bs} ${digits(state.cursor.year)}`;
    const text = {
      settingsModalTitle: tr.settingsTitle, tabBtnGeneral: tr.tabGeneral, tabBtnTools: tr.tabTools, tabBtnData: tr.tabData,
      clockNepalLbl: tr.clockNepal, clockLocalLbl: tr.clockLocal,
      langSettingLabel: tr.langSetting, themeSettingLabel: tr.themeSetting, accentSettingLabel: tr.accentSetting,
      largeTextLabel: tr.largeText, adNumbersLabel: tr.adNumbers, notifySettingLabel: tr.notifySetting,
      replayIntroBtn: tr.replayIntro, installBtn: tr.install, modalTodayBtn: tr.jumpToday,
      convHeading: tr.convHeading, convJumpBtn: tr.goToDate, diffHeading: tr.diffHeading, diffFromLbl: tr.from, diffToLbl: tr.to,
      ageHeading: tr.ageHeading, ageBirthLbl: tr.ageBirth, ageNote: tr.ageNote,
      exportHeading: tr.exportHeading, exportCsvBtn: tr.exportCsv, exportIcsBtn: tr.exportIcs, importIcsBtn: tr.importIcs,
      backupHeading: tr.backupHeading, backupBtn: tr.backup, restoreBtn: tr.restore, printHeading: tr.printHeading, printBtn: tr.print,
      dataNote: tr.dataNote, evTitleLbl: tr.titleLbl, evDateLbl: tr.dateLbl, evCatLbl: tr.catLbl, evTimeLbl: tr.timeLbl, evMetaLbl: tr.metaLbl,
      evRepeatLbl: tr.repeatLbl, evRepeatNone: tr.repeatNone, evRepeatYearly: tr.repeatYearly,
      evReminderLbl: tr.reminderLbl, evSaveBtn: tr.saveEvent, evDeleteBtn: tr.deleteEvent, dayModalAddBtn: `+ ${tr.addEvent}`,
      dayModalUpcomingBtn: tr.upcoming, upcomingTitle: tr.upcomingTitle(digits(30)), searchTitle: tr.searchTitle,
      shareDateBtn: tr.shareImage, dateInfoPrintBtn: tr.print, importChoiceTitle: tr.importTitle, importMergeBtn: tr.merge,
      importReplaceBtn: tr.replace, importCancelBtn: tr.cancel, sharedEventTitle: tr.sharedTitle, sharedAddBtn: tr.add,
      sharedDismissBtn: tr.dismiss, introSkipBtn: tr.skip, introHeading: tr.welcome
    };
    Object.entries(text).forEach(([id, value]) => { $(id).textContent = value; });
    tr.intro.forEach(([title, body], i) => { $(`intro${i + 1}Title`).textContent = title; $(`intro${i + 1}Text`).textContent = body; });
    document.querySelectorAll("[data-theme-choice]").forEach((b) => {
      const v = b.dataset.themeChoice;
      b.textContent = v === "auto" ? tr.themeAuto : v === "light" ? tr.themeLight : tr.themeDark;
      b.setAttribute("aria-checked", String(state.theme === v));
    });
    document.querySelectorAll("#accentSwatches .swatch").forEach((b) => {
      b.setAttribute("aria-label", tr.accentNames[b.dataset.accent]);
      b.setAttribute("aria-checked", String(state.accent === b.dataset.accent));
    });
    $("largeTextSwitch").setAttribute("aria-checked", String(state.textSize === "large"));
    $("adNumbersSwitch").setAttribute("aria-checked", String(state.adNumbers));
    $("evTitleInput").placeholder = tr.titlePlaceholder;
    $("evMetaInput").placeholder = tr.metaPlaceholder;
    $("searchInput").placeholder = tr.searchPlaceholder;
    const aria = { jumpTodayBtn: tr.jumpTodayAria, searchBtn: tr.searchAria, settingsBtn: tr.settingsAria, upcomingBtn: tr.upcomingAria,
      addEventBtn: tr.addAria, copyWordsNe: tr.copyNe, copyWordsEn: tr.copyEn };
    Object.entries(aria).forEach(([id, value]) => $(id).setAttribute("aria-label", value));
    document.querySelectorAll(".modal-close").forEach((b) => b.setAttribute("aria-label", tr.close));
    const navKind = state.view;
    $("prevMonthBtn").setAttribute("aria-label", tr.prev[navKind]);
    $("nextMonthBtn").setAttribute("aria-label", tr.nextNav[navKind]);
    $("heroMonthYear").setAttribute("aria-label", `${$("heroMonthYear").textContent} — ${tr.openYear}`);
    renderCategoryChips();
    const years = state.years;
    $("coverageNote").textContent = tr.coverage(digits(years[0]), digits(years[years.length - 1]));
    renderNotifyButton();
    Object.values(pickers).forEach((p) => p.render());
  }

  function renderHero() {
    const tr = t();
    const sel = state.selected;
    const ad = bsToAd(sel);
    const dow = ad.getUTCDay();
    $("heroDayNum").textContent = digits(sel.day);
    $("heroWeekdayText").textContent = weekdayName(dow);
    $("heroWeekday").classList.toggle("weekend", dow === 6);
    $("heroWeekday").setAttribute("aria-label", `${weekdayName(dow)}, ${formatBs(sel)} — ${tr.dateDetails}`);
    $("heroMonthYear").textContent = state.view === "year" ? `${tr.bs} ${digits(state.cursor.year)}` : `${monthName(state.cursor.month)} ${digits(state.cursor.year)}`;
    $("heroMonthYear").setAttribute("aria-label", `${$("heroMonthYear").textContent} — ${tr.openYear}`);
    $("heroAdSub").textContent = formatAd(ad);
    $("prevMonthBtn").disabled = !canNavigate(-1);
    $("nextMonthBtn").disabled = !canNavigate(1);
    $("prevMonthBtn").setAttribute("aria-label", tr.prev[state.view]);
    $("nextMonthBtn").setAttribute("aria-label", tr.nextNav[state.view]);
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
    const isYear = state.view === "year";
    $("weekdaysRow").hidden = isYear;
    daysStage.hidden = isYear;
    yearStage.hidden = !isYear;
    $("gridShell").classList.toggle("with-ad", state.adNumbers);
    if (isYear) { renderYear(); return; }
    daysStage.querySelectorAll(".day-cell").forEach((el) => el.remove());
    const tr = t();
    const sel = state.selected;
    const today = state.today;
    daysStage.setAttribute("aria-label", `${monthName(state.cursor.month)} ${digits(state.cursor.year)}`);
    visibleCells().forEach((cell, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const classes = ["day-cell"];
      if (cell.faded) classes.push("faded");
      if (idx % 7 === 6) classes.push("weekend");
      const isSel = !cell.blank && sameDay(cell, sel);
      const isToday = !cell.blank && sameDay(cell, today);
      if (isSel) classes.push("selected");
      if (isToday) classes.push("is-today");
      btn.className = classes.join(" ");
      if (cell.blank) { btn.disabled = true; btn.setAttribute("aria-hidden", "true"); btn.tabIndex = -1; daysStage.appendChild(btn); return; }
      const ad = bsToAd(cell);
      const evs = eventsOn(cell);
      const label = [weekdayName(ad.getUTCDay()), formatBs(cell), formatAd(ad)];
      if (isToday) label.push(tr.todayWord);
      if (evs.length) label.push(tr.eventsCount(digits(evs.length)));
      btn.setAttribute("aria-label", label.join(", "));
      btn.setAttribute("aria-pressed", String(Boolean(isSel)));
      if (isToday) btn.setAttribute("aria-current", "date");
      btn.tabIndex = isSel ? 0 : -1;
      const num = document.createElement("span");
      num.className = "day-num";
      num.textContent = digits(cell.day);
      btn.appendChild(num);
      if (state.adNumbers) {
        const adNum = document.createElement("span");
        adNum.className = "day-ad";
        adNum.textContent = ad.getUTCDate() === 1 ? `${AD_MONTHS[ad.getUTCMonth()]} 1` : String(ad.getUTCDate());
        btn.appendChild(adNum);
      }
      const dots = document.createElement("span");
      dots.className = "event-dots";
      dots.setAttribute("aria-hidden", "true");
      evs.slice(0, 3).forEach((ev) => { const d = document.createElement("span"); d.className = "event-dot"; d.style.background = `var(--cat-${categoryOf(ev)})`; dots.appendChild(d); });
      btn.appendChild(dots);
      btn.addEventListener("click", () => selectDate({ year: cell.year, month: cell.month, day: cell.day }, btn));
      daysStage.appendChild(btn);
    });
    requestAnimationFrame(updateSlider);
  }

  function renderYear() {
    const y = state.cursor.year;
    const nodes = [];
    for (let m = 1; m <= 12; m++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mini-month" + (m === state.cursor.month ? " current" : "");
      btn.setAttribute("aria-label", `${monthName(m)} ${digits(y)}`);
      if (m === state.cursor.month) btn.setAttribute("aria-current", "true");
      const title = document.createElement("span");
      title.className = "mini-title";
      title.textContent = monthName(m);
      const grid = document.createElement("span");
      grid.className = "mini-grid";
      grid.setAttribute("aria-hidden", "true");
      const startDow = bsToAd({ year: y, month: m, day: 1 }).getUTCDay();
      for (let i = 0; i < startDow; i++) grid.appendChild(document.createElement("span"));
      const len = monthLength(y, m);
      for (let d = 1; d <= len; d++) {
        const s = document.createElement("span");
        const cell = { year: y, month: m, day: d };
        const cls = [];
        if ((startDow + d - 1) % 7 === 6) cls.push("sat");
        if (eventsOn(cell).length) cls.push("has-event");
        if (sameDay(cell, state.today)) cls.push("today");
        s.className = cls.join(" ");
        s.textContent = digits(d);
        grid.appendChild(s);
      }
      btn.append(title, grid);
      btn.addEventListener("click", () => {
        state.view = "month";
        writePref(VIEW_KEY, state.view);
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
    daysStage.querySelectorAll(".day-cell.selected").forEach((el) => { el.classList.remove("selected"); el.setAttribute("aria-pressed", "false"); el.tabIndex = -1; });
    if (btn) { btn.classList.add("selected"); btn.setAttribute("aria-pressed", "true"); btn.tabIndex = 0; }
    renderHero();
    renderEventPill();
    if (state.view === "week") renderGrid(); else requestAnimationFrame(updateSlider);
  }

  function renderEventPill() {
    const tr = t();
    const pill = $("eventPillBtn");
    const list = eventsOn(state.selected);
    pill.replaceChildren();
    pill.setAttribute("aria-label", `${formatBs(state.selected)}: ${list.length ? tr.eventsCount(digits(list.length)) : tr.nothingPlanned}`);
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
    bar.style.background = `var(--cat-${categoryOf(first)})`;
    const row = document.createElement("div");
    row.className = "event-preview-row";
    if (first.time) { const time = document.createElement("span"); time.className = "event-time"; time.textContent = digits(first.time); row.appendChild(time); }
    const title = document.createElement("span");
    title.className = "event-title";
    title.textContent = first.title;
    const meta = document.createElement("span");
    meta.className = "event-meta";
    meta.textContent = list.length > 1 ? `+${digits(list.length - 1)} ${tr.more}` : (first.meta || "");
    row.append(title, meta);
    pill.append(bar, row);
  }

  const ICONS = {
    edit: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"></path><line x1="13.5" y1="6.5" x2="17.5" y2="10.5"></line></svg>',
    gcal: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="3"></rect><line x1="4" y1="10" x2="20" y2="10"></line><line x1="9" y1="3" x2="9" y2="7"></line><line x1="15" y1="3" x2="15" y2="7"></line><line x1="12" y1="13" x2="12" y2="17"></line><line x1="10" y1="15" x2="14" y2="15"></line></svg>',
    share: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"></path><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"></path></svg>',
    del: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14H6L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>'
  };

  function iconButton(kind, label, onClick) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = kind === "del" ? "delete-btn" : "icon-btn";
    b.setAttribute("aria-label", label);
    b.title = label;
    b.innerHTML = ICONS[kind];
    b.addEventListener("click", onClick);
    return b;
  }

  function eventSubline(ev) {
    const tr = t();
    return [ev.time ? digits(ev.time) : "", tr.cats[categoryOf(ev)], ev.meta, ev.recurrence === "yearly_bs" ? tr.yearly : ""].filter(Boolean).join(" • ");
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
      bar.style.background = `var(--cat-${categoryOf(ev)})`;
      const info = document.createElement("div");
      info.className = "event-list-info";
      const title = document.createElement("div");
      title.className = "event-list-title";
      title.textContent = ev.title;
      const sub = document.createElement("div");
      sub.className = "event-list-sub";
      sub.textContent = eventSubline(ev);
      info.append(title, sub);
      const actions = document.createElement("div");
      actions.className = "event-actions";
      const gcal = document.createElement("a");
      gcal.className = "icon-btn";
      gcal.href = googleCalendarUrl(ev, state.selected);
      gcal.target = "_blank";
      gcal.rel = "noopener noreferrer";
      gcal.setAttribute("aria-label", tr.gcal);
      gcal.title = tr.gcal;
      gcal.innerHTML = ICONS.gcal;
      actions.append(
        iconButton("edit", tr.edit, () => { closeModal("dayEventsModal"); openEventForm(ev); }),
        gcal,
        iconButton("share", tr.shareLink, () => shareEventLink(ev)),
        iconButton("del", tr.del, () => deleteEvent(ev.id, () => renderDayEvents()))
      );
      item.append(bar, info, actions);
      wrap.appendChild(item);
    });
  }

  function deleteEvent(id, after) {
    saveEvents(readEvents().filter((x) => x.id !== id));
    renderGrid();
    renderEventPill();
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

  /* ---------- BS date pickers (converter, calculators, event form) ---------- */
  function fillSelect(select, values, label, chosen) {
    select.replaceChildren(...values.map((v) => {
      const opt = document.createElement("option");
      opt.value = String(v);
      opt.textContent = label(v);
      if (v === chosen) opt.selected = true;
      return opt;
    }));
  }

  function clampBs(bs) {
    const years = state.years;
    const year = Math.min(Math.max(bs.year, years[0]), years[years.length - 1]);
    const month = Math.min(Math.max(bs.month, 1), 12);
    return { year, month, day: Math.min(Math.max(bs.day, 1), monthLength(year, month)) };
  }

  const pickers = {};
  function makePicker(name, containerId, onChange) {
    const container = $(containerId);
    const [ys, ms, ds] = [0, 1, 2].map(() => { const s = document.createElement("select"); s.className = "neu-select"; container.appendChild(s); return s; });
    const p = {
      value: null,
      set(bs) { p.value = clampBs(bs); p.render(); },
      get() { return { ...p.value }; },
      render() {
        if (!p.value) return;
        const { year, month, day } = p.value;
        fillSelect(ys, state.years, digits, year);
        fillSelect(ms, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], monthName, month);
        fillSelect(ds, Array.from({ length: monthLength(year, month) }, (_, i) => i + 1), digits, day);
        const tr = t();
        ys.setAttribute("aria-label", `${tr.year} (${tr.bs})`);
        ms.setAttribute("aria-label", tr.month);
        ds.setAttribute("aria-label", state.lang === "ne" ? "गते" : "Day");
      }
    };
    [ys, ms, ds].forEach((s) => s.addEventListener("change", () => {
      p.value = clampBs({ year: Number(ys.value), month: Number(ms.value), day: Number(ds.value) });
      p.render();
      if (onChange) onChange(p.value);
    }));
    pickers[name] = p;
    return p;
  }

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
    for (let i = 0; i < total; i++) if ((startDow + i) % 7 !== 6) count++;
    return count;
  }

  function renderDiff() {
    const tr = t();
    const a = pickers.diffFrom.get(), b = pickers.diffTo.get();
    const days = Math.abs(dayDiff(a, b));
    const out = $("diffResult");
    out.replaceChildren(document.createTextNode(tr.diffResult(digits(days), digits(workingDays(a, b)))));
    const sub = document.createElement("span");
    sub.className = "sub";
    sub.textContent = tr.diffSub;
    out.appendChild(sub);
  }

  function ageBetween(birth, today) {
    let y = today.year - birth.year, m = today.month - birth.month, d = today.day - birth.day;
    if (d < 0) {
      m -= 1;
      const prev = shiftMonth(today, -1);
      d += inRange(prev.year) ? monthLength(prev.year, prev.month) : 30;
    }
    if (m < 0) { y -= 1; m += 12; }
    return { y, m, d };
  }

  function renderAge() {
    const tr = t();
    const birth = pickers.age.get();
    const today = state.today;
    const out = $("ageResult");
    out.replaceChildren();
    if (!today) return;
    if (dayDiff(birth, today) < 0) { out.textContent = tr.ageFuture; return; }
    const { y, m, d } = ageBetween(birth, today);
    out.appendChild(document.createTextNode(tr.ageResult(digits(y), digits(m), digits(d))));
    const sub = document.createElement("span");
    sub.className = "sub";
    sub.textContent = tr.ageTotal(digits(dayDiff(birth, today)));
    out.appendChild(sub);
  }

  function renderTools() { renderConverter(); renderDiff(); renderAge(); }

  /* ---------- modals, focus, toast, files ---------- */
  const openStack = [];
  const focusReturn = new Map();
  let toastTimer = null;
  function toast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  }
  function announce(msg) { const el = $("srLive"); el.textContent = ""; setTimeout(() => { el.textContent = msg; }, 30); }
  const focusables = (el) => [...el.querySelectorAll('button:not([disabled]):not([hidden]), a[href], input:not([type="file"]):not([hidden]), select, textarea, [tabindex="0"]')].filter((n) => n.offsetParent !== null);
  function openModal(id, focusId) {
    const el = $(id);
    if (!openStack.includes(id)) { focusReturn.set(id, document.activeElement); openStack.push(id); }
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
    $("appShell").inert = true;
    setTimeout(() => {
      const target = focusId ? $(focusId) : focusables(el.querySelector(".modal-card"))[0];
      if (target) target.focus({ preventScroll: true });
    }, 90);
    if (id === "settingsModal") startClock();
  }
  function closeModal(id) {
    const el = $(id);
    if (!el.classList.contains("open")) return;
    el.classList.remove("open");
    el.setAttribute("aria-hidden", "true");
    const idx = openStack.indexOf(id);
    if (idx >= 0) openStack.splice(idx, 1);
    if (!openStack.length) $("appShell").inert = false;
    if (id === "settingsModal") stopClock();
    if (id === "introModal") writePref(INTRO_KEY, "1");
    if (id === "importChoiceModal") state.pendingImport = null;
    if (id === "sharedEventModal") state.pendingShared = null;
    const back = focusReturn.get(id);
    focusReturn.delete(id);
    if (back && document.contains(back) && typeof back.focus === "function") back.focus({ preventScroll: true });
  }
  function download(name, content, mime) {
    const url = URL.createObjectURL(content instanceof Blob ? content : new Blob([content], { type: mime }));
    const a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* fall back below */ }
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    ta.remove();
    return ok;
  }

  /* ---------- event form (add / edit) ---------- */
  let formCategory = "personal";
  function renderCategoryChips() {
    const tr = t();
    const wrap = $("evCategoryChips");
    wrap.replaceChildren(...CATEGORIES.map((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(c === formCategory));
      const dot = document.createElement("span");
      dot.className = `cat-dot cat-${c}`;
      b.append(dot, document.createTextNode(tr.cats[c]));
      b.addEventListener("click", () => { formCategory = c; renderCategoryChips(); });
      return b;
    }));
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
    if (ev) {
      $("evTitleInput").value = ev.title || "";
      $("evTimeInput").value = ev.time || "";
      $("evMetaInput").value = ev.meta || "";
      $("evRepeatInput").value = ev.recurrence === "yearly_bs" ? "yearly_bs" : "none";
      $("evReminderInput").value = String(Number(ev.reminder) || 0);
    }
    formCategory = ev ? categoryOf(ev) : "personal";
    renderCategoryChips();
    updateFormDateLabel();
    openModal("addEventModal", "evTitleInput");
  }

  function submitEventForm(e) {
    e.preventDefault();
    const tr = t();
    const title = $("evTitleInput").value.trim();
    if (!title) return;
    const bs = pickers.evDate.get();
    const fields = {
      title, date: keyOf(bs), time: $("evTimeInput").value || "",
      meta: $("evMetaInput").value.trim(), recurrence: $("evRepeatInput").value === "yearly_bs" ? "yearly_bs" : "none",
      reminder: Math.max(0, Math.min(10080, Number($("evReminderInput").value) || 0)), category: formCategory
    };
    const items = readEvents().slice();
    const idx = state.editingId !== null ? items.findIndex((x) => x.id === state.editingId) : -1;
    if (idx >= 0) items[idx] = { ...items[idx], ...fields };
    else items.push({ id: newId(), ...fields });
    saveEvents(items);
    closeModal("addEventModal");
    state.selected = bs;
    state.cursor = { year: bs.year, month: bs.month };
    renderAll();
    toast(idx >= 0 ? tr.updatedMsg : tr.savedMsg);
    state.editingId = null;
  }

  /* ---------- upcoming & search ---------- */
  function renderUpcoming() {
    const tr = t();
    const wrap = $("upcomingList");
    wrap.replaceChildren();
    const start = state.today || state.selected;
    let any = false;
    for (let i = 0; i < 30; i++) {
      const bs = addDays(start, i);
      if (!bs) break;
      eventsOn(bs).forEach((ev) => {
        any = true;
        const item = document.createElement("button");
        item.type = "button";
        item.className = "event-list-item clickable";
        const bar = document.createElement("span");
        bar.className = "event-accent-bar";
        bar.style.background = `var(--cat-${categoryOf(ev)})`;
        const info = document.createElement("div");
        info.className = "event-list-info";
        const title = document.createElement("div");
        title.className = "event-list-title";
        title.textContent = ev.title;
        const sub = document.createElement("div");
        sub.className = "event-list-sub";
        sub.textContent = [formatBs(bs), eventSubline(ev)].filter(Boolean).join(" • ");
        info.append(title, sub);
        const badge = document.createElement("span");
        badge.className = "countdown-badge";
        badge.textContent = tr.countdown(i).replace(/\d+/g, (n) => digits(n));
        item.append(bar, info, badge);
        item.addEventListener("click", () => { closeModal("upcomingModal"); goTo(bs); });
        wrap.appendChild(item);
      });
    }
    if (!any) {
      const p = document.createElement("p");
      p.className = "muted-note";
      p.textContent = tr.noUpcoming;
      wrap.appendChild(p);
    }
  }

  function renderSearch() {
    const tr = t();
    const q = $("searchInput").value.trim().toLocaleLowerCase();
    const wrap = $("searchResults");
    wrap.replaceChildren();
    if (!q) return;
    const hits = readEvents().filter((ev) => String(ev.title || "").toLocaleLowerCase().includes(q))
      .sort((a, b) => String(a.date).localeCompare(String(b.date))).slice(0, 50);
    if (!hits.length) {
      const p = document.createElement("p");
      p.className = "muted-note";
      p.textContent = tr.noResults;
      wrap.appendChild(p);
      return;
    }
    hits.forEach((ev) => {
      const bs = parseKey(ev.date);
      const item = document.createElement("button");
      item.type = "button";
      item.className = "event-list-item clickable";
      item.setAttribute("role", "listitem");
      const bar = document.createElement("span");
      bar.className = "event-accent-bar";
      bar.style.background = `var(--cat-${categoryOf(ev)})`;
      const info = document.createElement("div");
      info.className = "event-list-info";
      const title = document.createElement("div");
      title.className = "event-list-title";
      title.textContent = ev.title;
      const sub = document.createElement("div");
      sub.className = "event-list-sub";
      sub.textContent = [bs && isValidBs(bs) ? formatBs(bs) : ev.date, eventSubline(ev)].filter(Boolean).join(" • ");
      info.append(title, sub);
      item.append(bar, info);
      item.addEventListener("click", () => { if (bs && isValidBs(bs)) { closeModal("searchModal"); goTo(bs); } });
      wrap.appendChild(item);
    });
  }

  function goTo(bs) {
    state.selected = { ...bs };
    state.cursor = { year: bs.year, month: bs.month };
    if (state.view === "year") { state.view = "month"; writePref(VIEW_KEY, state.view); }
    renderAll();
  }

  /* ---------- Google Calendar link, shared event links ---------- */
  function googleCalendarUrl(ev, occurrence) {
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
      const next = new Date(ad.getTime() + 86400000).toISOString().slice(0, 10).replace(/-/g, "");
      dates = `${ymd}/${next}`;
    }
    const details = [ev.meta, `BS ${keyOf(bs)}`, ev.recurrence === "yearly_bs" ? "Repeats every Bikram Sambat year (KRB Nepali Patro)" : ""].filter(Boolean).join("\n");
    const params = new URLSearchParams({ action: "TEMPLATE", text: ev.title, dates, ctz: "Asia/Kathmandu", details });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  function b64urlEncode(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function b64urlDecode(s) {
    const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
    const bin = atob(b64);
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  }
  function eventShareUrl(ev) {
    const payload = { v: 1, t: ev.title, d: ev.date, tm: ev.time || "", m: ev.meta || "", r: ev.recurrence || "none", c: categoryOf(ev) };
    const base = /^https?:$/.test(location.protocol) ? location.href.split("#")[0] : PUBLIC_URL;
    return `${base}#add=${b64urlEncode(JSON.stringify(payload))}`;
  }
  async function shareEventLink(ev) {
    const url = eventShareUrl(ev);
    if (navigator.share) {
      try { await navigator.share({ title: ev.title, text: `${ev.title} — ${formatBs(parseKey(ev.date))}`, url }); return; } catch (err) { if (err && err.name === "AbortError") return; }
    }
    if (await copyText(url)) toast(t().linkCopied);
  }
  function checkSharedHash() {
    const m = /^#add=([A-Za-z0-9_-]{4,4000})$/.exec(location.hash);
    if (!m) return;
    history.replaceState(null, "", location.pathname + location.search);
    let ev = null;
    try {
      const p = JSON.parse(b64urlDecode(m[1]));
      ev = normalizeEvent({ id: newId(), title: p.t, date: p.d, time: p.tm, meta: p.m, recurrence: p.r, category: p.c });
    } catch { ev = null; }
    if (!ev) { toast(t().sharedInvalid); return; }
    state.pendingShared = ev;
    const bs = parseKey(ev.date);
    $("sharedEventName").textContent = ev.title;
    $("sharedEventText").textContent = [formatBs(bs), formatAd(bsToAd(bs)), eventSubline(ev)].filter(Boolean).join(" • ");
    $("sharedEventBar").style.background = `var(--cat-${categoryOf(ev)})`;
    openModal("sharedEventModal", "sharedAddBtn");
  }

  /* ---------- date details: words, copy, share image ---------- */
  function openDateInfo() {
    const sel = state.selected;
    const ad = bsToAd(sel);
    const words = dateWords(sel);
    $("dateInfoTitle").textContent = `${weekdayName(ad.getUTCDay())}, ${formatBs(sel)}`;
    $("dateInfoAd").textContent = `${WEEKDAYS_FULL_EN[ad.getUTCDay()]}, ${formatAd(ad)} · ${t().bs} ${digits(keyOf(sel))}`;
    $("wordsNe").textContent = words.ne;
    $("wordsEn").textContent = words.en;
    openModal("dateInfoModal");
  }

  function wrapText(ctx, text, maxWidth) {
    const words = text.split(" ");
    const lines = [];
    let line = "";
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; } else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function renderDateCanvas(bs) {
    const css = (name) => getComputedStyle(root).getPropertyValue(name).trim();
    const W = 1080, H = 1350;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const ctx = c.getContext("2d");
    const font = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans Devanagari", sans-serif';
    ctx.fillStyle = css("--bg");
    ctx.fillRect(0, 0, W, H);
    const x = 90, y = 110, w = W - 180, h = H - 220;
    ctx.save(); ctx.shadowColor = css("--shadow-dark"); ctx.shadowBlur = 70; ctx.shadowOffsetX = 30; ctx.shadowOffsetY = 30;
    roundRect(ctx, x, y, w, h, 80); ctx.fillStyle = css("--card-b"); ctx.fill(); ctx.restore();
    ctx.save(); ctx.shadowColor = css("--shadow-light"); ctx.shadowBlur = 70; ctx.shadowOffsetX = -30; ctx.shadowOffsetY = -30;
    roundRect(ctx, x, y, w, h, 80); ctx.fillStyle = css("--card-a"); ctx.fill(); ctx.restore();
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, css("--card-a")); grad.addColorStop(1, css("--card-b"));
    roundRect(ctx, x, y, w, h, 80); ctx.fillStyle = grad; ctx.fill();
    const ad = bsToAd(bs);
    const dow = ad.getUTCDay();
    ctx.textAlign = "center";
    ctx.fillStyle = css("--text-secondary");
    ctx.font = `600 34px ${font}`;
    ctx.fillText("KRB NEPALI-PATRO", W / 2, y + 120);
    ctx.fillStyle = dow === 6 ? css("--accent") : css("--text-primary");
    ctx.font = `500 62px ${font}`;
    ctx.fillText(weekdayName(dow), W / 2, y + 250);
    ctx.fillStyle = css("--accent");
    ctx.font = `300 330px ${font}`;
    ctx.fillText(digits(bs.day), W / 2, y + 590);
    ctx.fillStyle = css("--text-primary");
    ctx.font = `500 68px ${font}`;
    ctx.fillText(`${monthName(bs.month)} ${digits(bs.year)}`, W / 2, y + 700);
    ctx.fillStyle = css("--text-secondary");
    ctx.font = `500 40px ${font}`;
    ctx.fillText(`${WEEKDAYS_FULL_EN[dow]}, ${formatAd(ad)}`, W / 2, y + 770);
    ctx.strokeStyle = css("--accent"); ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(W / 2 - 50, y + 830); ctx.lineTo(W / 2 + 50, y + 830); ctx.stroke();
    const words = dateWords(bs)[state.lang === "ne" ? "ne" : "en"];
    ctx.fillStyle = css("--text-primary");
    ctx.font = `500 38px ${font}`;
    wrapText(ctx, words, w - 140).slice(0, 3).forEach((line, i) => ctx.fillText(line, W / 2, y + 905 + i * 54));
    ctx.fillStyle = css("--text-faint");
    ctx.font = `500 28px ${font}`;
    ctx.fillText("krb-nepali-patro", W / 2, y + h - 50);
    return c;
  }
  async function shareDateImage() {
    const bs = state.selected;
    const canvas = renderDateCanvas(bs);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) return;
    const name = `krb-patro-${keyOf(bs)}.png`;
    const file = typeof File === "function" ? new File([blob], name, { type: "image/png" }) : null;
    if (file && navigator.canShare && navigator.share && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: formatBs(bs) }); return; } catch (err) { if (err && err.name === "AbortError") return; }
    }
    download(name, blob, "image/png");
    toast(t().imageSaved);
  }

  /* ---------- print ---------- */
  function printMonthTable(ym, compact) {
    const table = document.createElement("table");
    table.className = "print-month";
    const head = document.createElement("tr");
    (compact ? (state.lang === "ne" ? ["आ", "सो", "मं", "बु", "बि", "शु", "श"] : WEEKDAYS_SHORT_EN) : (state.lang === "ne" ? WEEKDAYS_SHORT_NE : WEEKDAYS_SHORT_EN)).forEach((w) => { const th = document.createElement("th"); th.textContent = w; head.appendChild(th); });
    table.appendChild(head);
    const cells = monthCells(ym);
    for (let r = 0; r < cells.length; r += 7) {
      const tr = document.createElement("tr");
      cells.slice(r, r + 7).forEach((cell, i) => {
        const td = document.createElement("td");
        if (i === 6) td.className = "sat";
        if (!cell.faded) {
          const evs = eventsOn(cell);
          if (compact) {
            td.textContent = digits(cell.day);
            if (evs.length) td.classList.add("ev");
          } else {
            const ad = bsToAd(cell);
            const adSpan = document.createElement("span");
            adSpan.className = "p-ad";
            adSpan.textContent = ad.getUTCDate() === 1 || cell.day === 1 ? `${AD_MONTHS[ad.getUTCMonth()]} ${ad.getUTCDate()}` : String(ad.getUTCDate());
            const day = document.createElement("span");
            day.className = "p-day";
            day.textContent = digits(cell.day);
            td.append(adSpan, day);
            evs.slice(0, 3).forEach((ev) => { const s = document.createElement("span"); s.className = "p-ev"; s.textContent = `${ev.time ? digits(ev.time) + " " : ""}${ev.title}`; td.appendChild(s); });
          }
        }
        tr.appendChild(td);
      });
      table.appendChild(tr);
    }
    return table;
  }
  function printCurrentView() {
    const tr = t();
    const area = $("printArea");
    area.replaceChildren();
    const title = document.createElement("div");
    title.className = "print-title";
    const sub = document.createElement("div");
    sub.className = "print-sub";
    const y = state.cursor.year;
    if (state.view === "year") {
      title.textContent = `${tr.bs} ${digits(y)}`;
      const first = bsToAd({ year: y, month: 1, day: 1 });
      const last = bsToAd({ year: y, month: 12, day: monthLength(y, 12) });
      sub.textContent = `${formatAd(first)} – ${formatAd(last)}`;
      const grid = document.createElement("div");
      grid.className = "print-year";
      for (let m = 1; m <= 12; m++) {
        const box = document.createElement("div");
        const h = document.createElement("h3");
        h.textContent = monthName(m);
        box.append(h, printMonthTable({ year: y, month: m }, true));
        grid.appendChild(box);
      }
      area.append(title, sub, grid);
    } else {
      const ym = state.cursor;
      title.textContent = `${monthName(ym.month)} ${digits(ym.year)}`;
      const first = bsToAd({ year: ym.year, month: ym.month, day: 1 });
      const last = bsToAd({ year: ym.year, month: ym.month, day: monthLength(ym.year, ym.month) });
      sub.textContent = `${formatAd(first)} – ${formatAd(last)}`;
      area.append(title, sub, printMonthTable(ym, false));
    }
    const foot = document.createElement("div");
    foot.className = "print-foot";
    foot.textContent = "KRB NEPALI-PATRO · krb-nepali-patro";
    area.appendChild(foot);
    window.print();
  }

  /* ---------- backup / restore / .ics import ---------- */
  function currentSettings() {
    return { lang: state.lang, view: state.view, theme: state.theme, accent: state.accent, textSize: state.textSize, adNumbers: state.adNumbers };
  }
  function exportBackup() {
    const data = { format: "krb-nepali-patro-backup", version: 1, exported_at: new Date().toISOString(), events: readEvents(), settings: currentSettings() };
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
    if (typeof raw.adNumbers === "boolean") out.adNumbers = raw.adNumbers;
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
    return { events, invalid, settings: Array.isArray(data) ? null : validateSettings(data.settings) };
  }
  function applySettings(s) {
    if (!s) return;
    if (s.lang) { state.lang = s.lang; writePref(LANG_KEY, s.lang); }
    if (s.view) { state.view = s.view; writePref(VIEW_KEY, s.view); }
    if (s.theme) { state.theme = s.theme; writePref(THEME_KEY, s.theme); }
    if (s.accent) { state.accent = s.accent; writePref(ACCENT_KEY, s.accent); }
    if (s.textSize) { state.textSize = s.textSize; writePref(TEXT_KEY, s.textSize); }
    if (typeof s.adNumbers === "boolean") { state.adNumbers = s.adNumbers; writePref(ADNUM_KEY, s.adNumbers ? "1" : "0"); }
    applyAppearance();
  }
  function finishRestore(mode) {
    const pending = state.pendingImport;
    if (!pending) return;
    let count;
    if (mode === "replace") { saveEvents(pending.events.map((e) => ({ ...e }))); count = pending.events.length; } else count = mergeEvents(pending.events).added;
    applySettings(pending.settings);
    closeModal("importChoiceModal");
    closeModal("settingsModal");
    renderAll();
    toast(t().restoredMsg(digits(count)));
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
      const head = line.slice(0, i);
      const value = line.slice(i + 1);
      const [name, ...params] = head.split(";");
      cur[name.toUpperCase()] = { value, params: params.map((p) => p.toUpperCase()) };
    }
    return out;
  }
  function icsToEvents(text) {
    const result = { events: [], skipped: 0, total: 0 };
    for (const v of parseIcs(text)) {
      if (!v.DTSTART || !v.SUMMARY) continue;
      result.total++;
      const title = unescapeIcs(v.SUMMARY.value).trim().slice(0, 120);
      const meta = v.DESCRIPTION ? unescapeIcs(v.DESCRIPTION.value).split("\n")[0].trim().slice(0, 60) : "";
      let bs = null, time = "", recurrence = "none";
      const krb = v["X-KRB-BS-RECURRENCE"] && /BSDATE=(\d{4}-\d{2}-\d{2})/.exec(v["X-KRB-BS-RECURRENCE"].value);
      const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(v.DTSTART.value.trim());
      if (m) {
        let y = +m[1], mo = +m[2], d = +m[3];
        if (m[4] !== undefined) {
          let h = +m[4], mi = +m[5];
          if (m[7]) {
            /* UTC → Nepal wall clock (UTC+05:45). */
            const np = new Date(Date.UTC(y, mo - 1, d, h, mi) + 345 * 60000);
            y = np.getUTCFullYear(); mo = np.getUTCMonth() + 1; d = np.getUTCDate(); h = np.getUTCHours(); mi = np.getUTCMinutes();
          }
          time = `${pad(h)}:${pad(mi)}`;
        }
        bs = adToBs(new Date(Date.UTC(y, mo - 1, d)));
      }
      if (krb) { const k = parseKey(krb[1]); if (isValidBs(k)) { bs = k; recurrence = "yearly_bs"; } }
      if (!bs) { result.skipped++; continue; }
      const ev = normalizeEvent({ title, date: keyOf(bs), time, meta, recurrence, category: "other" });
      if (ev) result.events.push(ev); else result.skipped++;
    }
    return result;
  }

  /* ---------- reminders: native (Capacitor LocalNotifications) or web Notification ---------- */
  const nativeNotifications = () => (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) || null;
  function occurrenceTime(ev, bs) {
    const ad = bsToAd(bs);
    if (!ad) return null;
    return new Date(`${ad.toISOString().slice(0, 10)}T${ev.time || "09:00"}:00+05:45`).getTime() - Number(ev.reminder || 0) * 60000;
  }
  function hashId(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0; return Math.abs(h) % 2000000000 + 1; }
  let nativeTimer = null;
  function scheduleNativeSoon() { if (!nativeNotifications()) return; clearTimeout(nativeTimer); nativeTimer = setTimeout(() => { scheduleNative().catch(() => {}); }, 300); }
  async function scheduleNative() {
    const ln = nativeNotifications();
    if (!ln || !state.calendar || !state.today) return;
    const perm = await ln.checkPermissions();
    if (perm.display !== "granted") return;
    const pending = await ln.getPending();
    if (pending && pending.notifications && pending.notifications.length) await ln.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });
    const now = Date.now();
    const list = [];
    for (let i = 0; i < 400; i++) {
      const bs = addDays(state.today, i);
      if (!bs) break;
      for (const ev of eventsOn(bs)) {
        const at = occurrenceTime(ev, bs);
        if (at && at > now + 5000) list.push({ id: hashId(`${ev.id}-${keyOf(bs)}`), title: "KRB NEPALI-PATRO", body: `${ev.title} · ${formatBs(bs)}${ev.time ? " · " + digits(ev.time) : ""}`, schedule: { at: new Date(at), allowWhileIdle: true } });
      }
      if (list.length >= 60) break; /* iOS keeps at most 64 pending notifications. */
    }
    if (list.length) await ln.schedule({ notifications: list.slice(0, 60) });
  }

  async function renderNotifyButton() {
    const tr = t();
    const btn = $("notifyBtn");
    const ln = nativeNotifications();
    if (ln) {
      try {
        const p = await ln.checkPermissions();
        btn.disabled = false;
        btn.textContent = p.display === "granted" ? tr.notifyOn : p.display === "denied" ? tr.notifyDenied : tr.notifyOff;
      } catch { btn.textContent = tr.notifyUnsupported; btn.disabled = true; }
      return;
    }
    if (!("Notification" in window)) { btn.textContent = tr.notifyUnsupported; btn.disabled = true; return; }
    btn.disabled = false;
    btn.textContent = Notification.permission === "granted" ? tr.notifyOn : Notification.permission === "denied" ? tr.notifyDenied : tr.notifyOff;
  }

  function checkReminders() {
    if (nativeNotifications()) return;
    if (!("Notification" in window) || Notification.permission !== "granted" || !state.calendar) return;
    const todayBs = adToBs(nepalTodayAd());
    if (!todayBs) return;
    let sent;
    try { sent = JSON.parse(localStorage.getItem(NOTIFIED_KEY) || "[]"); } catch { sent = []; }
    for (const ev of readEvents()) {
      let date = ev.date;
      if (ev.recurrence === "yearly_bs" && typeof ev.date === "string") date = `${todayBs.year}-${ev.date.slice(5)}`;
      const bs = parseKey(date);
      const at = bs ? occurrenceTime(ev, bs) : null;
      if (!at) continue;
      const key = `${ev.id}-${date}`;
      if (Date.now() >= at && Date.now() < at + 60000 && !sent.includes(key)) {
        new Notification("KRB NEPALI-PATRO", { body: `${ev.title} · ${date}` });
        sent.push(key);
      }
    }
    try { localStorage.setItem(NOTIFIED_KEY, JSON.stringify(sent.slice(-300))); } catch { /* storage unavailable */ }
  }

  /* ---------- clock ---------- */
  let clockTimer = null;
  function tickClock() {
    const now = new Date();
    const np = nepalParts(now);
    $("clockNepal").textContent = digits(`${np.hour}:${np.minute}:${np.second}`);
    const local = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).format(now);
    $("clockLocal").textContent = digits(local);
    $("clockLocalZone").textContent = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  }
  function startClock() { tickClock(); clearInterval(clockTimer); clockTimer = setInterval(tickClock, 1000); }
  function stopClock() { clearInterval(clockTimer); clockTimer = null; }

  /* ---------- appearance ---------- */
  function applyAppearance() {
    const dark = state.theme === "dark" || (state.theme === "auto" && darkQuery && darkQuery.matches);
    root.dataset.theme = dark ? "dark" : "light";
    root.dataset.accent = state.accent;
    root.dataset.text = state.textSize;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#23272d" : "#e8eef2");
    if (state.calendar) requestAnimationFrame(updateSlider);
  }

  /* ---------- navigation: buttons, swipe, keyboard ---------- */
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
    announce(`${$("heroMonthYear").textContent}`);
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
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !stage.animate) { settle(); applyNav(delta); return; }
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
    const end = (e) => {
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
    };
    window.addEventListener("pointerup", end);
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
    if (e.key === "Escape") { const top = openStack[openStack.length - 1]; if (top) closeModal(top); return; }
    if (e.key === "Tab" && openStack.length) {
      const card = $(openStack[openStack.length - 1]).querySelector(".modal-card");
      const items = focusables(card);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (!card.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      return;
    }
    if (openStack.length || !state.calendar) return;
    const tag = (e.target && e.target.tagName) || "";
    if (["INPUT", "SELECT", "TEXTAREA"].includes(tag) || e.altKey || e.ctrlKey || e.metaKey) return;
    const inGrid = daysStage.contains(document.activeElement) && state.view !== "year";
    if (inGrid && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) {
      e.preventDefault();
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      let bs;
      if (e.key === "Home") bs = { ...state.selected, day: 1 };
      else if (e.key === "End") bs = { ...state.selected, day: monthLength(state.selected.year, state.selected.month) };
      else bs = addDays(state.selected, step);
      if (!bs) return;
      selectDate(bs, null);
      if (state.view === "month") renderGrid();
      const cell = daysStage.querySelector(".day-cell.selected");
      if (cell) cell.focus();
      announce(cell ? cell.getAttribute("aria-label") : formatBs(bs));
      return;
    }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); navigate(-1); }
    else if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); navigate(1); }
  }

  /* ---------- intro ---------- */
  let introIndex = 0;
  function updateIntro() {
    const track = $("introTrack");
    introIndex = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
    $("introDots").querySelectorAll(".intro-dot").forEach((d, i) => d.classList.toggle("active", i === introIndex));
    $("introNextBtn").textContent = introIndex >= 2 ? t().start : t().next;
  }
  function openIntro() {
    const track = $("introTrack");
    openModal("introModal", "introNextBtn");
    track.scrollTo({ left: 0, behavior: "auto" });
    introIndex = 0;
    updateIntro();
  }

  /* ---------- wiring ---------- */
  function goToday() {
    if (!state.today) return;
    state.selected = { ...state.today };
    state.cursor = { year: state.today.year, month: state.today.month };
    if (state.view === "year") { state.view = "month"; writePref(VIEW_KEY, state.view); }
    renderAll();
  }

  function setView(mode) {
    if (state.view === mode) return;
    state.view = mode;
    writePref(VIEW_KEY, mode);
    renderAll();
  }

  function toggleLanguage() {
    state.lang = state.lang === "en" ? "ne" : "en";
    writePref(LANG_KEY, state.lang);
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
    $("settingsBtn").addEventListener("click", () => {
      pickers.conv.set(state.selected);
      setSettingsTab(state.settingsTab);
      openModal("settingsModal");
    });
    $("settingsTabs").querySelectorAll(".toggle-btn").forEach((b) => b.addEventListener("click", () => setSettingsTab(b.dataset.tab)));
    document.querySelectorAll("[data-theme-choice]").forEach((b) => b.addEventListener("click", () => {
      state.theme = b.dataset.themeChoice; writePref(THEME_KEY, state.theme); applyAppearance(); renderLabels();
    }));
    document.querySelectorAll("#accentSwatches .swatch").forEach((b) => b.addEventListener("click", () => {
      state.accent = b.dataset.accent; writePref(ACCENT_KEY, state.accent); applyAppearance(); renderLabels();
    }));
    $("largeTextSwitch").addEventListener("click", () => {
      state.textSize = state.textSize === "large" ? "normal" : "large"; writePref(TEXT_KEY, state.textSize); applyAppearance(); renderLabels();
    });
    $("adNumbersSwitch").addEventListener("click", () => {
      state.adNumbers = !state.adNumbers; writePref(ADNUM_KEY, state.adNumbers ? "1" : "0"); renderLabels(); renderGrid();
    });
    if (darkQuery) {
      const onScheme = () => { if (state.theme === "auto") applyAppearance(); };
      if (darkQuery.addEventListener) darkQuery.addEventListener("change", onScheme); else if (darkQuery.addListener) darkQuery.addListener(onScheme);
    }
    $("replayIntroBtn").addEventListener("click", () => { closeModal("settingsModal"); openIntro(); });
    $("convJumpBtn").addEventListener("click", () => { closeModal("settingsModal"); goTo(pickers.conv.get()); });

    $("addEventBtn").addEventListener("click", () => openEventForm(null));
    $("dayModalAddBtn").addEventListener("click", () => { closeModal("dayEventsModal"); openEventForm(null); });
    $("dayModalUpcomingBtn").addEventListener("click", () => { closeModal("dayEventsModal"); renderUpcoming(); openModal("upcomingModal"); });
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
    $("shareDateBtn").addEventListener("click", () => { shareDateImage().catch(() => {}); });
    $("dateInfoPrintBtn").addEventListener("click", () => { closeModal("dateInfoModal"); printCurrentView(); });
    $("printBtn").addEventListener("click", () => { closeModal("settingsModal"); printCurrentView(); });

    $("notifyBtn").addEventListener("click", async () => {
      const ln = nativeNotifications();
      if (ln) {
        try { await ln.requestPermissions(); await scheduleNative(); } catch { /* permission flow failed */ }
        renderNotifyButton();
        return;
      }
      if (!("Notification" in window)) return;
      await Notification.requestPermission();
      renderNotifyButton();
    });
    $("exportCsvBtn").addEventListener("click", () => {
      const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      const rows = [["BS_Date", "AD_Date", "Time", "Title", "Note", "Repeat", "Category"].join(",")];
      readEvents().slice().sort((a, b) => String(a.date).localeCompare(String(b.date))).forEach((ev) => {
        const ad = bsToAd(parseKey(ev.date));
        rows.push([ev.date, ad ? ad.toISOString().slice(0, 10) : "", esc(ev.time), esc(ev.title), esc(ev.meta), esc(ev.recurrence), esc(categoryOf(ev))].join(","));
      });
      download("krb-nepali-patro-events.csv", "\uFEFF" + rows.join("\n"), "text/csv;charset=utf-8");
      toast(t().exportedCsv);
    });
    $("exportIcsBtn").addEventListener("click", () => {
      const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//KRB NEPALI-PATRO//PWA//EN"];
      const clean = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/[,;]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
      readEvents().forEach((ev) => {
        const ad = bsToAd(parseKey(ev.date));
        if (!ad) return;
        const ymd = ad.toISOString().slice(0, 10).replace(/-/g, "");
        const hm = (ev.time || "09:00").replace(":", "");
        lines.push("BEGIN:VEVENT", `UID:${ev.id}@krb-nepali-patro`, `DTSTART;TZID=Asia/Kathmandu:${ymd}T${hm}00`, `SUMMARY:${clean(ev.title)}`);
        if (ev.meta) lines.push(`DESCRIPTION:${clean(ev.meta)}`);
        if (ev.category) lines.push(`CATEGORIES:${clean(ev.category.toUpperCase())}`);
        if (ev.recurrence === "yearly_bs") lines.push(`X-KRB-BS-RECURRENCE:YEARLY;BSDATE=${ev.date}`);
        lines.push("END:VEVENT");
      });
      lines.push("END:VCALENDAR");
      download("krb-nepali-patro-events.ics", lines.join("\r\n"), "text/calendar;charset=utf-8");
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
      $("importChoiceText").textContent = t().importSummary(digits(parsed.events.length), parsed.invalid ? digits(parsed.invalid) : 0, Boolean(parsed.settings));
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
    window.addEventListener("storage", (e) => { if (e.key === EVENTS_KEY) { state.events = null; renderGrid(); renderEventPill(); } });
    setupSwipe();
  }

  async function init() {
    applyAppearance();
    const res = await fetch("data/bs_calendar.json");
    if (!res.ok) throw new Error(t().loadError);
    state.calendar = await res.json();
    state.years = state.calendar.years.map((r) => r.year).sort((a, b) => a - b);
    state.today = adToBs(nepalTodayAd());
    const start = state.today || { year: state.years[0], month: 1, day: 1 };
    state.selected = { ...start };
    state.cursor = { year: start.year, month: start.month };
    makePicker("conv", "convPicker", renderConverter);
    makePicker("diffFrom", "diffFromPicker", renderDiff);
    makePicker("diffTo", "diffToPicker", renderDiff);
    makePicker("age", "agePicker", renderAge);
    makePicker("evDate", "evDatePicker", updateFormDateLabel);
    pickers.conv.set(start);
    pickers.diffFrom.set(start);
    pickers.diffTo.set(addDays(start, 30) || start);
    pickers.age.set({ year: state.years[0], month: 1, day: 1 });
    pickers.evDate.set(start);
    wire();
    renderAll();
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
    if (readPref(INTRO_KEY, "") !== "1" && !/^#add=/.test(location.hash)) openIntro();
    checkSharedHash();
    checkReminders();
    setInterval(checkReminders, 30000);
    setInterval(() => {
      const today = adToBs(nepalTodayAd());
      if (today && !sameDay(today, state.today)) { state.today = today; renderGrid(); }
    }, 60000);
    scheduleNativeSoon();
  }

  init().catch((err) => { $("heroMonthYear").textContent = err.message || I18N.ne.loadError; });
})();
