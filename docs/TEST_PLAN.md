# Test plan

## Automated
- Month-length count, plausible bounds, year-day totals and provenance.
- BS→AD→BS and AD→BS→AD for every supported day.
- Official reference pairs and unsupported-range errors.
- Nepal-time current date and reminder calculations.
- Holiday scopes, date ranges and pending-announcement behavior.
- SQLite event CRUD, persistence after reopening, recurrence and reminder scheduling.
- Atomic settings save, nested defaults and input validation.
- ICS timezone metadata, escaping and 75-octet UTF-8 line folding.
- CSV/HTML output structure and optional PDF/PNG import behavior.
- PWA manifest/service worker/static file checks and byte-identical data parity.
- JavaScript syntax checks for application and service worker.
- PyInstaller spec, installer script and portable mode static checks.
- Python 3.12/3.15 CI matrix, Ruff, licence/data/web/release validators.

## Manual release gates
- Open desktop and widget on clean Windows, macOS and Linux devices.
- Verify Nepali fonts, screen scaling, window positioning, startup shortcut, tray lifecycle and OS notifications.
- Install PWA over HTTPS on supported browsers; verify offline after a cold restart and inspect install prompt/icon behavior.
- Validate PDF and PNG on systems with Nepali fonts and screen readers.
- Test Windows installer install/upgrade/uninstall and portable mode on a clean VM.
- Run keyboard-only and NVDA/VoiceOver/Orca screen-reader walkthroughs.
- Verify dependency license texts and obtain qualified legal review.

CI is not a substitute for these manual gates.
