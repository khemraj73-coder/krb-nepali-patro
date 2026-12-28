# Current feature inventory

## Calendar
- BS 2080-2089 ↔ Gregorian conversion using the MIT-attributed upstream calendar rows.
- Nepali and English month names and date formatting.
- Strict coverage errors for unsupported years; no extrapolation.

## Personal productivity
- Local SQLite personal events, CRUD and BS yearly recurrence.
- Nepal-time reminder calculations and optional desktop notifications.
- CSV, iCalendar, HTML, optional PDF and PNG exports.
- Local settings, themes and language preferences.

## Desktop and web
- Optional CustomTkinter desktop calendar and compact widget.
- Plain JavaScript Soft UI web app, installable as a PWA and packaged for Windows, macOS, Android and iOS.
- Browser-local events and foreground reminders after explicit notification permission.

## Deliberately excluded
- No public holiday, tithi or festival dataset.
- No government document transcription or commercial calendar data.
- No scraped content, third-party artwork or bundled third-party fonts.
- No tray or Windows COM startup integration. Installable apps (Electron, Capacitor) are built only in CI from the web app (see DECISIONS 2026-12-28).
- No accounts, telemetry, advertising or remote event sync.

## Licence model
- Original project code: MIT.
- Bundled calendar row: upstream MIT with original notice in src/krb_nepali_patro/data/NOTICE.
- Core runtime dependencies: none.
- Optional dependencies: desktop (MIT/BSD family) and export (BSD/MIT family); see THIRD_PARTY_NOTICES.md and the CI-generated inventory.
