# Project progress

## Current simplified scope

The project was deliberately simplified to avoid ambiguous data rights and unnecessary binary-distribution obligations.

- [x] Keep original project code under MIT.
- [x] Replace the previous government-derived calendar row with rows from a pinned MIT-licensed NepDate dataset.
- [x] Extend the bundled range to BS 2080-2089, stopping where the original upstream CalendarOffsets.cs table ends (BS 2089).
- [x] Preserve the upstream MIT data notice and source lineage in the repository and source package.
- [x] Derive Gregorian start dates from the upstream epoch and month-length rows.
- [x] Remove bundled Government Gazette/embassy holiday transcriptions.
- [x] Remove bundled tithi/festival records and holiday/festival UI.
- [x] Remove optional tray, Windows COM startup, PyInstaller and Inno Setup packaging integrations.
- [x] Keep the core runtime dependency-free; desktop and exports remain optional.
- [x] Update CLI, PWA, data validators, docs and tests to the reduced scope.
- [x] Previous GitHub Actions run 49029082005 passed on Python 3.12 and 3.15; package-smoke also passed after the accessibility cleanup. That run predates the BS 2080-2089 extension.
- [x] Local Windows/Python 3.12 verification on 2026-12-20 after the extension: 48 tests passed; Ruff and all validators passed; Node syntax checks passed.
- [x] Soft UI redesign and installable apps (Electron Windows/macOS, Capacitor Android/iOS, GitHub Pages) added 2026-12-28. CI "Build apps" run 52252253873 on PR #4 built the Windows installer/zip and the Android APK successfully; the macOS and iOS jobs and the v0.5.0 tag build are tracked in the release entry below.
- [x] 0.5.0 released 2026-12-28: PR #4 squash-merged to main, tag v0.5.0, GitHub Release with Windows `.exe` installer and zip, macOS `.dmg`/zip (arm64 and x64), Android `.apk`, unsigned iOS `.ipa` and electron-updater metadata. Desktop artifact names were made space-free so auto-update metadata matches the stored release files. Web app: https://khemraj73-coder.github.io/krb-nepali-patro/ (needs Settings › Pages › Source: GitHub Actions).
- [ ] On-device checks of the 0.5.0 builds (Windows, macOS, Android, iOS sideload) and of tray/auto-update and native notifications/haptics.
- [x] 2026-12-28 web feature set (dark mode, swipe, year view, AD numbers, calculators, upcoming, categories/edit/search, backup/restore, .ics import, share image/link, Google Calendar link, print, accent, large text, intro, native reminders via Capacitor) and the approved original app logo. Verified locally in headless Chromium at 420x860: 46 scripted checks, zero console errors; validators, pytest and Ruff pass. CI app builds and on-device checks pending.
- [x] 2026-12-28 phase 2 (recurrence, multiple reminders, planner with to-do/diary/money/renewals, call hint, cover art, haptics, splash and About, desktop tray and auto-update, ES modules). Verified locally in headless Chromium at 420x860: 65 scripted checks, zero console errors; validators, pytest and Ruff pass. Electron tray/updater and Capacitor haptics/notifications are code-reviewed only and need CI builds and device checks.
- [x] 2026-12-29 0.7.0: full panchang (yoga, karana, nakshatra/yoga/karana end times, moon and sun sign, day length), Rahu Kaal with a live badge, copy-panchang button; 3,654-day self-consistency check added to `panchang_check.mjs` and pytest. Validators, pytest, Ruff and a headless Chromium check at 420x860 pass. v0.6.1 iOS job re-run requested (run 52351349548).
- [x] 2026-12-28 0.6.1: Linux desktop app (AppImage/.deb, x64 and arm64) built in the "Build apps" workflow. Saturday and Sunday both red (owner request; Nepal's two-day weekend), working days exclude both. pytest, Ruff, validators and a headless Chromium check (light/dark) pass.
- [x] 2026-12-28 0.6.0: computed tithi/panchang and festivals (own astronomy, rules in `web/js/panchang.js`), festival UI, AD → BS tool, keyboard shortcuts, festivals .ics, owner's new logo on every platform. Festival check 49/49; verified locally in headless Chromium at 420x860 (13 scripted checks, zero console errors); validators, pytest and Ruff pass. CI builds, release and on-device checks are tracked in the 0.6.0 release entry.
- [ ] Complete manual PWA/desktop checks on target devices (not possible to certify from hosted CI alone).
- [ ] Review the public Git history caveat: old CC0 notice and removed historical data remain accessible in prior commits; current file edits do not erase history.

## Current data source

The bundled calendar data is the BS 2080-2089 month-length rows from NepDate, pinned at commit 01fab18d3ee7cfb62149816420a970d63327fc3b. The JSON metadata identifies RajuPrasai/NepDate commit cb05cb65c7d3cb570c76992a8e83ed1e73213346; the upstream NOTICE separately names extraction commit c6fff4f2f60ac01e31c086568320649627422ba1. Both have MIT notices. The 2080-2089 month-length rows match the original CalendarOffsets.cs at the extraction commit; that table covers BS 2001-2089. The exact upstream notice is copied to src/krb_nepali_patro/data/NOTICE.

The upstream epoch is BS 1901-01-01 = AD 1844-04-11. Summing the MIT dataset's year lengths gives the bundled anchors: BS 2080-01-01 = AD 2023-04-14, BS 2083-01-01 = AD 2026-04-14, and BS 2089-01-01 = AD 2032-04-15 (ending AD 2033-04-14). The 2080-2083 new-year dates match the widely used Nepali New Year dates. BS 2084-2089 are future-year upstream projections, documented as such. The rows are used as upstream data, not represented as government-issued calendars.

The upstream JSON extends to BS 2199, but rows after 2089 are downstream extrapolations beyond the original C# table. They are deliberately not bundled.

## Removed data and features

All bundled government-derived holiday records, the festival registry, and PWA holiday highlighting were removed. The CLI no longer has a holidays command; the desktop and PWA no longer display holidays. The application still supports personal events entered by users.

The project does not bundle any tithi, festival, public-holiday, commercial patro, scraped website, government PDF, or third-party art/font data.

## Distribution simplification

Removed Pystray/python-xlib, pywin32 Windows startup integration, PyInstaller and Inno Setup packaging. The project focuses on source installation, Python CLI/library, optional desktop UI, and offline PWA. This removes optional LGPL and bootloader/installer review from the normal distribution path. Optional desktop/export dependencies remain inventoried.

## Historical repository notice

A previous revision of DATA_LICENSE included a CC0 statement for project-authored factual calendar data. The statement remains visible in public Git history. The old data files are no longer present in the current tree. This work does not claim that public Git history has been erased or that a valid historical dedication has been revoked. See docs/DATA_RIGHTS.md.

## Local verification (2026-12-20)

Commands run in the repository `.venv` on Windows with Python 3.12:

- `python -m pytest -q`: 48 passed.
- `ruff check .`: passed.
- `python scripts/check_licenses.py`, `python scripts/validate_data.py`, `python scripts/validate_web.py`, `python scripts/validate_release.py`: passed.
- `node --check` on `app.js` and `sw.js`: passed.
- CLI spot checks: BS 2080-01-01 -> 2023-04-14; AD 2033-04-14 -> 2089-12-30; BS 2090 and AD 2033-04-15 report the supported range.

The package version is now 0.4.0. Manual PWA and desktop checks remain open.

## CI and release

The last completed code-and-test verification before this change was [49029082005](https://github.com/khemraj73-coder/krb-nepali-patro/actions/runs/49029082005), with a follow-up documentation run [49029163138](https://github.com/khemraj73-coder/krb-nepali-patro/actions/runs/49029163138). Those runs covered the single-row 0.3.0 state. The 0.4.0 push triggers a fresh CI run; no result is claimed here until it completes. No frozen binaries or installers are built.

CI validates:
- Python tests and Ruff.
- The pinned MIT-attributed calendar rows and required source notice.
- Absence of holiday/festival datasets.
- PWA data parity and service-worker precache.
- Source-first dependency and release configuration.
- JavaScript syntax.
- Optional PDF/PNG exports and source licence-notice packaging in the extras-enabled job.

The PWA exposes selected-day state with `aria-pressed`, and day labels are built with DOM text nodes rather than HTML interpolation. Retired holiday metadata was removed from the accessibility helper and its tests. The project no longer builds or distributes frozen platform installers from CI.

## 2026-12-30 (v0.8.0)
Done: startup speed-up, phone edge-to-edge layout, update popup, offline retry, no zip assets.
Remaining (owner mandate): electron-updater with latest*.yml for desktop auto-install; Android in-app APK download/install prompt (Kotlin/Capacitor); 3D icon set; further Android-device profiling (blur/shadow reduction elsewhere); smoke test in CI.
