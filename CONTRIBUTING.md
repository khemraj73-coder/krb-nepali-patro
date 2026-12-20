# Contributing

Welcome! KRB NEPALI-PATRO is a local-first, privacy-respecting Nepali calendar.

## Before opening a pull request
1. Read CLAUDE.md, docs/ARCHITECTURE.md, docs/DATA_FORMAT.md and the relevant project documentation.
2. Create a focused branch and use conventional commit messages.
3. Add tests before changing behavior.
4. Run:

    python -m pip install -e ".[dev]"
    python -m pytest
    ruff check .
    python scripts/check_licenses.py
    python scripts/validate_data.py
    python scripts/validate_web.py
    python scripts/validate_release.py
    node --check src/krb_nepali_patro/web/app.js
    node --check src/krb_nepali_patro/web/sw.js

5. Update English and Nepali user documentation where appropriate.

## Rights and provenance are mandatory
- Submit only work you created or have documented permission to contribute.
- Identify third-party code, text, translations, images, fonts, datasets and generated assets; include the exact source and licence/permission.
- Do not copy material from another calendar app, commercial site, or unattributed source.
- The current bundled BS 2080-2089 rows come from a pinned MIT-licensed NepDate dataset. Preserve the complete upstream notice in src/krb_nepali_patro/data/NOTICE.
- Do not add Government Gazette/embassy holiday transcriptions, tithi/festival tables, commercial calendar data, scraped website data, third-party artwork or fonts.
- A future data source is accepted only when an immutable revision, explicit licence covering the exact dataset, full copyright notice and provenance are recorded.
- Maintainers may decline contributions with unclear rights.

## Adding a Bikram Sambat year
- Use a source whose exact dataset licence permits redistribution.
- Record the exact repository, immutable commit/release, file path, licence and notice.
- Verify date anchors and every month boundary with tests.
- Never infer month lengths from an unrelated app or scrape another calendar website.
- If the source licence or accuracy is unclear, do not bundle the row.

## PWA data
The PWA mirrors the canonical JSON under src/krb_nepali_patro/data. Keep copies byte-identical; CI checks parity. Do not independently edit the PWA copy.

## Privacy and security
No accounts, remote database, analytics, telemetry or advertising SDK. Native event data and preferences stay on the user's device. The PWA caches only the app shell and bundled JSON. Notification permission is requested only after a user action. Update checks are off by default.
