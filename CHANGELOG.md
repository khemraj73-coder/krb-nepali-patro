# Changelog

## Unreleased
- Redesigned the web app in a Soft UI (neumorphic) style: week/month toggle, large selected-date hero, sliding selection, event dots, event pill, settings with BS↔AD converter across BS 2080-2089, CSV/.ics export, reminders and Nepali/English switch.
- One UI on every platform: Electron desktop app (`desktop/`) for Windows and macOS, Capacitor Android APK and iOS IPA, all built by `build-apps.yml` on version tags and attached to the GitHub Release.
- Added `pages.yml` to publish the web app on GitHub Pages.
- Removed the stale `tray` command from `build_entry.py` (the tray module was removed in 0.3.0).
- Recorded the distribution decision in docs/DECISIONS.md and extended the release validator.

## 0.4.0 — 2026-12-20
- Extended bundled calendar coverage from BS 2083 only to BS 2080-2089 using the same pinned MIT-licensed NepDate dataset.
- Cross-checked all ten month-length rows against the original RajuPrasai/NepDate CalendarOffsets.cs table, which covers BS 2001-2089; deliberately did not bundle later upstream extrapolations.
- Documented BS 2084-2089 as future-year upstream projections that may change after official publication.
- Coverage errors now name the supported BS year range and AD date range.
- Added range-continuity, boundary, known-anchor and full round-trip tests; updated the data validator and PWA error messages.
- Updated provenance, format, legal, progress, architecture and README documentation.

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
