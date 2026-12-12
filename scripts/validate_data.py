# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
import json
from datetime import date, timedelta
from pathlib import Path

path = Path(__file__).parents[1] / "src/krb_nepali_patro/data/bs_calendar.json"
payload = json.loads(path.read_text(encoding="utf-8"))
for row in payload["years"]:
    lengths = row["month_lengths"]
    assert len(lengths) == 12 and all(isinstance(n, int) and 28 <= n <= 32 for n in lengths)
    assert sum(lengths) == row["days_in_year"]
    assert row["source"] and isinstance(row["verified"], bool) and row["notes"]
    date.fromisoformat(row["ad_start"]) + timedelta(days=sum(lengths) - 1)
print(f"Validated {len(payload['years'])} calendar year(s).")
