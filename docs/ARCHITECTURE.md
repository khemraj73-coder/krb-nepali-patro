# Architecture

- `core/calendar.py`: data-driven BS↔AD conversion; verified year coverage only.
- `core/holidays.py`: annual sourced holidays and scope.
- `core/events.py`: local SQLite events, WAL journaling, Nepal-time reminder calculation.
- `core/settings.py`: atomic JSON preferences.
- `core/export.py`: RFC 5545 iCalendar, CSV, HTML and optional PDF/PNG.
- `core/paths.py`: per-user and portable data locations.
- `ui/`: optional CustomTkinter desktop, compact widget, tray and accessibility labels.
- `web/`: plain-JavaScript offline PWA, localStorage events, service worker and install manifest.
- `data/`: canonical calendar and holiday JSON.
- `web/data/`: byte-identical mirrors of canonical JSON, verified by CI.
- `locales/` and `themes/`: owned Nepali-first language resources and palettes.

The core package has no runtime dependencies. Optional UI/export/tray integrations are imported only when their feature is invoked. No account, telemetry, analytics, remote event sync or automatic update check is included.

The PWA uses the browser's local storage and cache; it is not synchronized with the native desktop SQLite database. Browser notifications are best-effort while the PWA is open; the browser does not guarantee continuous background execution.

BS recurrence is defined in Bikram Sambat. Since month lengths vary, it is not falsely exported as a Gregorian yearly RRULE. iCalendar exports the original occurrence and preserves the recurrence intent in an application-specific property.
