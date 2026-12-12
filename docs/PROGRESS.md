# Project progress

## Phase checklist
- [ ] Phase 1 — Core library, verified data, validation, CLI (BLOCKED: official month-length evidence is not inspectable in the available source)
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

**Core hardening:** Added strict YearRecord validation, immutable month-length tuples, duplicate-year detection, overlap and adjacent-year continuity checks, explicit date-only conversion input, stronger JSON provenance checks, and regression tests for malformed/overlapping/non-contiguous records. GitHub Actions is running against these latest commits; only completed runs are treated as validation evidence.

**Earlier CI baseline:** Run 49016386060 completed successfully on Python 3.12.16 and 3.15.2. All 6 then-existing tests passed on both versions; Ruff, licence checks, data validation and editable installation passed. This baseline predates the latest hardening commits.

**Data accuracy:** The official Nepal Panchanga Nirnayak Development Committee page for 2083 is now directly discoverable, along with its 2083 Panchanga publication notice and press release. The official site page exposes the Panchanga title and a download/image link, but the downloadable month-length table is not readable through the available source interface. The Ministry of Home Affairs 2083 gazette is authoritative for public holidays but does not by itself establish all twelve month lengths. Secondary calendar sites are not accepted under project rules. No production year row has been added and no dates are guessed.

**Next blocker:** Obtain a readable official NPNS Panchanga/calendar table or a government-approved month-length table and complete the required independent official cross-check. Then add a verified year, reference-date tests, complete day round trips and year-boundary continuity tests.

**Open decisions:** Human review remains required for “KRB NEPALI-PATRO” name clearance, CC0 suitability/database rights, and PyPI package-name availability before any public release.
