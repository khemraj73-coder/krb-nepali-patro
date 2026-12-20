# Decisions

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
