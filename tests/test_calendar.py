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


def record(year=2000, start=date(2000, 1, 1), verified=True):
    return YearRecord(
        year,
        (30, 30, 31, 30, 30, 31, 30, 30, 31, 30, 31, 31),
        start,
        "synthetic test fixture",
        verified,
        "Test-only record; not a historical calendar.",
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


@pytest.mark.parametrize("lengths", [(28,) + (30,) * 11, (33,) + (30,) * 11, (30,) * 11])
def test_rejects_invalid_month_length_arrays(lengths):
    with pytest.raises(ValueError):
        YearRecord(2000, lengths, date(2000, 1, 1), "source", True, "notes")


def test_rejects_duplicate_years():
    with pytest.raises(ValueError, match="duplicate"):
        CalendarData([record(), record(start=date(2001, 1, 1))])


def test_rejects_overlapping_year_ranges():
    first = record(2000)
    second = record(2001, first.ad_start + timedelta(days=first.days - 2))
    with pytest.raises(ValueError, match="overlap"):
        CalendarData([first, second])


def test_rejects_non_contiguous_adjacent_years():
    first = record(2000)
    second = record(2001, first.ad_start + timedelta(days=first.days + 1))
    with pytest.raises(ValueError, match="continuous"):
        CalendarData([first, second])


def test_ad_conversion_rejects_datetime():
    data = fixture_data()
    from datetime import datetime

    with pytest.raises(TypeError, match="datetime.date"):
        data.ad_to_bs(datetime(2000, 1, 1))


def test_verified_2083_official_reference_dates():
    data = CalendarData.bundled()
    assert data.bs_to_ad(NepaliDate(2083, 1, 1)) == date(2026, 4, 14)
    assert data.bs_to_ad(NepaliDate(2083, 1, 18)) == date(2026, 5, 1)
    assert data.bs_to_ad(NepaliDate(2083, 10, 1)) == date(2027, 1, 15)
    assert data.bs_to_ad(NepaliDate(2083, 11, 7)) == date(2027, 2, 19)
    assert data.bs_to_ad(NepaliDate(2083, 12, 12)) == date(2027, 3, 26)
    assert data.bs_to_ad(NepaliDate(2083, 12, 30)) == date(2027, 4, 13)


def test_verified_2083_round_trips_every_day():
    data = CalendarData.bundled()
    record = data.year(2083)
    assert record.days == 365
    for month, length in enumerate(record.month_lengths, 1):
        for day in range(1, length + 1):
            bs = NepaliDate(2083, month, day)
            ad = data.bs_to_ad(bs)
            assert data.ad_to_bs(ad) == bs
    assert data.ad_to_bs(date(2027, 4, 13)) == NepaliDate(2083, 12, 30)
    assert data.ad_to_bs(date(2027, 4, 14)) == NepaliDate(2084, 1, 1)


def test_bundled_coverage_is_bs_2080_through_2089():
    data = CalendarData.bundled()
    assert sorted(data.records) == list(range(2080, 2090))
    assert data.year(2080).ad_start == date(2023, 4, 14)
    assert data.year(2083).ad_start == date(2026, 4, 14)
    assert data.year(2089).ad_start == date(2032, 4, 15)
    assert data.year(2089).ad_end == date(2033, 4, 14)
    for year in range(2081, 2090):
        assert data.year(year).ad_start == data.year(year - 1).ad_end + timedelta(days=1)


def test_known_new_year_anchors():
    data = CalendarData.bundled()
    assert data.bs_to_ad(NepaliDate(2080, 1, 1)) == date(2023, 4, 14)
    assert data.bs_to_ad(NepaliDate(2081, 1, 1)) == date(2024, 4, 13)
    assert data.bs_to_ad(NepaliDate(2082, 1, 1)) == date(2025, 4, 14)
    assert data.bs_to_ad(NepaliDate(2083, 1, 1)) == date(2026, 4, 14)


def test_bundled_range_round_trips_every_day():
    data = CalendarData.bundled()
    for year in range(2080, 2090):
        record = data.year(year)
        for month, length in enumerate(record.month_lengths, 1):
            for day in range(1, length + 1):
                bs = NepaliDate(year, month, day)
                assert data.ad_to_bs(data.bs_to_ad(bs)) == bs


def test_coverage_errors_report_supported_range():
    data = CalendarData.bundled()
    with pytest.raises(CalendarRangeError, match=r"2080-2089") as year_error:
        data.year(2079)
    assert "BS year 2079" in str(year_error.value)
    with pytest.raises(CalendarRangeError, match=r"2080-2089"):
        data.year(2090)
    with pytest.raises(CalendarRangeError, match=r"2023-04-14 to 2033-04-14"):
        data.ad_to_bs(date(2023, 4, 13))
    with pytest.raises(CalendarRangeError, match=r"2023-04-14 to 2033-04-14"):
        data.ad_to_bs(date(2033, 4, 15))


def test_bundled_calendar_data_is_cached():
    first = CalendarData.bundled()
    second = CalendarData.bundled()
    assert first is second
    assert first.year(2083) == second.year(2083)


def test_ad_lookup_uses_sorted_year_ranges_across_multiple_years():
    first = record(2000, date(2000, 1, 1))
    second = record(2001, first.ad_end + timedelta(days=1))
    data = CalendarData([first, second])
    assert data.ad_to_bs(first.ad_start) == NepaliDate(2000, 1, 1)
    assert data.ad_to_bs(second.ad_start) == NepaliDate(2001, 1, 1)
    assert data.ad_to_bs(second.ad_end) == NepaliDate(2001, 12, 31)

