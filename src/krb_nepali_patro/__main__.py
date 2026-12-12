# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Command-line interface."""
import argparse
from datetime import date

from .core.calendar import MONTHS_EN, CalendarData, CalendarRangeError, today_bs
from .core.date_tools import add_days, bs_age
from .core.formatting import parse_bs_date
from .core.holidays import HolidayCalendar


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

    sub.add_parser("desktop", help="Launch the optional desktop calendar.")

    args = parser.parse_args()
    if args.command == "desktop":
        from .ui import launch
        launch()
        return 0

    data = CalendarData.bundled()
    try:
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
            result = add_days(parse_bs_date(args.bs), args.days, data)
            print(result.isoformat() + " BS")
        elif args.command == "age":
            result = bs_age(parse_bs_date(args.birth), parse_bs_date(args.as_of), data)
            print(str(result))
        return 0
    except (CalendarRangeError, ValueError) as exc:
        print(f"Calendar data unavailable or input invalid: {exc}")
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
