# KRB NEPALI-PATRO — Maintainer instructions

## Summary
Local-first Bikram Sambat calendar: Python 3.12+, dependency-free core, pinned MIT-licensed BS 2080-2089 data, optional CustomTkinter desktop, plain-JS offline PWA. Default Nepali.

## Before work
Read docs/PROGRESS.md and the relevant project docs. The repository is the single source of truth.

## Conventions
- Python package in src/krb_nepali_patro; tests in tests/.
- Core has zero runtime dependencies; JSON is UTF-8.
- Run pytest, Ruff and data/web/release validators.
- Never guess dates or month lengths.
- Only bundle data when an immutable source revision, explicit dataset licence and exact notice are recorded.
- Keep the original MIT attribution in src/krb_nepali_patro/data/NOTICE.
- Do not bundle government holiday transcriptions, tithi/festival data, commercial patro data, scraped content, third-party fonts or artwork.
- Tithi and festivals are computed at run time by web/js/astro.js and web/js/panchang.js from documented rules (docs/DECISIONS.md, 0.6.0). Fix rules, never copy dates; add reported dates only as test facts in tests/js/panchang_check.mjs.
- The app logo is the owner's own artwork (supplied 2026-12-28); do not replace it without being asked.
- Do not scrape/copy data, branding, UI or text from existing patro apps/sites.
- Do not reintroduce tray, Windows COM startup, PyInstaller or installer packaging without a clear need and licence review.
- Nepal date uses Asia/Kathmandu, independent of host timezone.
- No telemetry/accounts; no remote event sync.
- Conventional commits; docs in English and Nepali where user-facing.

## Branding
Branding is defined in _meta.py. Never change it without being asked.

## Commands
Install: python -m pip install -e ".[dev]"
Tests: python -m pytest
Lint: ruff check .
CLI: python -m krb_nepali_patro --help

## After work
Update docs/PROGRESS.md, CHANGELOG.md and docs/DECISIONS.md. Do not claim legal approval or official government status.
