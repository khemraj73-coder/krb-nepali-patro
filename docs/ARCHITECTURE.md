# Architecture

- core/: standard-library-only Python engine.
- data/: shared JSON source for Python and future JS.
- ui/: CustomTkinter desktop layer in Phase 3.
- web/: plain-JS PWA in Phase 6.
- locales/: ne default, en fallback.
- themes/: JSON theme presets.
- _meta.py: branding source of truth.

Conversion uses explicit Gregorian year anchors plus month-length tables; never a fixed BS/AD offset.