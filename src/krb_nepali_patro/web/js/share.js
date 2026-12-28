/* SPDX-License-Identifier: MIT */
/* Share the selected date as an image, and print the month or year view. */
import { state } from "./state.js";
import { $, el, keyOf, toast, download } from "./util.js";
import { t, digits, monthName, weekdayName, formatAd, formatBs, AD_MONTHS, WEEKDAYS_FULL_EN, WEEKDAYS_SHORT_EN, WEEKDAYS_TINY_NE, shortWeekdays } from "./i18n.js";
import { bsToAd, monthLength, dateWords } from "./calendar.js";
import { eventsOn } from "./events.js";
import { panchangOn, festivalsOn, festName, tithiLine, tithiName, isWeekendDow, isMajorDay } from "./parva.js";

function wrapText(ctx, text, maxWidth) {
  const lines = [];
  let line = "";
  for (const w of text.split(" ")) {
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

export function renderDateCanvas(bs) {
  const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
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
  ctx.fillStyle = isWeekendDow(dow) || isMajorDay(bs) ? (css("--holiday") || css("--accent")) : css("--text-primary");
  ctx.font = `500 62px ${font}`;
  ctx.fillText(weekdayName(dow), W / 2, y + 225);
  ctx.fillStyle = css("--accent");
  ctx.font = `300 300px ${font}`;
  ctx.fillText(digits(bs.day), W / 2, y + 535);
  ctx.fillStyle = css("--text-primary");
  ctx.font = `500 68px ${font}`;
  ctx.fillText(`${monthName(bs.month)} ${digits(bs.year)}`, W / 2, y + 635);
  ctx.fillStyle = css("--text-secondary");
  ctx.font = `500 40px ${font}`;
  ctx.fillText(`${WEEKDAYS_FULL_EN[dow]}, ${formatAd(ad)}`, W / 2, y + 700);
  const info = panchangOn(bs);
  const fests = festivalsOn(bs, true);
  let yy = y + 700;
  if (info) {
    yy += 66;
    ctx.fillStyle = css("--text-primary");
    ctx.font = `500 44px ${font}`;
    ctx.fillText(tithiLine(info), W / 2, yy);
  }
  if (fests.length) {
    yy += 62;
    ctx.fillStyle = css("--holiday") || css("--accent");
    ctx.font = `600 44px ${font}`;
    wrapText(ctx, fests.slice(0, 2).map(festName).join(" · "), w - 140).slice(0, 1).forEach((line) => ctx.fillText(line, W / 2, yy));
  }
  ctx.strokeStyle = css("--accent"); ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(W / 2 - 50, yy + 48); ctx.lineTo(W / 2 + 50, yy + 48); ctx.stroke();
  ctx.fillStyle = css("--text-secondary");
  ctx.font = `500 34px ${font}`;
  wrapText(ctx, dateWords(bs)[state.lang === "ne" ? "ne" : "en"], w - 160).slice(0, 2).forEach((line, i) => ctx.fillText(line, W / 2, yy + 112 + i * 48));
  ctx.fillStyle = css("--text-faint");
  ctx.font = `500 28px ${font}`;
  ctx.fillText("krb-nepali-patro", W / 2, y + h - 50);
  return c;
}

export async function shareDateImage() {
  const bs = state.selected;
  const blob = await new Promise((resolve) => renderDateCanvas(bs).toBlob(resolve, "image/png"));
  if (!blob) return;
  const name = `krb-patro-${keyOf(bs)}.png`;
  const file = typeof File === "function" ? new File([blob], name, { type: "image/png" }) : null;
  if (file && navigator.canShare && navigator.share && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: formatBs(bs) }); return; } catch (err) { if (err && err.name === "AbortError") return; }
  }
  download(name, blob, "image/png");
  toast(t().imageSaved);
}

function printMonthTable(ym, compact) {
  const table = el("table", { className: "print-month" });
  const labels = compact ? (state.lang === "ne" ? WEEKDAYS_TINY_NE : WEEKDAYS_SHORT_EN) : shortWeekdays();
  table.appendChild(el("tr", null, ...labels.map((w, i) => el("th", { className: isWeekendDow(i) ? "sat" : "", text: w }))));
  const len = monthLength(ym.year, ym.month);
  const startDow = bsToAd({ year: ym.year, month: ym.month, day: 1 }).getUTCDay();
  const cells = [...Array(startDow).fill(null), ...Array.from({ length: len }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  for (let r = 0; r < cells.length; r += 7) {
    const row = el("tr");
    cells.slice(r, r + 7).forEach((day, i) => {
      const td = el("td", { className: isWeekendDow(i) ? "sat" : "" });
      if (day) {
        const cell = { year: ym.year, month: ym.month, day };
        const evs = eventsOn(cell);
        if (compact) {
          td.textContent = digits(day);
          if (evs.length) td.classList.add("ev");
        } else {
          const ad = bsToAd(cell);
          const info = panchangOn(cell);
          const fests = festivalsOn(cell);
          if (fests.some((f) => f.major)) td.classList.add("sat");
          td.append(
            el("span", { className: "p-ad", text: ad.getUTCDate() === 1 || day === 1 ? `${AD_MONTHS[ad.getUTCMonth()]} ${ad.getUTCDate()}` : String(ad.getUTCDate()) }),
            el("span", { className: "p-day", text: digits(day) }),
            info && state.showTithi ? el("span", { className: "p-tithi", text: tithiName(info.tithi) }) : null,
            ...fests.slice(0, 2).map((f) => el("span", { className: "p-ev p-fest", text: festName(f) })),
            ...evs.slice(0, 3).map((ev) => el("span", { className: "p-ev", text: `${ev.time ? digits(ev.time) + " " : ""}${ev.title}` }))
          );
        }
      }
      row.appendChild(td);
    });
    table.appendChild(row);
  }
  return table;
}

export function printCurrentView() {
  const tr = t();
  const area = $("printArea");
  const y = state.cursor.year;
  let title, sub, body;
  if (state.view === "year") {
    title = `${tr.bs} ${digits(y)}`;
    sub = `${formatAd(bsToAd({ year: y, month: 1, day: 1 }))} – ${formatAd(bsToAd({ year: y, month: 12, day: monthLength(y, 12) }))}`;
    body = el("div", { className: "print-year" }, ...Array.from({ length: 12 }, (_, i) => el("div", null, el("h3", { text: monthName(i + 1) }), printMonthTable({ year: y, month: i + 1 }, true))));
  } else {
    const ym = state.cursor;
    title = `${monthName(ym.month)} ${digits(ym.year)}`;
    sub = `${formatAd(bsToAd({ year: ym.year, month: ym.month, day: 1 }))} – ${formatAd(bsToAd({ year: ym.year, month: ym.month, day: monthLength(ym.year, ym.month) }))}`;
    body = printMonthTable(ym, false);
  }
  area.replaceChildren(el("div", { className: "print-title", text: title }), el("div", { className: "print-sub", text: sub }), body,
    el("div", { className: "print-foot", text: "KRB NEPALI-PATRO · krb-nepali-patro" }));
  window.print();
}
