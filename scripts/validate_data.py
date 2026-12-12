# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Validate bundled calendar, holiday and festival data."""
import json
from datetime import date, timedelta
from itertools import pairwise
from pathlib import Path

root = Path(__file__).parents[1] / "src/krb_nepali_patro/data"
path = root / "bs_calendar.json"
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
year_records = {}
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
    year_records[year] = row
    ranges.append((start, end, year))

ranges.sort()
for previous, current in pairwise(ranges):
    if current[0] <= previous[1]:
        raise SystemExit(f"BS {previous[2]} and {current[2]} overlap in Gregorian dates.")
    if current[2] == previous[2] + 1 and current[0] != previous[1] + timedelta(days=1):
        raise SystemExit(f"BS {previous[2]} and {current[2]} are not continuous.")

holiday_count = 0
valid_scopes = {"national", "regional", "community", "restricted"}
valid_holiday_statuses = {"confirmed", "awaiting_announcement", "awaiting_date"}
for holiday_path in sorted((root / "holidays").glob("*.json")):
    holiday_data = json.loads(holiday_path.read_text(encoding="utf-8"))
    if holiday_data.get("schema_version") != 1:
        raise SystemExit(f"{holiday_path.name}: unsupported schema version.")
    year = holiday_data.get("year")
    if year not in year_records:
        raise SystemExit(f"{holiday_path.name}: no verified calendar data for BS {year}.")
    source = holiday_data.get("source", {})
    if not source.get("title") or not source.get("publisher") or not source.get("url"):
        raise SystemExit(f"{holiday_path.name}: source title, publisher and URL are required.")
    if not isinstance(holiday_data.get("verified"), bool) or not holiday_data.get("notes"):
        raise SystemExit(f"{holiday_path.name}: verified flag and notes are required.")
    lengths = year_records[year]["month_lengths"]
    ids = set()
    for item in holiday_data.get("holidays", []):
        item_id = item.get("id")
        if not item_id or item_id in ids:
            raise SystemExit(f"{holiday_path.name}: missing or duplicate holiday ID {item_id!r}.")
        ids.add(item_id)
        if item.get("scope") not in valid_scopes:
            raise SystemExit(f"{holiday_path.name}: invalid scope for {item_id}.")
        status = item.get("status")
        if status not in valid_holiday_statuses:
            raise SystemExit(f"{holiday_path.name}: invalid status for {item_id}.")
        start_value, end_value = item.get("start_bs"), item.get("end_bs")
        if (start_value is None) != (end_value is None):
            raise SystemExit(f"{holiday_path.name}: {item_id} must have both dates or neither.")
        if status == "confirmed" and start_value is None:
            raise SystemExit(f"{holiday_path.name}: confirmed holiday {item_id} needs dates.")
        if status != "confirmed" and start_value is not None:
            raise SystemExit(f"{holiday_path.name}: unannounced holiday {item_id} must not have fixed dates.")
        if start_value is not None:
            parsed = []
            for value in (start_value, end_value):
                try:
                    y, m, d = (int(part) for part in value.split("-"))
                except (AttributeError, TypeError, ValueError):
                    raise SystemExit(f"{holiday_path.name}: invalid BS date for {item_id}.") from None
                if y != year or not 1 <= m <= 12 or not 1 <= d <= lengths[m - 1]:
                    raise SystemExit(f"{holiday_path.name}: date outside verified BS {year} for {item_id}.")
                parsed.append((y, m, d))
            if parsed[1] < parsed[0]:
                raise SystemExit(f"{holiday_path.name}: end date precedes start for {item_id}.")
        holiday_count += 1

festival_path = root / "festivals.json"
festival_data = json.loads(festival_path.read_text(encoding="utf-8"))
if festival_data.get("schema_version") != 1 or not festival_data.get("source"):
    raise SystemExit("Festival data requires supported schema and source provenance.")
if not isinstance(festival_data.get("verified"), bool) or not festival_data.get("notes"):
    raise SystemExit("Festival data requires verified status and notes.")
festival_ids = set()
for item in festival_data.get("festivals", []):
    if not item.get("id") or item["id"] in festival_ids:
        raise SystemExit(f"Missing or duplicate festival ID: {item.get('id')!r}.")
    festival_ids.add(item["id"])
    if item.get("status") not in {"confirmed", "tentative"}:
        raise SystemExit(f"Invalid festival status for {item['id']}.")
    if item.get("status") == "confirmed" and not item.get("date_bs"):
        raise SystemExit(f"Confirmed festival {item['id']} requires a date.")
    if item.get("status") == "tentative" and not item.get("date_bs"):
        raise SystemExit(f"Tentative festival {item['id']} requires a candidate date.")

print(
    f"Validated {len(payload['years'])} calendar year(s), "
    f"{holiday_count} holiday record(s), and {len(festival_ids)} festival record(s)."
)
