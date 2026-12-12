# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
import pytest

from krb_nepali_patro.core.calendar import NepaliDate
from krb_nepali_patro.core.festivals import FestivalCalendar


def test_tentative_festivals_are_hidden_until_requested():
    payload = {
        "schema_version": 1,
        "source": "synthetic test fixture",
        "verified": False,
        "notes": "Test-only data.",
        "festivals": [
            {
                "id": "confirmed",
                "name_en": "Confirmed fixture",
                "name_ne": "पुष्टि भएको नमुना",
                "date_bs": "2083-01-01",
                "status": "confirmed",
                "source": "synthetic test fixture",
                "notes": ""
            },
            {
                "id": "tentative",
                "name_en": "Tentative fixture",
                "name_ne": "अस्थायी नमुना",
                "date_bs": "2083-01-01",
                "status": "tentative",
                "source": "synthetic test fixture",
                "notes": "Not an actual festival date."
            }
        ]
    }
    calendar = FestivalCalendar.from_dict(payload)
    date = NepaliDate(2083, 1, 1)
    assert [item.id for item in calendar.for_date(date)] == ["confirmed"]
    assert {item.id for item in calendar.for_date(date, include_tentative=True)} == {
        "confirmed", "tentative"
    }


def test_bundled_festival_data_does_not_invent_tithi_dates():
    calendar = FestivalCalendar.bundled()
    assert calendar.festivals == ()
    assert calendar.verified is False


def test_confirmed_festival_requires_a_date():
    payload = {
        "schema_version": 1,
        "source": "fixture",
        "verified": False,
        "notes": "fixture",
        "festivals": [{
            "id": "missing-date",
            "name_en": "Missing date",
            "name_ne": "मिति छैन",
            "date_bs": None,
            "status": "confirmed",
            "source": "fixture",
            "notes": ""
        }]
    }
    with pytest.raises(ValueError, match="requires a date"):
        FestivalCalendar.from_dict(payload)
