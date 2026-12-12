# Third-party notices

## NepDate calendar data

The BS 2083 month-length row in `src/krb_nepali_patro/data/bs_calendar.json` is sourced from:

- [NepDate calendar dataset](https://github.com/sanamhub/NepDate/tree/01fab18d3ee7cfb62149816420a970d63327fc3b/data/calendar/bs-calendar.json)
- Pinned hub revision: `01fab18d3ee7cfb62149816420a970d63327fc3b`
- Upstream data metadata: [RajuPrasai/NepDate](https://github.com/RajuPrasai/NepDate), commit `cb05cb65c7d3cb570c76992a8e83ed1e73213346`
- Licence: MIT
- Exact upstream data notice: [src/krb_nepali_patro/data/NOTICE](src/krb_nepali_patro/data/NOTICE)

The original upstream MIT copyright and permission text is reproduced verbatim in `data/NOTICE`. Retain it in redistributions that include the calendar row.

## Project code

Original KRB NEPALI-PATRO software code is licensed under the root [MIT LICENSE](LICENSE), copyright (c) 2026 Khemraj Bhattarai.

## Optional dependencies

Optional desktop, export and packaging dependencies are not required by the core date-conversion library. Their package licence metadata and notices are generated for each build by the release workflow. Preserve those generated notices with the corresponding binary. The inventory is a starting point and does not automatically cover every platform runtime or installer component.

No NepDate tithi, holiday or festival data is bundled. No government publication, commercial patro dataset, third-party font, or third-party image asset is included in the current data bundle.
