# Project progress

## Phase checklist
- [x] Phase 1 — Core library, verified BS 2083 data, validation and CLI foundation
- [ ] Phase 2 — Holidays, festivals, formatting and date tools (implementation complete; final CI including CLI tests running)
- [ ] Phase 3 — Desktop foundation, themes, i18n
- [ ] Phase 4 — Widget, tray, events, reminders, tools
- [ ] Phase 5 — Export, settings, accessibility
- [ ] Phase 6 — Web PWA
- [ ] Phase 7 — Packaging/release
- [ ] Phase 8 — Hardening/compliance
- [ ] Phase 9 — Community/v1.0

## 2026-12-12 log

**Phase 1 complete:** Added a data-driven BS↔AD engine, Nepal-local date handling, CLI conversion/month/today commands, strict calendar-record validation, verified BS 2083 production data, official-source provenance, and full-day round-trip/reference-date tests. BS 2083 month lengths are reconstructed from the Ministry of Home Affairs' official Nepal Gazette Saturday-date table; the official Embassy of Nepal, Pretoria notice independently confirms the 365-day year span and date anchors.

**Phase 1 CI:** Run 49017172414 passed on Python 3.12.16 and 3.15.2. All 15 tests passed on both versions; Ruff, licence checks, data validation and editable installation passed.

**Phase 2 implementation:** Added the official 2083 holiday dataset with 26 records, including national, regional, community and restricted scopes; multi-day ranges; and explicitly undated Eid/Siruwa records. Added holiday lookup by date/month and a separate pending-announcement query. Added a festival registry that hides tentative dates by default and currently contains no invented tithi dates. Added bilingual BS formatting/parsing, Nepali digit support, day/month arithmetic, date differences, BS age calculation, CLI holiday/add-days/age commands, and expanded annual data validation.

**Phase 2 CI baseline:** Run 49017902039 passed on Python 3.12.16 and 3.15.2. All 33 tests passed on both versions; Ruff, licence checks, holiday/festival/calendar data validation and editable installation passed. A final CLI regression-test commit is running as run 49017959014; update this status after its result.

**Data limitations:** Only BS 2083 is currently verified and bundled. Other BS years intentionally raise a coverage error. Eid ul-Fitr and Bakr Eid dates are awaiting official announcement; Siruwa Pawani's date was not legible/specified in the inspected Gazette passage. A special-community Dura event is omitted until its printed name can be confidently transcribed. Tithi-based festival dates remain unlisted unless officially confirmed.

**Open decisions:** Human review remains required for “KRB NEPALI-PATRO” name clearance, CC0 suitability/database rights, and PyPI package-name availability before any public release. Desktop, PWA and packaged installer functionality have not yet been implemented or tested.
