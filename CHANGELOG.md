# Changelog

## Unreleased
- Web app features (one UI for PWA, Electron and Capacitor): dark mode (Auto follows the system, or Light/Dark) with a dark neumorphic palette; accent colour (orange, blue, green); large-text setting; swipe (touch and mouse) and keyboard arrows to change month/week/year with a slide animation; year view (third toggle or tap the month label) with 12 mini months; optional AD day numbers under each BS day.
- Tools: days between two BS dates with working days (Saturdays excluded), age from a BS birth date to today in Nepal time, live dual clock (Nepal time and device time), date written in words in Nepali and English with copy buttons, and a shareable date image (canvas; Web Share with files or PNG download).
- Events: categories (Personal, Birthday, Work, Other) with coloured dots, edit existing events and change their date, search by title, upcoming list for the next 30 days including yearly events with a countdown, per-event "Add to Google Calendar" link (opened only on tap; no sync), share an event as a link (event encoded in the URL hash; opening it offers to add it).
- Data: JSON backup of events and settings; restore with validation and a merge/replace choice; .ics import (DTSTART/SUMMARY, UTC converted to Nepal time, events outside BS 2080-2089 skipped with a count); print/PDF of the current month or year view through a print stylesheet.
- Native reminders: when Capacitor LocalNotifications is present the app asks for permission and schedules up to 60 upcoming reminders, rescheduling on every change; the web Notification path is unchanged elsewhere. `build-apps.yml` installs `@capacitor/local-notifications@7`.
- First-run intro (three swipeable cards, skippable, shown once; can be replayed from settings). Accessibility: focus moves into dialogs and back, Tab stays inside open dialogs, the main view is inert behind dialogs, arrow keys move between days, day cells announce weekday, AD date, today and event count, and month changes are announced.
- App logo: original project artwork (Himalaya and sun) used as the PWA icon, favicon, apple-touch icon (PNG 192/512/180), Electron icon (`desktop/build/icon.png`) and Capacitor icon/splash (`assets/icon.png`, generated in CI by `@capacitor/assets@3`). Service worker cache bumped to v4 with the new icons precached.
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
