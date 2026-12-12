# Contributing

Welcome! KRB NEPALI-PATRO is a local-first, privacy-respecting Nepali calendar.

## Before opening a pull request
1. Read `CLAUDE.md`, `docs/ARCHITECTURE.md`, `docs/DATA_FORMAT.md`, and the relevant phase prompt.
2. Create a focused branch and use conventional commit messages.
3. Add tests before changing behavior.
4. Run:
   ```bash
   python -m pip install -e ".[dev]"
   python -m pytest
   ruff check .
   python scripts/check_licenses.py
   python scripts/validate_data.py
   python scripts/validate_web.py
   python scripts/validate_release.py
   node --check src/krb_nepali_patro/web/app.js
   node --check src/krb_nepali_patro/web/sw.js
   ```
5. Update English and Nepali user documentation where appropriate.

## Rights and provenance are mandatory
- Submit only work you created or have documented permission to contribute.
- Identify third-party code, text, translations, images, fonts, datasets and generated assets; include the exact source and licence/permission.
- Do not copy material from another calendar app, commercial site, or unattributed source.
- For calendar/holiday data, cite the primary source, publisher, publication date, stable URL, access date, exact relevant page/section, transcription/derivation method and independent cross-checks.
- Do not mark government-derived or third-party data as MIT/CC0 merely because the project code uses MIT.
- Do not introduce an asset unless its licence permits the intended redistribution and the required notice is supplied.
- Maintainers may request provenance evidence or decline contributions with unclear rights.

## Adding a Bikram Sambat year
- Use a primary Government of Nepal or Nepal Panchanga Nirnayak Development Committee source.
- Record the exact source title, publisher, publication date, stable URL, access date, and derivation notes.
- Obtain two independent cross-checks for date anchors and year span.
- Verify all 365/366 daily round trips and every month boundary.
- Never infer a month length from an unrelated app or scrape another calendar website.
- If the evidence is incomplete, set `verified: false`; unverified years must not be used for conversion.

## Adding holidays
- Keep national, regional, community and restricted scope explicit.
- Use confirmed dates only when an official notice gives a date.
- Keep awaiting-announcement records undated.
- Never infer lunar-calendar holidays from astronomical calculations.

## PWA data
The PWA mirrors the canonical JSON under `src/krb_nepali_patro/data`. Keep copies byte-identical; CI checks parity. Do not independently edit the PWA copy.

## Privacy and security
No accounts, remote database, analytics, telemetry or advertising SDK. Native event data and preferences stay on the user's device. The PWA caches only the app shell and bundled JSON. Notification permission is requested only after a user action. Update checks are off by default.

## Issue labels
A maintainer with repository label permissions can run:
```bash
bash scripts/create_github_labels.sh
```
This creates/updates `good first issue`, `calendar-data`, `bug`, `accessibility`, `documentation`, and `security` labels using GitHub CLI. The script has not been run on this repository yet.
