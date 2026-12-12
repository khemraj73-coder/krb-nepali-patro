# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Validated, application-owned JSON colour themes."""
from __future__ import annotations

import json
from dataclasses import dataclass
from importlib.resources import files

THEME_NAMES = ("light", "dark")


@dataclass(frozen=True, slots=True)
class Theme:
    name: str
    mode: str
    background: str
    surface: str
    foreground: str
    muted: str
    accent: str
    accent_text: str
    border: str
    today: str
    saturday: str
    holiday: str


def available_themes() -> tuple[str, ...]:
    return THEME_NAMES


def load_theme(name: str = "light") -> Theme:
    if not isinstance(name, str):
        raise TypeError("theme name must be a string")
    normalized = name.lower()
    if normalized not in THEME_NAMES:
        raise ValueError(f"Unknown theme {name!r}; choose from {', '.join(THEME_NAMES)}")
    path = files("krb_nepali_patro").joinpath(f"themes/{normalized}.json")
    payload = json.loads(path.read_text(encoding="utf-8"))
    required = set(Theme.__dataclass_fields__)
    if set(payload) != required:
        raise ValueError(f"Theme {normalized!r} must define exactly: {sorted(required)}")
    if payload["mode"] not in {"light", "dark"}:
        raise ValueError("Theme mode must be 'light' or 'dark'")
    for key in required - {"name", "mode"}:
        value = payload[key]
        if not isinstance(value, str) or len(value) != 7 or not value.startswith("#"):
            raise ValueError(f"Theme colour {key!r} must be a #RRGGBB value")
        try:
            int(value[1:], 16)
        except ValueError as exc:
            raise ValueError(f"Theme colour {key!r} is not hexadecimal") from exc
    return Theme(**payload)
