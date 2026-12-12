# Original screenshot capture guide

Screenshots must be captured from a running project build, not mocked or copied from another calendar product.

## Required captures
- Desktop month view in Nepali/light theme.
- Desktop month view in English/dark theme.
- Selected-day details showing both BS and Gregorian dates.
- Compact widget with Gregorian secondary date.
- PWA on a narrow mobile viewport.
- PWA offline after the service worker has cached the app shell.

## Capture rules
- Use only synthetic personal events and the bundled MIT-attributed calendar row.
- Do not show private names, reminders, filesystem paths, account identifiers or notifications containing personal content.
- Capture actual OS/browser chrome only when it helps explain installation or widget behavior.
- Store approved images in docs/screenshots/ and add platform, app version and capture date to each caption.
- Do not mark screenshot evidence complete until the images are committed and reviewed.

No screenshots are currently committed; this guide is a preparation checklist, not proof of UI verification.
