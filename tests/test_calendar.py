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
    # Synthetic values only; deliberately not a real BS-year data row.
    return CalendarData(
        [
            YearRecord(
                2000,
                (30, 30, 31, 30, 30, 31, 30, 30, 31, 30, 31, 31),
                date(2000, 1, 1),
                "synthetic test fixture",
                True,
                "Test-only record; not a historical calendar.",
            )
        ]
    )


def test_round_trip_every_day():
    data = fixture_data()
    for month in range(1, 13):
        for day in range(1, data.year(2000).month_lengths[month - 1] + 1):
            bs = NepaliDate(2000, month, day)
            assert data.ad_to_bs(data.bs_to_ad(bs)) == bs


def test_invalid_month_and_day():
    data = fixture_data()
    with pytest.raises(ValueError):
        data.bs_to_ad(NepaliDate(2000, 13, 1))
    with pytest.raises(ValueError):
        data.bs_to_ad(NepaliDate(2000, 1, 31))


def test_range_errors():
    data = fixture_data()
    with pytest.raises(CalendarRangeError):
        data.year(2082)
    with pytest.raises(CalendarRangeError):
        data.ad_to_bs(date(2002, 1, 1))


def test_digits():
    assert to_nepali_digits("2083-12-30") == "२०८३-१२-३०"
    assert to_english_digits("२०८३-१२-३०") == "2083-12-30"


def test_weekday_continuity():
    data = fixture_data()
    last = data.bs_to_ad(NepaliDate(2000, 12, 31))
    assert (last + timedelta(days=1)).weekday() == (last.weekday() + 1) % 7
