# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Validate bundled calendar records without third-party dependencies."""
import json
from datetime import date, timedelta
from itertools import pairwise
from pathlib import Path

path = Path(__file__).parents[1] / "src/krb_nepali_patro/data/bs_calendar.json"
payload = json.loads(path.read_text(encoding="utf-8"))

required_top_level = {"schema_version", "calendar", "timezone", "months_en", "months_ne", "years"}
missing = required_top_level - payload.keys()
if missing:
    raise SystemExit(f"Missing top-level calendar fields: {sorted(missing)}")
if payload["schema_version"] != 1:
    raise SystemExit("Unsupported calendar schema_version.")
if payload["timezone"] != "Asia/Kathmandu":
    raise SystemExit("Calendar timezone must be Asia/Kathmandu.")
if len(payload["months_en"]) != 12 or len(payload["months_ne"]) != 12:
    raise SystemExit("Calendar must define exactly 12 month labels in both languages.")

seen_years = set()
ranges = []
for row in payload["years"]:
    required = {"year", "month_lengths", "days_in_year", "ad_start", "source", "verified", "notes"}
    missing = required - row.keys()
    if missing:
        raise SystemExit(f"Year record missing fields: {sorted(missing)}")
    year = row["year"]
    if type(year) is not int or year < 1 or year in seen_years:
        raise SystemExit(f"Invalid or duplicate BS year: {year!r}")
    seen_years.add(year)
    lengths = row["month_lengths"]
    if len(lengths) != 12 or any(type(n) is not int or not 29 <= n <= 32 for n in lengths):
        raise SystemExit(f"BS {year}: each of 12 months must contain 29–32 days.")
    if sum(lengths) != row["days_in_year"]:
        raise SystemExit(f"BS {year}: days_in_year does not match month lengths.")
    if not isinstance(row["verified"], bool):
        raise SystemExit(f"BS {year}: verified must be a boolean.")
    if not isinstance(row["source"], str) or not row["source"].strip():
        raise SystemExit(f"BS {year}: source provenance is required.")
    if not isinstance(row["notes"], str) or not row["notes"].strip():
        raise SystemExit(f"BS {year}: notes are required.")
    start = date.fromisoformat(row["ad_start"])
    end = start + timedelta(days=sum(lengths) - 1)
    ranges.append((start, end, year))

ranges.sort()
for previous, current in pairwise(ranges):
    if current[0] <= previous[1]:
        raise SystemExit(f"BS {previous[2]} and {current[2]} overlap in Gregorian dates.")
    if current[2] == previous[2] + 1 and current[0] != previous[1] + timedelta(days=1):
        raise SystemExit(f"BS {previous[2]} and {current[2]} are not continuous.")

print(f"Validated {len(payload['years'])} calendar year(s).")
