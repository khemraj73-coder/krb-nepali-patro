# Python API

Requires Python 3.12+. Core calendar and event modules use only the standard library.

## Calendar conversion
```python
from datetime import date
from krb_nepali_patro.core.calendar import CalendarData, NepaliDate

calendar = CalendarData.bundled()
gregorian = calendar.bs_to_ad(NepaliDate(2083, 1, 1))
nepali = calendar.ad_to_bs(date(2026, 4, 14))
```

## Local events
```python
from pathlib import Path
from krb_nepali_patro.core.events import CalendarEvent, EventStore
from krb_nepali_patro.core.calendar import NepaliDate

store = EventStore(Path.home() / ".local/share/KRB-Nepali-Patro/events.sqlite3")
event = store.add(CalendarEvent(None, "Family day", NepaliDate(2083, 1, 1),
                                time_local="09:00", recurrence="yearly_bs",
                                reminder_minutes=30))
```

## Exports
```python
from krb_nepali_patro.core.export import export_ics, export_csv
ics_text = export_ics(store.all())
csv_text = export_csv(store.all())
```

BS recurrence is retained as an application-specific iCalendar property. It is not incorrectly represented as a Gregorian yearly RRULE because BS month lengths vary; the export contains the original event occurrence only.

## Settings
`SettingsStore(path)` provides atomic JSON persistence. Defaults are Nepali locale, light theme, no telemetry, and update checks disabled.

## Coverage
BS 2080-2089 are bundled and convertible. Unsupported years raise `CalendarRangeError` with the supported BS year and AD date ranges; callers must not silently extrapolate. BS 2084-2089 are upstream projections for future years and should be checked for important dates.
