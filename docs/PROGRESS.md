# Project progress

## Phase checklist
- [x] Phase 1 — Core library, verified 2083 data, validation, CLI foundation
- [ ] Phase 2 — Holidays, festivals, formatting/date tools
- [ ] Phase 3 — Desktop foundation, themes, i18n
- [ ] Phase 4 — Widget, tray, events, reminders, tools
- [ ] Phase 5 — Export, settings, accessibility
- [ ] Phase 6 — Web PWA
- [ ] Phase 7 — Packaging/release
- [ ] Phase 8 — Hardening/compliance
- [ ] Phase 9 — Community/v1.0

## 2026-12-12 log
**Foundation:** Created repository governance, bilingual README, roadmap, architecture and phase prompts, issue/PR templates, CI/release scaffolding, Python package metadata, shared data schema, standard-library conversion engine, Nepal-time handling, CLI and synthetic test fixtures.

**Core hardening:** Added strict YearRecord validation, immutable month-length tuples, duplicate-year detection, overlap and adjacent-year continuity checks, explicit date-only conversion input, stronger bundled-data provenance checks, and regression tests for malformed/overlapping/non-contiguous records.

**Official calendar data:** Added the first verified production year, BS 2083. Month lengths are reconstructed from the Ministry of Home Affairs' official Nepal Gazette (Khanda 75, Sankhya 67, Part 5, 2082/11/18): its complete Saturday-date table identifies each month start weekday, and the 29–32-day constraint uniquely yields the first eleven month lengths. The official Embassy of Nepal, Pretoria 2083 holiday notice independently states the year period 14 April 2026–13 April 2027 (365 days) and supplies dated anchors; this determines Chaitra's 30 days and cross-checks the sequence. The 2083 record contains 12 month lengths summing to 365 days. Added reference-date tests and full 365-day BS↔AD round trips.

**Latest completed CI before official data:** Run 49016785709 passed on Python 3.12.16 and 3.15.2 with 13 tests, Ruff, licence checks, data validation and editable package installation. A new CI run is triggered by the official data and regression-test commits; do not report it as passed until completed.

**Phase 1 status:** Implementation and first official year data are complete pending the new CI result and final review of the CLI/quick-start documentation. Later phases have not been started.

**Open decisions:** Human review remains required for “KRB NEPALI-PATRO” name clearance, CC0 suitability/database rights, and PyPI package-name availability before any public release.
