# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Small JSON-backed localization engine with deterministic English fallback."""
from __future__ import annotations

import json
from importlib.resources import files

SUPPORTED_LOCALES = ("ne", "en")
DEFAULT_LOCALE = "ne"


class LocaleError(ValueError):
    """Raised when locale data is malformed or incomplete."""


def available_locales() -> tuple[str, ...]:
    return SUPPORTED_LOCALES


def load_locale(locale: str = DEFAULT_LOCALE) -> dict[str, str]:
    """Load a locale, falling back to Nepali for unknown or missing keys."""
    if not isinstance(locale, str):
        raise TypeError("locale must be a string")
    requested = locale.split("-", 1)[0].lower()
    if requested not in SUPPORTED_LOCALES:
        requested = DEFAULT_LOCALE
    base = _read_locale("ne")
    if requested == "ne":
        return base
    translated = _read_locale(requested)
    return {**base, **translated}


def translate(key: str, locale: str = DEFAULT_LOCALE, **values: object) -> str:
    messages = load_locale(locale)
    if key not in messages:
        raise KeyError(f"Unknown translation key: {key}")
    return messages[key].format(**values)


def locale_keys(locale: str) -> frozenset[str]:
    return frozenset(_read_locale(locale))


def validate_locale_parity() -> None:
    nepali = locale_keys("ne")
    english = locale_keys("en")
    if nepali != english:
        missing_en = sorted(nepali - english)
        missing_ne = sorted(english - nepali)
        raise LocaleError(
            f"Locale key mismatch; missing in en={missing_en}, missing in ne={missing_ne}"
        )
    for locale in SUPPORTED_LOCALES:
        messages = _read_locale(locale)
        if any(not isinstance(value, str) or not value.strip() for value in messages.values()):
            raise LocaleError(f"Locale {locale!r} contains an empty or non-string message")


def _read_locale(locale: str) -> dict[str, str]:
    if locale not in SUPPORTED_LOCALES:
        raise ValueError(f"Unsupported locale: {locale}")
    path = files("krb_nepali_patro").joinpath(f"locales/{locale}.json")
    payload = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(payload, dict) or any(
        not isinstance(key, str) or not isinstance(value, str)
        for key, value in payload.items()
    ):
        raise LocaleError(f"Invalid locale file: {locale}.json")
    return payload
