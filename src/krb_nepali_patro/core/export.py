# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Calendar exports: RFC 5545 iCalendar, CSV, HTML, PDF and PNG."""
from __future__ import annotations
import csv
import html
import io
import uuid
from datetime import datetime, time, timezone
from .calendar import CalendarData, NEPAL_TZ
from .events import CalendarEvent
from .holidays import HolidayCalendar


def _escape_ics(value: str) -> str:
    return value.replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,").replace("\n", "\\n")


def _fold(line: str) -> str:
    """Fold UTF-8 content lines at 75 octets (RFC 5545)."""
    chunks, current, size = [], "", 0
    for char in line:
        encoded = char.encode("utf-8")
        if size + len(encoded) > 73:
            chunks.append(current)
            current, size = " ", 1
        current += char
        size += len(encoded)
    chunks.append(current)
    return "\r\n".join(chunks)


def export_ics(events: list[CalendarEvent], *, data: CalendarData | None = None) -> str:
    calendar = data or CalendarData.bundled()
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    lines = [
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//KRB NEPALI-PATRO//EN",
        "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
        "BEGIN:VTIMEZONE", "TZID:Asia/Kathmandu",
        "BEGIN:STANDARD", "DTSTART:19700101T000000", "TZOFFSETFROM:+0545",
        "TZOFFSETTO:+0545", "TZNAME:NPT", "END:STANDARD", "END:VTIMEZONE",
    ]
    for event in events:
        ad = calendar.bs_to_ad(event.date_bs)
        start = datetime.combine(ad, time.fromisoformat(event.time_local)).strftime("%Y%m%dT%H%M%S")
        lines.extend([
            "BEGIN:VEVENT", f"UID:krb-patro-{event.id or uuid.uuid4()}@local",
            f"DTSTAMP:{stamp}", f"DTSTART;TZID=Asia/Kathmandu:{start}",
            f"SUMMARY:{_escape_ics(event.title)}",
        ])
        if event.notes:
            lines.append(f"DESCRIPTION:{_escape_ics(event.notes)}")
        # BS recurrence is deliberately not mapped to Gregorian RRULE; month lengths vary.
        if event.recurrence == "yearly_bs":
            lines.append("X-KRB-RECURRENCE:YEARLY-BS")
        lines.append("END:VEVENT")
    lines.append("END:VCALENDAR")
    return "\r\n".join(_fold(line) for line in lines) + "\r\n"


def export_csv(events: list[CalendarEvent], data: CalendarData | None = None) -> str:
    calendar = data or CalendarData.bundled()
    stream = io.StringIO(newline="")
    writer = csv.writer(stream)
    writer.writerow(["Title", "BS Date", "Gregorian Date", "Local Time", "Notes", "Recurrence", "Reminder Minutes"])
    for event in events:
        writer.writerow([event.title, event.date_bs.isoformat(), calendar.bs_to_ad(event.date_bs).isoformat(),
                         event.time_local, event.notes, event.recurrence, event.reminder_minutes])
    return stream.getvalue()


def export_month_html(year: int, month: int, *, data=None, holidays=None) -> str:
    calendar = data or CalendarData.bundled()
    holiday_calendar = holidays
    if holiday_calendar is None:
        try:
            holiday_calendar = HolidayCalendar.bundled(year)
        except (FileNotFoundError, ValueError):
            holiday_calendar = None
    cells = []
    for bs, ad in calendar.month_dates(year, month):
        names = holiday_calendar.for_date(bs) if holiday_calendar else []
        label = ", ".join(item.name_ne for item in names)
        cells.append(f"<tr><th scope='row'>{bs.day}</th><td>{ad.isoformat()}</td><td>{html.escape(label)}</td></tr>")
    return ("<!doctype html><html lang='ne'><meta charset='utf-8'><title>KRB NEPALI-PATRO</title>"
            "<h1>वि.सं. पात्रो</h1><table><thead><tr><th>दिन</th><th>ईस्वी</th><th>बिदा</th>"
            "</tr></thead><tbody>" + "".join(cells) + "</tbody></table></html>")


def export_month_pdf(year: int, month: int, output: str, *, data=None) -> None:
    """Write a PDF using the optional reportlab extra."""
    try:
        from reportlab.lib import colors
        from reportlab.lib.pagesizes import A4
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
        from reportlab.lib.styles import getSampleStyleSheet
    except ImportError as exc:
        raise RuntimeError("PDF export requires: pip install 'krb-nepali-patro[export]'") from exc
    calendar = data or CalendarData.bundled()
    rows = [["BS day", "Gregorian date"]]
    rows.extend([[str(bs.day), ad.isoformat()] for bs, ad in calendar.month_dates(year, month)])
    doc = SimpleDocTemplate(output, pagesize=A4)
    table = Table(rows, repeatRows=1)
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0f766e")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#cbd5e1")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f1f5f9")]),
    ]))
    styles = getSampleStyleSheet()
    doc.build([Paragraph(f"KRB NEPALI-PATRO · BS {year}/{month}", styles["Title"]), Spacer(1, 12), table])


def export_month_png(year: int, month: int, output: str, *, data=None) -> None:
    """Render a simple month list as PNG using the optional Pillow extra."""
    try:
        from PIL import Image, ImageDraw
    except ImportError as exc:
        raise RuntimeError("Image export requires: pip install 'krb-nepali-patro[export]'") from exc
    calendar = data or CalendarData.bundled()
    rows = calendar.month_dates(year, month)
    image = Image.new("RGB", (900, 100 + len(rows) * 42), "#f7faf9")
    draw = ImageDraw.Draw(image)
    draw.text((32, 24), f"KRB NEPALI-PATRO · BS {year}/{month}", fill="#0f766e")
    for index, (bs, ad) in enumerate(rows):
        draw.text((36, 90 + index * 42), f"{bs.day:02d}    {ad.isoformat()}", fill="#17212b")
    image.save(output, format="PNG")
