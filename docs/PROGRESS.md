# Project progress

## Phase checklist
- [ ] Phase 1 — Core library, verified data, validation, CLI (BLOCKED: approved month-length table and full independent cross-check not inspectable)
- [ ] Phase 2 — Holidays, festivals, formatting/date tools
- [ ] Phase 3 — Desktop foundation, themes, i18n
- [ ] Phase 4 — Widget, tray, events, reminders, tools
- [ ] Phase 5 — Export, settings, accessibility
- [ ] Phase 6 — Web PWA
- [ ] Phase 7 — Packaging/release
- [ ] Phase 8 — Hardening/compliance
- [ ] Phase 9 — Community/v1.0

## 2026-12-12 log
**Foundation:** Created repository governance, bilingual README, roadmap, architecture and phase prompts, issue/PR templates, CI/release scaffolding, Python package metadata, shared data schema placeholder, standard-library conversion engine, Nepal-time handling, CLI and synthetic test fixtures.

**Core hardening:** Added strict YearRecord validation, immutable month-length tuples, duplicate-year detection, overlap and adjacent-year continuity checks, explicit date-only conversion input, stronger JSON provenance checks, and regression tests for malformed/overlapping/non-contiguous records.

**Latest CI:** GitHub Actions run 49016785709 completed successfully on Python 3.12.16 and 3.15.2. All 13 tests passed on both versions; Ruff, licence checks, bundled-data validation and editable package installation passed on both versions. This validates the Phase 1 code foundation, not real calendar data or later GUI/PWA/build features.

**Data accuracy:** The official Ministry of Home Affairs 2083 Nepal Gazette (Khanda 75, Sankhya 67, Part 5; 2082/11/18) is now inspected. It lists Saturday dates for all twelve months and weekday/date anchors, allowing a mathematical reconstruction of candidate month lengths. The official Department of Passports notice independently repeats selected 2083 holiday dates/weekdays. The NPNS 2083 Panchanga page and publication/approval notice are also located, but the approved Panchanga month-length table remains unreadable through the available source interface. The Department of Information and Broadcasting confirms that the Government's official 2083 wall calendar and diary were produced/presented, but its calendar pages are not available in inspectable form. No production year row has been added and no date is represented as verified without full source inspection.

**Next blocker:** Inspect the official NPNS 2083 Panchanga or Government of Nepal 2083 wall calendar/diary and independently cross-check all twelve month lengths. Then add a verified year, official reference-date tests, complete day round trips and year-boundary continuity tests.

**Open decisions:** Human review remains required for “KRB NEPALI-PATRO” name clearance, CC0 suitability/database rights, and PyPI package-name availability before any public release.
