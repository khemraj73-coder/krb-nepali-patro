# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Crash-safe local events and reminders backed by SQLite."""
from __future__ import annotations

import json
import os
import sqlite3
from contextlib import contextmanager
from dataclasses import asdict, dataclass
from datetime import datetime, time, timedelta
from pathlib import Path
from typing import Literal

from .calendar import CalendarData, NEPAL_TZ, NepaliDate

Recurrence = Literal["none", "yearly_bs"]


@dataclass(frozen=True, slots=True)
class CalendarEvent:
    id: int | None
    title: str
    date_bs: NepaliDate
    time_local: str = "09:00"
    notes: str = ""
    recurrence: Recurrence = "none"
    reminder_minutes: int = 0

    def __post_init__(self):
        if not self.title.strip():
            raise ValueError("Event title cannot be empty.")
        if self.recurrence not in ("none", "yearly_bs"):
            raise ValueError("recurrence must be none or yearly_bs.")
        try:
            parsed_time = time.fromisoformat(self.time_local)
        except ValueError as exc:
            raise ValueError("time_local must use HH:MM or HH:MM:SS.") from exc
        if parsed_time.tzinfo is not None:
            raise ValueError("time_local must be a Nepal local wall-clock time without offset.")
        if type(self.reminder_minutes) is not int or not 0 <= self.reminder_minutes <= 10080:
            raise ValueError("reminder_minutes must be between 0 and 10080.")


class EventStore:
    """SQLite event store; WAL and transactions protect against partial writes."""

    def __init__(self, path: str | Path, data: CalendarData | None = None):
        self.path = Path(path)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.data = data or CalendarData.bundled()
        try:
            self._initialize()
        except sqlite3.DatabaseError:
            self._preserve_corrupt_database()
            self._initialize()

    def _initialize(self) -> None:
        with self._connect() as db:
            check = db.execute("PRAGMA quick_check").fetchone()[0]
            if check != "ok":
                raise sqlite3.DatabaseError(f"SQLite integrity check failed: {check}")
            db.execute("PRAGMA journal_mode=WAL")
            db.execute("PRAGMA synchronous=FULL")
            db.execute("""CREATE TABLE IF NOT EXISTS events (
                id INTEGER PRIMARY KEY,
                title TEXT NOT NULL,
                year INTEGER NOT NULL, month INTEGER NOT NULL, day INTEGER NOT NULL,
                time_local TEXT NOT NULL, notes TEXT NOT NULL,
                recurrence TEXT NOT NULL, reminder_minutes INTEGER NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )""")

    def _preserve_corrupt_database(self) -> None:
        if self.path.exists():
            backup = self.path.with_suffix(self.path.suffix + ".corrupt")
            index = 1
            while backup.exists():
                backup = self.path.with_suffix(self.path.suffix + f".corrupt.{index}")
                index += 1
            os.replace(self.path, backup)
        for suffix in ("-wal", "-shm"):
            sidecar = Path(str(self.path) + suffix)
            if sidecar.exists():
                sidecar.unlink()

    @contextmanager
    def _connect(self):
        db = sqlite3.connect(self.path, timeout=15)
        try:
            db.row_factory = sqlite3.Row
            db.execute("PRAGMA foreign_keys=ON")
            with db:
                yield db
        finally:
            db.close()

    def add(self, event: CalendarEvent) -> CalendarEvent:
        self.data.bs_to_ad(event.date_bs)
        with self._connect() as db:
            cursor = db.execute(
                """INSERT INTO events(title,year,month,day,time_local,notes,recurrence,reminder_minutes)
                VALUES(?,?,?,?,?,?,?,?)""",
                (event.title.strip(), event.date_bs.year, event.date_bs.month, event.date_bs.day,
                 event.time_local, event.notes, event.recurrence, event.reminder_minutes),
            )
            return CalendarEvent(cursor.lastrowid, event.title.strip(), event.date_bs,
                                 event.time_local, event.notes, event.recurrence,
                                 event.reminder_minutes)

    def update(self, event: CalendarEvent) -> CalendarEvent:
        if event.id is None:
            raise ValueError("Updating an event requires its ID.")
        self.data.bs_to_ad(event.date_bs)
        with self._connect() as db:
            result = db.execute(
                """UPDATE events SET title=?,year=?,month=?,day=?,time_local=?,notes=?,
                recurrence=?,reminder_minutes=? WHERE id=?""",
                (event.title.strip(), event.date_bs.year, event.date_bs.month,
                 event.date_bs.day, event.time_local, event.notes, event.recurrence,
                 event.reminder_minutes, event.id),
            )
            if result.rowcount != 1:
                raise KeyError(event.id)
        return event

    def delete(self, event_id: int) -> None:
        with self._connect() as db:
            db.execute("DELETE FROM events WHERE id=?", (event_id,))

    def all(self) -> list[CalendarEvent]:
        with self._connect() as db:
            rows = db.execute("SELECT * FROM events ORDER BY year,month,day,time_local,id").fetchall()
        return [self._from_row(row) for row in rows]

    def for_date(self, value: NepaliDate) -> list[CalendarEvent]:
        self.data.bs_to_ad(value)
        matches = []
        for event in self.all():
            occurrence = event.date_bs
            if event.recurrence == "yearly_bs" and value.year >= occurrence.year:
                try:
                    occurrence = NepaliDate(value.year, occurrence.month, occurrence.day)
                    self.data.bs_to_ad(occurrence)
                except ValueError:
                    continue
            if occurrence == value:
                matches.append(event)
        return matches

    def due(self, now: datetime | None = None) -> list[tuple[CalendarEvent, datetime]]:
        """Return reminders due in the previous 60 seconds; caller controls notification."""
        current = now or datetime.now(NEPAL_TZ)
        if current.tzinfo is None:
            raise ValueError("now must be timezone-aware.")
        current = current.astimezone(NEPAL_TZ)
        due_items = []
        for event in self.all():
            occurrence = event.date_bs
            if event.recurrence == "yearly_bs" and current.date() >= self.data.bs_to_ad(event.date_bs):
                bs_now = self.data.ad_to_bs(current.date())
                try:
                    occurrence = NepaliDate(bs_now.year, event.date_bs.month, event.date_bs.day)
                    self.data.bs_to_ad(occurrence)
                except ValueError:
                    continue
            ad = self.data.bs_to_ad(occurrence)
            event_at = datetime.combine(ad, time.fromisoformat(event.time_local), NEPAL_TZ)
            notify_at = event_at - timedelta(minutes=event.reminder_minutes)
            if notify_at <= current < notify_at + timedelta(seconds=60):
                due_items.append((event, event_at))
        return due_items

    @staticmethod
    def _from_row(row: sqlite3.Row) -> CalendarEvent:
        return CalendarEvent(row["id"], row["title"],
            NepaliDate(row["year"], row["month"], row["day"]), row["time_local"],
            row["notes"], row["recurrence"], row["reminder_minutes"])

    def export_json(self) -> str:
        return json.dumps([{
            **asdict(event),
            "date_bs": event.date_bs.isoformat(),
        } for event in self.all()], ensure_ascii=False, indent=2)
