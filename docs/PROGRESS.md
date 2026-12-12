# Project progress

## Phase checklist
- [x] Phase 1 — Core library and verified BS 2083 data
- [x] Phase 2 — Official holidays, festival status and date tools
- [x] Phase 3 — Desktop foundation, themes and localization
- [x] Phase 4 — Widget, tray, events and reminders
- [x] Phase 5 — Export, settings and accessibility baseline
- [x] Phase 6 — Offline PWA
- [ ] Phase 7 — PyInstaller, installer and portable packaging (Linux smoke passed; Windows/macOS artifact and clean-VM checks pending)
- [ ] Phase 8 — Hardening and compliance (automated gates passed; qualified legal review and manual testing pending)
- [ ] Phase 9 — Community and v1.0 readiness (documentation prepared; actual labels/screenshots and maintainer approval pending)

## Phase 1–3
Previously completed and CI-verified. Phase 1: run 49017172414, 15 tests on Python 3.12 and 3.15. Phase 2: run 49017959014, 37 tests on both versions. Phase 3: run 49018715066, 42 tests on both versions.

## Phase 4 — Complete
Added SQLite WAL/FULL event storage with CRUD, transaction handling, integrity check and corruption preservation/recovery; BS yearly recurrence metadata; Nepal-time reminder calculations; local user-data/portable paths; compact always-on-top widget with saved position; optional tray controller; explicit Windows startup shortcut helper; desktop/widget notifications via optional Plyer; and CLI event/reminder commands. Tests cover CRUD, reopen durability, invalid dates/timezones, recurrence, due reminders and corrupt-database recovery.

## Phase 5 — Complete
Added RFC 5545 iCalendar export with Asia/Kathmandu VTIMEZONE and UTF-8 octet folding, CSV/HTML exports, optional ReportLab PDF and Pillow PNG output, atomic JSON settings with corrupt-file preservation, first-run welcome, saved locale/theme and a settings dialog. Added web semantics, visible keyboard focus, calendar accessible labels and a documented accessibility baseline. BS recurrence is not misrepresented as Gregorian RRULE.

## Phase 6 — Complete
Added a plain-JavaScript PWA with web manifest, service worker, app-shell/data precache, BS month grid, converter, localStorage events, yearly BS recurrence, explicit browser notification permission and foreground reminder checks. Canonical calendar and holiday JSON are mirrored byte-for-byte under web/data and validated in CI.

## Phase 4–6 CI verification
GitHub Actions run 49020530977 passed on Python 3.12 and 3.15. All 53 core tests passed on both versions; Ruff, core dependency checks, calendar/holiday/festival validation, PWA parity, release configuration and JavaScript syntax checks passed. The optional export test also created and validated real PDF and PNG files in the extras-enabled packaging job. The subsequent documentation-only CI run 49020668730 also passed.

## Phase 7 — Packaging foundations implemented
Added PyInstaller spec, branded GUI entry point, Inno Setup installer script, portable launcher/data path, Windows build script and manually dispatched cross-platform build workflow. Linux PyInstaller smoke build passed in run 49020530977, producing a non-empty frozen executable; the same job generated a third-party license inventory. The release workflow remains manually dispatched for Windows/macOS builds and Windows installer creation. Windows/macOS artifact workflows and clean Windows install/upgrade/uninstall/portable tests have not yet been run. PyInstaller is not a cross-compiler; each OS must build on its own runner.

## Phase 8 — Automated hardening implemented
Added PWA data/manifest/service-worker validators, JavaScript syntax checks, release static checks, SQLite integrity and corruption recovery, atomic settings recovery, ICS escaping/folding tests, and optional dependency license inventory generation. Remaining risks: native GUI/notification tests, performance profiling beyond the current single-year dataset, exact dependency-license review, government-data rights assessment, product-name review, and qualified legal review.

## Legal safeguards — Project-side work completed; external review pending\nThe current blanket CC0 wording for calendar/holiday data was replaced with a conservative rights notice. However, an earlier CC0 dedication remains in public Git history and may continue to apply to rights the maintainer controlled; its scope and irrevocability require qualified legal assessment. The MIT code licence now states its intended scope; root DATA_LICENSE and docs/DATA_RIGHTS.md explicitly leave government-derived datasets uncleared rather than granting rights the project may not hold. Legal/compliance and third-party notices were expanded to reflect sections 3(2), 4 and 40 of Nepal's Copyright Act. Release packaging now collects licence, source, data-rights and privacy notices beside binaries and into the Windows installer; CI validates the notice bundle and publishes a review artifact. This is a documentation and packaging safeguard, not a qualified legal opinion. Government-data rights, exact resolved dependency/bootloader obligations and trademark clearance remain external release blockers.\n\n## Phase 9 — Documentation prepared
Added contribution/data-verification workflow, API docs, 0.2.0 release notes, good-first-issue ideas, screenshot capture guide, v1.0 checklist, privacy/accessibility docs and a script to create repository labels. Existing issue templates cover bug, wrong date, missing holiday and translation. The label script has not been run; no original screenshots are committed. Qualified legal review, clean OS install testing and explicit maintainer v1.0 approval remain outstanding.

## Data limitations
Only BS 2083 is verified. Other years intentionally raise coverage errors. Eid dates await official announcement; Siruwa Pawani remains undated because the inspected Gazette passage did not provide a date. Unverified tithi festivals remain omitted.

## Release gates
Do not publish v1.0 or distribute public binaries until: (1) CI green, (2) Windows/macOS build artifacts inspected, (3) clean Windows installer/portable tests, (4) manual desktop/PWA/screen-reader tests, (5) qualified review of government-data rights, exact dependency licences and PyInstaller bootloader, (6) product-name/trademark review, (7) issue labels and original screenshots committed, and (8) maintainer explicitly approves release. See [LEGAL_AND_COMPLIANCE.md](LEGAL_AND_COMPLIANCE.md) and [DATA_RIGHTS.md](DATA_RIGHTS.md).
