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
**Done:** Confirmed the public repository exists and was empty. Created Step 0 governance, bilingual README, project/phase documentation, issue templates, CI/release scaffolding, Python package metadata, branding source, data schema placeholder, standard-library conversion engine interfaces, CLI, and synthetic test fixtures. Corrected the PyInstaller build entry point.

**Tests:** Not executed in an actual Python runtime in this session. CI is configured for Python 3.12 and 3.15; this is not evidence that Python 3.15 compatibility has passed. Core runtime dependency list is empty.

**Data accuracy:** Official MoHA 2082/2083 holiday pages and NPNS official 2083 Panchanga publication page were located. The actual month-length table could not be inspected. No BS year is included in production data and no dates are guessed. Synthetic calendar data exists only inside tests. Phase 1 is BLOCKED and not complete.

**Next:** Obtain an inspectable official Panchanga/calendar month-length table and two independent primary/official cross-checks; then add a year, reference-date tests, round-trip and year-boundary checks, and run CI.

**Open questions:** Can the maintainer provide an official printed calendar/Panchanga scan or government-approved month-length table? Human review is still required for “KRB NEPALI-PATRO” name clearance and CC0 suitability.