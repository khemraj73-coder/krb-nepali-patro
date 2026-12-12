# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Command-line interface for KRB NEPALI-PATRO."""
import argparse
from datetime import date
from importlib.resources import files
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial

from .core.calendar import MONTHS_EN, CalendarData, CalendarRangeError, today_bs
from .core.date_tools import add_days, bs_age
from .core.events import CalendarEvent, EventStore
from .core.export import export_csv, export_ics, export_month_html
from .core.formatting import parse_bs_date
from .core.holidays import HolidayCalendar
from .core.paths import user_data_dir


def _event_store():
    return EventStore(user_data_dir() / "events.sqlite3")


def main():
    parser = argparse.ArgumentParser(prog="krb-patro", description="KRB NEPALI-PATRO")
    sub = parser.add_subparsers(dest="command")
    sub.add_parser("today", help="Show today's date in Nepal.")
    conv = sub.add_parser("convert", help="Convert a BS or Gregorian date.")
    conv.add_argument("--bs")
    conv.add_argument("--ad")
    month = sub.add_parser("month", help="List all dates in a BS month.")
    month.add_argument("year", type=int)
    month.add_argument("month", type=int)
    holidays = sub.add_parser("holidays", help="List official holidays for a BS month.")
    holidays.add_argument("year", type=int)
    holidays.add_argument("month", type=int)
    holidays.add_argument("--scope", choices=sorted(HolidayCalendar.VALID_SCOPES), action="append")
    holidays.add_argument("--include-pending", action="store_true")
    add = sub.add_parser("add-days", help="Add or subtract days from a BS date.")
    add.add_argument("--bs", required=True)
    add.add_argument("--days", required=True, type=int)
    age = sub.add_parser("age", help="Calculate age between two covered BS dates.")
    age.add_argument("--birth", required=True)
    age.add_argument("--as-of", required=True)
    event = sub.add_parser("event-add", help="Add a local personal event.")
    event.add_argument("--title", required=True)
    event.add_argument("--bs", required=True)
    event.add_argument("--time", default="09:00")
    event.add_argument("--notes", default="")
    event.add_argument("--recurrence", choices=["none", "yearly_bs"], default="none")
    event.add_argument("--reminder", type=int, default=0, help="Reminder lead time in minutes.")
    sub.add_parser("events", help="List local personal events.")
    delete = sub.add_parser("event-delete", help="Delete a personal event by ID.")
    delete.add_argument("id", type=int)
    export = sub.add_parser("export", help="Export personal events to ICS or CSV.")
    export.add_argument("format", choices=["ics", "csv"])
    export.add_argument("--output", required=True)
    export_month = sub.add_parser("export-month", help="Export a BS month as HTML.")
    export_month.add_argument("year", type=int)
    export_month.add_argument("month", type=int)
    export_month.add_argument("--output", required=True)
    export_image = sub.add_parser("export-image", help="Export a BS month as PNG.")
    export_image.add_argument("year", type=int)
    export_image.add_argument("month", type=int)
    export_image.add_argument("--output", required=True)
    export_pdf = sub.add_parser("export-pdf", help="Export a BS month as PDF.")
    export_pdf.add_argument("year", type=int)
    export_pdf.add_argument("month", type=int)
    export_pdf.add_argument("--output", required=True)
    sub.add_parser("reminders", help="List reminders due now in Nepal time.")
    sub.add_parser("desktop", help="Launch the optional desktop calendar.")
    sub.add_parser("widget", help="Launch the compact optional calendar widget.")
    sub.add_parser("tray", help="Launch the optional system tray controller.")
    startup = sub.add_parser("startup", help="Manage optional Windows startup shortcut.")
    startup.add_argument("action", choices=["enable", "disable"])
    startup.add_argument("--target", help="Path to the installed/frozen desktop executable.")
    web = sub.add_parser("web", help="Serve the offline-capable PWA locally.")
    web.add_argument("--host", default="127.0.0.1")
    web.add_argument("--port", type=int, default=8765)
    args = parser.parse_args()
    try:
        if args.command == "desktop":
            from .ui import launch
            launch()
            return 0
        if args.command == "widget":
            from .ui.widget import launch_widget
            launch_widget()
            return 0
        if args.command == "tray":
            from .ui.tray import launch_tray
            launch_tray()
            return 0
        if args.command == "startup":
            import sys
            from pathlib import Path
            if sys.platform != "win32":
                raise OSError("Startup shortcut management is available only on Windows.")
            startup_path = Path.home() / "AppData/Roaming/Microsoft/Windows/Start Menu/Programs/Startup/KRB Nepali Patro.lnk"
            if args.action == "enable":
                if not args.target:
                    parser.error("startup enable requires --target pointing to the packaged executable")
                from .ui.widget import enable_windows_startup
                print(enable_windows_startup(args.target))
            else:
                if startup_path.exists():
                    startup_path.unlink()
                    print("Windows startup shortcut removed.")
                else:
                    print("No KRB NEPALI-PATRO startup shortcut exists.")
            return 0
        if args.command == "web":
            directory = str(files("krb_nepali_patro").joinpath("web"))
            server = ThreadingHTTPServer((args.host, args.port),
                                         partial(SimpleHTTPRequestHandler, directory=directory))
            print(f"KRB NEPALI-PATRO PWA: http://{args.host}:{args.port}/ (Ctrl+C to stop)")
            server.serve_forever()
            return 0
        if args.command == "event-add":
            created = _event_store().add(CalendarEvent(
                None, args.title, parse_bs_date(args.bs), args.time, args.notes,
                args.recurrence, args.reminder))
            print(f"Created event #{created.id}")
            return 0
        if args.command == "events":
            for item in _event_store().all():
                print(f"#{item.id} {item.date_bs.isoformat()} {item.time_local} {item.title}")
            return 0
        if args.command == "event-delete":
            _event_store().delete(args.id)
            return 0
        if args.command == "export":
            store = _event_store()
            content = export_ics(store.all()) if args.format == "ics" else export_csv(store.all())
            with open(args.output, "w", encoding="utf-8", newline="") as stream:
                stream.write(content)
            return 0
        if args.command == "export-month":
            content = export_month_html(args.year, args.month)
            with open(args.output, "w", encoding="utf-8") as stream:
                stream.write(content)
            return 0
        if args.command == "export-image":
            from .core.export import export_month_png
            export_month_png(args.year, args.month, args.output)
            return 0
        if args.command == "export-pdf":
            from .core.export import export_month_pdf
            export_month_pdf(args.year, args.month, args.output)
            return 0
        if args.command == "reminders":
            from .core.calendar import NEPAL_TZ
            from datetime import datetime
            for item, event_at in _event_store().due(datetime.now(NEPAL_TZ)):
                print(f"Reminder: {item.title} · {event_at.isoformat()}")
            return 0

        data = CalendarData.bundled()
        if args.command in (None, "today"):
            print(today_bs(data).isoformat() + " BS")
        elif args.command == "convert":
            if bool(args.bs) == bool(args.ad):
                parser.error("provide exactly one of --bs or --ad")
            if args.bs:
                print(data.bs_to_ad(parse_bs_date(args.bs)).isoformat())
            else:
                print(data.ad_to_bs(date.fromisoformat(args.ad)).isoformat())
        elif args.command == "month":
            for bs, ad in data.month_dates(args.year, args.month):
                print(f"{bs.day:02d} {MONTHS_EN[bs.month - 1]} {bs.year} | {ad.isoformat()}")
        elif args.command == "holidays":
            calendar = HolidayCalendar.bundled(args.year)
            scopes = set(args.scope) if args.scope else None
            entries = calendar.for_month(args.year, args.month, scopes=scopes)
            for item in entries:
                print(f"{item.start.isoformat()} — {item.end.isoformat()} | {item.name_en} [{item.scope}]")
            if args.include_pending:
                for item in calendar.pending(scopes=scopes):
                    print(f"Date pending | {item.name_en} [{item.scope}]")
            if not entries and not args.include_pending:
                print("No dated holidays for this month.")
        elif args.command == "add-days":
            print(add_days(parse_bs_date(args.bs), args.days, data).isoformat() + " BS")
        elif args.command == "age":
            print(bs_age(parse_bs_date(args.birth), parse_bs_date(args.as_of), data))
        return 0
    except (CalendarRangeError, ValueError, OSError, RuntimeError) as exc:
        print(f"Calendar data unavailable or input invalid: {exc}")
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
