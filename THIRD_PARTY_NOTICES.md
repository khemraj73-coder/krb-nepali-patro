# Third-party notices

## Calendar data

The BS 2083 month-length row is sourced from [NepDate](https://github.com/sanamhub/NepDate/tree/01fab18d3ee7cfb62149816420a970d63327fc3b/data/calendar/bs-calendar.json), pinned at commit `01fab18d3ee7cfb62149816420a970d63327fc3b`. The source file identifies RajuPrasai/NepDate commit `cb05cb65c7d3cb570c76992a8e83ed1e73213346` and declares MIT. The original upstream MIT notice is reproduced verbatim in [src/krb_nepali_patro/data/NOTICE](src/krb_nepali_patro/data/NOTICE). Retain it in any redistribution that includes the calendar row.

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

Development tools such as pytest, Ruff and pip-licenses are used only in development/CI. CI generates a machine-readable package inventory with versions and declared licence metadata for the exact tested environment. The package's own published licence and notice files remain authoritative; consult them when redistributing optional dependencies. Check that generated inventory when preparing a source or binary distribution.

The project removed optional tray, Windows COM startup and frozen-installer packaging integrations to avoid unnecessary copyleft/bootloader/installer obligations. The current repository does not bundle Pystray, python-xlib, pywin32, PyInstaller, Inno Setup, government publications, tithi/festival tables, commercial patro data, third-party fonts or third-party image assets.

Package metadata is a starting point, not a substitute for preserving the exact licence files shipped by a dependency. This notice does not claim legal approval in every jurisdiction.
