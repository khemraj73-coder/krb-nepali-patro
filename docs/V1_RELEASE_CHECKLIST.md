# v1.0 release checklist

## Automated gates
- [ ] CI green on Python 3.12 and 3.15.
- [ ] Linux PyInstaller smoke build and dependency license inventory reviewed.
- [ ] Windows and macOS PyInstaller artifacts built and inspected.
- [ ] Windows Inno Setup installer generated and tested.
- [ ] Data provenance validator and PWA JSON parity pass.
- [ ] No unresolved critical defects.

## Manual product gates
- [ ] Clean Windows install, upgrade, uninstall and portable-mode test.
- [ ] macOS/Linux desktop startup, widget and tray smoke tests.
- [ ] Nepali font rendering and high-DPI layout verified.
- [ ] PWA install, offline cold-start and local reminder behavior verified on supported browsers.
- [ ] Keyboard-only and screen-reader review completed.
- [ ] PDF/PNG exports reviewed on target systems.

## Legal and governance gates
- [ ] Product name and trademark review completed.
- [ ] CC0 data dedication and source/database rights reviewed.
- [ ] Optional Pystray LGPL and PyInstaller bootloader exception reviewed.
- [ ] Inno Setup and other optional dependency licenses checked against exact release versions.
- [ ] Code signing and distribution terms decided.
- [ ] Repository issue labels and original screenshots committed.
- [ ] Maintainer explicitly approves the v1.0 tag and publication.

A checkbox must be supported by recorded evidence. A successful CI run does not satisfy manual or legal gates.
