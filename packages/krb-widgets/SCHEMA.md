# KRB Universal Widget Framework — Schema v1.0

A shared, lightweight, privacy-first widget data contract designed for every application in the **KRB ecosystem**:
- `krb-nepali-patro` (Calendar, Panchang, Festivals, Reminders)
- `KRB-DOWNLOADER` (Active downloads, speed, queue)
- `pasal-khata` (Daily cashbook, udharo dues, summary)
- `retailflow-erp` (Sales, inventory alerts, dues)
- `OPSFLOW` (Tasks, deadlines, status)
- `Type-Mala` (Typing WPM, accuracy, daily practice)
- `barnamala-sikai` (Learning progress, streak)
- `himal-video-player` (Now playing, recent media)

## Envelope Format

Every widget payload emitted by any KRB application conforms to:

```json
{
  "schema": "krb.widget.v1",
  "appId": "com.khemraj.krbnepalipatro",
  "widgetId": "patro.today",
  "kind": "metric | list | calendar | status | progress",
  "size": "small | medium | large",
  "theme": "auto | light | dark | transparent",
  "language": "ne | en",
  "numerals": "ne | en",
  "updatedAt": "2026-12-30T16:15:00+05:45",
  "refreshAfterMinutes": 60,
  "deepLink": "krbpatro://today",
  "data": {}
}
```

## Platform Adapters

| Platform | Mechanism | Status |
|---|---|---|
| Android | `AppWidgetProvider` reading shared JSON written via Capacitor / native bridge | Template in `native/widgets/android/` |
| iOS | WidgetKit `TimelineProvider` reading App Group `widget_snapshot.json` | Template in `native/widgets/ios/` |
| Web / PWA | In-app Widget Dashboard + snapshot JSON exporter | Live in `src/krb_nepali_patro/web/js/widgets.js` |
| Desktop (Electron/Python) | Always-on-top mini widget window (`krb-patro-widget`) | Live in `src/krb_nepali_patro/ui/widget.py` |

**Honesty policy:** Web cards inside a browser or PWA are labeled **In-App Widgets** — never described as native OS home-screen widgets.
