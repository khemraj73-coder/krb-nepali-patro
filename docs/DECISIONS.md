# Decisions

## 2026-12-12 — Data-first conversion
BS month lengths vary. Use explicit month-length arrays and Gregorian year anchor; reject dates outside verified coverage.

## 2026-12-12 — Verified BS 2083 reconstruction
Accept the 2083 month-length sequence using primary official evidence: the MoHA Nepal Gazette's full twelve-month Saturday-date list uniquely determines the first eleven lengths when combined with the 29–32-day constraint; the official Embassy of Nepal, Pretoria notice gives the complete 365-day 2083 date span, determining Chaitra's final 30 days. Do not substitute third-party calendar-app data.

## 2026-12-12 — Holiday provenance and scope
Annual holiday data records the exact MoHA Gazette source and official cross-checks. Model national, regional, community and restricted holidays separately. Unknown Eid dates and Siruwa Pawani's uninspected date remain undated.

## 2026-12-12 — Tentative festival dates
Tithi-based festival dates remain tentative until an official annual notice or inspectable approved Panchanga confirms them. Never invent dates.

## 2026-12-12 — Desktop UI boundary
Keep calendar grid construction, navigation, locale loading and theme validation independent of the GUI toolkit. CustomTkinter is optional and lazily imported.

## 2026-12-12 — Localization and themes
Nepali is the default locale; English is fully translated. Light and dark palettes are project-owned JSON tokens.

## 2026-12-12 — Local event storage
Use SQLite WAL and synchronous FULL with parameterized statements, integrity checks, corruption preservation and connection closure. Store BS date components and Nepal local wall-clock time; do not use host-local timezone assumptions. BS yearly recurrence stays distinct from Gregorian recurrence.

## 2026-12-12 — Settings persistence
Use a small JSON file with tempfile + fsync + atomic replace. Preserve corrupt settings for recovery. Defaults are local-only, Nepali, light, and update checks off.

## 2026-12-12 — PWA parity and offline behavior
Keep the browser implementation plain JavaScript and mirror canonical JSON byte-for-byte. Service worker precaches the app shell and datasets; no backend or analytics. Browser notification delivery is foreground/best-effort.

## 2026-12-12 — Export semantics
Use RFC 5545 TZID Asia/Kathmandu. Fold content lines by UTF-8 octets. Do not encode variable-length BS annual recurrence as Gregorian RRULE; preserve it as an X-property instead.

## 2026-12-12 — Packaging and licenses
Build PyInstaller artifacts on each target OS because PyInstaller is not a cross-compiler. Inno Setup is Windows-only. Keep build workflow manually dispatched. Optional LGPL/GPL-related tooling requires human license review before binary publication. Linux PyInstaller smoke build is part of CI; Windows/macOS builds remain release-workflow checks.

## 2026-12-12 — Data rights and licence boundary
Replace the current blanket CC0 wording with a conservative data-rights notice. Do not claim the historical CC0 declaration has been revoked: it was publicly committed and CC0 is intended to be irrevocable. Its scope and the maintainer's authority over the relevant data components require qualified legal assessment. The repository's MIT licence is scoped to original project software code; government-derived data and third-party materials are not covered by that grant. Package legal/provenance notices with release artifacts.

## 2026-12-12 — Release gate
Do not tag/publish v1.0 until clean-machine tests, legal review, official source audit, accessibility walkthrough and maintainer approval are complete.
