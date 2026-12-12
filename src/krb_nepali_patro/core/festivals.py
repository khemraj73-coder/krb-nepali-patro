# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Festival registry that keeps unconfirmed tithi dates tentative."""
import json
from dataclasses import dataclass
from importlib.resources import files

from .calendar import NepaliDate


@dataclass(frozen=True, slots=True)
class Festival:
    id: str
    name_en: str
    name_ne: str
    date: NepaliDate | None
    status: str
    source: str
    notes: str


class FestivalCalendar:
    VALID_STATUSES = frozenset({"confirmed", "tentative"})

    def __init__(self, festivals, source, verified, notes):
        if not isinstance(source, str) or not source.strip():
            raise ValueError("Festival data requires source provenance.")
        if not isinstance(verified, bool) or not isinstance(notes, str) or not notes.strip():
            raise ValueError("Festival data requires verified status and notes.")
        ids = [festival.id for festival in festivals]
        if len(ids) != len(set(ids)):
            raise ValueError("Festival IDs must be unique.")
        self.festivals = tuple(festivals)
        self.source = source
        self.verified = verified
        self.notes = notes

    @classmethod
    def from_dict(cls, payload):
        if payload.get("schema_version") != 1:
            raise ValueError("Unsupported festival schema version.")
        festivals = []
        for row in payload["festivals"]:
            status = row["status"]
            if status not in cls.VALID_STATUSES:
                raise ValueError(f"Invalid festival status: {status}")
            date_value = _parse_bs(row.get("date_bs"))
            if status == "confirmed" and date_value is None:
                raise ValueError(f"{row['id']}: confirmed festival requires a date.")
            if status == "tentative" and date_value is None:
                raise ValueError(f"{row['id']}: tentative festival needs a candidate date.")
            festivals.append(
                Festival(
                    row["id"],
                    row["name_en"],
                    row["name_ne"],
                    date_value,
                    status,
                    row["source"],
                    row.get("notes", ""),
                )
            )
        return cls(festivals, payload["source"], payload["verified"], payload["notes"])

    @classmethod
    def bundled(cls):
        path = files("krb_nepali_patro").joinpath("data/festivals.json")
        return cls.from_dict(json.loads(path.read_text(encoding="utf-8")))

    def for_date(self, value, *, include_tentative=False):
        return [
            festival
            for festival in self.festivals
            if festival.date == value
            and (include_tentative or festival.status == "confirmed")
        ]


def _parse_bs(value):
    if value is None:
        return None
    try:
        year, month, day = (int(part) for part in value.split("-"))
    except (AttributeError, TypeError, ValueError) as exc:
        raise ValueError(f"Invalid BS date: {value!r}") from exc
    if year < 1 or not 1 <= month <= 12 or day < 1:
        raise ValueError(f"Invalid BS date: {value!r}")
    return NepaliDate(year, month, day)
