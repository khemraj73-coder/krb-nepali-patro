# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
import json
from pathlib import Path

import pytest

from krb_nepali_patro.core.calendar import NepaliDate
from krb_nepali_patro.core.holidays import HolidayCalendar


def test_bundled_2083_holidays_have_provenance():
    calendar = HolidayCalendar.bundled(2083)
    assert calendar.verified is True
    assert "Ministry of Home Affairs" in calendar.source["publisher"]
    assert len(calendar.holidays) >= 20


def test_national_and_scoped_holidays():
    calendar = HolidayCalendar.bundled(2083)
    new_year = calendar.for_date(NepaliDate(2083, 1, 1))
    assert [item.id for item in new_year] == ["nepali-new-year"]
    republic_day = calendar.for_date(NepaliDate(2083, 2, 15))
    assert [item.id for item in republic_day] == ["republic-day"]

    gaijatra = calendar.for_date(NepaliDate(2083, 5, 13), scopes={"community"})
    assert [item.id for item in gaijatra] == ["gaijatra"]

    teej = calendar.for_date(NepaliDate(2083, 5, 29), scopes={"restricted"})
    assert teej[0].audience == ("Female employees",)


def test_holiday_ranges_and_month_filter():
    calendar = HolidayCalendar.bundled(2083)
    date = NepaliDate(2083, 7, 23)
    assert [item.id for item in calendar.for_date(date)] == ["tihar-holiday"]
    assert "dashain-holiday" in [item.id for item in calendar.for_month(2083, 6)]


def test_undated_holidays_are_not_presented_as_fixed_dates():
    calendar = HolidayCalendar.bundled(2083)
    assert calendar.for_date(NepaliDate(2083, 12, 1)) == []
    pending = calendar.pending()
    assert {item.id for item in pending} >= {"eid-ul-fitr", "bakr-eid", "siruwa-pawani"}


def test_invalid_scope_and_confirmed_without_date_are_rejected():
    base = {
        "schema_version": 1,
        "year": 2083,
        "source": {"title": "Official notice", "url": "https://example.test"},
        "verified": True,
        "notes": "Test fixture only.",
        "holidays": [{
            "id": "bad",
            "name_en": "Bad",
            "name_ne": "गलत",
            "start_bs": None,
            "end_bs": None,
            "scope": "unknown",
            "status": "confirmed",
            "audience": [],
            "regions": [],
            "notes": ""
        }]
    }
    with pytest.raises(ValueError, match="scope"):
        HolidayCalendar.from_dict(base)


def test_holiday_json_has_complete_record_metadata():
    path = Path(__file__).parents[1] / "src/krb_nepali_patro/data/holidays/2083.json"
    payload = json.loads(path.read_text(encoding="utf-8"))
    assert payload["source"]["url"].startswith("https://")
    assert payload["verified"] is True
    assert all(row["id"] and row["name_en"] and row["name_ne"] for row in payload["holidays"])

def test_invalid_bs_date_query_is_rejected():
    calendar = HolidayCalendar.bundled(2083)
    with pytest.raises(ValueError):
        calendar.for_date(NepaliDate(2083, 1, 32))
