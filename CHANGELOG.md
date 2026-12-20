# Changelog

## 0.3.0 — 2026-12-20
- Replaced the government-derived BS 2083 month-length row with the equivalent row from a pinned MIT-licensed NepDate dataset.
- Added the original upstream MIT data notice and source lineage to the package and release notices.
- Removed Government Gazette/embassy holiday transcriptions, tithi/festival datasets and the associated UI/CLI features.
- Removed the optional tray, Windows COM startup, PyInstaller and Inno Setup build chain to reduce dependency and distribution complexity.
- Kept the core runtime dependency-free and desktop/export extras optional.
- Exposed selected PWA calendar day state with `aria-pressed` and built day labels from DOM text nodes.
- Updated PWA, docs, tests and validators to enforce the reduced scope.
- Preserved an explicit note that the earlier CC0 notice remains in public Git history; current file edits do not erase it.

## 0.2.0 — Previous release-candidate work
- Added local SQLite events, BS yearly recurrence metadata, Nepal-time reminders and corruption recovery.
- Added compact always-on-top widget, optional local settings and first-run experience.
- Added CSV, RFC 5545 iCalendar, HTML, optional PDF and PNG exports.
- Added offline-capable plain-JavaScript PWA with manifest, service worker, converter, local events and foreground notifications.
- Added calendar data parity, JavaScript, persistence, corruption and export tests.
- CI run 49020530977 passed 53 tests on Python 3.12 and 3.15, optional PDF/PNG export checks, and Linux packaging smoke checks before the later distribution simplification.

## 0.1.0 — Initial calendar foundation
- Added BS 2083 conversion engine, date tools and desktop calendar.
- Added Nepali-first localization and light/dark themes.
