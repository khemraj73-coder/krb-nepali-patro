# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Validate calendar shape, upstream MIT attribution and excluded data policy."""
import json
from datetime import date
from pathlib import Path

root = Path(__file__).parents[1]
data_root = root / "src/krb_nepali_patro/data"
payload = json.loads((data_root / "bs_calendar.json").read_text(encoding="utf-8"))
required = {"schema_version", "calendar", "timezone", "months_en", "months_ne", "years"}
if required - payload.keys():
    raise SystemExit(f"Missing calendar fields: {sorted(required - payload.keys())}")
if payload["schema_version"] != 1 or payload["timezone"] != "Asia/Kathmandu":
    raise SystemExit("Unsupported calendar schema or timezone.")
if len(payload["months_en"]) != 12 or len(payload["months_ne"]) != 12:
    raise SystemExit("Calendar must define exactly twelve bilingual month names.")
if len(payload["years"]) != 1:
    raise SystemExit("Only the explicitly supported BS 2083 row may be bundled.")
row = payload["years"][0]
if row["year"] != 2083 or row["verified"] is not True:
    raise SystemExit("Only the upstream-supported BS 2083 row is enabled.")
lengths = row["month_lengths"]
if len(lengths) != 12 or any(type(value) is not int or not 29 <= value <= 32 for value in lengths):
    raise SystemExit("BS 2083 must contain twelve valid month lengths.")
if sum(lengths) != row["days_in_year"]:
    raise SystemExit("BS 2083 year length does not match its month lengths.")
if not row["source"].startswith("NepDate open-source calendar data:"):
    raise SystemExit("Calendar source must identify the approved MIT upstream.")
if "01fab18d3ee7cfb62149816420a970d63327fc3b" not in row["source"]:
    raise SystemExit("Calendar data must pin the reviewed upstream revision.")
if "c6fff4f2f60ac01e31c086568320649627422ba1" not in row["source"]:
    raise SystemExit("Calendar data must preserve the original extraction commit.")
if date.fromisoformat(row["ad_start"]) != date(2026, 4, 14):
    raise SystemExit("Unexpected BS 2083 Gregorian start date.")
notice = (data_root / "NOTICE").read_text(encoding="utf-8")
if "MIT License" not in notice or "NepDate and contributors" not in notice:
    raise SystemExit("Upstream MIT attribution notice is missing.")
if "RajuPrasai/NepDate" not in notice:
    raise SystemExit("Original calendar data source attribution is missing.")
if (data_root / "holidays").exists() or (data_root / "festivals.json").exists():
    raise SystemExit("Ambiguous holiday/festival datasets must remain excluded.")
web_data = root / "src/krb_nepali_patro/web/data"
if (web_data / "holidays").exists():
    raise SystemExit("PWA must not bundle holiday datasets.")
print("Validated the MIT-attributed BS 2083 row; no holiday or festival datasets are bundled.")
