# Holidays and festivals

No public-holiday, tithi or festival **dataset** is bundled with KRB NEPALI-PATRO. Since 0.6.0 the web app (PWA, desktop and phone apps) **computes** tithi and festival dates itself:

- `web/js/astro.js` calculates Sun and Moon longitudes (Meeus), sunrise/sunset at Kathmandu, sidereal positions (Lahiri ayanamsa) and new moons.
- `web/js/panchang.js` derives the tithi at sunrise, the lunar month (amanta lunations named by the Sun's sign, adhik maas when a lunation has no sankranti, shown with purnimanta naming) and evaluates the festival rules in `RULES`, `RELATIVE`, `FIXED_BS` and `FIXED_AD`.
- The method, conventions and validation are recorded in `docs/DECISIONS.md` (2026-12-28, 0.6.0). `tests/js/panchang_check.mjs` compares computed dates with dates widely reported in Nepali news and published holiday notices (dates only; no list is copied).

The UI labels these dates "पर्व तथा दिवस (गणना गरिएको)" / "Festivals & national days (computed)" and says they may differ by a day from the official panchang or the government holiday notice. The app does not claim or reproduce the official government public-holiday list. Muslim festivals (Eid) and Gyalpo Lhosar, which follow calendars and sightings the app cannot compute reliably, are omitted.

Do not add copied holiday, tithi or festival data. Never fill dates by copying another calendar app or website (Hamro Patro, Nepali Patro, scraped panchang tables, etc.). Fix the rules or the astronomy instead and add a reported date to the check script.

Personal events remain the way to record your own dates and reminders.
