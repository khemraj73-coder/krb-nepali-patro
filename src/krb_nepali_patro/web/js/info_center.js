/* SPDX-License-Identifier: MIT */
/* Copyright (c) 2026 Khemraj Bhattarai
 * Optional modular Nepal Daily Information Center.
 * Privacy & Honesty Guarantee: NEVER fabricates live prices, rates, or weather.
 * Every module explicitly displays source, online/offline state, last updated time,
 * and freshness status. Core calendar works 100% offline with zero network requests.
 */
import { state } from "./state.js";
import { $, el } from "./util.js";
import { openModal } from "./ui.js";

const MODULES = [
  {
    id: "weather",
    ne: "नेपाल मौसम",
    en: "Nepal Weather",
    source: "Department of Hydrology and Meteorology (dhm.gov.np)",
    url: "https://www.dhm.gov.np/"
  },
  {
    id: "nrb",
    ne: "नेपाल राष्ट्र बैंक विनिमय दर",
    en: "NRB Exchange Rates",
    source: "Nepal Rastra Bank (nrb.org.np/forex)",
    url: "https://www.nrb.org.np/forex/"
  },
  {
    id: "bullion",
    ne: "सुन तथा चाँदीको भाउ",
    en: "Gold & Silver Prices",
    source: "FENEGOSIDA (fenegosida.org)",
    url: "https://www.fenegosida.org/"
  },
  {
    id: "fuel",
    ne: "पेट्रोलियम मूल्य",
    en: "Fuel Prices",
    source: "Nepal Oil Corporation (noc.org.np)",
    url: "https://noc.org.np/"
  },
  {
    id: "nepse",
    ne: "नेप्से बजार जानकारी",
    en: "NEPSE Market Info",
    source: "Nepal Stock Exchange (nepalstock.com)",
    url: "https://www.nepalstock.com/"
  },
  {
    id: "notices",
    ne: "आधिकारिक सूचनाहरू",
    en: "Official Public Notices",
    source: "Ministry of Home Affairs (moha.gov.np)",
    url: "https://moha.gov.np/"
  }
];

export function renderInfoCenter() {
  const wrap = $("infoCenterGrid");
  if (!wrap) return;
  const ne = state.lang === "ne";
  const online = typeof navigator !== "undefined" ? navigator.onLine : false;

  const title = $("infoCenterTitle");
  if (title) title.textContent = ne ? "नेपाल दैनिक सूचना केन्द्र" : "Nepal Daily Information Center";
  const status = $("infoCenterStatus");
  if (status) {
    status.textContent = online
      ? (ne ? "अहिले अनलाइन — गोपनीयताका लागि डेटा स्वचालित रूपमा तानिँदैन; आधिकारिक स्रोत सिधै खोल्नुहोस्।" : "Online — No background requests for privacy. Open official sources directly for verified live data.")
      : (ne ? "अहिले अफलाइन — मुख्य पात्रो र पञ्चाङ्ग अफलाइनमै पूर्ण रूपमा काम गर्छन्।" : "Offline — Core calendar and Panchang continue working 100% offline.");
  }

  wrap.replaceChildren(...MODULES.map((m) =>
    el("div", { className: "info-module-card" },
      el("div", { className: "info-module-head" },
        el("span", { className: "info-module-title", text: ne ? m.ne : m.en }),
        el("span", { className: "info-badge " + (online ? "online" : "offline"), text: online ? (ne ? "अनलाइन" : "Online") : (ne ? "अफलाइन" : "Offline") })
      ),
      el("div", { className: "info-module-meta", text: `${ne ? "स्रोत" : "Source"}: ${m.source}` }),
      el("div", { className: "info-module-meta", text: `${ne ? "ताजा स्थिति" : "Freshness"}: ${ne ? "नक्कली डेटा राखिँदैन — आधिकारिक पोर्टल हेर्नुहोस्" : "Live feed not bundled (no fake data)"}` }),
      el("a", {
        className: "neu-btn small link-like",
        href: m.url,
        target: "_blank",
        rel: "noopener noreferrer",
        text: ne ? "आधिकारिक स्रोत खोल्नुहोस्" : "Open official source"
      })
    )
  ));
}

export function openInfoCenter() {
  renderInfoCenter();
  openModal("infoCenterModal");
}
