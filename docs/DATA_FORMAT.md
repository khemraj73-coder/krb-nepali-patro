# Data format

The canonical calendar file is src/krb_nepali_patro/data/bs_calendar.json.

Top-level fields:
- schema_version: integer, currently 1.
- calendar: calendar system label.
- timezone: Asia/Kathmandu.
- months_en and months_ne: twelve month labels in English and Nepali.
- years: supported year records.

Each year record contains:
- year: Bikram Sambat year number.
- month_lengths: exactly twelve integer month lengths.
- days_in_year: sum of the twelve month lengths.
- ad_start: Gregorian date corresponding to BS month 1, day 1.
- source: pinned upstream source, immutable commit and licence.
- verified: whether the row is enabled for conversion.
- notes: provenance and accuracy limitations.

Only the pinned MIT-attributed BS 2080-2089 rows are bundled. The exact upstream copyright and permission notice is in src/krb_nepali_patro/data/NOTICE. The PWA mirror at src/krb_nepali_patro/web/data/bs_calendar.json must remain byte-identical.

No holiday or festival schema/data file is bundled. User-created events are stored separately in local SQLite or browser localStorage.
