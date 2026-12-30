# KRB Nepali Patro — Calendar PWA Performance Plan

**Status:** Baseline captured and Python core optimizations applied in v0.9.0.  
**Origin:** Draft PR #1 (`perf/calendar-pwa-memory-audit`), integrated and updated for BS 2080–2089.  
**Architecture:** Zero-dependency Python core/CLI with optional desktop/export extras, static offline-capable PWA, and standalone zero-dep Rust core crate (`crates/krb-patro-core`).

## Preserve the local-first architecture

Keep the calendar conversion core dependency-free. Desktop UI and PDF/PNG export dependencies remain optional. The PWA remains small, offline-capable and private, with personal events stored locally. Do not add remote holiday APIs, trackers or unnecessary frontend frameworks.

## Source-audit findings

- The browser app supports verified BS 2080–2089 (3,654 days) from bundled MIT-attributed calendar data; unsupported years remain explicitly rejected rather than guessed.
- Calendar render builds weekday and day-button nodes for the selected month; this is a small bounded view and does not need virtualization.
- Python `CalendarData.bundled()` is now cached via `functools.lru_cache(maxsize=1)` (from PR #2).
- Python `CalendarData.ad_to_bs()` now uses `bisect.bisect_right` over precomputed `_start_dates` (from PR #3).
- Web `calendar.js` uses indexed lookups (`Map` by year + binary search for `adToBs`).

## Optimization rules

1. Keep the current month view bounded to at most the days and controls needed for one month.
2. Avoid rerendering the whole calendar for unrelated event-form or reminder state changes.
3. Cache only the small immutable calendar lookup data; do not cache personal event records outside their local store.
4. Keep personal events/reminders local and bounded; preserve CSV/iCalendar export.
5. Keep PWA shell assets small, locally available and correctly versioned in the service worker.
6. Keep date arithmetic timezone-safe and exact; never broaden supported years without authoritative calendar data and tests.
7. Keep PDF/PNG libraries optional and load them only for export commands.
8. Avoid large images, remote fonts, continuous animations and third-party runtime scripts.

## Measurement

Measure cold/warm PWA load, offline launch, month switching, event list rendering, local storage read/write, service-worker cache size and memory after repeated month navigation. Record browser, OS, cache state and supported calendar data version.

## Acceptance gates

- Date conversion results remain identical for every supported date (BS 2080–2089).
- Unsupported BS years remain rejected with a clear message.
- Offline launch and personal event privacy remain intact.
- No unbounded memory growth during repeated month navigation.
- CSV/iCalendar export and optional PDF/PNG export remain correct.
- No new mandatory Python dependency or runtime network request.
