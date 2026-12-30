# KRB Ecosystem Upgrade & Universal Widget Roadmap

All public repositories under [github.com/khemraj73-coder](https://github.com/khemraj73-coder) are scheduled to adopt the shared **`krb.widget.v1`** contract (`packages/krb-widgets/`) and common quality standards (offline-first, privacy-first, fast startup, automated tests, accessibility, honest release notes).

| Priority | Repository | Stack | Relevant Widgets (`krb.widget.v1`) |
|---|---|---|---|
| 1 (Done) | `krb-nepali-patro` | Python + PWA + Electron + Capacitor + Rust core | Today BS/AD/NS, Panchang, Sun/Moon, Muhurat/Kaal, Upcoming Festivals, Events & Tasks |
| 2 | `KRB-DOWNLOADER` | Python / CustomTkinter | Active downloads, live speed, progress, queue count |
| 3 | `pasal-khata` | Kotlin (Android) | Daily cashbook, total udharo due, today's sales summary |
| 4 | `retailflow-erp` | JavaScript | Sales today, low-stock alerts, pending dues |
| 5 | `OPSFLOW` | TypeScript | Active tasks, overdue deadlines, daily status |
| 6 | `Type-Mala` | Python / WebView2 / JS | Daily practice streak, WPM, accuracy |
| 7 | `barnamala-sikai` | JavaScript | Learning progress, completed letters, daily streak |
| 8 | `himal-video-player` | Dart / Flutter | Now playing, recent media, quick resume |
| 9 | `nepali-translit` & `nepali-translit-keyboard` | JS / Kotlin | Core library / IME (quick phrase/status widget where appropriate) |
| 10 | `HIMAL-OS` & `KRB-W10-PE` | HTML / PowerShell | OS-level system status & widget integration guidelines |

## Shared Standards
- Reuse `packages/krb-widgets/widget-sdk.js` (or matching native schema decoders) instead of duplicating incompatible widget JSON formats.
- Label web/PWA cards honestly as **In-App Widgets**.
- Use native OS widget APIs (Android `AppWidgetProvider`, iOS WidgetKit, desktop mini-windows) wherever supported.
- Never fabricate live data; show source, online/offline state, and freshness timestamp for any network-sourced metric.
