# Privacy model

- No accounts, remote database, analytics, telemetry or advertising SDK.
- Native event data is stored in a local SQLite database under the user's OS data directory.
- Preferences are stored as local JSON and atomically replaced on save.
- PWA event data uses browser localStorage on the current origin/device.
- PWA service worker caches only the app shell and bundled JSON data.
- Notification permission is requested only after an explicit user action.
- Backup, .ics import/export, print and share files are created and read on the device; nothing is uploaded. "Add to Google Calendar" only opens a link the user taps; shared event links keep the event in the URL fragment.
- The web app, PWA and phone apps make no update or network checks after loading. The packaged desktop app checks this project's GitHub Releases for updates (electron-updater); it sends no personal data and can be switched off from the tray menu.
- The diary PIN is a privacy screen, not encryption: diary notes are stored unencrypted on the device and in JSON backups. The PIN itself is kept only as a salted hash.
- To-dos, diary notes and money entries stay in local storage on the device, like events.
- Users can remove native events by deleting the local data directory and browser events by clearing this site's storage.
- Back up event data before uninstalling; uninstallers do not silently delete user data.
