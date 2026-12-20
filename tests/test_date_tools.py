# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
import pytest

from krb_nepali_patro.core.calendar import CalendarRangeError, NepaliDate
from krb_nepali_patro.core.date_tools import (
    add_days,
    add_months,
    bs_age,
    date_difference,
    subtract_days,
)
from krb_nepali_patro.core.formatting import format_bs_date, parse_bs_date


def test_add_and_subtract_days():
    value = NepaliDate(2083, 1, 1)
    assert add_days(value, 17) == NepaliDate(2083, 1, 18)
    assert subtract_days(NepaliDate(2083, 1, 18), 17) == value


def test_add_months_clamps_day_to_target_month():
    value = NepaliDate(2083, 3, 32)
    assert add_months(value, 1) == NepaliDate(2083, 4, 31)
    assert add_months(NepaliDate(2083, 4, 31), -1) == NepaliDate(2083, 3, 31)


def test_date_difference_is_signed():
    assert date_difference(NepaliDate(2083, 1, 1), NepaliDate(2083, 1, 18)) == 17
    assert date_difference(NepaliDate(2083, 1, 18), NepaliDate(2083, 1, 1)) == -17


def test_bs_age_uses_completed_year_month_day_components():
    age = bs_age(NepaliDate(2083, 1, 15), NepaliDate(2083, 2, 16))
    assert (age.years, age.months, age.days) == (0, 1, 1)


def test_bs_age_rejects_future_birth_date():
    with pytest.raises(ValueError, match="earlier"):
        bs_age(NepaliDate(2083, 2, 1), NepaliDate(2083, 1, 1))


def test_arithmetic_crosses_bundled_year_boundary():
    assert add_days(NepaliDate(2083, 12, 30), 1) == NepaliDate(2084, 1, 1)


def test_arithmetic_rejects_unavailable_years():
    with pytest.raises(CalendarRangeError):
        add_days(NepaliDate(2089, 12, 30), 1)


def test_format_and_parse_nepali_date():
    value = NepaliDate(2083, 1, 1)
    assert format_bs_date(value) == "२०८३ वैशाख १"
    assert format_bs_date(value, "en", include_weekday=True) == "1 Baisakh 2083, Tuesday"
    assert parse_bs_date("२०८३-०१-०१") == value
    assert parse_bs_date("2083/1/1") == value


def test_parse_rejects_invalid_shape_and_month():
    with pytest.raises(ValueError):
        parse_bs_date("2083-01")
    with pytest.raises(ValueError):
        parse_bs_date("2083-13-01")
