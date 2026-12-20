# Data rights and attribution

## Current bundled content

The current tree bundles only BS 2080-2089 calendar month-length rows from the MIT-licensed [NepDate dataset](https://github.com/sanamhub/NepDate/tree/01fab18d3ee7cfb62149816420a970d63327fc3b/data/calendar/bs-calendar.json). The source's exact MIT data notice is reproduced at [data/NOTICE](../src/krb_nepali_patro/data/NOTICE). The JSON metadata identifies RajuPrasai/NepDate commit `cb05cb65c7d3cb570c76992a8e83ed1e73213346`; the upstream data NOTICE separately names extraction commit `c6fff4f2f60ac01e31c086568320649627422ba1`. Both revisions carry MIT notices. The 2080-2089 month-length rows were cross-checked against the original CalendarOffsets.cs at the extraction commit and match exactly; that table covers BS 2001-2089, so later upstream rows are not bundled. Both references are retained because the upstream project records them separately.

The project's own software code is separately licensed under the root MIT [LICENSE](../LICENSE). The upstream calendar row is not represented as original work by this project.

## Excluded content

The current tree contains no bundled Government of Nepal Gazette/embassy holiday transcription, tithi table, festival dataset, third-party calendar artwork, or data copied from commercial calendar websites/apps. These features were removed because their exact reuse permissions were not established to the standard this project now requires.

The application continues to support personal events entered by the user; these are user data, stored locally.

## Historical Git notice

A prior version of the root `DATA_LICENSE` file stated that project-authored factual calendar data was dedicated under CC0 1.0 Universal. That statement remains part of the public Git history. This repository does not claim that editing the current file erased or legally revoked the old notice. The old bundled records have been removed from the current source tree. The current bundled row comes from the separately attributed MIT-licensed NepDate dataset.

## Reuse conditions

- Retain the upstream MIT copyright and permission notice in [data/NOTICE](../src/krb_nepali_patro/data/NOTICE).
- Retain the project's own root MIT licence for original code.
- Do not imply affiliation with or endorsement by the Government of Nepal or NepDate.
- Do not add another data source unless its exact data licence and provenance are verified and documented.

This file documents provenance and project policy. It is not legal advice or a guarantee about all jurisdictions.
