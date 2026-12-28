# Decisions

## 2026-12-29 — 0.7.0: yoga, karana, rashi and Rahu Kaal
All values are computed at run time from the same astronomy as tithi (no table, no copied panchang). Yoga = floor((sidereal Sun + sidereal Moon) / 13°20′); karana = half-tithi number floor(elongation / 6°) with Kimstughna first, then Bava…Vishti repeating, then Shakuni, Chatushpada, Naga; moon and sun sign = sidereal longitude / 30° (Lahiri). Values are those prevailing at Kathmandu sunrise, with the instant each ends. Rahu Kaal uses the widely documented eighth-part rule of the daytime (sunrise to sunset) by weekday. No muhurta advice is given and nothing is claimed to be official.

## 2026-12-28 — 0.6.1: Saturday and Sunday are both weekend days
The owner reported that Nepal now has Saturday and Sunday off and asked for both in red (शनिबार र आइतबार दुवै रातो), in the same red as Saturday. `isWeekendDow` (web/js/parva.js) and `DayCell.is_weekend` (Python UI) are the single source; the working-days tool leaves out both days. Shipped as 0.6.1 because 0.6.0 was already released.

## 2026-12-28 — 0.6.0: computed tithi and festivals; owner's logo
The owner asked for tithi, festivals (parva), more features and a new logo, with full permission to choose features, merge and release. Version 0.6.0 approved.

**Licensing rule.** No tithi, festival or holiday data is copied or bundled. Every tithi and festival date is computed on the device by the project's own code from astronomical formulas and written rules. Reported dates from Nepali news and published holiday notices are used only as test facts in `tests/js/panchang_check.mjs` (dates, never tables). Other patro apps/sites (Hamro Patro, Nepali Patro, scraped panchang tables) are not used as a source.

**Astronomy (`web/js/astro.js`).**
- Sun: apparent longitude by Meeus ch. 25 (low accuracy, ≈0.01°). Moon: Meeus ch. 47 (ELP-2000/82 truncated, ≈10″). The Moon longitude periodic-term table is taken from astronomia 4.3.1 `src/moonposition.js` (MIT; notice in THIRD_PARTY_NOTICES.md); the rest is our own implementation. ΔT from the Espenak–Meeus 2005–2050 polynomial.
- Sunrise/sunset at Kathmandu (27.7172 N, 85.3240 E, UTC+05:45) with h0 = −0.833° (refraction and upper limb), iterated three times with the equation of time.
- Sidereal positions use the Lahiri (Chitrapaksha) ayanamsa, mean value 23.857° at J2000.0 plus 50.2878″/year.
- Tithi = floor((Moon − Sun) / 12°) + 1; boundaries solved by Newton iteration.

**Panchang conventions (`web/js/panchang.js`).**
- Daily tithi: the tithi prevailing at local sunrise (udaya tithi), with its end time; kshaya (skipped) and vriddhi (repeated) tithis are detected.
- Lunar months: amanta lunations (new moon to new moon) named by the sidereal sign the Sun occupies at the opening new moon (Sun in Meena → Chaitra, …). A lunation without a sankranti is adhik and festivals are never placed in it. Checks: adhik Shrawan 2023 and adhik Jestha 2026 are detected (also adhik Chaitra 2029 and adhik Bhadra 2031 are computed).
- Display and festival rules use the purnimanta month names of Nepali panchangs: krishna paksha takes the next month's name (Laxmi Puja = Kartik krishna aunsi, Shivaratri = Falgun krishna chaturdashi, Janmashtami = Bhadra krishna ashtami, Ghode Jatra = Chaitra krishna aunsi).
- Each festival rule names month, paksha, tithi and the time of day at which the tithi must prevail: sunrise (most), madhyahna = midpoint of daylight (Maha Navami, Shree Panchami, Ganesh Chaturthi, Rishi Panchami), aparahna = 0.7 of daylight (Vijaya Dashami), sunset (Chhath evening arghya), pradosh = sunset + 30 min (Laxmi Puja, Fagu Purnima hills), nishita = midpoint of the night (Maha Shivaratri, Kojagrat Purnima). If two days qualify the first is used; if none does (kshaya) the day on which the tithi begins is used. Kag Tihar = the day before Kukur Tihar; Fagu Purnima (Terai) = the day after the hills date.
- Fixed BS national days (Baisakh 1, Baisakh 11, Jestha 15, Shrawan 1, Asoj 3, Poush 15 Tamu Lhosar, Poush 27, Magh 1, Magh 16, Falgun 7) and fixed AD days (8 March, 1 May, 25 December). Eid (moon sighting) and Gyalpo Lhosar (Tibetan calendar) are omitted because they cannot be computed reliably by these rules.
- "Major" days are drawn in red like weekend days (Saturday and Sunday since 0.6.1). This is a computed marker, not the government holiday list; the UI title is "पर्व तथा दिवस (गणना गरिएको)" and Settings › About says dates may differ by a day from the official panchang or government notice.

**Validation.** 49 of 49 checked dates match (BS 2080–2082, 2023–2025): Dashain (Ghatasthapana, Fulpati, Maha Ashtami, Maha Navami, Vijaya Dashami, Kojagrat), Tihar (Kag, Kukur, Laxmi Puja, Govardhan/Mha Puja, Bhai Tika), Chhath, Teej, Janai Purnima, Gai Jatra, Janmashtami, Indra Jatra, Shivaratri, Fagu Purnima hills/Terai, Buddha Jayanti, Ram Navami, Ghode Jatra, Shree Panchami, Sonam Lhosar and four national days. Two rules were corrected during validation: Ghode Jatra is Chaitra krishna **aunsi** (first draft used chaturdashi), and Laxmi Puja 2081 was on **31 October 2024** (Nepal Calendar Determination Committee, reported by The Rising Nepal and The Himalayan Times; the 1 November date first assumed was not the Nepali observance) — the pradosh rule with "first qualifying day" gives the Nepali date in 2023, 2024 and 2025.
- Computed sidereal sankrantis fall on the bundled BS month start or the evening before for 106 of 121 months in BS 2080–2089. Most misses are in BS 2088–2089, where the computed ingress is two days before the upstream month start; those rows are upstream projections (see 2026-12-20), so tithi/festival BS dates in those two years carry extra uncertainty. The bundled month lengths are not changed by this computation.

**UI.** Tithi under each day and festival names on the grid (both can be switched off), red Saturdays and major days (Sundays too since 0.6.1), panchang line and moon icon in the header, full panchang in date details, festivals screen (countdown to the next major festival, All/Major filter, search), festivals in search, the upcoming 30 days, the share card and a festivals .ics export (all-day events, one BS year), AD → BS converter with quick jump, desktop keyboard shortcuts (T, N, /, F, W/M/Y, S, L). Settings backups include the two new switches. Nepali and English only.

**Logo.** The app logo is the owner's own artwork (white soft-UI tile, Himalaya peaks, sun, "KRB"), supplied by Khemraj Bhattarai on 2026-12-28; recorded in THIRD_PARTY_NOTICES.md. It replaces the earlier code-drawn `icon.svg` (removed). Outputs, cropped and resized with Lanczos from the 2048×2048 source: `web/icon-192.png`, `web/icon-512.png` (tile with transparent rounded corners), `web/icon-maskable-512.png` (inner circle mark at 74 % on the tile colour #eef0f5, inside the maskable safe zone), `web/apple-touch-icon.png` (180, full-bleed inner crop), `web/favicon.ico`/`favicon-32.png`/`favicon-16.png` (circle mark), `desktop/build/icon.png` (1024, tile at 88 % on transparent), `assets/icon.png` (1024 full-bleed inner crop for iOS/legacy Android), `assets/icon-foreground.png` + `assets/icon-background.png` (Android adaptive icon, mark at 62 %), `assets/splash.png` (2732, tile on #e8eef2). Splash, intro and Settings › About use the PNG tile. Service worker cache v6.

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
