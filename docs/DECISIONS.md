# Decisions

## 2026-12-12 — Data-first conversion
BS month lengths vary. Use explicit month-length arrays and Gregorian year anchor; reject dates outside verified coverage.

## 2026-12-12 — No guessed calendar rows
The official Ministry of Home Affairs 2083 gazette and the official Nepal Panchanga Nirnayak Development Committee 2083 Panchanga page/publication notice are available. The official Panchanga page exposes a downloadable attachment, but its month-length table could not be inspected through the available interface. MoHA holiday notices do not establish every month length. Secondary calendar sites are not accepted as calendar-data sources. Therefore bs_calendar.json remains empty.

## 2026-12-12 — Strict record validation
Reject malformed month arrays, duplicate BS years, overlapping Gregorian coverage and discontinuous adjacent BS years. Store month lengths immutably. AD conversion accepts date values, not datetime values.

## 2026-12-12 — CC0 data
CC0 is selected for project-authored factual calendar data to maximize reuse. Third-party documents are not copied. Human review required for database rights and jurisdiction-specific terms.

## 2026-12-12 — Names
GitHub repository path exists. PyPI name availability could not be confirmed through accessible registry lookup; check manually before publishing.
