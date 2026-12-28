# Current feature inventory

## Calendar
- BS 2080-2089 ↔ Gregorian conversion using the MIT-attributed upstream calendar rows.
- Own panchang computation for Kathmandu (web app, `web/js/astro.js` and `web/js/panchang.js`): tithi at sunrise with end time, paksha, lunar month in purnimanta naming with adhik maas, nakshatra, sunrise/sunset, moon phase and illumination.
- Computed festivals (parva) from tithi rules (Dashain, Tihar, Chhath, Teej, Janai Purnima, Janmashtami, Shivaratri, Holi hills/Terai, Buddha Jayanti, Ram Navami, Indra Jatra, Gai Jatra, Ghode Jatra, Shree Panchami, Sonam Lhosar and more), national days on fixed BS dates and a few fixed AD observances. Shown as "पर्व तथा दिवस (गणना गरिएको)", never as an official holiday list.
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
- Tools: BS↔AD converter, days between dates and working days (Saturdays and Sundays excluded), age calculator (birth dates from BS 2080, the bundled range), live Nepal/device clock, date in words (Nepali and English) with copy.
- Share: date card image (Web Share or PNG download), event link (URL hash, offered for adding when opened), "Add to Google Calendar" link on tap (no account linking, no sync).
- Data: CSV/.ics export, .ics import, JSON backup and validated restore (merge or replace), print/PDF of month or year.
- First-run intro shown once. All UI text in Nepali and English, Nepali digits in Nepali mode.
- 0.7.0: full panchang in date details (yoga, karana, end times, moon and sun sign, day length), Rahu Kaal with a live badge, copy panchang as text.
- 0.6.1: Linux desktop app (AppImage and .deb, x64 and arm64). Saturday and Sunday both shown in red (weekday header, week/month/year views, print, share card); working days leave out both.
- 0.6.0: tithi under every day (toggle), festival names on the grid with Saturdays and major days in red (toggle), panchang line and moon icon in the header, full panchang in date details, festivals screen with countdown to the next major festival, All/Major filter and search, festivals in search results, the upcoming 30 days and an .ics export, AD → BS converter with quick jump, share card with tithi and festival, keyboard shortcuts (T, N, /, F, W/M/Y, S, L), new logo.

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
- ०.६.०: हरेक दिनको तिथि, गणना गरिएका पर्व तथा दिवस (शनिबार र प्रमुख दिन रातो), काठमाडौंको पञ्चाङ्ग (तिथि, पक्ष, चान्द्र मास, नक्षत्र, सूर्योदय/सूर्यास्त, चन्द्रमा), पर्व सूची र काउन्टडाउन, पर्व खोज र .ics, ई.सं. → वि.सं. कन्भर्टर, किबोर्ड सर्टकट, नयाँ लोगो।

## Deliberately excluded
- No public holiday, tithi or festival dataset: tithi and festivals are computed at run time from rules, never copied from another calendar.
- No government document transcription or commercial calendar data.
- No scraped content, third-party artwork or bundled third-party fonts.
- No tray or Windows COM startup integration. Installable apps (Electron, Capacitor) are built only in CI from the web app (see DECISIONS 2026-12-28).
- No accounts, telemetry, advertising or remote event sync.

## Licence model
- Original project code: MIT.
- Bundled calendar row: upstream MIT with original notice in src/krb_nepali_patro/data/NOTICE.
- Core runtime dependencies: none.
- Optional dependencies: desktop (MIT/BSD family) and export (BSD/MIT family); see THIRD_PARTY_NOTICES.md and the CI-generated inventory.
