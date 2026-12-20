# Data sources and provenance

**Current bundled data:** BS 2080-2089 month-length rows, sourced from a clearly MIT-licensed open-source calendar dataset.

## Calendar data

- Project: [NepDate](https://github.com/sanamhub/NepDate)
- Pinned upstream revision: [01fab18d3ee7cfb62149816420a970d63327fc3b](https://github.com/sanamhub/NepDate/tree/01fab18d3ee7cfb62149816420a970d63327fc3b)
- Data file: [data/calendar/bs-calendar.json](https://github.com/sanamhub/NepDate/blob/01fab18d3ee7cfb62149816420a970d63327fc3b/data/calendar/bs-calendar.json)
- Upstream licence: MIT; see the original [data/NOTICE](https://github.com/sanamhub/NepDate/blob/01fab18d3ee7cfb62149816420a970d63327fc3b/data/NOTICE), reproduced in this repository at [src/krb_nepali_patro/data/NOTICE](../src/krb_nepali_patro/data/NOTICE).
- The JSON metadata identifies [RajuPrasai/NepDate](https://github.com/RajuPrasai/NepDate) commit `cb05cb65c7d3cb570c76992a8e83ed1e73213346`. The upstream data NOTICE separately says its data was extracted from commit `c6fff4f2f60ac01e31c086568320649627422ba1`. These are distinct revisions recorded by the upstream project; both carry MIT licensing notices. We preserve both references rather than silently treating them as the same commit.
- Cross-check: the BS 2080-2089 month-length sequences were compared with the original [CalendarOffsets.cs](https://github.com/RajuPrasai/NepDate/blob/c6fff4f2f60ac01e31c086568320649627422ba1/src/NepDate/Core/Dictionaries/CalendarOffsets.cs) at the NOTICE's extraction commit. All ten sequences match exactly. That C# table covers BS 2001-2089 (`BaseYear = 2001`, `YearCount = 89`).

## Why the range is BS 2080-2089

The upstream JSON extends to BS 2199, but the original RajuPrasai/NepDate table it was extracted from ends at BS 2089. Rows after 2089 are extrapolated by the downstream project rather than present in the original table, so this project deliberately stops at 2089 instead of treating them as sourced data.

Each bundled Gregorian start is calculated from the upstream epoch (BS 1901-01-01 = AD 1844-04-11) by summing the upstream month lengths for the preceding years:

- BS 2080-01-01 = AD 2023-04-14
- BS 2083-01-01 = AD 2026-04-14
- BS 2089-01-01 = AD 2032-04-15; BS 2089 ends AD 2033-04-14

The 2080-2083 new-year anchors match the widely used Nepali New Year dates (2023-04-14, 2024-04-13, 2025-04-14, 2026-04-14). BS 2084-2089 are future years at bundling time: their month lengths come from the upstream table but have not been confirmed against a later official publication, so the app labels them as upstream projections.

This is an upstream open-source calendar result, not a claim of government endorsement or a claim that this project independently published an official calendar. Users should verify important dates against the relevant authority.

## Data deliberately not bundled

To keep provenance and reuse rights straightforward, the current release does not bundle:
- Calendar rows outside BS 2080-2089, including upstream extrapolations after 2089.
- Government Gazette or embassy holiday transcriptions.
- Tithi or astronomical calendar tables.
- Festival dates, religious observance dates, or event catalogues from third parties.
- Data scraped or copied from other Nepali calendar websites/apps.

Personal events created by a user are stored locally and are not part of the bundled calendar dataset.

## Future additions

A future data source may be added only when all of the following are recorded before integration:
1. Exact source repository and immutable commit/release.
2. Explicit licence covering both the code and the exact dataset being reused.
3. Required copyright and attribution notices copied without alteration.
4. Scope and accuracy limitations stated in the UI and docs.
5. Automated tests that verify the source rows and derived Gregorian anchors.

If any of these checks fail, the dataset is not bundled.
