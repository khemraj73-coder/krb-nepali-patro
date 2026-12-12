# Project progress

## Phase checklist
- [x] Phase 1 — Core library, verified BS 2083 data, validation and CLI foundation
- [x] Phase 2 — Official holidays, festival status handling, formatting and date tools
- [x] Phase 3 — Desktop foundation, themes, i18n
- [ ] Phase 4 — Widget, tray, events, reminders, tools
- [ ] Phase 5 — Export, settings, accessibility
- [ ] Phase 6 — Web PWA
- [ ] Phase 7 — Packaging/release
- [ ] Phase 8 — Hardening/compliance
- [ ] Phase 9 — Community/v1.0

## 2026-12-12 log

**Phase 1 complete:** Added a data-driven BS↔AD engine, Nepal-local date handling, CLI conversion/month/today commands, strict calendar-record validation, verified BS 2083 production data, official-source provenance, and full-day round-trip/reference-date tests. BS 2083 month lengths are reconstructed from the Ministry of Home Affairs' official Nepal Gazette Saturday-date table; the official Embassy of Nepal, Pretoria notice independently confirms the 365-day year span and date anchors.

**Phase 1 CI:** Run 49017172414 passed on Python 3.12.16 and 3.15.2. All 15 tests passed on both versions; Ruff, licence checks, data validation and editable installation passed.

**Phase 2 complete:** Added the official 2083 holiday dataset with 26 records, including national, regional, community and restricted scopes; multi-day ranges; and explicitly undated Eid/Siruwa records. Added holiday lookup by date/month and a separate pending-announcement query. Added a festival registry that hides tentative dates by default and currently contains no invented tithi dates. Added bilingual BS formatting/parsing, Nepali digit support, day/month arithmetic, date differences, BS age calculation, CLI holiday/add-days/age commands, bilingual quick-start docs, and expanded annual data validation.

**Phase 2 CI:** GitHub Actions run 49017959014 completed successfully on Python 3.12.16 and 3.15.2. All 37 tests passed on both versions; Ruff, licence checks, holiday/festival/calendar data validation and editable installation passed. The validator confirmed 1 verified calendar year, 26 holiday records and 0 separate tithi-festival records.

**Phase 3 complete:** Added a pure-Python, Monday-first six-week calendar view model with BS and AD day values, today/selection/Saturday/holiday markers, and date/month navigation. Added JSON-backed light/dark palettes, Nepali-first locale loading with English translations and deterministic fallback, locale key-parity validation, and a lazy-loaded CustomTkinter desktop window. The desktop includes month navigation, day details, holiday names, Nepali/English switching, theme switching, and keyboard shortcuts (arrow keys, Page Up/Down, Home). Added `krb-patro desktop`, the `krb-patro-desktop` entry point, and the optional `desktop` dependency extra. The pure calendar model and localization/theme engines are tested without requiring a graphical display or importing CustomTkinter.

**Phase 3 CI:** GitHub Actions run 49018715066 passed on Python 3.12.16 and 3.15.2. All 42 tests passed on both versions; Ruff, core dependency licence checks, data validation and editable installation passed. The validator confirmed 1 verified calendar year, 26 holiday records and 0 separate tithi-festival records.

**Manual desktop verification:** Cross-platform GUI smoke tests remain outstanding on Windows, macOS and Linux; headless CI cannot certify platform-specific fonts, screen scaling or window rendering. The desktop dependency is optional and is not installed by the core CI job.

**Data limitations:** Only BS 2083 is currently verified and bundled. Other BS years intentionally raise a coverage error. Eid ul-Fitr and Bakr Eid dates are awaiting official announcement; Siruwa Pawani's date was not specified in the inspected Gazette passage. A special-community Dura event is omitted until its printed name can be confidently transcribed. Tithi-based festival dates remain unlisted unless officially confirmed.

**Next phase:** Phase 4 — widget, tray, events, reminders and tools. Per maintainer protocol, stop after this phase until the next session starts Phase 4.

**Open decisions:** Human review remains required for “KRB NEPALI-PATRO” name clearance, CC0 suitability/database rights, and PyPI package-name availability before any public release. Widget/tray, PWA and packaged installer functionality have not yet been implemented.
