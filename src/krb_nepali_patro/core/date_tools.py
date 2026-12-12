# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Bikram Sambat date arithmetic helpers."""
from dataclasses import dataclass
from datetime import timedelta

from .calendar import CalendarData, CalendarRangeError, NepaliDate


@dataclass(frozen=True, slots=True)
class BSAge:
    years: int
    months: int
    days: int

    def __str__(self):
        return f"{self.years} years, {self.months} months, {self.days} days"


def add_days(value, days, data=None):
    if type(days) is not int:
        raise TypeError("days must be an integer.")
    calendar = data or CalendarData.bundled()
    return calendar.ad_to_bs(calendar.bs_to_ad(value) + timedelta(days=days))


def subtract_days(value, days, data=None):
    if type(days) is not int:
        raise TypeError("days must be an integer.")
    return add_days(value, -days, data)


def add_months(value, months, data=None):
    if type(months) is not int:
        raise TypeError("months must be an integer.")
    calendar = data or CalendarData.bundled()
    source = calendar.year(value.year)
    if not 1 <= value.month <= 12:
        raise ValueError("BS month must be between 1 and 12.")
    if not 1 <= value.day <= source.month_lengths[value.month - 1]:
        raise ValueError("BS day is outside the source month.")
    absolute_month = value.year * 12 + value.month - 1 + months
    year, month_zero = divmod(absolute_month, 12)
    if year < 1:
        raise ValueError("BS year must be positive.")
    month = month_zero + 1
    target = calendar.year(year)
    day = min(value.day, target.month_lengths[month - 1])
    return NepaliDate(year, month, day)


def subtract_months(value, months, data=None):
    if type(months) is not int:
        raise TypeError("months must be an integer.")
    return add_months(value, -months, data)


def date_difference(start, end, data=None):
    """Return signed Gregorian day difference between two BS dates."""
    calendar = data or CalendarData.bundled()
    return (calendar.bs_to_ad(end) - calendar.bs_to_ad(start)).days


def bs_age(birth_date, as_of, data=None):
    """Return completed BS years, months and days between two covered dates."""
    calendar = data or CalendarData.bundled()
    birth_ad = calendar.bs_to_ad(birth_date)
    as_of_ad = calendar.bs_to_ad(as_of)
    if as_of_ad < birth_ad:
        raise ValueError("as_of date cannot be earlier than birth_date.")

    years = as_of.year - birth_date.year
    months = as_of.month - birth_date.month
    days = as_of.day - birth_date.day

    if days < 0:
        previous_month = as_of.month - 1
        previous_year = as_of.year
        if previous_month == 0:
            previous_month = 12
            previous_year -= 1
        previous_record = calendar.year(previous_year)
        days += previous_record.month_lengths[previous_month - 1]
        months -= 1
    if months < 0:
        months += 12
        years -= 1
    return BSAge(years, months, days)
