# KRB NEPALI-PATRO 0.3.0 — Simplified source and data licensing

## Highlights
- BS 2083 ↔ Gregorian conversion uses a pinned MIT-licensed NepDate data row, with the original upstream MIT notice preserved.
- Removed Government Gazette/embassy holiday transcriptions, tithi/festival datasets and the associated UI/CLI features.
- Removed the optional tray, Windows COM startup, PyInstaller and Inno Setup chain; the project distributes source and PWA.
- The core remains dependency-free; desktop and PDF/PNG export stay optional extras.
- PWA selected-day state is exposed with `aria-pressed` and day labels are built from DOM text nodes.

## Limitations
- Only BS 2083 is bundled. Unsupported years raise a coverage error.
- No public holiday or religious observance dates are provided.
- PWA notifications are best-effort while the app is open.
- The calendar is informational, not a government-issued calendar.
- The historical CC0 statement remains visible in prior Git commits; see docs/DATA_RIGHTS.md.
