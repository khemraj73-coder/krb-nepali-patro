# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Command-line interface."""
import argparse
from datetime import date

from .core.calendar import MONTHS_EN, CalendarData, CalendarRangeError, NepaliDate, today_bs


def main():
    parser = argparse.ArgumentParser(prog="krb-patro", description="KRB NEPALI-PATRO")
    sub = parser.add_subparsers(dest="command")
    sub.add_parser("today")
    conv = sub.add_parser("convert")
    conv.add_argument("--bs")
    conv.add_argument("--ad")
    month = sub.add_parser("month")
    month.add_argument("year", type=int)
    month.add_argument("month", type=int)
    args = parser.parse_args()
    data = CalendarData.bundled()
    try:
        if args.command in (None, "today"):
            print(today_bs(data).isoformat() + " BS")
        elif args.command == "convert":
            if bool(args.bs) == bool(args.ad):
                parser.error("provide exactly one of --bs or --ad")
            if args.bs:
                y, m, d = map(int, args.bs.split("-"))
                print(data.bs_to_ad(NepaliDate(y, m, d)).isoformat())
            else:
                print(data.ad_to_bs(date.fromisoformat(args.ad)).isoformat())
        elif args.command == "month":
            for bs, ad in data.month_dates(args.year, args.month):
                print(f"{bs.day:02d} {MONTHS_EN[bs.month-1]} {bs.year} | {ad.isoformat()}")
        return 0
    except CalendarRangeError as exc:
        print(f"Calendar data unavailable: {exc}")
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
