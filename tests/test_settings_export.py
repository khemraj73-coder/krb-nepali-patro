# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
import json
from krb_nepali_patro.core.events import CalendarEvent
from krb_nepali_patro.core.export import export_csv, export_ics, export_month_html
from krb_nepali_patro.core.calendar import NepaliDate
from krb_nepali_patro.core.settings import SettingsStore


def test_settings_defaults_and_atomic_save(tmp_path):
    store = SettingsStore(tmp_path / "settings.json")
    assert store.load()["locale"] == "ne"
    store.save({"locale": "en", "update_checks_enabled": True})
    assert store.load()["locale"] == "en"
    assert store.load()["update_checks_enabled"] is True
    store.save({"widget": {"x": 200}})
    assert store.load()["widget"]["x"] == 200
    assert store.load()["widget"]["always_on_top"] is True


def test_corrupt_settings_are_preserved_and_defaults_restored(tmp_path):
    path = tmp_path / "settings.json"
    path.write_text("{broken", encoding="utf-8")
    store = SettingsStore(path)
    assert store.load()["locale"] == "ne"
    assert path.with_suffix(".json.corrupt").read_text(encoding="utf-8") == "{broken"


def test_ics_csv_and_month_exports_are_valid_text():
    event = CalendarEvent(4, "A, B; C", NepaliDate(2083, 1, 1), notes="Line one\nLine two",
                          recurrence="yearly_bs")
    ics = export_ics([event])
    assert "BEGIN:VCALENDAR" in ics and "TZID=Asia/Kathmandu" in ics
    assert "SUMMARY:A\\, B\\; C" in ics
    assert "\\n" in ics
    assert "X-KRB-RECURRENCE:YEARLY-BS" in ics
    csv = export_csv([event])
    assert "Gregorian Date" in csv and "2026-04-14" in csv
    html = export_month_html(2083, 1)
    assert "<table>" in html and "2026-04-14" in html


def test_ics_folds_long_utf8_lines():
    event = CalendarEvent(9, "नेपाली पात्रो " * 20, NepaliDate(2083, 1, 1))
    ics = export_ics([event])
    for line in ics.split("\r\n"):
        assert len(line.encode("utf-8")) <= 75
