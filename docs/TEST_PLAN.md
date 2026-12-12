# Test plan

- Month-length count, plausible bounds, year-day totals.
- BS→AD→BS and AD→BS→AD for every supported day.
- Official reference pairs.
- Weekday continuity across months and year boundaries.
- Clear unsupported-range errors.
- Nepal-time today uses Asia/Kathmandu, not host timezone.
- Provenance and data schema.
- CLI success and no-data behavior.
- Python 3.12/3.15 CI matrix; compatibility reported honestly.