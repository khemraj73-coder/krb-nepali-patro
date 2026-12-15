# KRB Nepali Patro — Calendar PWA Performance Plan

**Status:** Static source audit completed; profiling and implementation pending.  
**Branch:** `perf/calendar-pwa-memory-audit`  
**Architecture:** Zero-dependency Python core/CLI with optional desktop/export extras and static offline-capable PWA.

## Preserve the local-first architecture

Keep the calendar conversion core dependency-free. Desktop UI, PDF/PNG export dependencies remain optional. The PWA should stay small, offline-capable and private, with personal events stored locally. Do not add remote holiday APIs, trackers or unnecessary frontend frameworks.

## Source-audit findings

- The browser app renders a single 12-month BS year from bundled calendar data; only BS 2083 is supported and unsupported years must remain explicit rather than guessed.
- Calendar render builds weekday and day-button nodes for the selected month; this is a small bounded view and should not need virtualization.
- BS-to-AD conversion uses month-length prefix summation; the data set is small, so precomputation should be justified by benchmarks rather than assumed necessary.
- AD-to-BS scans the bundled year rows; currently this is deliberately small and bounded.
- The Python core has zero runtime dependencies; desktop and export libraries are optional extras.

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

Measure cold/warm PWA load, offline launch, month switching, event list rendering, local storage read/write, service-worker cache size and memory after repeated month navigation. Test desktop and mobile viewport widths and include a low-end Android device. Record browser, OS, cache state and supported calendar data version.

## Acceptance gates

- Date conversion results remain identical for every supported date.
- Unsupported BS years remain rejected with a clear message.
- Offline launch and personal event privacy remain intact.
- No unbounded memory growth during repeated month navigation.
- CSV/iCalendar export and optional PDF/PNG export remain correct.
- No new mandatory Python dependency or runtime network request.

## Safe sequence

Capture PWA and Python baselines; profile calendar render and date conversion; optimize only measured bottlenecks; run pytest, lint and PWA/browser tests; verify offline behavior after service-worker updates.

## Non-goals

No guessed future calendar rows, no third-party holiday scraping, no mandatory dependencies and no performance claims without measurements.