# Decisions

## 2026-12-12 — Data-first conversion
BS month lengths vary. Use explicit month-length arrays and Gregorian year anchor; reject dates outside verified coverage.

## 2026-12-12 — Verified BS 2083 reconstruction
Accept the 2083 month-length sequence using primary official evidence: the MoHA Nepal Gazette's full twelve-month Saturday-date list uniquely determines the first eleven lengths when combined with the 29–32-day constraint; the official Embassy of Nepal, Pretoria notice gives the complete 365-day 2083 date span, determining Chaitra's final 30 days. Its explicit Gregorian/BS anchors are regression-tested. Do not substitute third-party calendar-app data.

## 2026-12-12 — Holiday provenance and scope
Annual holiday data records the exact MoHA Gazette source and official cross-checks. Model national, regional, community and restricted holidays separately so a scoped leave day is not represented as universal. Unknown Eid dates and Siruwa Pawani's uninspected date remain undated.

## 2026-12-12 — Tentative festival dates
Tithi-based festival dates remain tentative until an official annual notice or inspectable approved Panchanga confirms them. The app must not invent dates or import data from other patro apps/sites.

## 2026-12-12 — Strict record validation
Reject malformed month arrays, duplicate BS years, overlapping Gregorian coverage and discontinuous adjacent BS years. Store month lengths immutably. AD conversion accepts date values, not datetime values.

## 2026-12-12 — Desktop UI boundary
Keep calendar grid construction, navigation, locale loading and theme validation independent of the GUI toolkit. Load CustomTkinter only when the desktop launcher is invoked and expose it as an optional dependency, so library and CLI users do not need a GUI installation. Use Monday-first weeks and show Gregorian dates as secondary labels. Keyboard navigation uses the same tested BS date arithmetic as the library.

## 2026-12-12 — Localization and themes
Nepali is the default locale; English is fully translated. Unknown locale identifiers fall back to Nepali, while missing individual translations fall back to the Nepali base dictionary. Locale parity is tested. Light and dark palettes are project-owned JSON tokens rather than imported third-party themes.

## 2026-12-12 — CC0 data
CC0 is selected for project-authored factual calendar data to maximize reuse. Third-party documents are not copied. Human review required for database rights and jurisdiction-specific terms.

## 2026-12-12 — Names
GitHub repository path exists. PyPI name availability could not be confirmed through accessible registry lookup; check manually before publishing.
