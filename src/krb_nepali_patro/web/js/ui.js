/* SPDX-License-Identifier: MIT */
/* Dialog stack with focus handling, icon buttons and BS date pickers. */
import { state, KEYS, writePref } from "./state.js";
import { $, el } from "./util.js";
import { t, digits, monthName } from "./i18n.js";
import { clampBs, monthLength } from "./calendar.js";

const openStack = [];
const focusReturn = new Map();
const openHooks = new Map();
const closeHooks = new Map();
export const onModalOpen = (id, fn) => openHooks.set(id, fn);
export const onModalClose = (id, fn) => closeHooks.set(id, fn);
export const topModal = () => openStack[openStack.length - 1];
export const anyModalOpen = () => openStack.length > 0;

export const focusables = (root) => [...root.querySelectorAll('button:not([disabled]):not([hidden]), a[href], input:not([type="file"]):not([hidden]), select, textarea, [tabindex="0"]')]
  .filter((n) => n.offsetParent !== null);

export function openModal(id, focusId) {
  const node = $(id);
  if (!openStack.includes(id)) { focusReturn.set(id, document.activeElement); openStack.push(id); }
  node.classList.add("open");
  node.setAttribute("aria-hidden", "false");
  $("appShell").inert = true;
  setTimeout(() => {
    const target = focusId ? $(focusId) : focusables(node.querySelector(".modal-card"))[0];
    if (target) target.focus({ preventScroll: true });
  }, 90);
  const hook = openHooks.get(id);
  if (hook) hook();
}

export function closeModal(id) {
  const node = $(id);
  if (!node.classList.contains("open")) return;
  node.classList.remove("open");
  node.setAttribute("aria-hidden", "true");
  const idx = openStack.indexOf(id);
  if (idx >= 0) openStack.splice(idx, 1);
  if (!openStack.length) $("appShell").inert = false;
  if (id === "introModal") writePref(KEYS.intro, "1");
  const hook = closeHooks.get(id);
  if (hook) hook();
  const back = focusReturn.get(id);
  focusReturn.delete(id);
  if (back && document.contains(back) && typeof back.focus === "function") back.focus({ preventScroll: true });
}

/* Keep Tab inside the top dialog; Escape closes it. Returns true when the key was handled. */
export function modalKeydown(e) {
  if (e.key === "Escape") { const top = topModal(); if (top) { closeModal(top); return true; } return false; }
  if (e.key === "Tab" && openStack.length) {
    const card = $(topModal()).querySelector(".modal-card");
    const items = focusables(card);
    if (!items.length) return true;
    const first = items[0], last = items[items.length - 1];
    if (!card.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    return true;
  }
  return false;
}

export const ICONS = {
  edit: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"></path><line x1="13.5" y1="6.5" x2="17.5" y2="10.5"></line></svg>',
  gcal: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="3"></rect><line x1="4" y1="10" x2="20" y2="10"></line><line x1="9" y1="3" x2="9" y2="7"></line><line x1="15" y1="3" x2="15" y2="7"></line><line x1="12" y1="13" x2="12" y2="17"></line><line x1="10" y1="15" x2="14" y2="15"></line></svg>',
  share: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"></path><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"></path></svg>',
  del: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14H6L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>',
  check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="5 12.5 10 17 19 7.5"></polyline></svg>'
};

export function iconButton(kind, label, onClick) {
  return el("button", { type: "button", className: kind === "del" ? "delete-btn" : "icon-btn", "aria-label": label, title: label, html: ICONS[kind], onclick: onClick });
}

export function fillSelect(select, values, label, chosen) {
  select.replaceChildren(...values.map((v) => {
    const opt = el("option", { value: String(v), text: label(v) });
    if (v === chosen) opt.selected = true;
    return opt;
  }));
}

export const pickers = {};
export function makePicker(name, containerId, onChange) {
  const container = $(containerId);
  const [ys, ms, ds] = [0, 1, 2].map(() => container.appendChild(el("select", { className: "neu-select" })));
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

/* A neumorphic list row: coloured bar, title, sub line, then trailing nodes. */
export function listRow({ color, title, sub, trailing = [], tag = "div", onClick }) {
  const row = el(tag, { className: "event-list-item" + (onClick ? " clickable" : ""), type: tag === "button" ? "button" : undefined, onclick: onClick });
  row.append(
    el("span", { className: "event-accent-bar", style: `background:${color}` }),
    el("div", { className: "event-list-info" }, el("div", { className: "event-list-title", text: title }), sub ? el("div", { className: "event-list-sub", text: sub }) : null),
    ...trailing
  );
  return row;
}
