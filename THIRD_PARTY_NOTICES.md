# Third-party notices

The core Python library has no runtime dependencies.

Optional dependencies are loaded only for the related feature:
- CustomTkinter — MIT; desktop UI.
- Plyer — BSD-3-Clause; desktop notifications.
- Pystray — LGPL-3.0; optional system tray. Dynamic-linking and redistribution implications require human legal review.
- Pillow — HPND/PIL license; optional PNG export and tray icon.
- ReportLab — BSD-3-Clause; optional PDF export.
- PyInstaller — GPL-2.0 with bootloader exception; build-time tool. Confirm the current exception and distribution obligations before distributing frozen binaries.
- pywin32 — PSF license; optional Windows startup shortcut.
- Inno Setup — permissive Inno Setup license; installer build tool. Review the current version's terms before redistribution.

No third-party fonts or image assets are currently bundled. The project logo is original project artwork.

License identifiers are an engineering inventory, not legal advice. Check the exact installed release metadata and complete a qualified legal review before public binary distribution. The optional tray dependency and PyInstaller bootloader are explicit release-review items.
