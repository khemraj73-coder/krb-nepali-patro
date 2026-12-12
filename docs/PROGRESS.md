# Project progress

## Phase checklist
- [ ] Phase 1 — Core library, verified data, validation, CLI
- [ ] Phase 2 — Holidays, festivals, formatting/date tools
- [ ] Phase 3 — Desktop foundation, themes, i18n
- [ ] Phase 4 — Widget, tray, events, reminders, tools
- [ ] Phase 5 — Export, settings, accessibility
- [ ] Phase 6 — Web PWA
- [ ] Phase 7 — Packaging/release
- [ ] Phase 8 — Hardening/compliance
- [ ] Phase 9 — Community/v1.0

## 2026-12-12 log
**Done:** Confirmed khemraj73-coder/krb-nepali-patro exists and was empty. Created Step 0 governance/docs and initial Phase 1 skeleton.

**Tests:** Not run in a real Python environment yet. CI configured for Python 3.12 and 3.15. Core has no runtime dependencies.

**Data accuracy:** MoHA official 2082 and 2083 holiday pages and NPNS official 2083 Panchanga publication page located. Month-length table not inspectable; no year marked verified; no dates guessed. Phase 1 BLOCKED/incomplete.

**Next:** Obtain official printed calendar/Panchanga scan or approved month-length table and two independent checks; then complete conversion data and run tests.

**Open questions:** Can maintainer provide official calendar scan? Human review needed for app-name clearance and CC0 suitability.