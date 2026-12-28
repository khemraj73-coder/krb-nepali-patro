# KRB NEPALI-PATRO

**Created and maintained by Khemraj Bhattarai.**

A free, local-first Bikram Sambat calendar with a Python CLI/library, optional desktop calendar and an offline-capable PWA.

## What it does
- Convert dates between Bikram Sambat and Gregorian calendars for the bundled supported years (BS 2080-2089).
- Browse a Nepali month in Nepali or English, with the tithi of each day and computed festivals (parva) and national days.
- Daily panchang for Kathmandu: tithi (with end time), paksha, lunar month (with adhik maas), nakshatra, sunrise/sunset and moon phase — all calculated on the device.
- Create personal events and local reminders.
- Export personal events as CSV and iCalendar.
- Run as an offline-capable installable web app.
- Keep personal data on the user's device.

## Data and licence — kept simple
- Original project code: MIT, see LICENSE.
- Bundled BS 2080-2089 calendar rows: MIT-licensed upstream NepDate data, with the original notice included at src/krb_nepali_patro/data/NOTICE.
- Exact upstream revision and provenance: docs/DATA_SOURCES.md.
- No government holiday transcriptions, tithi/festival tables, commercial calendar data, scraped website content or third-party fonts are bundled.
- Tithi and festival dates are **computed by the app itself** from Sun and Moon positions (Meeus algorithms; Moon term table from the MIT-licensed astronomia library) using documented rules — see docs/DECISIONS.md. They are shown as "पर्व तथा दिवस (गणना गरिएको)" and may differ by a day from the official panchang or government notice; this is not an official holiday list. 49 of 49 checked festival dates (2023-2025) match widely reported dates.
- App logo: the owner's own artwork (Khemraj Bhattarai), supplied 2026-12-28.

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

Download the files for your device from the [Releases page](https://github.com/khemraj73-coder/krb-nepali-patro/releases/latest) (current version: [v0.7.0](https://github.com/khemraj73-coder/krb-nepali-patro/releases/tag/v0.7.0)). The builds are not code-signed.

| Platform | File | How |
|---|---|---|
| Windows | `KRB-Nepali-Patro-Setup-0.7.0.exe` (installer; a portable `.zip` is also attached) | Run the installer. If SmartScreen warns, choose More info, Run anyway. The app sits in the tray and updates itself from GitHub Releases. |
| macOS | `KRB-Nepali-Patro-0.7.0-arm64.dmg` (Apple silicon) or `KRB-Nepali-Patro-0.7.0-x64.dmg` (Intel) | Open the `.dmg`, drag the app to Applications, then right-click it and choose Open the first time. |
| Linux | `KRB-Nepali-Patro-0.7.0-x86_64.AppImage` or `krb-nepali-patro_0.7.0_amd64.deb` (arm64: `KRB-Nepali-Patro-0.7.0-arm64.AppImage`, `krb-nepali-patro_0.7.0_arm64.deb`) | AppImage: `chmod +x KRB-Nepali-Patro-0.7.0-x86_64.AppImage` then run it (some distributions need `libfuse2`); it updates itself from GitHub Releases. Debian/Ubuntu: `sudo apt install ./krb-nepali-patro_0.7.0_amd64.deb`, then open "KRB Nepali Patro" from the app menu (Office › Calendar). |
| Android | `KRB-Nepali-Patro-Android.apk` | Download and open the APK, allowing installs from your browser when asked. |
| iPhone / iPad | `KRB-Nepali-Patro-iOS-unsigned.ipa` | Unsigned: it must be signed and sideloaded with your own Apple ID (for example Sideloadly or AltStore; free accounts re-sign every 7 days). Or use the web app below and choose Share › Add to Home Screen in Safari. |
| Web (any device) | https://khemraj73-coder.github.io/krb-nepali-patro/ | Open in a browser and install it as an app (PWA). Available once GitHub Pages is live. |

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
