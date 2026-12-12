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

## Phase 4 — Widget, tray, events and reminders
- Compact always-on-top widget and persisted position.
- Optional pystray controller and explicit Windows startup shortcut helper.
- SQLite WAL/FULL-synchronous local event store with CRUD, BS yearly recurrence and Nepal-time due reminders.
- Desktop/widget reminder notifications through optional Plyer; CLI reminder inspection.
- Local data paths and portable mode.

## Phase 5 — Export, settings and accessibility
- ICS with Asia/Kathmandu VTIMEZONE and UTF-8 line folding.
- CSV, HTML, optional PDF and PNG month exports.
- Atomic local settings, first-run welcome and language/theme preferences.
- Accessible web semantics, keyboard focus, calendar button labels and responsive layout.

## Phase 6 — PWA
- Plain JavaScript, no framework or backend.
- Manifest, service worker and app-shell/data precache.
- Offline calendar, date converter, localStorage events and user-granted foreground reminders.
- Byte-identical canonical JSON data mirrors verified in CI.

## Phase 7 — Packaging foundations
- PyInstaller spec, branded GUI entry point and package data collection.
- Inno Setup installer script, portable launcher and per-user data path.
- Manual cross-platform artifact workflow; build artifacts are not yet independently inspected on clean machines.

## Phase 8 — Hardening foundations
- Static data, PWA parity, release configuration and JavaScript syntax validators.
- SQLite transaction/reopen tests, settings atomic-save tests, UTF-8 ICS folding tests.
- Residual platform, legal, dependency and screen-reader risks documented.

## Phase 9 — Community and release readiness
- Contributor guide, data verification procedure, API docs, release notes, issue templates and security/privacy docs.
- Maintainer/legal/platform approval gates remain open; no v1.0 release is published.
