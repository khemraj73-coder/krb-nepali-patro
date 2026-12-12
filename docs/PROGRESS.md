# Project progress

## Phase checklist
- [x] Phase 1 — Core library and verified BS 2083 data
- [x] Phase 2 — Official holidays, festivals status and date tools
- [x] Phase 3 — Desktop foundation, themes and localization
- [ ] Phase 4 — Widget, tray, events and reminders (implementation added; CI pending)
- [ ] Phase 5 — Export, settings and accessibility (implementation added; CI pending)
- [ ] Phase 6 — Offline PWA (implementation added; CI pending)
- [ ] Phase 7 — PyInstaller, installer and portable packaging (build workflow added; artifact verification pending)
- [ ] Phase 8 — Hardening and compliance (automated checks added; manual/legal review pending)
- [ ] Phase 9 — Community and v1.0 readiness (documentation added; maintainer approval pending)

## Phase 1–3
Previously completed and CI-verified. Phase 1: run 49017172414, 15 tests on Python 3.12 and 3.15. Phase 2: run 49017959014, 37 tests on both versions. Phase 3: run 49018715066, 42 tests on both versions. Ruff, data validation and editable install passed in those runs.

## Phase 4 — Implemented
Added SQLite WAL/FULL event store with CRUD and persistence, BS yearly recurrence metadata, Nepal-time reminder calculations, local user-data/portable paths, compact always-on-top widget with position persistence, optional tray controller, explicit Windows startup shortcut helper, desktop/widget notifications via optional Plyer, and CLI event/reminder commands. Tests cover CRUD, reopening, invalid dates, recurrence and due reminders.

## Phase 5 — Implemented
Added RFC 5545 iCalendar export with Asia/Kathmandu VTIMEZONE and UTF-8 folding, CSV and HTML exports, optional ReportLab PDF and Pillow PNG output, atomic JSON settings, first-run welcome, saved locale/theme and a settings dialog. Added web semantic labels/focus states and an accessibility baseline document. BS recurrence is not misrepresented as Gregorian RRULE.

## Phase 6 — Implemented
Added a plain-JavaScript PWA with manifest, service worker, app-shell/data precache, BS month grid, converter, localStorage events, explicit browser notification permission and foreground reminder checks. Canonical calendar and holiday JSON are mirrored under web/data and validated byte-for-byte.

## Phase 7 — Implemented foundations
Added PyInstaller spec, branded GUI entry point, Inno Setup installer, portable launcher/data path and manual cross-platform GitHub Actions build workflow. The workflow has not yet been run; no executable/installer artifact has been inspected. PyInstaller is not a cross-compiler; each OS has a separate build runner.

## Phase 8 — Implemented automated hardening
Added PWA parity, manifest/service-worker structure, JavaScript syntax and static release configuration checks, plus SQLite/settings/export tests. Remaining risks: native GUI and notification testing, database corruption/fault injection beyond reopen tests, performance profiling on larger year datasets, exact optional dependency license verification and qualified legal review.

## Phase 9 — Documentation completed
Added contribution/data-verification workflow, API documentation, release candidate notes, privacy/accessibility docs, and issue-label guidance. Existing issue templates cover bug, wrong date, missing holiday and translation. Original screenshots, actual issue labels, legal review, clean OS install testing and explicit maintainer v1.0 approval remain outstanding.

## Data limitations
Only BS 2083 is verified. Other years intentionally raise coverage errors. Eid dates await official announcement; Siruwa Pawani remains undated because the inspected Gazette passage did not provide a date. Unverified tithi festivals remain omitted.

## Release gates
Do not publish v1.0 until: (1) CI green, (2) Windows/macOS/Linux build artifacts inspected, (3) clean Windows installer/portable tests, (4) manual desktop/PWA/screen-reader tests, (5) legal review of name/data/dependencies/bootloader, (6) issue labels/screenshots and release notes reviewed, and (7) maintainer explicitly approves release.
