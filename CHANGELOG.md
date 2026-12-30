# Changelog

## 0.9.0 — 2026-12-30

### Added
- **Universal KRB Widget Framework (`krb.widget.v1`)**: shared zero-dependency SDK (`packages/krb-widgets/widget-sdk.js`), schema specification (`packages/krb-widgets/SCHEMA.md`), live **In-App Widget Dashboard** (`web/js/widgets.js`) with Small/Medium/Large sizes and Solid/Glass/Minimal styles, JSON snapshot exporter, and native widget templates for Android (`native/widgets/android/KrbPatroTodayWidgetProvider.java`) and iOS WidgetKit (`native/widgets/ios/KRBPatroWidget.swift`).
- **Location-based Panchang**: 14 major Nepal cities (Kathmandu, Pokhara, Dang/Ghorahi, Butwal, Biratnagar, Nepalgunj, Lalitpur, Bhaktapur, Dharan, Janakpur, Bharatpur, Birgunj, Hetauda, Dhangadhi) selectable in Settings.
- **Extended Astronomical Panchang**: offline **Moonrise / Moonset** (Meeus ch. 15 horizon crossing), **Yamaganda**, **Gulika Kaal**, **Abhijit Muhurat**, day & night **Choghadiya**, and named **Lunar Phase** with illumination %.
- **Nepal Sambat (NS)** display anchored dynamically to computed Kartik Shukla Pratipada (Mha Puja / NS New Year).
- **Genuine AES-256-GCM Diary Encryption** (`web/js/crypto.js`): PBKDF2-HMAC-SHA256 (150,000 iterations, random salt) + random 12-byte IV per entry via Web Crypto API, with seamless migration of existing plaintext entries.
- **Optional Nepal Daily Information Center** (`web/js/info_center.js`): privacy-first source cards (Weather, NRB Forex, Gold/Silver, Fuel, NEPSE, Official Notices) showing online/offline status and official portals with zero fake data.
- **Minimal & Glass themes** alongside Auto, Light, and Dark.
- **Zero-dependency Rust core crate** (`crates/krb-patro-core/`) verified with `cargo test` across all 3,654 days of BS 2080–2089.
- **Ecosystem & Performance docs**: `docs/PERFORMANCE_PWA_PLAN.md` (from PR #1) and `docs/KRB_ECOSYSTEM_ROADMAP.md`.

### Performance
- Python `CalendarData.bundled()` cached with `functools.lru_cache(maxsize=1)` (from PR #2): 20× calls dropped from 4.40 ms to 0.006 ms (733× faster).
- Python `CalendarData.ad_to_bs()` uses `bisect.bisect_right` (from PR #3): 1,000 lookups dropped from 8.63 ms to 2.50 ms (3.45× faster).
- Web `calendar.js` uses a lazy `Map` by year and binary search for `adToBs()`.
- Service worker precache updated to `krb-nepali-patro-v10` including all new modules.


## [0.8.0] - 2026-12-30
Version 0.8.0. Download from https://github.com/khemraj73-coder/krb-nepali-patro/releases/tag/v0.8.0.

### Faster start (Android WebView, emulated 4x CPU + slow network)
- Calendar grid ready: 3.4 s -> 2.3 s; splash gone: 4.3 s -> 2.7 s. Splash shortened, module graph and calendar data preloaded, splash logo uses the 192 px icon, service worker registers after load, and service worker now serves cache first and refreshes in the background.

### Phone layout (from the owner's Android screenshots)
- Edge-to-edge screen on phones (no floating card), settings and tool sheets use the full height, calendar cell labels wrap to two lines instead of being cut, grid cells grow with screen height, lighter shadows and no backdrop blur on phones, higher contrast for faded days. "National day" tag renamed "Observance" (no official claim).

### Updates
- New update popup (Nepali/English): checks the public GitHub Releases API quietly (6 s timeout, every 6 h, retry with backoff, online/offline aware), shows version and what is new with "Update now", "Later" and "Skip this version". Web reloads with fresh cache; apps open the right installer (.apk/.exe/.dmg/.AppImage) or the Release page. "New version ready - Reload" bar when the service worker updates. Offline shows a quiet notice.
- Release assets: Windows/macOS zip files no longer attached; direct installers only.

## [0.7.0] - 2026-12-29
Version 0.7.0 in `_meta.py`, `pyproject.toml`, `desktop/package.json` and `CITATION.cff`. Download from https://github.com/khemraj73-coder/krb-nepali-patro/releases/tag/v0.7.0.

### Full panchang (पूरा पञ्चाङ्ग, computed on the device)
- Date details now show all five limbs of the panchang: tithi, vaar, nakshatra, **yoga** and **karana**, each with the time it ends (Nepal time, "next day" when it runs past midnight). Yoga is the sum of the sidereal Sun and Moon in 27 parts of 13°20′; karana is half a tithi (6° of elongation), with the 7 movable and 4 fixed karanas.
- **Moon sign (चन्द्र राशि)** and **Sun sign (सूर्य राशि)** from the sidereal longitudes (Lahiri), and **day length (दिनमान)**.
- New helpers in `web/js/astro.js` (`yogaAngle`, exported `solve`, yoga/karana/rashi names) and fields in `dayInfo` (`yoga`, `yogaEnd`, `karana`, `karanaEnd`, `nakshatraEnd`, `moonRashi`, `sunRashi`, `rahuKaal`).

### Rahu Kaal (राहु काल)
- The daytime from sunrise to sunset is split into eight equal parts and the weekday's part is shown (Sunday 8th, Monday 2nd, Tuesday 7th, Wednesday 5th, Thursday 6th, Friday 4th, Saturday 3rd). A red "अहिले / now" badge appears while it is running.

### Copy panchang
- New copy button on the panchang card copies the date, the whole panchang, the day's computed festivals and the "computed, may differ by a day" note as plain text in the current language, ready to paste into a chat.

### Tests
- `tests/js/panchang_check.mjs` checks every day of BS 2080–2089 (3,654 days): yoga, karana and nakshatra end after sunrise within their expected span, karana follows the tithi, moon sign agrees with the nakshatra, Rahu Kaal is the weekday's eighth part inside daylight, Kathmandu day length stays between 10 h and 14 h. New pytest `test_full_panchang_is_self_consistent`. Festival check still 49/49. Service worker cache v8.

## [0.6.1] - 2026-12-28
Version 0.6.1 in `_meta.py`, `pyproject.toml` and `desktop/package.json`. Download from https://github.com/khemraj73-coder/krb-nepali-patro/releases/tag/v0.6.1.

### Linux desktop app
- Electron builds for Linux: `KRB-Nepali-Patro-0.6.1-x86_64.AppImage`, `KRB-Nepali-Patro-0.6.1-arm64.AppImage`, `krb-nepali-patro_0.6.1_amd64.deb`, `krb-nepali-patro_0.6.1_arm64.deb` and `latest-linux.yml` (AppImage auto-update). Category Office;Calendar, maintainer Khemraj Bhattarai <Khemraj73@gmail.com>.
- "Build apps" workflow gains an `ubuntu-latest` desktop job that attaches the Linux files to the GitHub Release.

### Weekend: Saturday and Sunday (शनिबार र आइतबार दुवै रातो)
- Nepal now has two weekly holidays, so Sunday is drawn in the same red as Saturday everywhere: weekday header, date cells in the week and month views, the year view, the header weekday, the month/year print (header row and columns) and the share card.
- One helper, `isWeekendDow` in `web/js/parva.js`, decides weekend days for the whole web app; the working-days tool now leaves out both Saturdays and Sundays.
- Python desktop UI: `DayCell.is_sunday` and `is_weekend`; Saturday and Sunday header labels and cells use the weekend colour.
- Tests: `tests/test_weekend.py` and a new desktop grid test; checked in headless Chromium (light and dark: header, month, week, year, hero, print). Service worker cache v7.

## [0.6.0] - 2026-12-28
Version 0.6.0 in `_meta.py`, `pyproject.toml` and `desktop/package.json`. Download from https://github.com/khemraj73-coder/krb-nepali-patro/releases/tag/v0.6.0.

### Tithi and festivals (computed on the device)
- Own panchang engine (`web/js/astro.js`, `web/js/panchang.js`): Sun and Moon longitudes (Meeus), sunrise/sunset at Kathmandu, tithi at sunrise with its end time, paksha, lunar month with adhik maas (purnimanta naming), nakshatra (Lahiri), moon phase and illumination. No network, no bundled tithi or festival table.
- Festivals computed from tithi rules for BS 2080–2089: Dashain (Ghatasthapana, Fulpati, Maha Ashtami, Maha Navami, Vijaya Dashami, Kojagrat Purnima), Tihar (Kag, Kukur/Narak Chaturdashi, Laxmi Puja, Govardhan/Mha Puja, Bhai Tika), Chhath, Haritalika Teej, Ganesh Chaturthi, Rishi Panchami, Janai Purnima, Gai Jatra, Krishna Janmashtami, Kushe Aunsi, Indra Jatra, Maha Shivaratri, Fagu Purnima (hills and Terai), Buddha Jayanti/Ubhauli, Mata Tirtha Aunsi, Ram Navami, Chaite Dashain, Ghode Jatra, Akshaya Tritiya, Naag Panchami, Guru Purnima, Harishayani and Haribodhini Ekadashi, Bala Chaturdashi, Bibaha Panchami, Udhauli/Yomari Punhi, Sonam Lhosar, Shree Panchami; national days on fixed BS dates (New Year, Loktantra, Ganatantra, Constitution Day, Tamu Lhosar, Prithvi Jayanti, Maghe and Saune Sankranti, Martyrs' Day, Prajatantra Diwas) and Women's Day, Labour Day, Christmas.
- Shown as "पर्व तथा दिवस (गणना गरिएको)" with a note that dates may differ by a day from the official panchang or government notice; not an official holiday list.
- Validation: `tests/js/panchang_check.mjs` (also run by pytest and CI) — 49/49 festival dates from 2023–2025 match publicly reported dates; adhik Shrawan 2023 and adhik Jestha 2026 detected.

### Calendar UI
- Tithi under every day; festival names on the grid; Saturdays and major days in red; both switchable in Settings (included in backups).
- Header panchang line with moon icon; date details show tithi (until when), paksha, lunar month, nakshatra, sunrise, sunset, moon illumination and the day's festivals.
- Festivals screen (new top-bar button): countdown to the next major festival, All/Major filter, search in Nepali or English, tap to jump.
- Festivals in search results, in the upcoming 30 days, in the event pill and day list, on the share card and in the month print.
- Export festivals of the shown BS year as .ics (all-day events).
- Tools: AD → BS converter with weekday and tithi, and quick jump.
- Desktop keyboard shortcuts: T today, N new event, / search, F festivals, W/M/Y views, S settings, L language (listed in Settings › About).

### Logo
- New app logo: the owner's own artwork (supplied 2026-12-28) for the PWA (192/512, maskable 512, apple-touch 180, favicon 16/32/ico), splash, intro, Settings › About, Electron (`desktop/build/icon.png` 1024) and Capacitor (full-bleed icon, adaptive foreground/background, splash). The old `icon.svg` was removed. Service worker cache v6.

### Other
- Manifest declares PNG icons including a maskable icon; `validate_web.py` updated accordingly.
- CI checks every web module with `node --check` and runs the festival check.

## [0.5.0] - 2026-12-28
Version 0.5.0 in `_meta.py`, `pyproject.toml` and `desktop/package.json`. First release with installable apps for Windows (.exe installer), macOS (.dmg), Android (.apk) and iOS (unsigned .ipa), plus the web app on GitHub Pages. Download from https://github.com/khemraj73-coder/krb-nepali-patro/releases/tag/v0.5.0.

### Phase 2
- Recurrence: daily, weekly, monthly on the same BS day (clamped to shorter months) and yearly BS. Daily/weekly export as RRULE; BS monthly/yearly stay X-KRB properties.
- Several reminders per event (at time, 10 min, 1 hour, 1 day, 1 week, 30 days) for both the web Notification path and Capacitor LocalNotifications; legacy single `reminder` values still work.
- Planner (new top-bar button): date-linked to-do list with done checkboxes and markers on the grid; daily diary with an optional 4-digit PIN privacy screen (salted SHA-256 of the PIN; the diary text itself is not encrypted, as the UI says); income/expense tracker per BS month with categories, a canvas bar chart and CSV export; renewals list.
- Renewal event category (insurance, vehicle tax, visa, licence, other) with an expiry date and 30/7/1-day advance reminders by default.
- Dual clock shows a "good time to call Nepal" hint (07:00-22:00 Nepal time) in device time.
- Monthly cover art: twelve original code-drawn seasonal Himalaya scenes behind the hero, toggleable.
- Soft glow on today; light haptics on taps (Capacitor Haptics, otherwise `navigator.vibrate`), toggleable. `build-apps.yml` installs `@capacitor/haptics@7`.
- Branding: launch splash (logo, app name, tagline, author) that fades after ~900 ms and is skipped with reduced motion; Settings › About & download (version, author, email, GitHub, licence, GitHub Releases link). Values come from `_meta.py` through the generated `web/js/meta.js` (`scripts/sync_web_meta.py`, checked by `validate_web.py`). Phone app name "Nepali Patro"; Capacitor splash generated from `assets/splash.png` on #e8eef2.
- Desktop: tray / menu-bar item with today's BS date and Open/Quit (Electron Tray API); closing the window hides it to the tray. Auto-update through electron-updater from GitHub Releases in packaged builds, with an on/off switch in the tray menu; `latest.yml`, `latest-mac.yml` and blockmaps are attached to tagged releases. macOS also builds a zip (needed by the updater).
- Desktop release files use space-free names (`KRB-Nepali-Patro-Setup-<version>.exe`, `KRB-Nepali-Patro-<version>-win.zip`, `KRB-Nepali-Patro-<version>-<arch>.dmg/.zip`) so the names GitHub stores match `latest.yml`/`latest-mac.yml` and auto-update can find them.
- Web code split into plain ES modules under `web/js/` (no bundler); the service worker precaches each module (cache v5).
- Backup format version 2 adds to-dos, diary notes and money entries; version 1 backups still restore.

### Phase 1
- Web app features (one UI for PWA, Electron and Capacitor): dark mode (Auto follows the system, or Light/Dark) with a dark neumorphic palette; accent colour (orange, blue, green); large-text setting; swipe (touch and mouse) and keyboard arrows to change month/week/year with a slide animation; year view (third toggle or tap the month label) with 12 mini months; optional AD day numbers under each BS day.
- Tools: days between two BS dates with working days (Saturdays excluded), age from a BS birth date to today in Nepal time, live dual clock (Nepal time and device time), date written in words in Nepali and English with copy buttons, and a shareable date image (canvas; Web Share with files or PNG download).
- Events: categories (Personal, Birthday, Work, Other) with coloured dots, edit existing events and change their date, search by title, upcoming list for the next 30 days including yearly events with a countdown, per-event "Add to Google Calendar" link (opened only on tap; no sync), share an event as a link (event encoded in the URL hash; opening it offers to add it).
- Data: JSON backup of events and settings; restore with validation and a merge/replace choice; .ics import (DTSTART/SUMMARY, UTC converted to Nepal time, events outside BS 2080-2089 skipped with a count); print/PDF of the current month or year view through a print stylesheet.
- Native reminders: when Capacitor LocalNotifications is present the app asks for permission and schedules up to 60 upcoming reminders, rescheduling on every change; the web Notification path is unchanged elsewhere. `build-apps.yml` installs `@capacitor/local-notifications@7`.
- First-run intro (three swipeable cards, skippable, shown once; can be replayed from settings). Accessibility: focus moves into dialogs and back, Tab stays inside open dialogs, the main view is inert behind dialogs, arrow keys move between days, day cells announce weekday, AD date, today and event count, and month changes are announced.
- App logo: original project artwork (Himalaya and sun) used as the PWA icon, favicon, apple-touch icon (PNG 192/512/180), Electron icon (`desktop/build/icon.png`) and Capacitor icon/splash (`assets/icon.png`, generated in CI by `@capacitor/assets@3`). Service worker cache bumped to v4 with the new icons precached.
- Redesigned the web app in a Soft UI (neumorphic) style: week/month toggle, large selected-date hero, sliding selection, event dots, event pill, settings with BS↔AD converter across BS 2080-2089, CSV/.ics export, reminders and Nepali/English switch.
- One UI on every platform: Electron desktop app (`desktop/`) for Windows and macOS, Capacitor Android APK and iOS IPA, all built by `build-apps.yml` on version tags and attached to the GitHub Release.
- Added `pages.yml` to publish the web app on GitHub Pages.
- Removed the stale `tray` command from `build_entry.py` (the tray module was removed in 0.3.0).
- Recorded the distribution decision in docs/DECISIONS.md and extended the release validator.

## 0.4.0 — 2026-12-20
- Extended bundled calendar coverage from BS 2083 only to BS 2080-2089 using the same pinned MIT-licensed NepDate dataset.
- Cross-checked all ten month-length rows against the original RajuPrasai/NepDate CalendarOffsets.cs table, which covers BS 2001-2089; deliberately did not bundle later upstream extrapolations.
- Documented BS 2084-2089 as future-year upstream projections that may change after official publication.
- Coverage errors now name the supported BS year range and AD date range.
- Added range-continuity, boundary, known-anchor and full round-trip tests; updated the data validator and PWA error messages.
- Updated provenance, format, legal, progress, architecture and README documentation.

## 0.3.0 — 2026-12-20
- Replaced the government-derived BS 2083 month-length row with the equivalent row from a pinned MIT-licensed NepDate dataset.
- Added the original upstream MIT data notice and source lineage to the package and release notices.
- Removed Government Gazette/embassy holiday transcriptions, tithi/festival datasets and the associated UI/CLI features.
- Removed the optional tray, Windows COM startup, PyInstaller and Inno Setup build chain to reduce dependency and distribution complexity.
- Kept the core runtime dependency-free and desktop/export extras optional.
- Exposed selected PWA calendar day state with `aria-pressed` and built day labels from DOM text nodes.
- Updated PWA, docs, tests and validators to enforce the reduced scope.
- Preserved an explicit note that the earlier CC0 notice remains in public Git history; current file edits do not erase it.

## 0.2.0 — Previous release-candidate work
- Added local SQLite events, BS yearly recurrence metadata, Nepal-time reminders and corruption recovery.
- Added compact always-on-top widget, optional local settings and first-run experience.
- Added CSV, RFC 5545 iCalendar, HTML, optional PDF and PNG exports.
- Added offline-capable plain-JavaScript PWA with manifest, service worker, converter, local events and foreground notifications.
- Added calendar data parity, JavaScript, persistence, corruption and export tests.
- CI run 49020530977 passed 53 tests on Python 3.12 and 3.15, optional PDF/PNG export checks, and Linux packaging smoke checks before the later distribution simplification.

## 0.1.0 — Initial calendar foundation
- Added BS 2083 conversion engine, date tools and desktop calendar.
- Added Nepali-first localization and light/dark themes.
