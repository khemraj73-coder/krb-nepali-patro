# Decisions

## 2026-12-28 — Installable apps for Windows, macOS, Android and iOS
The maintainer asked for real installable apps on every platform. This partly reverses the 2026-12-12 distribution simplification, without restoring tray, Windows COM startup, Inno Setup or any removed data.
- iPhone/iPad: a native Capacitor (MIT) iOS app is built in CI as an unsigned IPA. It installs on a real device only after signing: side-load with the user's own Apple ID (for example Sideloadly or AltStore, re-signed every 7 days with a free account) or ship through TestFlight/App Store with an Apple Developer Program membership. The offline PWA is also deployed to GitHub Pages (`pages.yml`).
- Windows and macOS: CI-only PyInstaller builds of the existing CustomTkinter UI (`build-apps.yml`), zipped with the licence notices from `scripts/prepare_release_notices.py`. PyInstaller is not added to package extras. PyInstaller is GPL-2.0 with a bootloader exception that permits distributing bundled apps under the project's own licence; this is a maintainer note, not legal approval. Builds are unsigned, so Windows SmartScreen and macOS Gatekeeper will warn on first launch.
- Android: the PWA is wrapped with Capacitor (MIT) into a debug APK in CI for side-loading. A signed Play Store release needs a Google Play developer account and a release keystore kept in repository secrets.
- No new data, telemetry, accounts or network features are introduced.

## 2026-12-20 — Extend bundled coverage to BS 2080-2089
Extend the bundled calendar from the single BS 2083 row to BS 2080-2089 from the same pinned MIT NepDate dataset. Stop at 2089 because the original RajuPrasai/NepDate CalendarOffsets.cs table covers BS 2001-2089; later upstream JSON rows are extrapolations and are not bundled. Document that BS 2084-2089 are future-year upstream projections that may change, and make coverage errors name the supported BS and AD ranges.

## 2026-12-12 — Calendar data source
Use the BS 2083 month-length row from the pinned MIT-licensed NepDate dataset. Preserve its exact upstream NOTICE and source commit. Derive the Gregorian start date from the upstream epoch and preceding year rows. Do not bundle any dataset whose exact licence is unclear.

## 2026-12-12 — Remove ambiguous calendar content
Remove Government Gazette/embassy holiday transcriptions, tithi/festival records and the UI/CLI features that display them. The app now focuses on date conversion and personal events. Do not restore these datasets without an explicit licence covering the exact data and a complete attribution notice.

## 2026-12-12 — Historical CC0 notice
The old DATA_LICENSE revision remains in public Git history. Editing the current file does not erase or claim to revoke that notice. The old data files have been removed from the current source tree. The current calendar row is separately attributed under upstream MIT. Keep this historical caveat visible.

## 2026-12-12 — Distribution simplification
Remove optional tray, Windows COM startup, PyInstaller and Inno Setup integrations to avoid unnecessary licence and installer complexity. Distribute source/PWA; keep the core dependency-free. Desktop and export dependencies remain optional and inventoried.

## 2026-12-12 — Local event storage
Use SQLite WAL and synchronous FULL with parameterized statements, integrity checks, corruption preservation and connection closure. Store BS date components and Nepal local wall-clock time. BS yearly recurrence remains distinct from Gregorian recurrence.

## 2026-12-12 — PWA offline behavior
Keep the browser implementation plain JavaScript. Mirror canonical calendar JSON byte-for-byte. Service worker precaches the app shell and the single MIT-attributed calendar file. No backend, analytics or remote event sync.

## 2026-12-12 — Export semantics
Use RFC 5545 TZID Asia/Kathmandu. Fold content lines by UTF-8 octets. Do not encode variable-length BS annual recurrence as Gregorian RRULE; preserve it as an X-property.
