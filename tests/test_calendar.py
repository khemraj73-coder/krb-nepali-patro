# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
from datetime import date, timedelta

import pytest

from krb_nepali_patro.core.calendar import (
    CalendarData,
    CalendarRangeError,
    NepaliDate,
    YearRecord,
    to_english_digits,
    to_nepali_digits,
)


def fixture_data():
    return CalendarData(
        [
            YearRecord(
                2083,
                (31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30),
                date(2026, 4, 14),
                "synthetic test fixture",
                True,
                "Test-only record.",
            )
        ]
    )


def test_round_trip_every_day():
    data = fixture_data()
    for month in range(1, 13):
        for day in range(1, data.year(2083).month_lengths[month - 1] + 1):
            bs = NepaliDate(2083, month, day)
            assert data.ad_to_bs(data.bs_to_ad(bs)) == bs


def test_invalid_month_and_day():
    data = fixture_data()
    with pytest.raises(ValueError):
        data.bs_to_ad(NepaliDate(2083, 13, 1))
    with pytest.raises(ValueError):
        data.bs_to_ad(NepaliDate(2083, 1, 32))


def test_range_errors():
    data = fixture_data()
    with pytest.raises(CalendarRangeError):
        data.year(2082)
    with pytest.raises(CalendarRangeError):
        data.ad_to_bs(date(2028, 1, 1))


def test_digits():
    assert to_nepali_digits("2083-12-30") == "२०८३-१२-३०"
    assert to_english_digits("२०८३-१२-३०") == "2083-12-30"


def test_weekday_continuity():
    data = fixture_data()
    last = data.bs_to_ad(NepaliDate(2083, 12, 30))
    assert (last + timedelta(days=1)).weekday() == (last.weekday() + 1) % 7
