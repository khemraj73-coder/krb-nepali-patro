# Changelog

## Unreleased
- Added verified BS 2083 calendar data from official Government of Nepal Gazette and Embassy of Nepal date evidence.
- Added full 365-day BS↔AD round-trip and official reference-date regression tests.
- Added official 2083 holiday dataset with national, regional, community and restricted scopes, including pending-date records.
- Added holiday lookup by date/month and explicit pending-announcement queries.
- Added festival registry that keeps tentative dates hidden unless explicitly requested.
- Added bilingual BS date parsing/formatting, Nepali/English digit parsing, day/month arithmetic, date difference and BS age helpers.
- Expanded CLI with holiday, add-days, age and optional desktop commands.
- Added a Nepali-first CustomTkinter desktop calendar with BS/AD day cells, month navigation, selected-day details and holiday labels.
- Added JSON light/dark themes, Nepali/English locale switching, locale fallback and translation key-parity validation.
- Added headless tests for desktop calendar model, keyboard navigation, themes and localization.
- Added optional `desktop` dependency extra; the core library remains free of runtime GUI dependencies.
