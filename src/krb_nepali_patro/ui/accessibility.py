# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Small, dependency-free accessibility semantics helpers."""
from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class AccessibleDay:
    label: str
    role: str = "button"
    selected: bool = False
    disabled: bool = False


def day_accessible_label(day: int, month_name: str, year: int, gregorian: str,
                         *, holiday: str = "", today: bool = False) -> AccessibleDay:
    parts = [f"{day} {month_name} {year}", f"Gregorian {gregorian}"]
    if today:
        parts.append("Today")
    if holiday:
        parts.append(f"Holiday: {holiday}")
    return AccessibleDay(", ".join(parts))
