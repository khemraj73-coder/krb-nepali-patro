# KRB NEPALI-PATRO

**Created and maintained by Khemraj Bhattarai.**

A free, local-first Bikram Sambat calendar with a Python CLI/library, optional desktop calendar and an offline-capable PWA.

## What it does
- Convert dates between Bikram Sambat and Gregorian calendars for the bundled supported years (BS 2080-2089).
- Browse a Nepali month in Nepali or English.
- Create personal events and local reminders.
- Export personal events as CSV and iCalendar.
- Run as an offline-capable installable web app.
- Keep personal data on the user's device.

## Data and licence — kept simple
- Original project code: MIT, see LICENSE.
- Bundled BS 2080-2089 calendar rows: MIT-licensed upstream NepDate data, with the original notice included at src/krb_nepali_patro/data/NOTICE.
- Exact upstream revision and provenance: docs/DATA_SOURCES.md.
- No government holiday transcriptions, tithi/festival tables, commercial calendar data, scraped website content, third-party fonts or third-party artwork are bundled.
- The app does not display public holidays or religious festival dates. Personal events are entered by the user and stored locally.

The calendar data is informational, not an official Government of Nepal calendar or endorsement. Only BS 2080-2089 are bundled; other years are deliberately unsupported rather than guessed. BS 2084-2089 are upstream projections for future years, so verify important dates against the relevant authority.

## Install

Python 3.12 or newer:

    python -m pip install -e .
    python -m krb_nepali_patro --help

Optional desktop UI and notifications:

    python -m pip install -e ".[desktop]"
    python -m krb_nepali_patro desktop

Run the offline-capable PWA locally:

    python -m krb_nepali_patro web
    # Open http://127.0.0.1:8765

Optional PDF/PNG export:

    python -m pip install -e ".[export]"
    krb-patro export-pdf 2083 1 --output baisakh.pdf
    krb-patro export-image 2083 1 --output baisakh.png

The core has zero runtime dependencies. Desktop and export dependencies are optional. Installable apps are built in CI (see docs/DECISIONS.md, 2026-12-28).

## Install the app

| Platform | How |
|---|---|
| iPhone / iPad | Native app: download `KRB-Nepali-Patro-iOS-unsigned.ipa` from the latest Release and sign it with your Apple ID using Sideloadly or AltStore (free accounts re-sign every 7 days). Or open the GitHub Pages link in Safari and Add to Home Screen. |
| Android | Download `KRB-Nepali-Patro-Android.apk` from the latest Release and install it, or add the GitHub Pages link to the home screen from Chrome. |
| Windows | Download `KRB-Nepali-Patro-Windows-x64.zip` from the latest Release, unzip, run `KRB-Nepali-Patro.exe`. Choose More info, Run anyway if SmartScreen warns (the build is unsigned). |
| macOS | Download `KRB-Nepali-Patro-macOS-arm64.zip`, unzip, right-click the app and choose Open the first time (the build is unsigned). |

## Personal events

    krb-patro event-add --title "Family day" --bs 2083-02-10 --time 09:00 --recurrence yearly_bs --reminder 30
    krb-patro events
    krb-patro reminders
    krb-patro export ics --output family-events.ics
    krb-patro export csv --output family-events.csv

## Project notes
- Data sources and licence: docs/DATA_SOURCES.md
- Data rights: docs/DATA_RIGHTS.md
- Third-party notices: THIRD_PARTY_NOTICES.md
- Privacy model: docs/PRIVACY_MODEL.md
- API reference: docs/API.md
- Progress: docs/PROGRESS.md

## Historical notice

An earlier version of DATA_LICENSE contained a CC0 statement. That old commit remains in public Git history; the current file does not claim to erase it. The old bundled data files have been removed from the current source tree. The current calendar row is separately attributed to the upstream MIT-licensed dataset. See docs/DATA_RIGHTS.md for the precise scope of this note.

Contact: Khemraj Bhattarai · Khemraj73@gmail.com
