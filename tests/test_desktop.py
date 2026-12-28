# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
from krb_nepali_patro.core.calendar import CalendarData, NepaliDate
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
    selected = NepaliDate(2083, 1, 1)
    grid = build_month_grid(2083, 1, data=data, today=selected, selected=selected)
    assert len(grid) == 6
    assert all(len(week) == 7 for week in grid)
    first = next(cell for week in grid for cell in week if cell is not None)
    assert first.bs_date == selected
    assert first.ad_date.weekday() == 1
    assert first.is_today and first.is_selected
    assert not first.is_saturday
    assert not first.is_weekend
    assert not hasattr(first, "holidays")


def test_keyboard_navigation_moves_by_day_and_month():
    data = CalendarData.bundled()
    value = NepaliDate(2083, 1, 1)
    assert move_day(value, 1, data) == NepaliDate(2083, 1, 2)
    assert move_month(value, 1, data) == NepaliDate(2083, 2, 1)


def test_saturday_and_sunday_are_weekend_days():
    data = CalendarData.bundled()
    grid = build_month_grid(2083, 1, data=data)
    cells = [cell for week in grid for cell in week if cell is not None]
    for cell in cells:
        expected = cell.ad_date.weekday() in (5, 6)
        assert cell.is_weekend is expected
        assert cell.is_sunday is (cell.ad_date.weekday() == 6)
    assert any(cell.is_sunday for cell in cells) and any(cell.is_saturday for cell in cells)
