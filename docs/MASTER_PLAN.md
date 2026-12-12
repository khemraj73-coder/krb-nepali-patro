# KRB NEPALI-PATRO — Master plan

The repository is the single source of truth. Read `CLAUDE.md`, `docs/PROGRESS.md` and the first unfinished phase prompt before continuing.

## Product principles
- Nepali-first, offline-first, local-only personal data.
- Only source-verified BS year data is enabled.
- Core conversion library remains dependency-free.
- No telemetry, accounts, advertising or remote event sync.
- Do not scrape/copy another patro app's data, UI, branding or text.

## Phase status
1. Core calendar — complete.
2. Holidays and date tools — complete.
3. Desktop calendar and localization — complete.
4. Widget, tray, events and reminders — implemented; CI verification required.
5. Exports, settings and accessibility baseline — implemented; CI verification required.
6. Plain-JS PWA — implemented; offline/browser verification required.
7. Packaging — scripts/workflows implemented; artifacts and clean VM verification required.
8. Hardening — automated validators and tests implemented; legal/platform residuals documented.
9. Community/v1.0 — contributor/API/release documentation implemented; human approval gates remain.

## Definition of done
A code phase is complete only when automated CI passes. Platform-specific packaging, accessibility, legal review and official maintainer approval must be recorded separately and may not be inferred from static checks.
