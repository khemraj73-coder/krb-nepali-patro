# Feature inventory

## Phase 1 — Core
- Data-driven BS↔AD conversion and verified coverage errors.
- Nepal local date and CLI.
- Verified 2083 data and full round-trip validation.

## Phase 2 — Holidays and date tools
- Official holiday records and scoped holiday queries.
- Pending announcements separated from dated holidays.
- Bilingual formatting, digit conversion, date arithmetic and BS age.

## Phase 3 — Desktop foundation
- Nepali-first calendar grid, BS/AD dates, day navigation.
- Themes, localization, optional CustomTkinter UI.

## Phase 4 — Complete
- Compact always-on-top widget and persisted position.
- Optional pystray controller and explicit Windows startup shortcut helper.
- SQLite WAL/FULL-synchronous local event store with CRUD, BS yearly recurrence and Nepal-time due reminders.
- Desktop/widget notifications through optional Plyer; CLI event/reminder commands.
- Local data paths, portable mode and corruption recovery.

## Phase 5 — Complete
- ICS with Asia/Kathmandu VTIMEZONE and UTF-8 line folding.
- CSV, HTML, optional PDF and PNG month exports.
- Atomic local settings, first-run welcome and saved language/theme preferences.
- Accessible web semantics, keyboard focus, calendar button labels and responsive layout.

## Phase 6 — Complete
- Plain JavaScript, no framework or backend.
- Manifest, service worker and app-shell/data precache.
- Offline calendar, date converter, localStorage events, BS yearly recurrence and user-granted foreground reminders.
- Byte-identical canonical JSON data mirrors verified in CI.

## Phase 7 — Packaging foundations
- PyInstaller spec, branded GUI entry point and package data collection.
- Inno Setup installer script, portable launcher and per-user data path.
- Linux PyInstaller smoke build passed in CI. Windows/macOS artifacts and clean Windows install/uninstall remain unverified.

## Phase 8 — Hardening foundations
- Static data, PWA parity, release configuration and JavaScript syntax validators.
- SQLite integrity/corruption recovery, settings recovery, ICS folding and persistence tests.
- 53 tests pass on Python 3.12 and 3.15; Ruff and all static validators pass.
- Platform, legal, dependency and screen-reader risks documented.

## Phase 9 — Community and release readiness
- Contributor guide, data verification procedure, API docs, release notes, good-first-issue list, screenshot guide and v1.0 checklist.
- Script supplied to create repository issue labels; it has not yet been run.
- Original screenshots, legal/platform approval and maintainer v1.0 approval remain open.
