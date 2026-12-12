# Third-party software notices

**Inventory status:** preliminary engineering inventory; exact resolved versions and bundled components must be recorded for each release.

The core Python runtime currently declares no dependencies. Optional features and build tooling declare the packages below in `pyproject.toml`. The licence labels here are preliminary identifiers and must be checked against the exact installed distribution metadata and included licence texts before shipping.

| Component | Use | Preliminary licence identifier / review note |
|---|---|---|
| CustomTkinter | Desktop UI | MIT; verify exact package release and bundled assets |
| Plyer | Desktop notifications | BSD-3-Clause; verify exact release |
| Pystray | Optional system tray | LGPL family; verify exact version, linking model, notices and source/relinking obligations |
| Pillow | PNG export and tray image support | HPND/PIL; include exact licence notice |
| ReportLab | Optional PDF export | BSD-3-Clause; verify exact release |
| PyInstaller | Build-time frozen application | GPL with bootloader exception; inspect the exact bootloader exception and bundled bootloader obligations |
| pywin32 | Optional Windows startup shortcut | PSF-style licence; verify exact release and notices |
| Inno Setup | Windows installer build tool | Review the exact Inno Setup version's licence and redistribution terms; do not assume installer-builder permission also covers every bundled component |

The packaging workflow generates `third-party-licenses.json` from the installed environment. Keep that file with the corresponding release artifact and retain the exact build environment/package versions. The CI-generated inventory is not itself a complete SBOM and does not automatically include every operating-system library, installer component, font, or manually bundled file.

## Distribution requirements

Before binary redistribution:

1. Inspect exact installed package metadata and the full transitive dependency graph for each OS.
2. Include the applicable licence texts and copyright notices.
3. Review copyleft and exception obligations, especially the Pystray LGPL terms and PyInstaller bootloader exception.
4. Determine whether source code, relinking/replacement, installation information, or a written offer is required for the chosen distribution model.
5. Check installer and platform SDK/runtime terms independently.
6. Archive the exact inventory and review record with the release.

No third-party fonts or image assets are currently bundled; the project logo is original project artwork. Recheck this statement whenever assets change.

This file is not legal advice and does not certify compliance. If a package's exact licence or obligations cannot be verified, treat that component as not cleared for redistribution until reviewed.
