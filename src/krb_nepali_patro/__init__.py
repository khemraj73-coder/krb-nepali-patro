# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""KRB NEPALI-PATRO public API."""
from ._meta import __version__
from .core.calendar import CalendarData, NepaliDate, bs_to_gregorian, gregorian_to_bs, today_bs
from .core.date_tools import (
    BSAge,
    add_days,
    add_months,
    bs_age,
    date_difference,
    subtract_days,
    subtract_months,
)
from .core.formatting import format_bs_date, parse_bs_date
from .core.holidays import HolidayCalendar, load_holidays

__all__ = [
    "BSAge",
    "CalendarData",
    "HolidayCalendar",
    "NepaliDate",
    "__version__",
    "add_days",
    "add_months",
    "bs_age",
    "bs_to_gregorian",
    "date_difference",
    "format_bs_date",
    "gregorian_to_bs",
    "load_holidays",
    "parse_bs_date",
    "subtract_days",
    "subtract_months",
    "today_bs",
]
