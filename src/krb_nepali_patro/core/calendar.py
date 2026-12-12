# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Data-driven Bikram Sambat / Gregorian conversion engine."""
import json
from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
from importlib.resources import files

MONTHS_EN = ("Baisakh", "Jestha", "Ashadh", "Shrawan", "Bhadra", "Ashwin", "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra")
MONTHS_NE = ("वैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज", "कार्तिक", "मंसिर", "पुस", "माघ", "फागुन", "चैत")
WEEKDAYS_EN = ("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")
WEEKDAYS_NE = ("सोमबार", "मङ्गलबार", "बुधबार", "बिहीबार", "शुक्रबार", "शनिबार", "आइतबार")
# Nepal has used UTC+05:45 year-round; fixed offset avoids OS tzdata dependencies.
NEPAL_TZ = timezone(timedelta(hours=5, minutes=45), name="NPT")
NE_DIGITS = str.maketrans("0123456789", "०१२३४५६७८९")
EN_DIGITS = str.maketrans("०१२३४५६७८९", "0123456789")


class CalendarRangeError(ValueError):
    """Date falls outside verified calendar coverage."""


@dataclass(frozen=True, slots=True)
class NepaliDate:
    year: int
    month: int
    day: int

    def isoformat(self):
        return f"{self.year:04d}-{self.month:02d}-{self.day:02d}"


@dataclass(frozen=True, slots=True)
class YearRecord:
    year: int
    month_lengths: tuple[int, ...]
    ad_start: date
    source: str
    verified: bool
    notes: str

    @property
    def days(self):
        return sum(self.month_lengths)

    @property
    def ad_end(self):
        return self.ad_start + timedelta(days=self.days - 1)


class CalendarData:
    def __init__(self, records):
        self.records = {r.year: r for r in records if r.verified}
        self._starts = sorted((r.ad_start, r) for r in self.records.values())

    @classmethod
    def bundled(cls):
        raw = json.loads(files("krb_nepali_patro").joinpath("data/bs_calendar.json").read_text(encoding="utf-8"))
        rows = [
            YearRecord(
                int(x["year"]),
                tuple(x["month_lengths"]),
                date.fromisoformat(x["ad_start"]),
                x["source"],
                bool(x["verified"]),
                x["notes"],
            )
            for x in raw["years"]
        ]
        return cls(rows)

    def year(self, year):
        if year not in self.records:
            raise CalendarRangeError(f"BS year {year} is outside verified calendar coverage.")
        return self.records[year]

    def bs_to_ad(self, bs):
        rec = self.year(bs.year)
        if not 1 <= bs.month <= 12:
            raise ValueError("BS month must be between 1 and 12.")
        length = rec.month_lengths[bs.month - 1]
        if not 1 <= bs.day <= length:
            raise ValueError(f"BS day must be between 1 and {length}.")
        return rec.ad_start + timedelta(days=sum(rec.month_lengths[: bs.month - 1]) + bs.day - 1)

    def ad_to_bs(self, ad):
        for start, rec in self._starts:
            if start <= ad <= rec.ad_end:
                offset = (ad - start).days
                for month, length in enumerate(rec.month_lengths, 1):
                    if offset < length:
                        return NepaliDate(rec.year, month, offset + 1)
                    offset -= length
        raise CalendarRangeError(f"AD date {ad.isoformat()} is outside verified calendar coverage.")

    def month_dates(self, year, month):
        rec = self.year(year)
        if not 1 <= month <= 12:
            raise ValueError("BS month must be between 1 and 12.")
        return [
            (NepaliDate(year, month, day), self.bs_to_ad(NepaliDate(year, month, day)))
            for day in range(1, rec.month_lengths[month - 1] + 1)
        ]


def bs_to_gregorian(year, month, day, data=None):
    return (data or CalendarData.bundled()).bs_to_ad(NepaliDate(year, month, day))


def gregorian_to_bs(value, data=None):
    return (data or CalendarData.bundled()).ad_to_bs(value)


def today_bs(data=None):
    """Return Nepal current date regardless of host timezone."""
    return gregorian_to_bs(datetime.now(NEPAL_TZ).date(), data)


def weekday(value, language="ne"):
    if language == "ne":
        return WEEKDAYS_NE[value.weekday()]
    if language == "en":
        return WEEKDAYS_EN[value.weekday()]
    raise ValueError("language must be ne or en")


def to_nepali_digits(value):
    return str(value).translate(NE_DIGITS)


def to_english_digits(value):
    return value.translate(EN_DIGITS)
