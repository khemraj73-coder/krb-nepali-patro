# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Bilingual Bikram Sambat date formatting and parsing."""
from .calendar import (
    MONTHS_EN,
    MONTHS_NE,
    WEEKDAYS_EN,
    WEEKDAYS_NE,
    CalendarData,
    NepaliDate,
    to_english_digits,
    to_nepali_digits,
)


def format_bs_date(value, language="ne", *, include_weekday=False, data=None):
    calendar = data or CalendarData.bundled()
    ad = calendar.bs_to_ad(value)
    if language == "ne":
        result = f"{to_nepali_digits(value.year)} {MONTHS_NE[value.month - 1]} {to_nepali_digits(value.day)}"
        if include_weekday:
            result += f", {WEEKDAYS_NE[ad.weekday()]}"
        return result
    if language == "en":
        result = f"{value.day} {MONTHS_EN[value.month - 1]} {value.year}"
        if include_weekday:
            result += f", {WEEKDAYS_EN[ad.weekday()]}"
        return result
    raise ValueError("language must be 'ne' or 'en'.")


def parse_bs_date(value):
    if not isinstance(value, str):
        raise TypeError("BS date must be a string.")
    normalized = to_english_digits(value.strip()).replace("/", "-")
    parts = normalized.split("-")
    if len(parts) != 3:
        raise ValueError("BS date must use YYYY-MM-DD or YYYY/M/D format.")
    try:
        year, month, day = (int(part) for part in parts)
    except ValueError as exc:
        raise ValueError("BS date must contain numeric year, month and day.") from exc
    if year < 1 or not 1 <= month <= 12 or day < 1:
        raise ValueError("BS date components are out of range.")
    return NepaliDate(year, month, day)
