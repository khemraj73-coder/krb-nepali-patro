# Project progress

## Current simplified scope

The project was deliberately simplified to avoid ambiguous data rights and unnecessary binary-distribution obligations.

- [x] Keep original project code under MIT.
- [x] Replace the previous government-derived calendar row with the BS 2083 row from a pinned MIT-licensed NepDate dataset.
- [x] Preserve the upstream MIT data notice and source lineage in the repository and source package.
- [x] Derive the Gregorian start date from the upstream epoch and month-length rows.
- [x] Remove bundled Government Gazette/embassy holiday transcriptions.
- [x] Remove bundled tithi/festival records and holiday/festival UI.
- [x] Remove optional tray, Windows COM startup, PyInstaller and Inno Setup packaging integrations.
- [x] Keep the core runtime dependency-free; desktop and exports remain optional.
- [x] Update CLI, PWA, data validators, docs and tests to the reduced scope.
- [x] Latest GitHub Actions run 49029082005 passed on Python 3.12 and 3.15; package-smoke also passed after the accessibility cleanup.
- [x] Local Windows/Python 3.12 verification on 2026-12-20: 42 tests passed with 1 optional export test skipped; the export test passed once the export extras were installed; Ruff and all validators passed.
- [ ] Complete manual PWA/desktop checks on target devices (not possible to certify from hosted CI alone).
- [ ] Review the public Git history caveat: old CC0 notice and removed historical data remain accessible in prior commits; current file edits do not erase history.

## Current data source

The only bundled calendar data is one BS 2083 month-length row from NepDate, pinned at commit 01fab18d3ee7cfb62149816420a970d63327fc3b. The JSON metadata identifies RajuPrasai/NepDate commit cb05cb65c7d3cb570c76992a8e83ed1e73213346; the upstream NOTICE separately names extraction commit c6fff4f2f60ac01e31c086568320649627422ba1. Both have MIT notices. The 2083 month-length row matches the original CalendarOffsets.cs at the extraction commit. The exact upstream notice is copied to src/krb_nepali_patro/data/NOTICE.

The upstream epoch is BS 1901-01-01 = AD 1844-04-11. Summing the MIT dataset's year lengths for 1901–2082 gives 66,477 days, deriving BS 2083-01-01 as AD 2026-04-14. The 2083 month lengths sum to 365 days. The row is used as upstream data, not represented as a government-issued calendar.

## Removed data and features

All bundled government-derived holiday records, the festival registry, and PWA holiday highlighting were removed. The CLI no longer has a holidays command; the desktop and PWA no longer display holidays. The application still supports personal events entered by users.

The project does not bundle any tithi, festival, public-holiday, commercial patro, scraped website, government PDF, or third-party art/font data.

## Distribution simplification

Removed Pystray/python-xlib, pywin32 Windows startup integration, PyInstaller and Inno Setup packaging. The project focuses on source installation, Python CLI/library, optional desktop UI, and offline PWA. This removes optional LGPL and bootloader/installer review from the normal distribution path. Optional desktop/export dependencies remain inventoried.

## Historical repository notice

A previous revision of DATA_LICENSE included a CC0 statement for project-authored factual calendar data. The statement remains visible in public Git history. The old data files are no longer present in the current tree. This work does not claim that public Git history has been erased or that a valid historical dedication has been revoked. See docs/DATA_RIGHTS.md.

## Local verification (2026-12-20)

Commands run in a fresh `.venv` on Windows with Python 3.12.10:

- `python -m pip install -e ".[dev]"` then `python -m pytest -q`: 42 passed, 1 skipped (the optional PDF/PNG test without export dependencies).
- `python -m pip install -e ".[export]"` then `python -m pytest tests/test_optional_exports.py -q`: 1 passed.
- `ruff check .`, `python scripts/check_licenses.py`, `python scripts/validate_data.py`, `python scripts/validate_web.py`, `python scripts/validate_release.py`, and `node --check` on `app.js` and `sw.js`: all passed.

The package version is now 0.3.0. Manual PWA and desktop checks remain open.

## CI and release

Full code-and-test verification: [49029082005](https://github.com/khemraj73-coder/krb-nepali-patro/actions/runs/49029082005); the follow-up documentation commit also passed CI in [49029163138](https://github.com/khemraj73-coder/krb-nepali-patro/actions/runs/49029163138). Python 3.12 and 3.15 each passed 42 tests with 1 optional test skipped in the core-only matrix. Ruff, source/licence validators, data provenance, PWA parity, release checks and JavaScript syntax all passed. The extras-enabled package-smoke job passed the actual PDF/PNG export test and packaged the source licence notices. All three jobs in code verification run 49029082005 completed successfully. The subsequent documentation-only run 49029163138 also completed successfully. No frozen binaries or installers are built.

CI validates:
- Python tests and Ruff.
- The one pinned MIT-attributed calendar row and required source notice.
- Absence of holiday/festival datasets.
- PWA data parity and service-worker precache.
- Source-first dependency and release configuration.
- JavaScript syntax.
- Optional PDF/PNG exports and source licence-notice packaging in the extras-enabled job.

The PWA now exposes selected-day state with `aria-pressed`, and day labels are built with DOM text nodes rather than HTML interpolation. Retired holiday metadata was removed from the accessibility helper and its tests. The project no longer builds or distributes frozen platform installers from CI.
