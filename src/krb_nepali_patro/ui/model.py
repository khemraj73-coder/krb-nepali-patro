# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Pure desktop calendar view model; no GUI dependency."""
from __future__ import annotations

from dataclasses import dataclass
from datetime import date

from krb_nepali_patro.core.calendar import CalendarData, NepaliDate
from krb_nepali_patro.core.date_tools import add_days, add_months


@dataclass(frozen=True, slots=True)
class DayCell:
    bs_date: NepaliDate
    ad_date: date
    is_today: bool
    is_selected: bool
    is_saturday: bool
    is_sunday: bool = False

    @property
    def is_weekend(self) -> bool:
        """Nepal's weekly holidays: Saturday and Sunday (shown in red)."""
        return self.is_saturday or self.is_sunday


def build_month_grid(
    year: int,
    month: int,
    *,
    data: CalendarData | None = None,
    today: NepaliDate | None = None,
    selected: NepaliDate | None = None,
) -> tuple[tuple[DayCell | None, ...], ...]:
    """Return a Monday-first six-week grid, padding unused cells with None."""
    calendar_data = data or CalendarData.bundled()
    month_dates = calendar_data.month_dates(year, month)
    cells: list[DayCell | None] = [None] * month_dates[0][1].weekday()
    for bs_date, ad_date in month_dates:
        cells.append(
            DayCell(
                bs_date=bs_date,
                ad_date=ad_date,
                is_today=bs_date == today,
                is_selected=bs_date == selected,
                is_saturday=ad_date.weekday() == 5,
                is_sunday=ad_date.weekday() == 6,
            )
        )
    cells.extend([None] * (42 - len(cells)))
    return tuple(tuple(cells[index : index + 7]) for index in range(0, 42, 7))


def move_day(value: NepaliDate, days: int, data: CalendarData | None = None) -> NepaliDate:
    return add_days(value, days, data or CalendarData.bundled())


def move_month(value: NepaliDate, months: int, data: CalendarData | None = None) -> NepaliDate:
    return add_months(value, months, data or CalendarData.bundled())
