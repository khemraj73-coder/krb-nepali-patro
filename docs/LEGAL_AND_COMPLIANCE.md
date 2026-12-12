# Legal and compliance

**Last engineering review:** 2026-12-12  
**Overall status:** open — no formal legal clearance is claimed.

This is a project-maintainer compliance record, not legal advice, a legal opinion, or a warranty that the software is lawful in every jurisdiction.

## 1. Copyright and licence boundaries

- The root MIT `LICENSE` is intended to cover original project software code authored by the maintainer. File-specific third-party notices and data-rights exclusions take precedence.
- Government-sourced calendar and holiday data are **not** currently cleared for blanket redistribution. The earlier `DATA_LICENSE` revision in public Git history did state a CC0 dedication for project-authored factual calendar data. CC0 is intended to be irrevocable; the current notice does not purport to cancel a valid prior dedication. Its exact scope and whether the maintainer controlled the relevant rights require qualified legal review. See [DATA_RIGHTS.md](DATA_RIGHTS.md).
- Nepal's Copyright Act, 2059 (2002), sections 3(2), 4 and 40 are relevant together: section 3(2) addresses translations, arrangements, collections and machine-readable data/databases; section 4 excludes general data and specified categories; section 40 addresses Government of Nepal copyright in government-prepared works and authorization. The boundary between bare facts, official expression, translations and a structured compilation requires qualified review.
- Government source PDFs are linked for provenance but are not bundled. No endorsement by the Government of Nepal, MoHA, Embassy of Nepal, or NPNS is implied.
- Contributions must have documented provenance and compatible rights. Do not import data, text, branding, images, fonts, or UI from existing patro products/sites.

## 2. Third-party software and binary distribution

- Core runtime dependencies are empty in `pyproject.toml`.
- Optional dependencies and build tools are listed in [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).
- CI checks the dependency-free core and generates a package license inventory in the packaging job. That inventory is a starting point, not proof that every bundled binary component is compliant.
- Pystray's licence/redistribution model and PyInstaller's bootloader exception must be checked against the exact versions used in each release artifact.
- Verify transitive dependencies, bundled DLLs/shared libraries, Tcl/Tk and platform components, installer tooling, and any future fonts/icons individually. Keep the exact versioned inventory with each release.
- Do not distribute a binary until its complete dependency inventory and applicable notices have been reviewed. Where required, provide corresponding licence texts, source/offers, relinking or replacement rights, and installation information.

## 3. Privacy and user data

- The application is designed for local-first use: no account system, telemetry, advertising SDK, remote event sync, or automatic updater is implemented.
- Native personal events/preferences are stored locally; PWA events use browser localStorage. See [PRIVACY_MODEL.md](PRIVACY_MODEL.md).
- Notification permission is requested only after user action. Browser reminders are foreground-only; background delivery is not promised.
- Do not add analytics, crash reporting, remote sync, or an updater without a separate privacy/security review and clear user notice/consent.
- User-generated event data may contain personal information. Avoid collecting it and do not include it in diagnostic reports without explicit consent.

## 4. Accuracy and public-information disclaimer

- Only BS 2083 is currently verified. Unsupported years must remain clearly unsupported.
- Official government notices take precedence over the app. Holiday applicability can vary by audience, region, employer, or later government notice.
- Undated or awaiting-announcement observances must not be assigned guessed dates.
- The app is an informational tool, not an official government calendar, legal/employment advice, religious ruling, or guarantee of a day off.

## 5. Branding, accessibility, and release claims

- No trademark/name clearance has been completed for “KRB NEPALI-PATRO”; search and review relevant marks before commercial branding or app-store launch.
- No third-party fonts or image assets are currently bundled. Recheck this if assets are added.
- Accessibility implementation is a baseline only; do not claim WCAG conformance until tested against a defined version/level by competent reviewers.
- Code signing, installer reputation, privacy notices for distribution channels, and platform-specific store requirements remain release-specific checks.

## 6. Release-blocking review checklist

- [ ] Qualified copyright review of government-derived date and holiday data for intended distribution jurisdictions.
- [ ] Written legal assessment of the historical CC0 dedication in Git history, including scope, authority and irrevocability.\n- [ ] Written decision on any future data licensing; do not apply CC0 unless the rights-holder has authority over all included rights.
- [ ] Exact per-platform dependency, transitive dependency, PyInstaller bootloader, and installer licence review.
- [ ] Confirm third-party notices and any required source/relinking/offer obligations are included with each binary.
- [ ] Product-name/trademark clearance for intended markets and channels.
- [ ] Confirm privacy claims against the final shipped build and all network behavior.
- [ ] Review source citations, data accuracy disclaimers, and non-endorsement wording.
- [ ] Manual Windows/macOS install, update, uninstall, and data-retention tests.
- [ ] Accessibility and security review appropriate to the release scope.
- [ ] Maintainer records the reviewer, date, jurisdiction, scope, findings, and approval.

**Release rule:** do not label v1.0 or binary distribution “legally approved” until the applicable review gates above have been completed and documented. A passing CI run is not legal clearance.
