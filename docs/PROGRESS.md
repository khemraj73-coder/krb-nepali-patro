# Project progress

## Phase checklist
- [ ] Phase 1 — Core library, verified data, validation, CLI (BLOCKED: primary month-length table unavailable)
- [ ] Phase 2 — Holidays, festivals, formatting/date tools
- [ ] Phase 3 — Desktop foundation, themes, i18n
- [ ] Phase 4 — Widget, tray, events, reminders, tools
- [ ] Phase 5 — Export, settings, accessibility
- [ ] Phase 6 — Web PWA
- [ ] Phase 7 — Packaging/release
- [ ] Phase 8 — Hardening/compliance
- [ ] Phase 9 — Community/v1.0

## 2026-12-12 log
**Done:** Confirmed the public repository exists and was empty. Created Step 0 governance, bilingual README, project/phase documentation, issue templates, CI/release scaffolding, Python package metadata, branding source, shared data schema placeholder, standard-library conversion engine, Nepal fixed-offset time handling, CLI, and synthetic test fixtures. Corrected the PyInstaller entry point, Ruff findings, and SPDX metadata warning.

**CI:** GitHub Actions run 49016386060 executed successfully through all test, lint, licence-check and data-validation steps on Python 3.12.16 and 3.15.2. All 6 tests passed on both versions. Both Python versions successfully installed the editable package. The final run's jobs passed; GitHub was still completing post-job cleanup when last checked. This confirms the current standard-library foundation on Python 3.15.2, not future GUI/build dependencies.

**Data accuracy:** Official Ministry of Home Affairs 2082/2083 holiday pages and the Nepal Panchanga Nirnayak Samiti official 2083 Panchanga publication page were located. The actual month-length table could not be inspected. No BS year is included in production data and no dates are guessed. Synthetic calendar data exists only inside tests. Phase 1 is BLOCKED and not complete.

**Next:** Obtain an inspectable official Panchanga/calendar month-length table and two independent primary/official cross-checks; then add a verified year, official reference-date tests, full day round trips and year-boundary continuity.

**Open questions:** Can the maintainer provide an official printed calendar/Panchanga scan or government-approved month-length table? Human review is still required for “KRB NEPALI-PATRO” name clearance and CC0 suitability.
