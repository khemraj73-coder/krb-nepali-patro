# Changelog

## Unreleased — Legal and distribution safeguards\n- Replaced the current blanket CC0 wording for calendar/holiday data with a conservative rights notice; the earlier CC0 statement remains in public Git history and its possible irrevocable effect is a legal-review blocker.\n- Clarified the MIT code licence boundary and documented Government of Nepal source rights, attribution, privacy and third-party review requirements.\n- Added automated packaging of legal/data provenance notices beside binaries and into the Windows installer.\n- Added CI checks for legal-notice completeness.\n\n## 0.2.0 — Release candidate
- Added local SQLite event storage, BS yearly recurrence metadata, Nepal-time reminders and corruption recovery.
- Added compact widget, optional system tray, Windows startup helper and local notifications.
- Added local atomic preferences, first-run welcome and settings dialog.
- Added ICS, CSV, HTML, optional PDF and PNG calendar exports.
- Added offline-capable plain-JavaScript PWA with manifest, service worker, converter, local events and foreground notifications.
- Added PyInstaller spec, Inno Setup installer, portable mode, Windows build script and cross-platform artifact workflow.
- Added PWA parity, JavaScript, release configuration, persistence, corruption and export tests.
- Added API, privacy, accessibility, contributor, good-first-issue, screenshot and v1.0 release documentation.
- CI run 49020530977 passed 53 tests on Python 3.12 and 3.15, optional PDF/PNG export checks, and Linux PyInstaller smoke build; a third-party license inventory was generated.

## 0.1.0 — Initial calendar foundation
- Added verified BS 2083 conversion engine, holidays, date tools and desktop calendar.
- Added Nepali-first localization and light/dark themes.
