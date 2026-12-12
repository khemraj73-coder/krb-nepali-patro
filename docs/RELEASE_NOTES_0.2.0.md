# KRB NEPALI-PATRO 0.2.0 — Release candidate notes

## Highlights
- Local SQLite events, BS yearly recurrence metadata and Nepal-time reminder scheduling.
- Compact always-on-top widget, optional tray controller and explicit Windows startup helper.
- Atomic local preferences, first-run welcome and language/theme settings.
- CSV, RFC 5545 iCalendar, HTML, optional PDF and PNG exports.
- Offline-capable plain-JavaScript PWA with install manifest, service worker, converter, local events and foreground notifications.
- PyInstaller spec, Inno Setup installer, portable mode and cross-platform build workflow.
- Expanded data parity, JavaScript, release configuration, persistence and export checks.

## Limitations and release gates
- PWA notifications are best-effort while the app is open; browsers do not guarantee continuous background execution.
- Only verified BS 2083 is included.
- BS recurrence is not mapped to Gregorian RRULE.
- Native GUI, tray, OS notification and installer artifacts require clean target-platform testing.
- Optional LGPL/GPL-related tooling requires legal review.
- No PyPI publication, code signing, legal clearance, WCAG conformance or maintainer v1.0 approval is implied.
