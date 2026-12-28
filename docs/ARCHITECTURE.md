# Architecture

- core/calendar.py: data-driven BS↔AD conversion; verified year coverage only.
- core/events.py: local SQLite events, WAL journaling and Nepal-time reminder calculation.
- core/settings.py: atomic JSON preferences.
- core/export.py: RFC 5545 iCalendar, CSV, HTML and optional PDF/PNG.
- core/paths.py: per-user and portable data locations.
- ui/: optional CustomTkinter desktop and compact widget.
- web/: plain-JavaScript offline PWA (ES modules in web/js/: state, i18n, calendar, events, reminders, planner, art, share, ui), localStorage data, service worker and install manifest. web/js/meta.js is generated from _meta.py.
- data/: canonical MIT-attributed BS 2080-2089 calendar rows and their upstream NOTICE.
- web/data/: byte-identical mirror of canonical calendar JSON, verified by CI.
- locales/ and themes/: project-owned Nepali-first language resources and palettes.

The core package has no runtime dependencies. Optional UI/export integrations are imported only when invoked. No account, telemetry, analytics, remote event sync or automatic update check is included.

The PWA uses browser local storage and cache; it is not synchronized with native desktop SQLite. Browser notifications are best-effort while the PWA is open; continuous background execution is not promised.

BS recurrence is defined in Bikram Sambat. Since month lengths vary, it is not falsely exported as a Gregorian yearly RRULE. iCalendar exports the original occurrence and preserves recurrence intent in an application-specific property.

The current release deliberately contains no public-holiday, tithi or festival dataset. Since 0.6.0 the web app computes tithi, lunar month, nakshatra, sunrise/sunset and festival dates on the device (`web/js/astro.js` for Sun/Moon positions and rise/set, `web/js/panchang.js` for tithi, lunations and festival rules, `web/js/parva.js` for UI glue); see docs/HOLIDAYS.md and docs/DECISIONS.md.
