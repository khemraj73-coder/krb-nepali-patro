# Accessibility

## Current baseline
- Web app uses semantic headings, forms, labels, buttons and live status regions.
- Calendar day buttons expose a full accessible date label and holiday context.
- Keyboard focus has a visible high-contrast outline.
- Responsive layout supports narrow mobile screens and larger displays.
- Desktop calendar cells use visible button text and keyboard arrow navigation.
- Text contrast is designed around dark foreground on light surfaces and inverse selected-day text.

## Known gaps before claiming WCAG conformance
- No automated screen-reader testing has been completed.
- CustomTkinter widget semantics vary by operating system and assistive technology.
- High-contrast mode, reduced-motion review and full keyboard-only walkthrough require manual testing.
- PDF and PNG exports are basic and do not embed a Nepali font; exported image/PDF output currently uses Latin labels for reliable fallback.
- No WCAG 2.2 AA conformance claim is made.
