# Third-party notices

## Calendar data

The BS 2080-2089 month-length rows are sourced from [NepDate](https://github.com/sanamhub/NepDate/tree/01fab18d3ee7cfb62149816420a970d63327fc3b/data/calendar/bs-calendar.json), pinned at commit `01fab18d3ee7cfb62149816420a970d63327fc3b`. The JSON metadata identifies RajuPrasai/NepDate commit `cb05cb65c7d3cb570c76992a8e83ed1e73213346`; the upstream data NOTICE separately names extraction commit `c6fff4f2f60ac01e31c086568320649627422ba1`. Both revisions carry MIT notices. The 2080-2089 month-length rows match the original CalendarOffsets.cs at the extraction commit, which covers BS 2001-2089. The original upstream MIT notice is reproduced verbatim in [src/krb_nepali_patro/data/NOTICE](src/krb_nepali_patro/data/NOTICE). Retain it in any redistribution that includes the calendar rows.

## Project code

Original KRB NEPALI-PATRO software code is licensed under the root [MIT LICENSE](LICENSE), copyright (c) 2026 Khemraj Bhattarai.

## Optional Python dependencies

These are optional and are not required by the core date-conversion library:

| Package | Feature | Declared licence metadata |
|---|---|---|
| CustomTkinter | Desktop UI | MIT |
| darkdetect | Desktop theme detection (transitive) | BSD |
| Plyer | Desktop notifications | MIT |
| Pillow | Optional PNG export | MIT-CMU |
| ReportLab | Optional PDF export | BSD |

Development tools such as pytest and Ruff are used only in development/CI. Before redistributing optional desktop/export dependencies, consult the exact package licence and notice files for the versions installed; package metadata alone is not a substitute for the licence text. Check that generated inventory when preparing a source or binary distribution.

The project removed optional tray, Windows COM startup and frozen-installer packaging integrations to avoid unnecessary copyleft/bootloader/installer obligations. The current repository does not bundle Pystray, python-xlib, pywin32, PyInstaller, Inno Setup, government publications, tithi/festival tables, commercial patro data, third-party fonts or third-party image assets.

Package metadata is a starting point, not a substitute for preserving the exact licence files shipped by a dependency. This notice does not claim legal approval in every jurisdiction.

## Build-time app shells (not part of the Python package)

- Electron (MIT) and electron-builder (MIT): Windows and macOS desktop shell in `desktop/`, fetched by CI only.
- Capacitor core, CLI, Android and iOS (MIT): Android and iOS shells generated in CI only.
- Capacitor Local Notifications, Capacitor Haptics and Capacitor Assets (MIT): native reminders, tap feedback and icon/splash generation, installed in CI only.
- electron-updater (MIT): desktop auto-update from GitHub Releases, bundled in the desktop app.
Their licence texts ship inside the built apps by those tools.

## App logo

The app logo (`src/krb_nepali_patro/web/icon.svg` and the PNG renderings in `web/`, `desktop/build/` and `assets/`) is original artwork created for this project and is covered by the project MIT licence. It contains no third-party artwork or fonts.
