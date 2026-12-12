# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
from datetime import datetime
import pytest
from krb_nepali_patro.core.calendar import NEPAL_TZ, NepaliDate
from krb_nepali_patro.core.events import CalendarEvent, EventStore


def test_event_crud_and_reopen_is_durable(tmp_path):
    path = tmp_path / "nested" / "events.sqlite3"
    store = EventStore(path)
    created = store.add(CalendarEvent(None, "Birthday", NepaliDate(2083, 1, 4), recurrence="yearly_bs"))
    assert created.id is not None
    reopened = EventStore(path)
    assert reopened.all()[0].title == "Birthday"
    updated = reopened.update(CalendarEvent(created.id, "Family birthday", created.date_bs))
    assert updated.title == "Family birthday"
    reopened.delete(created.id)
    assert reopened.all() == []


def test_invalid_date_reminder_and_timezone_are_rejected(tmp_path):
    store = EventStore(tmp_path / "events.db")
    with pytest.raises(ValueError):
        store.add(CalendarEvent(None, "Bad", NepaliDate(2083, 1, 32)))
    with pytest.raises(ValueError):
        CalendarEvent(None, "Bad", NepaliDate(2083, 1, 1), reminder_minutes=99999)
    with pytest.raises(ValueError, match="without offset"):
        CalendarEvent(None, "Bad", NepaliDate(2083, 1, 1), "09:00+05:45")


def test_yearly_bs_recurrence_and_due_reminder(tmp_path):
    store = EventStore(tmp_path / "events.db")
    event = store.add(CalendarEvent(None, "Annual", NepaliDate(2083, 1, 1), "10:00",
                                    recurrence="yearly_bs", reminder_minutes=15))
    assert store.for_date(NepaliDate(2083, 1, 1))[0].id == event.id
    now = datetime(2026, 4, 14, 9, 45, tzinfo=NEPAL_TZ)
    assert store.due(now)[0][0].id == event.id


def test_naive_reminder_clock_is_rejected(tmp_path):
    store = EventStore(tmp_path / "events.db")
    store.add(CalendarEvent(None, "Annual", NepaliDate(2083, 1, 1)))
    with pytest.raises(ValueError):
        store.due(datetime(2026, 4, 14, 9, 0))


def test_corrupt_database_is_preserved_and_reinitialized(tmp_path):
    path = tmp_path / "events.sqlite3"
    path.write_bytes(b"this is not a sqlite database")
    store = EventStore(path)
    assert store.all() == []
    assert path.with_suffix(".sqlite3.corrupt").read_bytes() == b"this is not a sqlite database"
