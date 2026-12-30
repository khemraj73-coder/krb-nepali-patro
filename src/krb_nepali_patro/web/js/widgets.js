/* SPDX-License-Identifier: MIT */
/* Copyright (c) 2026 Khemraj Bhattarai
 * In-App Widget Dashboard & KRB Universal Widget (`krb.widget.v1`) snapshot builder.
 * Displays real local calendar, panchang, and productivity widgets with live refresh.
 * Clearly labeled as In-App Widgets on web/PWA (not fake native OS widgets).
 */
import { state, KEYS, writePref } from "./state.js";
import { $, el, download, toast } from "./util.js";
import { digits, formatBs, formatAd, weekdayName } from "./i18n.js";
import { bsToAd } from "./calendar.js";
import { panchangOn, moonTimesOn, nepalSambatOn, festivalsOn, festName, tithiLine, nakshatraName, clock, moonSvg, upcomingFestivals, getPanchangPlace } from "./parva.js";
import { eventsOn } from "./events.js";
import { todosOn, openTodosOn } from "./planner.js";
import { openModal, closeModal } from "./ui.js";

const APP_ID = "com.khemraj.krbnepalipatro";
const SCHEMA = "krb.widget.v1";

function buildWidgetSnapshot(bs) {
  const ad = bsToAd(bs);
  const info = panchangOn(bs);
  const moon = moonTimesOn(bs);
  const ns = nepalSambatOn(bs);
  const place = getPanchangPlace();
  const fests = festivalsOn(bs, true);
  const nextMajor = upcomingFestivals(bs, 90, true)[0] || null;
  const evs = eventsOn(bs);
  const openTasks = openTodosOn(bs);
  const lang = state.lang;
  const numerals = state.numerals || state.lang;
  const now = Date.now();
  const rahuActive = info ? (now >= info.rahuKaal.start && now < info.rahuKaal.end) : false;

  const base = (widgetId, kind, title, data, deepLink = "krbpatro://today") => ({
    schema: SCHEMA,
    appId: APP_ID,
    widgetId,
    kind,
    size: state.widgetSize || "medium",
    theme: state.widgetTheme || "solid",
    language: lang,
    numerals,
    updatedAt: new Date().toISOString(),
    refreshAfterMinutes: 60,
    deepLink,
    title,
    data
  });

  const widgets = [
    base("patro.today", "calendar", lang === "ne" ? "आजको मिति" : "Today's Date", {
      bsDate: formatBs(bs),
      adDate: ad ? formatAd(ad) : "",
      weekday: ad ? weekdayName(ad.getUTCDay()) : "",
      nepalSambat: ns ? `${lang === "ne" ? "ने.सं." : "NS"} ${digits(ns.year)}` : "",
      tithi: info ? tithiLine(info) : "",
      festival: fests.length ? festName(fests[0]) : ""
    }),
    base("patro.panchang", "metric", lang === "ne" ? "पञ्चाङ्ग" : "Panchang", {
      place: lang === "ne" ? place.nameNe : place.nameEn,
      tithi: info ? tithiLine(info) : "",
      tithiEnd: info ? clock(info.tithiEnd) : "",
      nakshatra: info ? nakshatraName(info.nakshatra) : "",
      sunrise: info ? clock(info.sunrise) : "",
      sunset: info ? clock(info.sunset) : "",
      moonrise: moon && moon.rise ? clock(moon.rise) : "—",
      moonset: moon && moon.set ? clock(moon.set) : "—",
      rahuKaal: info ? `${clock(info.rahuKaal.start)} – ${clock(info.rahuKaal.end)}` : "",
      rahuActive,
      yamaganda: info ? `${clock(info.yamaganda.start)} – ${clock(info.yamaganda.end)}` : "",
      gulika: info ? `${clock(info.gulikaKaal.start)} – ${clock(info.gulikaKaal.end)}` : "",
      abhijit: info ? `${clock(info.abhijit.start)} – ${clock(info.abhijit.end)}` : "",
      moonPhase: info && info.lunarPhase ? (lang === "ne" ? info.lunarPhase.ne : info.lunarPhase.en) : "",
      illumination: info && info.lunarPhase ? info.lunarPhase.illumination : 0
    }, "krbpatro://panchang"),
    base("patro.next_festival", "metric", lang === "ne" ? "आगामी प्रमुख पर्व" : "Next Major Festival", {
      name: nextMajor ? festName(nextMajor.f) : "",
      dateBs: nextMajor ? formatBs(nextMajor.bs) : "",
      daysLeft: nextMajor ? nextMajor.days : null
    }, "krbpatro://festivals"),
    base("patro.productivity", "list", lang === "ne" ? "कार्यक्रम र कामहरू" : "Events & Tasks", {
      eventsCount: evs.length,
      openTodos: openTasks,
      events: evs.slice(0, 5).map((e) => ({ title: e.title, time: e.time || "" }))
    }, "krbpatro://events")
  ];

  return { schema: SCHEMA, appId: APP_ID, generatedAt: new Date().toISOString(), widgets };
}

export function exportWidgetSnapshot() {
  const bs = state.today || state.selected;
  const bundle = buildWidgetSnapshot(bs);
  download(`krb-patro-widget-snapshot.json`, JSON.stringify(bundle, null, 2), "application/json");
  toast(state.lang === "ne" ? "विजेट स्न्यापसट सुरक्षित गरियो" : "Widget snapshot exported");
}

function widgetCard(title, bodyNodes, opts = {}) {
  const card = el("button", {
    type: "button",
    className: `krb-widget-card size-${state.widgetSize || "medium"} style-${state.widgetTheme || "solid"}` + (opts.accent ? " accent" : ""),
    onclick: opts.onClick || null
  },
    el("div", { className: "krb-widget-head" },
      el("span", { className: "krb-widget-title", text: title }),
      opts.badge ? el("span", { className: "krb-widget-badge", text: opts.badge }) : null
    ),
    el("div", { className: "krb-widget-body" }, ...bodyNodes.filter(Boolean))
  );
  return card;
}

export function renderWidgetDashboard(hooks = {}) {
  const grid = $("widgetsGrid");
  if (!grid) return;
  const ne = state.lang === "ne";
  const bs = state.today || state.selected;
  const ad = bsToAd(bs);
  const info = panchangOn(bs);
  const moon = moonTimesOn(bs);
  const ns = nepalSambatOn(bs);
  const place = getPanchangPlace();
  const fests = festivalsOn(bs, true);
  const upcoming = upcomingFestivals(bs, 90, true).slice(0, 3);
  const evs = eventsOn(bs);
  const tasks = todosOn(bs);
  const now = Date.now();
  const rahuActive = info ? (now >= info.rahuKaal.start && now < info.rahuKaal.end) : false;

  const titleNode = $("widgetsModalTitle");
  if (titleNode) titleNode.textContent = ne ? "इन-एप विजेट ड्यासबोर्ड" : "In-App Widget Dashboard";
  const noteNode = $("widgetsNote");
  if (noteNode) {
    noteNode.textContent = ne
      ? "यी लाइभ स्थानीय डेटामा आधारित इन-एप विजेटहरू हुन् (krb.widget.v1 ढाँचा)।"
      : "Live local-data in-app widgets using the shared krb.widget.v1 contract. Export JSON for Android/iOS native widget templates.";
  }

  const cards = [
    widgetCard(ne ? "आजको मिति" : "Today's Date", [
      el("div", { className: "kw-big", text: digits(bs.day) }),
      el("div", { className: "kw-main", text: formatBs(bs) }),
      el("div", { className: "kw-sub", text: [ad ? weekdayName(ad.getUTCDay()) : "", ad ? formatAd(ad) : ""].filter(Boolean).join(" · ") }),
      ns ? el("div", { className: "kw-sub", text: `${ne ? "नेपाल संवत्" : "Nepal Sambat"} ${digits(ns.year)}` }) : null,
      fests.length ? el("div", { className: "kw-pill", text: festName(fests[0]) }) : null
    ], { accent: true, badge: "BS · AD · NS", onClick: () => { closeModal("widgetsModal"); hooks.goTo && hooks.goTo(bs); } }),

    widgetCard(ne ? "पञ्चाङ्ग र चन्द्रकला" : "Panchang & Moon", [
      info ? el("div", { className: "kw-row", html: moonSvg(info.elongation, 26) }) : null,
      info ? el("div", { className: "kw-main", text: tithiLine(info) }) : null,
      info ? el("div", { className: "kw-sub", text: `${ne ? "नक्षत्र" : "Nakshatra"}: ${nakshatraName(info.nakshatra)}` }) : null,
      info && info.lunarPhase ? el("div", { className: "kw-sub", text: `${ne ? info.lunarPhase.ne : info.lunarPhase.en} (${digits(info.lunarPhase.illumination)}%)` }) : null
    ], { badge: ne ? place.nameNe : place.nameEn, onClick: () => { closeModal("widgetsModal"); hooks.openDateInfo && hooks.openDateInfo(); } }),

    widgetCard(ne ? "सूर्योदय / सूर्यास्त" : "Sun & Moon Times", [
      info ? el("div", { className: "kw-kv" }, el("span", { text: ne ? "सूर्योदय" : "Sunrise" }), el("strong", { text: clock(info.sunrise) })) : null,
      info ? el("div", { className: "kw-kv" }, el("span", { text: ne ? "सूर्यास्त" : "Sunset" }), el("strong", { text: clock(info.sunset) })) : null,
      el("div", { className: "kw-kv" }, el("span", { text: ne ? "चन्द्रोदय" : "Moonrise" }), el("strong", { text: moon && moon.rise ? clock(moon.rise) : "—" })),
      el("div", { className: "kw-kv" }, el("span", { text: ne ? "चन्द्रास्त" : "Moonset" }), el("strong", { text: moon && moon.set ? clock(moon.set) : "—" }))
    ], { badge: ne ? "गणना गरिएको" : "Calculated", onClick: () => { closeModal("widgetsModal"); hooks.openDateInfo && hooks.openDateInfo(); } }),

    widgetCard(ne ? "शुभ र अशुभ समय" : "Muhurat & Kaal", [
      info ? el("div", { className: "kw-kv good" }, el("span", { text: ne ? "अभिजित मुहूर्त" : "Abhijit" }), el("strong", { text: `${clock(info.abhijit.start)}–${clock(info.abhijit.end)}` })) : null,
      info ? el("div", { className: "kw-kv bad" }, el("span", { text: ne ? "राहुकाल" : "Rahu Kaal" }), el("strong", { text: `${clock(info.rahuKaal.start)}–${clock(info.rahuKaal.end)}` })) : null,
      info ? el("div", { className: "kw-kv" }, el("span", { text: ne ? "यमगण्ड" : "Yamaganda" }), el("strong", { text: `${clock(info.yamaganda.start)}–${clock(info.yamaganda.end)}` })) : null,
      info ? el("div", { className: "kw-kv" }, el("span", { text: ne ? "गुलिक काल" : "Gulika Kaal" }), el("strong", { text: `${clock(info.gulikaKaal.start)}–${clock(info.gulikaKaal.end)}` })) : null
    ], { badge: rahuActive ? (ne ? "राहुकाल जारी" : "Rahu Active") : undefined, onClick: () => { closeModal("widgetsModal"); hooks.openDateInfo && hooks.openDateInfo(); } }),

    widgetCard(ne ? "आगामी प्रमुख पर्वहरू" : "Upcoming Festivals", upcoming.length
      ? upcoming.map((u) => el("div", { className: "kw-kv" },
        el("span", { text: festName(u.f) }),
        el("strong", { text: u.days === 0 ? (ne ? "आज" : "Today") : (ne ? `${digits(u.days)} दिन` : `${u.days}d`) })))
      : [el("div", { className: "kw-sub", text: ne ? "कुनै प्रमुख पर्व छैन" : "No major festivals soon" })],
    { onClick: () => { closeModal("widgetsModal"); hooks.openFestivals && hooks.openFestivals(); } }),

    widgetCard(ne ? "आजका कार्यक्रम र काम" : "Events & To-Do", [
      el("div", { className: "kw-kv" }, el("span", { text: ne ? "कार्यक्रम" : "Events" }), el("strong", { text: digits(evs.length) })),
      el("div", { className: "kw-kv" }, el("span", { text: ne ? "बाँकी काम" : "Open tasks" }), el("strong", { text: digits(tasks.filter((x) => !x.done).length) })),
      ...evs.slice(0, 2).map((e) => el("div", { className: "kw-sub", text: `• ${e.time ? digits(e.time) + " " : ""}${e.title}` }))
    ], { onClick: () => { closeModal("widgetsModal"); hooks.openDayEvents && hooks.openDayEvents(); } })
  ];

  grid.replaceChildren(...cards);

  document.querySelectorAll("#widgetSizeChips .chip").forEach((b) => {
    b.setAttribute("aria-checked", String(b.dataset.wsize === (state.widgetSize || "medium")));
  });
  document.querySelectorAll("#widgetThemeChips .chip").forEach((b) => {
    b.setAttribute("aria-checked", String(b.dataset.wtheme === (state.widgetTheme || "solid")));
  });
}

export function wireWidgets(hooks = {}) {
  document.querySelectorAll("#widgetSizeChips .chip").forEach((b) => {
    b.addEventListener("click", () => {
      state.widgetSize = b.dataset.wsize;
      writePref(KEYS.widgetSize, state.widgetSize);
      renderWidgetDashboard(hooks);
    });
  });
  document.querySelectorAll("#widgetThemeChips .chip").forEach((b) => {
    b.addEventListener("click", () => {
      state.widgetTheme = b.dataset.wtheme;
      writePref(KEYS.widgetTheme, state.widgetTheme);
      renderWidgetDashboard(hooks);
    });
  });
  const exp = $("exportWidgetJsonBtn");
  if (exp) exp.addEventListener("click", exportWidgetSnapshot);
}

export function openWidgetDashboard(hooks = {}) {
  renderWidgetDashboard(hooks);
  openModal("widgetsModal");
}
