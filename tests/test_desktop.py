# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
from krb_nepali_patro.core.calendar import CalendarData, NepaliDate
from krb_nepali_patro.core.holidays import HolidayCalendar
from krb_nepali_patro.i18n import (
    available_locales,
    load_locale,
    translate,
    validate_locale_parity,
)
from krb_nepali_patro.themes import available_themes, load_theme
from krb_nepali_patro.ui.model import build_month_grid, move_day, move_month


def test_locale_parity_and_nepali_first_fallback():
    validate_locale_parity()
    assert available_locales() == ("ne", "en")
    assert load_locale("ne")["today"] == "आज"
    assert load_locale("ne-NP")["today"] == "आज"
    assert load_locale("fr")["today"] == "आज"
    assert load_locale("en")["today"] == "Today"
    assert translate("app_name", "en") == "KRB NEPALI-PATRO"


def test_theme_files_are_valid_and_distinct():
    assert available_themes() == ("light", "dark")
    light = load_theme("light")
    dark = load_theme("dark")
    assert light.mode == "light"
    assert dark.mode == "dark"
    assert light.background != dark.background


def test_calendar_grid_is_monday_first_and_six_weeks():
    data = CalendarData.bundled()
    grid = build_month_grid(2083, 1, data=data)
    assert len(grid) == 6
    assert all(len(week) == 7 for week in grid)
    first = next(cell for week in grid for cell in week if cell is not None)
    assert first.bs_date == NepaliDate(2083, 1, 1)
    assert first.ad_date.weekday() == 1


def test_calendar_grid_marks_today_selected_saturday_and_holiday():
    data = CalendarData.bundled()
    holidays = HolidayCalendar.bundled(2083)
    selected = NepaliDate(2083, 1, 1)
    grid = build_month_grid(
        2083, 1, data=data, holiday_calendar=holidays,
        today=selected, selected=selected,
    )
    cells = [cell for week in grid for cell in week if cell is not None]
    first = cells[0]
    assert first.is_today and first.is_selected
    assert not first.is_saturday
    assert first.holidays


def test_keyboard_navigation_moves_by_day_and_month():
    data = CalendarData.bundled()
    value = NepaliDate(2083, 1, 1)
    assert move_day(value, 1, data) == NepaliDate(2083, 1, 2)
    assert move_month(value, 1, data) == NepaliDate(2083, 2, 1)
