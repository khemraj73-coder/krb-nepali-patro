# Decisions

## 2026-12-12 — Data-first conversion
BS month lengths vary. Use explicit month-length arrays and Gregorian year anchor; reject dates outside verified coverage.

## 2026-12-12 — No guessed calendar rows
The official Ministry of Home Affairs 2083 Nepal Gazette is inspectable and provides all months' Saturday-date tables plus weekday/date anchors. These can mathematically constrain candidate month lengths. The Department of Passports independently repeats selected holiday dates/weekdays. The official NPNS 2083 Panchanga page and Government of Nepal 2083 calendar/diary record are also located, but the full approved month-length table is not currently inspectable. Candidate reconstruction is not enough to satisfy the project's source verification rule; bs_calendar.json remains empty until the approved calendar is directly inspected and the full sequence is independently checked.

## 2026-12-12 — Strict record validation
Reject malformed month arrays, duplicate BS years, overlapping Gregorian coverage and discontinuous adjacent BS years. Store month lengths immutably. AD conversion accepts date values, not datetime values.

## 2026-12-12 — CC0 data
CC0 is selected for project-authored factual calendar data to maximize reuse. Third-party documents are not copied. Human review required for database rights and jurisdiction-specific terms.

## 2026-12-12 — Names
GitHub repository path exists. PyPI name availability could not be confirmed through accessible registry lookup; check manually before publishing.
