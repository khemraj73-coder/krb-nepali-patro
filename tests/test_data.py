# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
import json
from pathlib import Path


def test_calendar_data_schema_and_mit_provenance():
    root = Path(__file__).parents[1]
    path = root / "src/krb_nepali_patro/data/bs_calendar.json"
    payload = json.loads(path.read_text(encoding="utf-8"))
    assert payload["schema_version"] == 1
    assert payload["timezone"] == "Asia/Kathmandu"
    assert len(payload["years"]) == 1
    row = payload["years"][0]
    assert row["year"] == 2083
    assert len(row["month_lengths"]) == 12
    assert all(isinstance(n, int) and 29 <= n <= 32 for n in row["month_lengths"])
    assert row["source"].startswith("NepDate open-source calendar data:")
    assert "01fab18d3ee7cfb62149816420a970d63327fc3b" in row["source"]
    assert "c6fff4f2f60ac01e31c086568320649627422ba1" in row["source"]
    assert row["verified"] is True
    assert sum(row["month_lengths"]) == row["days_in_year"] == 365
    notice = (root / "src/krb_nepali_patro/data/NOTICE").read_text(encoding="utf-8")
    assert "MIT License" in notice
    assert "NepDate and contributors" in notice
    assert "RajuPrasai/NepDate" in notice
    assert not (root / "src/krb_nepali_patro/data/holidays").exists()
    assert not (root / "src/krb_nepali_patro/data/festivals.json").exists()
