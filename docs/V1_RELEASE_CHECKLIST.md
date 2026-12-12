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
- [ ] Qualified review of Government of Nepal source/data rights for intended distribution jurisdictions; written findings archived.
- [ ] Historical CC0 notice in Git history reviewed by qualified counsel for scope, authority and irrevocability.\n- [ ] Future data licence decision documented. Do not apply CC0 unless the project has authority over every included right and component.
- [ ] Exact direct and transitive dependency licences, Pystray LGPL obligations, PyInstaller bootloader exception, Tcl/Tk/platform libraries and installer terms reviewed.
- [ ] Required third-party notices, licence texts, source/relinking/installation information and offers included where applicable.
- [ ] Product name/trademark clearance completed for intended markets and distribution channels.
- [ ] Privacy claims checked against the final shipped binaries and network behavior.
- [ ] Source citations, date accuracy limitations and non-endorsement wording reviewed.
- [ ] Code signing and distribution terms decided.
- [ ] Repository issue labels and original screenshots committed.
- [ ] Maintainer explicitly approves the v1.0 tag and publication.

A checkbox must be supported by recorded evidence. A successful CI run does not satisfy manual or legal gates. No release may be described as legally approved without a qualified written review.
