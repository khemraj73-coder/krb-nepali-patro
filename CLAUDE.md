# KRB NEPALI-PATRO — Maintainer instructions

## Summary
Local-first Bikram Sambat calendar: Python 3.12+, pure-stdlib core, shared JSON, CustomTkinter desktop later, plain-JS PWA later. Default Nepali.

## Before work
Read docs/PROGRESS.md and the current phase prompt. On resume, read this file, PROGRESS, then the first unfinished prompt. Do not redo completed phases.

## Conventions
- Python package in src/krb_nepali_patro; tests in tests/.
- Core has zero runtime dependencies; JSON is UTF-8.
- Tests first; run pytest, Ruff and data validation.
- Never guess dates, month lengths, holidays or festivals.
- Every year record has source, verified boolean and notes.
- Never scrape/copy/import data, branding, UI or text from existing patro apps/sites.\n- MIT applies to original project software code only; never apply it or CC0 to government-derived calendar/holiday data or third-party material without a documented rights assessment. Read DATA_LICENSE, docs/DATA_RIGHTS.md and docs/LEGAL_AND_COMPLIANCE.md before release/distribution.
- Nepal date uses Asia/Kathmandu, independent of host timezone.
- No telemetry/accounts; update checks opt-in and off by default.
- Conventional commits; docs in English and Nepali where user-facing.

## Branding
Branding is defined in _meta.py. Never change it without being asked.

## Data accuracy
Primary/official sources first, then two independent cross-checks. Record exact title, publisher, publication date, URL, checked date and discrepancy notes. Mark unverified if evidence is incomplete. Tithi festivals remain tentative until confirmed by official annual holiday notice.

## Commands
Install: python -m pip install -e .[dev]
Tests: python -m pytest
Lint: ruff check .
CLI: python -m krb_nepali_patro --help

## After work
Update docs/PROGRESS.md, CHANGELOG.md and docs/DECISIONS.md. Complete only the active phase; stop and report.