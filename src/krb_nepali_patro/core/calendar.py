# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Data-driven Bikram Sambat / Gregorian conversion engine."""
import json
from bisect import bisect_right
from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
from functools import lru_cache
from importlib.resources import files
from itertools import pairwise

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

    def __post_init__(self):
        if type(self.year) is not int or self.year < 1:
            raise ValueError("BS year must be a positive integer.")
        if not isinstance(self.month_lengths, (tuple, list)) or len(self.month_lengths) != 12:
            raise ValueError("A BS year must contain exactly 12 month lengths.")
        if any(type(length) is not int or not 29 <= length <= 32 for length in self.month_lengths):
            raise ValueError("Each BS month must contain 29 to 32 days.")
        object.__setattr__(self, "month_lengths", tuple(self.month_lengths))
        if not isinstance(self.source, str) or not self.source.strip():
            raise ValueError("Every year record requires source provenance.")
        if not isinstance(self.notes, str) or not self.notes.strip():
            raise ValueError("Every year record requires notes.")
        if not isinstance(self.verified, bool):
            raise TypeError("verified must be a boolean.")
        if isinstance(self.ad_start, datetime) or not isinstance(self.ad_start, date):
            raise TypeError("ad_start must be a datetime.date value, not datetime.datetime.")

    @property
    def days(self):
        return sum(self.month_lengths)

    @property
    def ad_end(self):
        return self.ad_start + timedelta(days=self.days - 1)


class CalendarData:
    def __init__(self, records):
        all_records = list(records)
        years = [record.year for record in all_records]
        if len(years) != len(set(years)):
            raise ValueError("Calendar data contains duplicate BS years.")
        self.records = {r.year: r for r in all_records if r.verified}
        self._starts = sorted(
            ((r.ad_start, r) for r in self.records.values()),
            key=lambda item: item[0],
        )
        self._start_dates = tuple(start for start, _ in self._starts)
        for (_, previous), (current_start, current) in pairwise(self._starts):
            if current_start <= previous.ad_end:
                raise ValueError("Verified calendar year ranges overlap.")
            if current.year == previous.year + 1 and current_start != previous.ad_end + timedelta(days=1):
                raise ValueError("Adjacent BS years must be continuous in Gregorian dates.")

    @classmethod
    @lru_cache(maxsize=1)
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

    def coverage_label(self):
        years = sorted(self.records)
        if not years:
            return "no verified years"
        if years == list(range(years[0], years[-1] + 1)):
            return f"supported BS years: {years[0]}-{years[-1]}"
        return "supported BS years: " + ", ".join(str(year) for year in years)

    def ad_coverage_label(self):
        if not self._starts:
            return "no verified AD dates"
        return (
            f"supported AD dates: {self._starts[0][0].isoformat()} "
            f"to {self._starts[-1][1].ad_end.isoformat()}"
        )

    def year(self, year):
        if year not in self.records:
            raise CalendarRangeError(
                f"BS year {year} is outside verified calendar coverage ({self.coverage_label()})."
            )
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
        if isinstance(ad, datetime):
            raise TypeError("ad_to_bs expects datetime.date, not datetime.datetime.")
        if not isinstance(ad, date):
            raise TypeError("ad_to_bs expects a datetime.date value.")
        index = bisect_right(self._start_dates, ad) - 1
        if index >= 0:
            start, rec = self._starts[index]
            if ad <= rec.ad_end:
                offset = (ad - start).days
                for month, length in enumerate(rec.month_lengths, 1):
                    if offset < length:
                        return NepaliDate(rec.year, month, offset + 1)
                    offset -= length
        raise CalendarRangeError(
            f"AD date {ad.isoformat()} is outside verified calendar coverage "
            f"({self.ad_coverage_label()})."
        )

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
