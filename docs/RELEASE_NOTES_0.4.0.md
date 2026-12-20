# KRB NEPALI-PATRO 0.4.0 — BS 2080-2089 coverage

## Highlights
- Bundled BS 2080-2089 month-length rows from the same pinned MIT-licensed NepDate dataset; the previous release bundled only BS 2083.
- All ten rows were cross-checked against the original RajuPrasai/NepDate CalendarOffsets.cs table, which covers BS 2001-2089.
- Coverage errors now name the supported BS year range and AD date range.
- Tests cover range continuity, known new-year anchors, boundaries and every-day round trips across the bundled range.

## Limitations
- BS 2090 and later are not bundled: later rows in the upstream JSON are extrapolations beyond the original C# table.
- BS 2084-2089 are future-year upstream projections and may change after official publication; verify important dates.
- No public holiday or religious observance dates are provided.
- PWA notifications are best-effort while the app is open.
- The calendar is informational, not a government-issued calendar.
- The historical CC0 statement remains visible in prior Git commits; see docs/DATA_RIGHTS.md.
