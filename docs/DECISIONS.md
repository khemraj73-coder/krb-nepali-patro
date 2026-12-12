# Decisions

## 2026-12-12 — Data-first conversion
BS month lengths vary. Use explicit month-length arrays and Gregorian year anchor; reject dates outside verified coverage.

## 2026-12-12 — Verified BS 2083 reconstruction
Accept the 2083 month-length sequence using primary official evidence: the MoHA Nepal Gazette's full twelve-month Saturday-date list uniquely determines the first eleven lengths when combined with the 29–32-day constraint; the official Embassy of Nepal, Pretoria notice gives the complete 365-day 2083 date span, determining Chaitra's final 30 days. Its explicit Gregorian/BS anchors are regression-tested. Do not substitute third-party calendar-app data.

## 2026-12-12 — Strict record validation
Reject malformed month arrays, duplicate BS years, overlapping Gregorian coverage and discontinuous adjacent BS years. Store month lengths immutably. AD conversion accepts date values, not datetime values.

## 2026-12-12 — CC0 data
CC0 is selected for project-authored factual calendar data to maximize reuse. Third-party documents are not copied. Human review required for database rights and jurisdiction-specific terms.

## 2026-12-12 — Names
GitHub repository path exists. PyPI name availability could not be confirmed through accessible registry lookup; check manually before publishing.
