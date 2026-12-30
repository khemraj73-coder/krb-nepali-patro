/* SPDX-License-Identifier: MIT */
/* Planner: date-linked to-do list, daily diary with an optional PIN privacy screen,
   income/expense tracker by BS month with a canvas chart, and renewals due. All local. */
import { state, KEYS, EXPENSE_CATS, INCOME_CATS, readJSON, writeJSON } from "./state.js";
import { $, el, keyOf, parseKey, newId, toast, download, csvEscape } from "./util.js";
import { t, digits, formatBs, monthName, formatAmount } from "./i18n.js";
import { bsToAd, addDays, isValidBs, shiftMonth, inRange } from "./calendar.js";
import { categoryOf, eventsOn } from "./events.js";
import { openModal, closeModal, iconButton, ICONS, listRow, makePicker, pickers, onModalClose, onModalOpen } from "./ui.js";
import { deriveKeyFromPassphrase, encryptText, decryptText, isEncryptedEntry } from "./crypto.js";

let hooks = { goTo: () => {}, refresh: () => {}, openEventForm: () => {} };
export function initPlanner(h) { hooks = { ...hooks, ...h }; wirePlanner(); }

/* ---------------- to-do ---------------- */
export function readTodos() { const v = readJSON(KEYS.todos, []); return Array.isArray(v) ? v.filter((x) => x && typeof x.text === "string" && typeof x.date === "string") : []; }
export function saveTodos(items) { writeJSON(KEYS.todos, items); }
export const todosOn = (bs) => { const key = keyOf(bs); return readTodos().filter((x) => x.date === key); };
export const openTodosOn = (bs) => todosOn(bs).filter((x) => !x.done).length;

export function normalizeTodo(raw) {
  if (!raw || typeof raw !== "object" || typeof raw.text !== "string" || !raw.text.trim() || !isValidBs(parseKey(raw.date))) return null;
  return { id: typeof raw.id === "number" || typeof raw.id === "string" ? raw.id : newId(), date: raw.date, text: raw.text.trim().slice(0, 200), done: Boolean(raw.done) };
}

function todoRow(item, showDate) {
  const tr = t();
  const check = el("button", {
    type: "button", className: "neu-check", role: "checkbox", "aria-checked": String(item.done), "aria-label": `${tr.markDone}: ${item.text}`, html: ICONS.check,
    onclick: () => {
      saveTodos(readTodos().map((x) => x.id === item.id ? { ...x, done: !x.done } : x));
      renderTodo(); hooks.refresh();
    }
  });
  const info = el("div", { className: "event-list-info" },
    el("div", { className: "event-list-title todo-text" + (item.done ? " done" : ""), text: item.text }),
    showDate ? el("div", { className: "event-list-sub", text: formatBs(parseKey(item.date)) }) : null);
  if (showDate) { info.classList.add("clickable-text"); info.addEventListener("click", () => { closeModal("todoModal"); hooks.goTo(parseKey(item.date)); }); }
  const del = iconButton("del", tr.del, () => { saveTodos(readTodos().filter((x) => x.id !== item.id)); renderTodo(); hooks.refresh(); toast(tr.taskDeleted); });
  return el("div", { className: "event-list-item" }, check, info, del);
}

export function renderTodo() {
  const tr = t();
  const sel = state.selected;
  $("todoTitle").textContent = `${tr.todo} · ${formatBs(sel)}`;
  const list = $("todoList");
  const items = todosOn(sel);
  list.replaceChildren(...(items.length ? items.map((x) => todoRow(x, false)) : [el("p", { className: "muted-note", text: tr.todoEmpty })]));
  const others = readTodos().filter((x) => !x.done && x.date !== keyOf(sel)).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 20);
  $("todoOtherHeading").hidden = !others.length;
  $("todoOtherHeading").textContent = tr.todoOther;
  $("todoOtherList").replaceChildren(...others.map((x) => todoRow(x, true)));
}

function addTodo() {
  const input = $("todoInput");
  const text = input.value.trim();
  if (!text) return;
  saveTodos([...readTodos(), { id: newId(), date: keyOf(state.selected), text: text.slice(0, 200), done: false }]);
  input.value = "";
  renderTodo(); hooks.refresh();
  input.focus();
}

/* ---------------- diary + PIN privacy screen ---------------- */
export function readDiary() { const v = readJSON(KEYS.diary, {}); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
export function saveDiary(map) { writeJSON(KEYS.diary, map); }
export const hasDiary = (bs) => Boolean(readDiary()[keyOf(bs)]);
const pinRecord = () => { const p = readJSON(KEYS.pin, null); return p && typeof p.hash === "string" && typeof p.salt === "string" ? p : null; };
export const pinEnabled = () => Boolean(pinRecord());

async function hashPin(pin, salt) {
  const data = new TextEncoder().encode(`${salt}:${pin}`);
  if (window.crypto && crypto.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", data);
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  let h = 0x811c9dc5;
  data.forEach((b) => { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; });
  return `fnv-${h.toString(16)}`;
}
function randomSalt() {
  const a = new Uint8Array(12);
  if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a); else a.forEach((_, i) => { a[i] = Math.floor(Math.random() * 256); });
  return [...a].map((b) => b.toString(16).padStart(2, "0")).join("");
}

let diaryKey = null;
const pin = { mode: "unlock", entry: "", first: "" };
function pinPrompt() {
  const tr = t();
  if (pin.mode === "unlock") return tr.pinEnter;
  if (pin.mode === "remove") return tr.pinCurrent;
  return pin.first ? tr.pinConfirm : tr.pinNew;
}
function renderPinDots(error) {
  $("pinPrompt").textContent = error || pinPrompt();
  $("pinPrompt").classList.toggle("error", Boolean(error));
  $("pinDots").querySelectorAll(".pin-dot").forEach((d, i) => d.classList.toggle("filled", i < pin.entry.length));
}
function shakePin(msg) {
  const card = $("pinPad");
  if (card.animate) card.animate([{ transform: "translateX(0)" }, { transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "translateX(0)" }], { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  pin.entry = "";
  renderPinDots(msg);
}
export function openPin(mode) {
  pin.mode = mode; pin.entry = ""; pin.first = "";
  const tr = t();
  $("pinTitle").textContent = tr.pinTitle;
  $("pinDisclaimer").textContent = tr.pinDisclaimer;
  $("pinForgotBtn").textContent = tr.pinForgot;
  $("pinForgotBtn").hidden = mode === "set";
  renderPinDots();
  openModal("pinModal", "pinKey1");
}
async function pinComplete() {
  const tr = t();
  const rec = pinRecord();
  if (pin.mode === "set") {
    if (!pin.first) { pin.first = pin.entry; pin.entry = ""; renderPinDots(); return; }
    if (pin.first !== pin.entry) { pin.first = ""; shakePin(tr.pinMismatch); return; }
    const salt = randomSalt();
    const newKey = await deriveKeyFromPassphrase(pin.entry, salt);
    /* Encrypt any existing plaintext entries under the newly derived AES-256-GCM key */
    const current = readDiary();
    const upgraded = {};
    for (const [k, v] of Object.entries(current)) {
      upgraded[k] = typeof v === "string" && newKey ? await encryptText(v, newKey) : v;
    }
    saveDiary(upgraded);
    writeJSON(KEYS.pin, { salt, hash: await hashPin(pin.entry, salt), alg: newKey ? "AES-256-GCM" : "SHA-256" });
    diaryKey = newKey;
    state.diaryUnlocked = true;
    closeModal("pinModal");
    toast(tr.pinSaved);
    hooks.refreshSettings && hooks.refreshSettings();
    return;
  }
  if (!rec || (await hashPin(pin.entry, rec.salt)) !== rec.hash) { shakePin(tr.pinWrong); return; }
  const derived = await deriveKeyFromPassphrase(pin.entry, rec.salt);
  if (pin.mode === "remove") {
    /* Decrypt entries back to plaintext before removing lock so no user data is lost */
    const current = readDiary();
    const plain = {};
    for (const [k, v] of Object.entries(current)) {
      plain[k] = isEncryptedEntry(v) ? await decryptText(v, derived) : v;
    }
    saveDiary(plain);
    try { localStorage.removeItem(KEYS.pin); } catch { /* storage unavailable */ }
    diaryKey = null;
    closeModal("pinModal");
    toast(tr.pinRemoved);
    hooks.refreshSettings && hooks.refreshSettings();
    return;
  }
  diaryKey = derived;
  state.diaryUnlocked = true;
  closeModal("pinModal");
  openDiary();
}
function pinKey(d) {
  if (d === "back") { pin.entry = pin.entry.slice(0, -1); renderPinDots(); return; }
  if (pin.entry.length >= 4) return;
  pin.entry += d;
  renderPinDots();
  if (pin.entry.length === 4) setTimeout(() => { pinComplete().catch(() => shakePin(t().pinWrong)); }, 120);
}

let diaryTimer = null;
export function openDiary() {
  if (pinEnabled() && !state.diaryUnlocked) { openPin("unlock"); return; }
  const tr = t();
  const key = keyOf(state.selected);
  const entry = readDiary()[key];
  $("diaryTitle").textContent = `${tr.diary} · ${formatBs(state.selected)}`;
  $("diaryText").value = typeof entry === "string" ? entry : "";
  if (isEncryptedEntry(entry) && diaryKey) {
    decryptText(entry, diaryKey).then((plain) => {
      if ($("diaryText").dataset.key === key) $("diaryText").value = plain;
    }).catch(() => {});
  }
  $("diaryText").placeholder = tr.diaryPlaceholder;
  $("diaryStatus").textContent = tr.diaryNote;
  $("diaryLockBtn").hidden = !pinEnabled();
  $("diaryLockBtn").textContent = tr.lock;
  $("diaryText").dataset.key = key;
  openModal("diaryModal", "diaryText");
}
function saveDiaryNow() {
  const area = $("diaryText");
  const key = area.dataset.key;
  if (!key) return;
  const text = area.value.slice(0, 5000);
  const finish = (storedVal) => {
    const map = readDiary();
    if (text.trim()) map[key] = storedVal; else delete map[key];
    saveDiary(map);
    $("diaryStatus").textContent = t().diarySaved;
    hooks.refresh();
  };
  if (text.trim() && pinEnabled() && diaryKey) {
    encryptText(text, diaryKey).then(finish).catch(() => finish(text));
  } else {
    finish(text);
  }
}

/* ---------------- money ---------------- */
export function readMoney() { const v = readJSON(KEYS.money, []); return Array.isArray(v) ? v.filter((x) => x && typeof x.date === "string") : []; }
export function saveMoney(items) { writeJSON(KEYS.money, items); }
export function normalizeMoney(raw) {
  if (!raw || typeof raw !== "object" || !isValidBs(parseKey(raw.date))) return null;
  const type = raw.type === "income" ? "income" : raw.type === "expense" ? "expense" : null;
  const amount = Math.round(Number(raw.amount) * 100) / 100;
  if (!type || !Number.isFinite(amount) || amount <= 0 || amount > 1e12) return null;
  const cats = type === "income" ? INCOME_CATS : EXPENSE_CATS;
  return { id: typeof raw.id === "number" || typeof raw.id === "string" ? raw.id : newId(), date: raw.date, type, amount, category: cats.includes(raw.category) ? raw.category : "other", note: typeof raw.note === "string" ? raw.note.slice(0, 120) : "" };
}
const CAT_COLORS = { food: "#ec6a3a", transport: "#3a7bec", housing: "#8a6fd1", bills: "#d9487a", health: "#2f9e6a", education: "#e0a43a", shopping: "#3fb2c4", other: "#8796a5", salary: "#2f9e6a", business: "#3a7bec", gift: "#d9487a" };
const monthPrefix = (ym) => `${ym.year}-${String(ym.month).padStart(2, "0")}-`;
export const moneyInMonth = (ym) => readMoney().filter((x) => x.date.startsWith(monthPrefix(ym))).sort((a, b) => a.date.localeCompare(b.date));
export function monthTotals(ym) {
  const items = moneyInMonth(ym);
  const income = items.filter((x) => x.type === "income").reduce((s, x) => s + x.amount, 0);
  const expense = items.filter((x) => x.type === "expense").reduce((s, x) => s + x.amount, 0);
  return { items, income, expense, balance: income - expense };
}

let moneyType = "expense";
function renderMoneyForm() {
  const tr = t();
  document.querySelectorAll("#moneyTypeChips .chip").forEach((b) => {
    b.textContent = b.dataset.type === "income" ? tr.income : tr.expense;
    b.setAttribute("aria-checked", String(b.dataset.type === moneyType));
  });
  const sel = $("moneyCategory");
  const current = sel.value;
  const cats = moneyType === "income" ? INCOME_CATS : EXPENSE_CATS;
  sel.replaceChildren(...cats.map((c) => el("option", { value: c, text: tr.moneyCats[c] })));
  if (cats.includes(current)) sel.value = current;
}

function drawChart(ym) {
  const canvas = $("moneyChart");
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const width = canvas.clientWidth || 300;
  const totals = {};
  moneyInMonth(ym).filter((x) => x.type === "expense").forEach((x) => { totals[x.category] = (totals[x.category] || 0) + x.amount; });
  const rows = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const rowH = 26;
  const height = Math.max(1, rows.length) * rowH + 8;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.height = `${height}px`;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const font = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans Devanagari", sans-serif';
  const tr = t();
  if (!rows.length) {
    ctx.fillStyle = css("--text-secondary"); ctx.font = `500 12px ${font}`; ctx.textBaseline = "middle";
    ctx.fillText(tr.moneyEmpty, 4, height / 2);
    canvas.setAttribute("aria-label", tr.moneyEmpty);
    return;
  }
  const max = rows[0][1];
  const labelW = 84, valueW = 78;
  const barMax = Math.max(20, width - labelW - valueW - 8);
  ctx.textBaseline = "middle";
  rows.forEach(([cat, amount], i) => {
    const y = 4 + i * rowH + rowH / 2;
    ctx.fillStyle = css("--text-primary"); ctx.font = `600 11.5px ${font}`; ctx.textAlign = "left";
    ctx.fillText(tr.moneyCats[cat], 2, y);
    ctx.fillStyle = css("--surface-inset");
    roundBar(ctx, labelW, y - 6, barMax, 12);
    ctx.fill();
    ctx.fillStyle = CAT_COLORS[cat] || css("--accent");
    roundBar(ctx, labelW, y - 6, Math.max(12, barMax * amount / max), 12);
    ctx.fill();
    ctx.fillStyle = css("--text-secondary"); ctx.font = `600 11px ${font}`; ctx.textAlign = "right";
    ctx.fillText(formatAmount(amount), width - 2, y);
  });
  canvas.setAttribute("aria-label", `${tr.byCategory}: ` + rows.map(([c, a]) => `${tr.moneyCats[c]} ${formatAmount(a)}`).join(", "));
}
function roundBar(ctx, x, y, w, h) {
  const r = h / 2;
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(x + r, y + h); ctx.arc(x + r, y + r, r, Math.PI / 2, -Math.PI / 2); ctx.closePath();
}

export function renderMoney() {
  const tr = t();
  const ym = state.moneyMonth;
  $("moneyTitle").textContent = tr.money;
  $("moneyMonthLabel").textContent = `${monthName(ym.month)} ${digits(ym.year)}`;
  $("moneyPrev").disabled = !inRange(shiftMonth(ym, -1).year);
  $("moneyNext").disabled = !inRange(shiftMonth(ym, 1).year);
  const { items, income, expense, balance } = monthTotals(ym);
  $("moneyIncomeLbl").textContent = tr.income; $("moneyIncome").textContent = formatAmount(income);
  $("moneyExpenseLbl").textContent = tr.expense; $("moneyExpense").textContent = formatAmount(expense);
  $("moneyBalanceLbl").textContent = tr.balance; $("moneyBalance").textContent = (balance < 0 ? "−" : "") + formatAmount(Math.abs(balance));
  $("moneyBalance").classList.toggle("negative", balance < 0);
  $("moneyChartHeading").textContent = tr.byCategory;
  $("moneyAmountLbl").textContent = tr.amount; $("moneyCategoryLbl").textContent = tr.catLbl; $("moneyNoteLbl").textContent = tr.note;
  $("moneyDateLbl").textContent = tr.dateLbl; $("moneyAddBtn").textContent = tr.addEntry; $("moneyExportBtn").textContent = tr.moneyExport;
  $("moneyNoteText").textContent = tr.moneyNote;
  renderMoneyForm();
  drawChart(ym);
  $("moneyList").replaceChildren(...(items.length ? items.slice().reverse().map((x) => listRow({
    color: x.type === "income" ? "var(--cat-work)" : (CAT_COLORS[x.category] || "var(--accent)"),
    title: `${x.type === "income" ? "+" : "−"}${formatAmount(x.amount)} · ${tr.moneyCats[x.category]}`,
    sub: [formatBs(parseKey(x.date)), x.note].filter(Boolean).join(" • "),
    trailing: [iconButton("del", tr.del, () => { saveMoney(readMoney().filter((m) => m.id !== x.id)); renderMoney(); toast(tr.entryDeleted); })]
  })) : [el("p", { className: "muted-note", text: tr.moneyEmpty })]));
}

export function openMoney() {
  state.moneyMonth = { year: state.selected.year, month: state.selected.month };
  pickers.moneyDate.set(state.selected);
  $("moneyAmount").value = "";
  $("moneyNote").value = "";
  openModal("moneyModal");
  requestAnimationFrame(renderMoney);
}

function addMoney() {
  const tr = t();
  const amount = Number(String($("moneyAmount").value).replace(/,/g, ""));
  const entry = normalizeMoney({ id: newId(), date: keyOf(pickers.moneyDate.get()), type: moneyType, amount, category: $("moneyCategory").value, note: $("moneyNote").value.trim() });
  if (!entry) { toast(tr.invalidAmount); $("moneyAmount").focus(); return; }
  saveMoney([...readMoney(), entry]);
  const d = parseKey(entry.date);
  state.moneyMonth = { year: d.year, month: d.month };
  $("moneyAmount").value = ""; $("moneyNote").value = "";
  renderMoney();
  toast(tr.entrySaved);
}

function exportMoneyCsv() {
  const ym = state.moneyMonth;
  const rows = [["BS_Date", "AD_Date", "Type", "Category", "Amount", "Note"].join(",")];
  moneyInMonth(ym).forEach((x) => {
    const ad = bsToAd(parseKey(x.date));
    rows.push([x.date, ad ? ad.toISOString().slice(0, 10) : "", x.type, x.category, x.amount.toFixed(2), csvEscape(x.note)].join(","));
  });
  download(`krb-nepali-patro-money-${ym.year}-${String(ym.month).padStart(2, "0")}.csv`, "\uFEFF" + rows.join("\n"), "text/csv;charset=utf-8");
  toast(t().exportedCsv);
}

/* ---------------- renewals ---------------- */
export function renewalsDue(days) {
  const out = [];
  const start = state.today || state.selected;
  for (let i = 0; i < days; i++) {
    const bs = addDays(start, i);
    if (!bs) break;
    eventsOn(bs).filter((ev) => categoryOf(ev) === "renewal").forEach((ev) => out.push({ ev, bs, days: i }));
  }
  return out;
}
export function renderRenewals() {
  const tr = t();
  $("renewalsTitle").textContent = tr.renewalsTitle;
  const due = renewalsDue(120);
  $("renewalsList").replaceChildren(...(due.length ? due.map(({ ev, bs, days }) => listRow({
    tag: "button", color: "var(--cat-renewal)", title: ev.title,
    sub: [ev.renewal_kind ? tr.renewalKinds[ev.renewal_kind] : "", formatBs(bs)].filter(Boolean).join(" • "),
    trailing: [el("span", { className: "countdown-badge" + (days <= 7 ? " urgent" : ""), text: tr.expiresIn(days).replace(/\d+/g, (n) => digits(n)) })],
    onClick: () => { closeModal("renewalsModal"); hooks.openEventForm(ev); }
  })) : [el("p", { className: "muted-note", text: tr.noRenewals })]));
}

/* ---------------- planner hub ---------------- */
export function renderPlannerHub() {
  const tr = t();
  const sel = state.selected;
  $("plannerTitle").textContent = `${tr.planner} · ${formatBs(sel)}`;
  const open = todosOn(sel).filter((x) => !x.done).length;
  const ym = { year: sel.year, month: sel.month };
  const { balance } = monthTotals(ym);
  const tiles = [
    ["todo", tr.todo, open ? tr.tasksCount(digits(open)) : tr.todoEmpty, () => { closeModal("plannerModal"); renderTodo(); openModal("todoModal", "todoInput"); }],
    ["diary", tr.diary, pinEnabled() && !state.diaryUnlocked ? "🔒 PIN" : hasDiary(sel) ? tr.diaryHasNote : tr.diaryPlaceholder, () => { closeModal("plannerModal"); openDiary(); }],
    ["money", tr.money, `${monthName(sel.month)} · ${tr.balance} ${(balance < 0 ? "−" : "") + formatAmount(Math.abs(balance))}`, () => { closeModal("plannerModal"); openMoney(); }],
    ["renewals", tr.renewals, (() => { const n = renewalsDue(120).length; return n ? digits(n) + " · " + tr.renewalsTitle : tr.noRenewals; })(), () => { closeModal("plannerModal"); renderRenewals(); openModal("renewalsModal"); }]
  ];
  $("plannerTiles").replaceChildren(...tiles.map(([kind, title, sub, fn]) => el("button", { type: "button", className: `planner-tile tile-${kind}`, onclick: fn, "aria-label": `${title}: ${sub}` },
    el("span", { className: "tile-icon", html: TILE_ICONS[kind], "aria-hidden": "true" }),
    el("span", { className: "tile-title", text: title }),
    el("span", { className: "tile-sub", text: sub }))));
}
const TILE_ICONS = {
  todo: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="4"></rect><polyline points="8.5 12 11 14.5 15.5 9.5"></polyline></svg>',
  diary: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h11a2 2 0 0 1 2 2v14H8a2 2 0 0 1-2-2z"></path><line x1="10" y1="9" x2="15" y2="9"></line><line x1="10" y1="13" x2="15" y2="13"></line></svg>',
  money: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="19" x2="6" y2="12"></line><line x1="12" y1="19" x2="12" y2="6"></line><line x1="18" y1="19" x2="18" y2="9"></line></svg>',
  renewals: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.6"></path><polyline points="20 4 20 9 15 9"></polyline></svg>'
};

export function forgetPin() {
  const tr = t();
  if (!window.confirm(tr.pinForgotConfirm)) return;
  saveDiary({});
  try { localStorage.removeItem(KEYS.pin); } catch { /* storage unavailable */ }
  state.diaryUnlocked = false;
  closeModal("pinModal");
  toast(tr.pinReset);
  hooks.refresh();
  hooks.refreshSettings && hooks.refreshSettings();
}

function wirePlanner() {
  makePicker("moneyDate", "moneyDatePicker");
  $("todoAddBtn").addEventListener("click", addTodo);
  $("todoInput").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addTodo(); } });
  $("diaryText").addEventListener("input", () => { clearTimeout(diaryTimer); diaryTimer = setTimeout(saveDiaryNow, 400); });
  onModalClose("diaryModal", () => { clearTimeout(diaryTimer); saveDiaryNow(); $("diaryText").dataset.key = ""; });
  $("diaryLockBtn").addEventListener("click", () => { saveDiaryNow(); state.diaryUnlocked = false; closeModal("diaryModal"); hooks.refresh(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && pinEnabled()) { state.diaryUnlocked = false; if ($("diaryModal").classList.contains("open")) closeModal("diaryModal"); } });
  $("pinPad").querySelectorAll("[data-key]").forEach((b) => b.addEventListener("click", () => pinKey(b.dataset.key)));
  $("pinModal").addEventListener("keydown", (e) => {
    if (/^[0-9]$/.test(e.key)) { e.preventDefault(); pinKey(e.key); }
    else if (e.key === "Backspace") { e.preventDefault(); pinKey("back"); }
  });
  $("pinForgotBtn").addEventListener("click", forgetPin);
  document.querySelectorAll("#moneyTypeChips .chip").forEach((b) => b.addEventListener("click", () => { moneyType = b.dataset.type; renderMoneyForm(); }));
  $("moneyAddBtn").addEventListener("click", addMoney);
  $("moneyPrev").addEventListener("click", () => { state.moneyMonth = shiftMonth(state.moneyMonth, -1); renderMoney(); });
  $("moneyNext").addEventListener("click", () => { state.moneyMonth = shiftMonth(state.moneyMonth, 1); renderMoney(); });
  $("moneyExportBtn").addEventListener("click", exportMoneyCsv);
  onModalOpen("plannerModal", renderPlannerHub);
  window.addEventListener("resize", () => { if ($("moneyModal").classList.contains("open")) drawChart(state.moneyMonth); });
}
