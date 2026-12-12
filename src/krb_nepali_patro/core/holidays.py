# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Load and query sourced annual holiday records."""
import json
from dataclasses import dataclass
from importlib.resources import files

from .calendar import CalendarData, NepaliDate


@dataclass(frozen=True, slots=True)
class Holiday:
    id: str
    name_en: str
    name_ne: str
    start: NepaliDate | None
    end: NepaliDate | None
    scope: str
    status: str
    audience: tuple[str, ...]
    regions: tuple[str, ...]
    notes: str

    @property
    def is_dated(self):
        return self.start is not None and self.end is not None


class HolidayCalendar:
    """Annual holiday collection with explicit scope and announcement state."""

    VALID_SCOPES = frozenset({"national", "regional", "community", "restricted"})
    VALID_STATUSES = frozenset({"confirmed", "awaiting_announcement", "awaiting_date"})

    def __init__(self, year, holidays, source, verified, notes):
        if type(year) is not int or year < 1:
            raise ValueError("Holiday year must be a positive integer.")
        if not isinstance(source, dict) or not source.get("title") or not source.get("url"):
            raise ValueError("Holiday data requires a titled source and URL.")
        if not isinstance(verified, bool) or not notes.strip():
            raise ValueError("Holiday data requires verified status and notes.")
        ids = [holiday.id for holiday in holidays]
        if len(ids) != len(set(ids)):
            raise ValueError("Holiday IDs must be unique.")
        self.year = year
        self.holidays = tuple(holidays)
        self.source = source
        self.verified = verified
        self.notes = notes

    @classmethod
    def from_dict(cls, payload):
        if payload.get("schema_version") != 1:
            raise ValueError("Unsupported holiday schema version.")
        year = payload["year"]
        calendar_data = CalendarData.bundled()
        calendar_data.year(year)
        holidays = []
        for row in payload["holidays"]:
            scope = row["scope"]
            status = row["status"]
            if scope not in cls.VALID_SCOPES:
                raise ValueError(f"Invalid holiday scope: {scope}")
            if status not in cls.VALID_STATUSES:
                raise ValueError(f"Invalid holiday status: {status}")
            start = _parse_bs(row.get("start_bs"))
            end = _parse_bs(row.get("end_bs"))
            if (start is None) != (end is None):
                raise ValueError(f"{row['id']}: start and end must both be set or both be null.")
            if start and (start.year != year or end.year != year):
                raise ValueError(f"{row['id']}: holiday dates must belong to dataset year {year}.")
            if start and _bs_key(end) < _bs_key(start):
                raise ValueError(f"{row['id']}: holiday end precedes start.")
            if start:
                calendar_data.bs_to_ad(start)
                calendar_data.bs_to_ad(end)
            if status == "confirmed" and start is None:
                raise ValueError(f"{row['id']}: confirmed holidays must have dates.")
            if status != "confirmed" and start is not None:
                raise ValueError(f"{row['id']}: unconfirmed holidays must not publish a fixed date.")
            holidays.append(
                Holiday(
                    row["id"],
                    row["name_en"],
                    row["name_ne"],
                    start,
                    end,
                    scope,
                    status,
                    tuple(row.get("audience", [])),
                    tuple(row.get("regions", [])),
                    row.get("notes", ""),
                )
            )
        return cls(
            year,
            holidays,
            payload["source"],
            payload["verified"],
            payload["notes"],
        )

    @classmethod
    def bundled(cls, year):
        path = files("krb_nepali_patro").joinpath(f"data/holidays/{year}.json")
        payload = json.loads(path.read_text(encoding="utf-8"))
        return cls.from_dict(payload)

    def for_date(self, value, *, scopes=None):
        if value.year != self.year:
            return []
        CalendarData.bundled().bs_to_ad(value)
        allowed = set(scopes) if scopes is not None else self.VALID_SCOPES
        matches = []
        for holiday in self.holidays:
            if holiday.scope not in allowed:
                continue
            if not holiday.is_dated:
                continue
            if _bs_key(holiday.start) <= _bs_key(value) <= _bs_key(holiday.end):
                matches.append(holiday)
        return matches

    def for_month(self, year, month, *, scopes=None):
        if year != self.year:
            return []
        if not 1 <= month <= 12:
            raise ValueError("BS month must be between 1 and 12.")
        CalendarData.bundled().year(year)
        allowed = set(scopes) if scopes is not None else self.VALID_SCOPES
        matches = []
        for holiday in self.holidays:
            if holiday.scope not in allowed:
                continue
            if not holiday.is_dated:
                continue
            if holiday.start.month <= month <= holiday.end.month:
                matches.append(holiday)
        return matches

    def pending(self, *, scopes=None):
        """Return holidays whose date is awaiting an official announcement."""
        allowed = set(scopes) if scopes is not None else self.VALID_SCOPES
        return [
            holiday
            for holiday in self.holidays
            if holiday.scope in allowed and not holiday.is_dated
        ]


def _parse_bs(value):
    if value is None:
        return None
    try:
        year, month, day = (int(part) for part in value.split("-"))
    except (AttributeError, TypeError, ValueError) as exc:
        raise ValueError(f"Invalid BS date: {value!r}") from exc
    return NepaliDate(year, month, day)


def _bs_key(value):
    return value.year * 10000 + value.month * 100 + value.day


def load_holidays(year):
    return HolidayCalendar.bundled(year)
