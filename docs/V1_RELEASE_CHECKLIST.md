# Source/PWA release checklist

## Automated
- [x] CI green on Python 3.12 and 3.15 before the BS 2080-2089 extension (run [49029082005](https://github.com/khemraj73-coder/krb-nepali-patro/actions/runs/49029082005)).
- [x] Calendar data validator confirms the pinned upstream MIT rows (BS 2080-2089) and exact NOTICE.
- [x] No holiday/festival dataset exists in the current source tree or PWA.
- [x] PWA data mirror and service-worker precache pass.
- [x] Ruff, JavaScript syntax and full test suite pass.
- [x] Optional export tests pass with their extras installed.
- [x] Local Windows/Python 3.12 re-verification on 2026-12-20 after the extension: 48 passed; Ruff, all validators and Node syntax checks pass.

## Manual product checks
- [ ] PWA installs and cold-starts offline after first successful load.
- [ ] Date conversion, month navigation and unsupported-year errors work.
- [ ] Personal events persist locally and can be exported.
- [ ] Desktop UI and notifications work on a supported machine.
- [ ] Nepali font rendering, keyboard navigation and screen-reader behavior reviewed.

## Licence and provenance checks
- [ ] Root MIT licence is included.
- [ ] Upstream NepDate MIT data notice is included unchanged.
- [ ] Upstream source commit and data lineage remain documented.
- [ ] Exact licence files for any optional dependency included in a distribution are preserved.
- [ ] No unlicensed holiday, tithi, festival, image, font or scraped website data is added.
- [ ] README and UI do not imply official government status or endorsement.
- [ ] Historical CC0 notice caveat is retained in DATA_LICENSE and docs/DATA_RIGHTS.md.

The project distributes source/PWA rather than frozen installers. A successful CI run is not a guarantee of legal compliance in every jurisdiction.
