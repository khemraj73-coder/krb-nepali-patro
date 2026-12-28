# Decisions

## 2026-12-28 — Phase 2: planner, branding, desktop tray and updates
- Languages stay Nepali (default) and English only; no placeholders for other languages (maintainer decision).
- Web code is split into plain ES modules in `web/js/` with no bundler. `index.html` loads `app.js` as a module; Electron's `app://` scheme and Capacitor serve `.js` with a JavaScript MIME type, so modules work offline.
- Branding values (name, author, email, year, version, English tagline) are read from `_meta.py`; `scripts/sync_web_meta.py` generates `web/js/meta.js` and `validate_web.py` fails if it is stale. The Nepali tagline lives in the Nepali UI text. Version 0.5.0 approved.
- Diary PIN: stored as a salted SHA-256 hash; it is a privacy screen only. Diary text, to-dos and money entries are plain localStorage and appear in JSON backups. No encryption is claimed.
- Money tracker stores amounts without a currency; totals assume one currency per month.
- Desktop tray uses the Electron Tray API (no extra dependency). The removed Python pystray tray, pywin32 startup and PyInstaller stay removed.
- Desktop auto-update uses electron-updater (MIT) with the GitHub provider (owner khemraj73-coder, repo krb-nepali-patro). It runs only in packaged builds, can be switched off from the tray menu, and contacts GitHub Releases only to check for and download updates. PR and CI builds still use `--publish never`; tagged builds attach `latest.yml`/`latest-mac.yml`. Unsigned macOS builds cannot install updates automatically (Squirrel.Mac needs code signing); Windows NSIS can.
- Monthly cover art is original, code-drawn SVG in `web/js/art.js`; no third-party artwork.
- Phone app name "Nepali Patro" (Capacitor `cap init`); desktop productName "KRB Nepali Patro".

## 2026-12-28 — Web feature set, app logo and native reminders
- The approved logo (`web/icon.svg`, Himalaya and sun, no text) is original artwork made for this project and is MIT-licensed with the code. It is the single logo for the PWA, favicon, Electron and Capacitor builds; PNG sizes are rendered from the SVG and committed (`web/icon-*.png`, `web/apple-touch-icon.png`, `desktop/build/icon.png`, `assets/icon.png`).
- Capacitor `@capacitor/local-notifications@7` (MIT) and `@capacitor/assets@3` (MIT) are installed only in CI. The web code uses the plugin only when `window.Capacitor.Plugins.LocalNotifications` exists; browsers keep the foreground Notification path.
- "Add to Google Calendar" is a plain link opened by the user; there is no account linking, API call or sync. Shared event links carry the event in the URL hash, which browsers do not send to servers; outside http(s) (desktop/mobile shells) links use the GitHub Pages address.
- .ics import keeps wall-clock times for TZID values and converts UTC (Z) times to Nepal time; events outside BS 2080-2089 are skipped and counted, never extrapolated.
- The age calculator accepts birth dates only from BS 2080 because no data before it is bundled.

## 2026-12-28 — One Soft UI app for Windows, macOS, Android and iOS
The maintainer asked for real installable apps on every platform with one identical Soft UI (neumorphic) design. The plain-JavaScript web app in `src/krb_nepali_patro/web` is now the single UI codebase, redesigned to the maintainer's Soft UI spec and driven by the bundled BS 2080-2089 data. This partly reverses the 2026-12-12 distribution simplification without restoring tray, Windows COM startup, PyInstaller, Inno Setup or any removed data.
- Windows and macOS: Electron (MIT) shell in `desktop/`, built by electron-builder (MIT) in CI into a Windows installer and zip, and a macOS DMG. The web app is served from a private `app://` origin; no remote content is loaded.
- Android: Capacitor (MIT) wraps the web app into a debug APK for side-loading. A signed Play Store build needs a Google Play developer account and a release keystore in repository secrets.
- iPhone/iPad: Capacitor builds a native iOS app as an unsigned IPA. It installs on a device only after signing with the user's own Apple ID (Sideloadly or AltStore, re-signed every 7 days on a free account) or through TestFlight/App Store with an Apple Developer Program membership. The PWA is also deployed to GitHub Pages (`pages.yml`).
- The Python package, CLI and optional CustomTkinter UI remain for source installs. Builds are unsigned, so Windows SmartScreen and macOS Gatekeeper warn on first launch.
- No new data, telemetry, accounts or network features. Personal events keep the existing `krb-patro-events` local-storage format.

## 2026-12-20 — Extend bundled coverage to BS 2080-2089
Extend the bundled calendar from the single BS 2083 row to BS 2080-2089 from the same pinned MIT NepDate dataset. Stop at 2089 because the original RajuPrasai/NepDate CalendarOffsets.cs table covers BS 2001-2089; later upstream JSON rows are extrapolations and are not bundled. Document that BS 2084-2089 are future-year upstream projections that may change, and make coverage errors name the supported BS and AD ranges.

## 2026-12-12 — Calendar data source
Use the BS 2083 month-length row from the pinned MIT-licensed NepDate dataset. Preserve its exact upstream NOTICE and source commit. Derive the Gregorian start date from the upstream epoch and preceding year rows. Do not bundle any dataset whose exact licence is unclear.

## 2026-12-12 — Remove ambiguous calendar content
Remove Government Gazette/embassy holiday transcriptions, tithi/festival records and the UI/CLI features that display them. The app now focuses on date conversion and personal events. Do not restore these datasets without an explicit licence covering the exact data and a complete attribution notice.

## 2026-12-12 — Historical CC0 notice
The old DATA_LICENSE revision remains in public Git history. Editing the current file does not erase or claim to revoke that notice. The old data files have been removed from the current source tree. The current calendar row is separately attributed under upstream MIT. Keep this historical caveat visible.

## 2026-12-12 — Distribution simplification
Remove optional tray, Windows COM startup, PyInstaller and Inno Setup integrations to avoid unnecessary licence and installer complexity. Distribute source/PWA; keep the core dependency-free. Desktop and export dependencies remain optional and inventoried.

## 2026-12-12 — Local event storage
Use SQLite WAL and synchronous FULL with parameterized statements, integrity checks, corruption preservation and connection closure. Store BS date components and Nepal local wall-clock time. BS yearly recurrence remains distinct from Gregorian recurrence.

## 2026-12-12 — PWA offline behavior
Keep the browser implementation plain JavaScript. Mirror canonical calendar JSON byte-for-byte. Service worker precaches the app shell and the single MIT-attributed calendar file. No backend, analytics or remote event sync.

## 2026-12-12 — Export semantics
Use RFC 5545 TZID Asia/Kathmandu. Fold content lines by UTF-8 octets. Do not encode variable-length BS annual recurrence as Gregorian RRULE; preserve it as an X-property.
