# KRB NEPALI-PATRO 0.2.0 — Simplified release candidate

## Current scope
- Local-first BS 2083 ↔ Gregorian date conversion using a pinned MIT-licensed NepDate data row.
- Original upstream MIT data notice preserved in the source distribution.
- Nepali and English calendar display.
- Local SQLite personal events, BS yearly recurrence and Nepal-time reminders.
- CSV and iCalendar export; optional HTML, PDF and PNG calendar export.
- Optional CustomTkinter desktop calendar and compact widget.
- Offline-capable plain-JavaScript PWA with local events and foreground reminders.
- No runtime dependencies in the core package.

## Removed to simplify rights and distribution
- Government Gazette/embassy holiday transcriptions.
- Tithi and festival records.
- Holiday/festival UI and CLI commands.
- Tray and Windows COM startup integrations.
- PyInstaller frozen builds and Inno Setup installer workflow.

## Limitations
- Only BS 2083 is bundled. Unsupported years raise a coverage error.
- No public holiday or religious observance dates are provided.
- PWA notifications are best-effort while the app is open.
- The calendar is informational and not a government-issued calendar.
- The historical CC0 statement remains visible in prior Git commits; see docs/DATA_RIGHTS.md.
