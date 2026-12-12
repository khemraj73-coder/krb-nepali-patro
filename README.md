# KRB NEPALI-PATRO

**Created and maintained by Khemraj Bhattarai.**

A local-first Bikram Sambat calendar for Nepal: Python library, desktop calendar, compact widget, personal reminders, exports and an offline-capable Progressive Web App.

## Highlights
- Data-driven BS↔AD conversion; only verified years are enabled.
- Official holiday data with national, regional, community and restricted scopes.
- Nepali-first and English localization.
- Desktop calendar, compact always-on-top widget, optional tray and Windows startup shortcut.
- Local SQLite events, BS yearly recurrence and Nepal-time reminders.
- CSV and RFC 5545 iCalendar export; optional PDF and PNG export.
- Installable/offline PWA with browser-local events and foreground notifications.
- No accounts, analytics, telemetry or remote event sync.

## Verified calendar coverage
BS 2083 only: 14 April 2026 through 13 April 2027. Month lengths are reconstructed from the Government of Nepal's official Gazette Saturday-date table and cross-checked against the official Embassy of Nepal, Pretoria notice. See [data sources](docs/DATA_SOURCES.md). Unsupported years intentionally raise a coverage error.

Official holidays are sourced from the Ministry of Home Affairs Gazette. Undated Eid and regional holidays remain undated until official details are available. Do not treat this app as a substitute for government notices.

## Install

Python 3.12+:

```bash
python -m pip install -e .
python -m krb_nepali_patro --help
```

Desktop and notifications:

```bash
python -m pip install -e ".[desktop]"
python -m krb_nepali_patro desktop
```

Optional tray:

```bash
python -m pip install -e ".[desktop,tray]"
python -m krb_nepali_patro tray
```

Local PWA server:

```bash
python -m krb_nepali_patro web
# Open http://127.0.0.1:8765
```

## Personal events and exports

```bash
krb-patro event-add --title "Family day" --bs 2083-02-10 --time 09:00 --recurrence yearly_bs --reminder 30
krb-patro events
krb-patro reminders
krb-patro export ics --output family-events.ics
krb-patro export csv --output family-events.csv
krb-patro export-month 2083 1 --output baisakh.html
```

Optional PDF/PNG:

```bash
python -m pip install -e ".[export]"
krb-patro export-pdf 2083 1 --output baisakh.pdf
krb-patro export-image 2083 1 --output baisakh.png
```

The core package has no runtime dependencies. Optional dependencies are installed only for the features you choose. See [API docs](docs/API.md), [privacy model](docs/PRIVACY_MODEL.md), [accessibility notes](docs/ACCESSIBILITY.md), [good first issues](docs/GOOD_FIRST_ISSUES.md), [v1.0 release checklist](docs/V1_RELEASE_CHECKLIST.md), [release notes](docs/RELEASE_NOTES_0.2.0.md) and [project progress](docs/PROGRESS.md).

## Build
```powershell
./scripts/build_windows.ps1
```
The GitHub Actions “Build release artifacts” workflow creates per-OS PyInstaller artifacts and a Windows installer. It is manually dispatched; it does not publish a public release automatically. PyInstaller is not a cross-compiler, so each OS is built on its own runner. Linux PyInstaller smoke build is already part of CI.

## Licence and release status

Original project software code: MIT; see [LICENSE](LICENSE). The current data-rights notice grants no new blanket data licence. An earlier CC0 statement remains in public Git history and may continue to apply to rights the maintainer controlled; its scope and legal effect require qualified review. See [data rights](docs/DATA_RIGHTS.md), [DATA_LICENSE](DATA_LICENSE), [third-party notices](THIRD_PARTY_NOTICES.md) and [legal/compliance notes](docs/LEGAL_AND_COMPLIANCE.md).

Version 0.2.0 is a development/release-candidate milestone, not a signed or legally approved v1.0 release. No government endorsement is implied.

Contact: Khemraj Bhattarai · Khemraj73@gmail.com
