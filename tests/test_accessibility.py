# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
from krb_nepali_patro.ui.accessibility import day_accessible_label


def test_accessible_day_label_exposes_calendar_context():
    item = day_accessible_label(1, "वैशाख", 2083, "2026-04-14",
                                holiday="नयाँ वर्ष", today=True)
    assert item.role == "button"
    assert "Today" in item.label and "Holiday: नयाँ वर्ष" in item.label
