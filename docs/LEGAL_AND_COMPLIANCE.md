# Legal and compliance — simplified source policy

**Current project position:** the bundled calendar row has an explicit MIT attribution; ambiguous public-holiday and festival datasets have been removed from the current source tree.

This document is a practical project-maintainer record, not legal advice or a warranty about every jurisdiction.

## 1. Licences

- Original project code: MIT, in the root [LICENSE](../LICENSE).
- Bundled BS 2080-2089 calendar rows: upstream MIT data, with its original copyright and permission notice reproduced in [data/NOTICE](../src/krb_nepali_patro/data/NOTICE).
- No other third-party calendar, holiday, tithi, festival, image, font or branding dataset is bundled. Tithi and festival dates shown since 0.6.0 are computed by the app (own implementation of published astronomical formulas; Moon term table from MIT-licensed astronomia, see THIRD_PARTY_NOTICES.md) and labelled as computed, not official.
- The exact upstream revision and data-source chain are recorded in [DATA_SOURCES.md](DATA_SOURCES.md).

## 2. Removed content

Government Gazette/embassy holiday transcriptions, tithi and festival tables, and records whose exact dataset licence was unclear have been removed from the current tree. The app no longer presents public holidays or festival dates. Personal events entered by users remain local user data.

## 3. Historical Git history

A previous version of `DATA_LICENSE` included a CC0 statement for project-authored factual calendar data. That statement remains visible in public Git history. Replacing the current file does not erase the old commit or claim to revoke any valid historical dedication. The old bundled records are no longer in the current source tree. The current dataset is separately sourced and attributed under MIT. Do not claim the repository history has been purged.

## 4. Dependencies and distribution

- Core runtime dependencies remain empty.
- Optional desktop/export/build dependencies are listed in `pyproject.toml` and inventoried in [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).
- Preserve all dependency licence and notice files in source and binary distributions.
- Review exact per-platform bundled components before distributing frozen binaries; automated package inventories do not include every operating-system runtime or installer component.
- Source distribution is the simplest supported distribution route. Do not describe a binary as legally cleared solely because CI passes.

## 5. Accuracy and privacy

- BS 2080-2089 are currently included. Unsupported years raise a coverage error that names the supported range; the application must not extrapolate or invent month lengths. BS 2084-2089 are upstream projections for future years and should be verified for important dates.
- The upstream calendar is informational and is not an official government calendar or endorsement.
- Personal events and preferences are stored locally. Do not add analytics, remote sync, advertising, or telemetry without a separate privacy review and clear user consent.

## 6. Future data admission rule

A data source may be included only when its immutable revision, exact data licence, copyright notice, source lineage, accuracy limitations, and required attribution are documented. If the source's licence does not explicitly cover the dataset, do not bundle it. Never scrape another calendar app or commercial website.

This is a conservative engineering policy, not a legal opinion.
