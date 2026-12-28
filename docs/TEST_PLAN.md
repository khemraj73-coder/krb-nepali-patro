# Test plan

## Automated
- Calendar BS 2080-2089 month lengths, date conversion, reverse conversion and coverage errors.
- Date arithmetic and age calculations.
- Personal event storage, reminders, recurrence and corruption recovery.
- iCalendar/CSV/HTML and optional PDF/PNG exports.
- PWA structure, offline shell, data mirror parity and JavaScript syntax.
- Data source commit, MIT notice and exclusion of holiday/festival datasets.
- Dependency policy and source distribution notice bundle.

## Manual
- Desktop rendering and Nepali font support.
- PWA installation, first offline load and cold offline restart.
- Local event persistence and reminder behavior.
- Keyboard-only and screen-reader review.
- PDF/PNG output on a machine with optional export dependencies.

## Data scope
Only the pinned MIT-attributed BS 2080-2089 rows are bundled. The app must not show copied holiday, tithi or festival data; computed tithi/festival dates are checked by `tests/js/panchang_check.mjs` (run by `tests/test_panchang.py` and CI) against publicly reported dates. Unsupported years must raise coverage errors rather than extrapolate.
