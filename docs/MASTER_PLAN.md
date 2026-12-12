# Master plan

## Vision
Trustworthy, beautiful Nepali BS calendar as pure Python library, zero-setup desktop widget and offline PWA sharing one audited JSON source.

## Scope
BS/AD conversion, Nepal-time today, bilingual formatting, monthly calendar, official holidays, offline personal events, export and accessible UI.

## Non-goals
No copied patro UI/data/branding; no accounts/telemetry; no authoritative astrology; no guessed dates; no mandatory cloud.

## Success criteria
Every shipped year has primary provenance and two independent checks; full round-trip and weekday tests pass; timezone independent; core has no runtime dependencies; Nepali renders correctly; offline privacy and compliance pass.

## Risks
1. Calendar data accuracy and source rights (highest).
2. Conflicting panchang dates and late festival notices.
3. Python 3.15 GUI/build compatibility.
4. Font packaging/Windows rendering.
5. Crash-safe personal-event storage.

## Phases
1. Core and verified data; 2. holidays/date tools; 3. desktop; 4. widget/events; 5. export/settings/accessibility; 6. PWA; 7. packaging; 8. hardening; 9. community/v1.0. Each phase has its own exit criteria in prompts/.