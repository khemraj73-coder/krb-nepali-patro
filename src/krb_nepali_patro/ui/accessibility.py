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


def day_accessible_label(
    day: int, month_name: str, year: int, gregorian: str, *,
    today: bool = False, selected: bool = False,
) -> AccessibleDay:
    """Build a concise day label without implying bundled holiday data."""
    parts = [f"{day} {month_name} {year}", f"Gregorian {gregorian}"]
    if today:
        parts.append("Today")
    return AccessibleDay(", ".join(parts), selected=selected)
