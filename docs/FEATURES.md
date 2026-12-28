# Current feature inventory

## Calendar
- BS 2080-2089 ↔ Gregorian conversion using the MIT-attributed upstream calendar rows.
- Nepali and English month names and date formatting.
- Strict coverage errors for unsupported years; no extrapolation.

## Personal productivity
- Local SQLite personal events, CRUD and BS yearly recurrence.
- Nepal-time reminder calculations and optional desktop notifications.
- CSV, iCalendar, HTML, optional PDF and PNG exports.
- Local settings, themes and language preferences.

## Desktop and web
- Optional CustomTkinter desktop calendar and compact widget.
- Plain JavaScript Soft UI web app, installable as a PWA and packaged for Windows, macOS, Android and iOS.
- Browser-local events and foreground reminders after explicit notification permission; in the Android/iOS apps, native scheduled reminders through Capacitor LocalNotifications.
- Week, month and year views; swipe or arrow keys to move; tap the month label for the year.
- Dark mode (Auto/Light/Dark), accent colour (orange/blue/green), large text, optional AD day numbers.
- Event categories (Personal, Birthday, Work, Other), edit, search, upcoming 30 days with countdown.
- Tools: BS↔AD converter, days between dates and working days (Saturdays excluded), age calculator (birth dates from BS 2080, the bundled range), live Nepal/device clock, date in words (Nepali and English) with copy.
- Share: date card image (Web Share or PNG download), event link (URL hash, offered for adding when opened), "Add to Google Calendar" link on tap (no account linking, no sync).
- Data: CSV/.ics export, .ics import, JSON backup and validated restore (merge or replace), print/PDF of month or year.
- First-run intro shown once. All UI text in Nepali and English, Nepali digits in Nepali mode.

- Recurrence: once, daily, weekly, monthly (same BS day, clamped), yearly (BS). Several reminders per event.
- Planner: to-do list per date, daily diary with optional PIN privacy screen (not encryption), income/expense by BS month with chart and CSV, renewals (insurance, vehicle tax, visa, licence) with advance reminders.
- "Good time to call Nepal" hint in the dual clock; monthly cover art; today glow; haptics.
- Launch splash and About & download section; desktop tray with today's BS date and auto-update from GitHub Releases.
- Languages: Nepali (default) and English only.

## वेब एप (नेपालीमा छोटकरीमा)
- हप्ता, महिना र वर्ष दृश्य; स्वाइप वा एरो कीले सार्ने।
- अँध्यारो मोड, रङ छनोट, ठूलो अक्षर, ई.सं. गते देखाउने विकल्प।
- कार्यक्रमको वर्ग, सम्पादन, खोज, आगामी ३० दिन।
- मिति कन्भर्टर, दुई मितिबीचका दिन र कार्य दिन, उमेर गणना, नेपाल/उपकरण घडी, मिति शब्दमा।
- ब्याकअप/रिस्टोर, .ics इम्पोर्ट/एक्सपोर्ट, प्रिन्ट/PDF। सबै डेटा यही उपकरणमा रहन्छ।
- दैनिक, साप्ताहिक, मासिक र वार्षिक दोहोरिने कार्यक्रम; एउटै कार्यक्रममा धेरै सम्झना।
- गर्नुपर्ने काम, डायरी (PIN गोपनीयता पर्दा मात्र हो, इन्क्रिप्सन होइन), आम्दानी-खर्च र चार्ट, नवीकरण सम्झना।
- नेपाल फोन गर्ने राम्रो समय, मासिक आवरण चित्र, डेस्कटपमा ट्रेमा आजको मिति।

## Deliberately excluded
- No public holiday, tithi or festival dataset.
- No government document transcription or commercial calendar data.
- No scraped content, third-party artwork or bundled third-party fonts.
- No tray or Windows COM startup integration. Installable apps (Electron, Capacitor) are built only in CI from the web app (see DECISIONS 2026-12-28).
- No accounts, telemetry, advertising or remote event sync.

## Licence model
- Original project code: MIT.
- Bundled calendar row: upstream MIT with original notice in src/krb_nepali_patro/data/NOTICE.
- Core runtime dependencies: none.
- Optional dependencies: desktop (MIT/BSD family) and export (BSD/MIT family); see THIRD_PARTY_NOTICES.md and the CI-generated inventory.
