# Third-party software notices

**Inventory source:** Linux CI packaging environment, 2026-12-12. Exact versions, licence metadata and full discovered licence texts below were observed in generated `third-party-licenses.json` using pip-licenses 5.5.1. The attached JSON is the authoritative machine-generated record for that build. The project package itself is excluded because its original code is covered separately by the repository LICENSE. It is a build-environment inventory, not a guarantee that every listed package is linked into every platform binary or a complete inventory of operating-system components.

The core Python runtime currently declares no dependencies. Optional feature dependencies and build tools are declared in `pyproject.toml`. Licence metadata can differ from the licence of a particular bundled asset or component; review the complete licence files and notices in the release inventory before distribution.

## Direct and relevant packages observed

| Component | Version observed | Licence metadata observed | Use / review |
|---|---:|---|---|
| CustomTkinter | 6.0.0 | MIT License | Desktop UI. |
| darkdetect | 0.8.0 | BSD License | Desktop theme detection. |
| Plyer | 2.1.0 | MIT License | Desktop notifications. |
| pystray | 0.19.5 | LGPLv3 | Optional system tray; review dynamic linking, notices and relinking/source obligations. |
| Pillow | 13.0.0 | MIT-CMU | Optional PNG export and tray images; include the exact notice. |
| ReportLab | 5.1.3 | BSD License (package metadata points to its licence file) | Optional PDF export; verify exact licence text rather than assuming a BSD variant. |
| PyInstaller | 6.22.3 | GPLv2 with a special bootloader exception | Build-time frozen executable. Review the exact bootloader exception and any bundled bootloader obligations. |
| pyinstaller-hooks-contrib | 2026.11 | Apache Software License; GPLv2 | Build-time hooks; verify exact files and licence terms. |
| python-xlib | 0.33 | LGPLv2+ | Linux tray dependency; platform-specific LGPL review. |
| pywin32 | Not present in Linux inventory | Platform-specific; obtain from Windows release inventory | Optional Windows startup integration; do not infer the licence from Linux build. |
| Inno Setup | Not a Python package | Separate installer-builder terms | Review exact version's licence and redistribution terms. |

## Other packages present in the Linux build/test environment

The same inventory also included Pygments 2.21.0 (BSD-2-Clause), altgraph 0.17.5 (MIT), charset-normalizer 3.5.3 (MIT), iniconfig 2.3.1 (MIT), packaging 26.4 (Apache-2.0 OR BSD-2-Clause), pluggy 1.7.0 (MIT), pytest 9.2.0 (MIT), ruff 0.17.7 (MIT), setuptools 84.2.1 (MIT), and six 1.17.0 (MIT). These were present in the CI build/test environment; their inclusion in this inventory does not by itself mean they are embedded in the frozen application.

## Release inventory generation

Release workflows generate a JSON inventory with package version, licence metadata, and the discovered licence/NOTICE text using `pip-licenses --format=json --with-license-file --with-notice-file --no-license-path`. The inventory is placed beside the binary and in the Windows installer's `legal` directory. The Linux CI job also uploads an inventory artifact for review.

The generated inventory does not automatically capture every system DLL/shared library, Tcl/Tk runtime, compiler/runtime component, installer-builder component, or non-Python binary. Inspect each platform artifact and record additional notices where required.

## Distribution requirements

Before binary redistribution:

1. Inspect the exact direct and transitive dependency graph for each OS.
2. Read the included licence and NOTICE texts; do not rely only on a package's short metadata label.
3. Review copyleft and exception obligations, especially Pystray LGPL, python-xlib LGPL, PyInstaller's bootloader exception and pyinstaller-hooks-contrib's reported licences.
4. Include applicable copyright notices and licence texts.
5. Determine whether source code, relinking/replacement, installation information, or a written offer is required for the chosen distribution model.
6. Check installer, platform SDK/runtime, Tcl/Tk, and operating-system components independently.
7. Archive the exact per-platform inventory and review record with each release.

No third-party fonts or image assets are currently bundled; the project logo is original project artwork. Recheck this statement whenever assets change.

This file is not legal advice and does not certify compliance. If a package's exact licence or obligations cannot be verified, treat that component as not cleared for redistribution until reviewed.
