# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Calendar exports: RFC 5545 iCalendar and dependency-free CSV."""
from __future__ import annotations
import csv
import io
from datetime import datetime, time
from .calendar import CalendarData, NEPAL_TZ, NepaliDate
from .events import CalendarEvent, EventStore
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
    lines = [
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//KRB NEPALI-PATRO//EN",
        "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
        "BEGIN:VTIMEZONE", "TZID:Asia/Kathmandu",
        "BEGIN:STANDARD", "DTSTART:19700101T000000", "TZOFFSETFROM:+0545",
        "TZOFFSETTO:+0545", "TZNAME:NPT", "END:STANDARD", "END:VTIMEZONE",
    ]
    for event in events:
        ad = calendar.bs_to_ad(event.date_bs)
        event_time = time.fromisoformat(event.time_local)
        local_start = datetime.combine(ad, event_time)
        start = local_start.strftime("%Y%m%dT%H%M%S")
        lines.extend([
            "BEGIN:VEVENT", f"UID:krb-patro-{event.id or abs(hash((event.title,start)))}@local",
            f"DTSTAMP:{datetime.now(NEPAL_TZ).strftime('%Y%m%dT%H%M%SZ')}",
            f"DTSTART;TZID=Asia/Kathmandu:{start}",
            f"SUMMARY:{_escape_ics(event.title)}",
        ])
        if event.notes:
            lines.append(f"DESCRIPTION:{_escape_ics(event.notes)}")
        lines.extend(["END:VEVENT"])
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
        cells.append(f"<tr><th scope='row'>{bs.day}</th><td>{ad.isoformat()}</td><td>{_escape_ics(label)}</td></tr>")
    return ("<!doctype html><html lang='ne'><meta charset='utf-8'><title>KRB NEPALI-PATRO</title>"
            "<h1>वि.सं. पात्रो</h1><table><thead><tr><th>दिन</th><th>ईस्वी</th><th>बिदा</th>"
            "</tr></thead><tbody>" + "".join(cells) + "</tbody></table></html>")
