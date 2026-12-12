# Data sources and provenance

**Current bundled data:** one BS 2083 month-length row, sourced from a clearly MIT-licensed open-source calendar dataset.

## Calendar data

- Project: [NepDate](https://github.com/sanamhub/NepDate)
- Pinned upstream revision: [01fab18d3ee7cfb62149816420a970d63327fc3b](https://github.com/sanamhub/NepDate/tree/01fab18d3ee7cfb62149816420a970d63327fc3b)
- Data file: [data/calendar/bs-calendar.json](https://github.com/sanamhub/NepDate/blob/01fab18d3ee7cfb62149816420a970d63327fc3b/data/calendar/bs-calendar.json)
- Upstream licence: MIT; see the original [data/NOTICE](https://github.com/sanamhub/NepDate/blob/01fab18d3ee7cfb62149816420a970d63327fc3b/data/NOTICE), reproduced in this repository at [src/krb_nepali_patro/data/NOTICE](../src/krb_nepali_patro/data/NOTICE).
- The JSON metadata identifies [RajuPrasai/NepDate](https://github.com/RajuPrasai/NepDate) commit `cb05cb65c7d3cb570c76992a8e83ed1e73213346`. The upstream data NOTICE separately says its data was extracted from commit `c6fff4f2f60ac01e31c086568320649627422ba1`. These are distinct revisions recorded by the upstream project; both carry MIT licensing notices. We preserve both references rather than silently treating them as the same commit.
- Cross-check: the BS 2083 month-length sequence was compared with the original [CalendarOffsets.cs](https://github.com/RajuPrasai/NepDate/blob/c6fff4f2f60ac01e31c086568320649627422ba1/src/NepDate/Core/Dictionaries/CalendarOffsets.cs) at the NOTICE's extraction commit. The 2083 twelve-month sequence matches exactly.

Only the 2083 month-length row is bundled. Its Gregorian start is calculated from the upstream epoch (BS 1901-01-01 = AD 1844-04-11) by summing the upstream month lengths for BS 1901–2082. The result is AD 2026-04-14. The month lengths are [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30].

This is an upstream open-source calendar result, not a claim of government endorsement or a claim that this project independently published an official calendar. Users should verify important dates against the relevant authority.

## Data deliberately not bundled

To keep provenance and reuse rights straightforward, the current release does not bundle:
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
5. Automated tests that verify the source row and derived Gregorian anchor.

If any of these checks fail, the dataset is not bundled.
