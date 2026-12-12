# KRB NEPALI-PATRO — Master plan

The repository is the single source of truth. Read `CLAUDE.md`, `docs/PROGRESS.md` and the first unfinished phase prompt before continuing.

## Product principles
- Nepali-first, offline-first, local-only personal data.
- Only source-verified BS year data is enabled.
- Core conversion library remains dependency-free.
- No telemetry, accounts, advertising or remote event sync.
- Do not scrape/copy another patro app's data, UI, branding or text.

## Phase status
1. Core calendar — complete and CI-verified.
2. Holidays and date tools — complete and CI-verified.
3. Desktop calendar and localization — complete and CI-verified.
4. Widget, tray, events and reminders — complete; CI-verified.
5. Exports, settings and accessibility baseline — complete; CI-verified.
6. Plain-JS PWA — complete; static/offline structure and data parity CI-verified.
7. Packaging — scripts/workflows implemented; Linux PyInstaller smoke passed; Windows/macOS builds and clean installer verification remain.
8. Hardening — automated validators, corruption recovery and 53-test CI matrix passed; manual/legal residuals remain.
9. Community/v1.0 — contribution/API/release documentation and label-creation script prepared; labels, screenshots, human review and release approval remain.

## Definition of done
A code phase is complete only when automated CI passes. Platform-specific packaging, accessibility, legal review and official maintainer approval must be recorded separately and may not be inferred from static checks.
