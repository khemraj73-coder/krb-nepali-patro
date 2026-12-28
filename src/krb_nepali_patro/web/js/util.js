/* SPDX-License-Identifier: MIT */
/* Small DOM and file helpers shared by every module. */

export const $ = (id) => document.getElementById(id);
export const pad = (n) => String(n).padStart(2, "0");
export const keyOf = (bs) => `${bs.year}-${pad(bs.month)}-${pad(bs.day)}`;
export const parseKey = (key) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key)); return m ? { year: +m[1], month: +m[2], day: +m[3] } : null; };
export const sameDay = (a, b) => Boolean(a && b && a.year === b.year && a.month === b.month && a.day === b.day);

let idSeq = 0;
export const newId = () => Date.now() * 100 + (idSeq++ % 100);

/* Create an element: el("div", { className: "x", text: "y" }, child, ...) */
export function el(tag, props, ...children) {
  const node = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === "text") node.textContent = v;
      else if (k === "className") node.className = v;
      else if (k === "html") node.innerHTML = v;
      else if (k === "style") node.setAttribute("style", v);
      else if (k.startsWith("on")) node.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k in node && typeof node[k] !== "function" && !k.startsWith("aria") && k !== "role") node[k] = v;
      else node.setAttribute(k, v === true ? "" : String(v));
    }
  }
  for (const c of children) if (c !== null && c !== undefined && c !== false) node.append(c);
  return node;
}

let toastTimer = null;
export function toast(msg) {
  const node = $("toast");
  node.textContent = msg;
  node.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove("show"), 2400);
}

export function announce(msg) { const node = $("srLive"); node.textContent = ""; setTimeout(() => { node.textContent = msg; }, 30); }

export function download(name, content, mime) {
  const url = URL.createObjectURL(content instanceof Blob ? content : new Blob([content], { type: mime }));
  const a = el("a", { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* fall back below */ }
  const ta = el("textarea", { value: text, readonly: true, style: "position:fixed;opacity:0" });
  document.body.appendChild(ta); ta.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch { ok = false; }
  ta.remove();
  return ok;
}

export const csvEscape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

/* Light haptic feedback: Capacitor Haptics in the apps, navigator.vibrate in browsers that have it. */
export function haptic(enabled) {
  if (!enabled) return;
  const h = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics;
  if (h && typeof h.impact === "function") { h.impact({ style: "LIGHT" }).catch(() => {}); return; }
  if (typeof navigator.vibrate === "function") { try { navigator.vibrate(8); } catch { /* not allowed */ } }
}
