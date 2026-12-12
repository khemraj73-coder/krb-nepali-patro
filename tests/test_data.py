# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
import json
from pathlib import Path


def test_calendar_data_schema():
    path = Path(__file__).parents[1] / "src/krb_nepali_patro/data/bs_calendar.json"
    payload = json.loads(path.read_text(encoding="utf-8"))
    assert payload["schema_version"] == 1
    assert payload["timezone"] == "Asia/Kathmandu"
    assert isinstance(payload["years"], list)
    for row in payload["years"]:
        assert len(row["month_lengths"]) == 12
        assert all(isinstance(n, int) and 28 <= n <= 32 for n in row["month_lengths"])
        assert row["source"] and isinstance(row["verified"], bool) and row["notes"]
        assert sum(row["month_lengths"]) == row["days_in_year"]
