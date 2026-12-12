# Data sources

Checked 2026-12-12.

## Primary official sources

1. **Ministry of Home Affairs, Government of Nepal — Nepal Gazette, Khanda 75, Sankhya 67, Part 5, dated 2082/11/18.** Official 2083 public-holiday notice. Page 2 (PDF page index 1) lists every Saturday date for all twelve BS months and weekday/date anchors including 1 Baisakh Tuesday and 18 Baisakh Friday. The first Saturday day number gives each month's start weekday. Since every BS month is 29–32 days, the weekday change between consecutive month starts uniquely determines each of the first eleven month lengths. [Official PDF](https://www.moha.gov.np/upload/e66443e81e8cc9c4fa5c099a1fb1bb87/files/%E0%A5%A8%E0%A5%A6%E0%A5%AE%E0%A5%A9_%E0%A4%B8%E0%A4%BE%E0%A4%B2%E0%A4%95%E0%A5%8B_%E0%A4%B8%E0%A4%BE%E0%A4%B0%E0%A5%8D%E0%A4%B5%E0%A4%9C%E0%A4%A8%E0%A4%BF%E0%A4%95_%E0%A4%B5%E0%A4%BF%E0%A4%A6%E0%A4%BE_%2867_11_18%29.pdf)
2. **Embassy of Nepal, Pretoria — Holiday for 2083.** Official government-hosted notice states the Nepali year span as 14 April 2026–13 April 2027 and supplies independent date/day anchors including 1 Baisakh 14 April 2026 Tuesday, 1 Magh 15 January 2027, 7 Falgun 19 February 2027 and 12 Chaitra 26 March 2027. The official 365-day year span determines the final Chaitra length after the first eleven months are derived from the Gazette. [Official PDF](https://giwmscdnone.gov.np/media/pdf_upload/Holiday%20for%202083_sj3rtjr.pdf)
3. **Nepal Panchanga Nirnayak Development Committee, Government of Nepal — 2083 Panchanga page.** Confirms the official committee's 2083 Panchanga publication. The linked Panchanga attachment is not machine-readable through the available web interface and was not treated as the source of extracted month lengths. [Official page](https://www.npns.gov.np/pages/panchanga-of-the-year-2083-5/)
4. **NPNS — 2083 Panchanga publication notice.** Explains the committee's approval requirements and the adopted astronomical calculation approach. [Official notice](https://npns.gov.np/content/10/panchanga-publication-20830602/)
5. **Department of Passports, Government of Nepal — 2083 public holiday notice.** Additional official holiday-date cross-check. https://nepalpassport.gov.np/updates/update-48

## Verified BS 2083 month lengths

| BS month | Days | Gregorian start |
|---|---:|---|
| Baisakh | 31 | 2026-04-14 |
| Jestha | 31 | 2026-05-15 |
| Ashadh | 32 | 2026-06-15 |
| Shrawan | 31 | 2026-07-17 |
| Bhadra | 31 | 2026-08-17 |
| Ashwin | 31 | 2026-09-17 |
| Kartik | 30 | 2026-10-18 |
| Mangsir | 29 | 2026-11-17 |
| Poush | 30 | 2026-12-16 |
| Magh | 29 | 2027-01-15 |
| Falgun | 30 | 2027-02-13 |
| Chaitra | 30 | 2027-03-15 |

**Derivation and cross-check:** Gazette first-Saturday dates are Baisakh 5, Jestha 2, Ashadh 6, Shrawan 2, Bhadra 6, Ashwin 3, Kartik 7, Mangsir 5, Poush 4, Magh 2, Falgun 1 and Chaitra 6. Converting these Saturday offsets into each month's first weekday, then comparing adjacent first weekdays, yields the first eleven lengths uniquely within the valid 29–32-day range: 31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30. Their sum is 335. The Embassy of Nepal, Pretoria's official notice defines the complete BS 2083 period as 14 April 2026 through 13 April 2027, 365 days inclusive; therefore Chaitra has 30 days. The resulting sequence totals 365 days and matches the Embassy's independent anchors (1 Magh, 7 Falgun and 12 Chaitra). The official Ministry gazette and official Embassy notice are the source evidence; no existing patro app/site data was copied.

## Official 2083 holiday evidence

The annual holiday dataset in `src/krb_nepali_patro/data/holidays/2083.json` uses the Ministry of Home Affairs' Nepal Gazette Khanda 75, Sankhya 67, Part 5 (2082/11/18) as its primary source. The Gazette's pages 2–4 list nationwide holidays, date ranges, community and regional observances, female-employee and educational-institution restrictions, and Islamic holidays whose dates are announced separately.

The Embassy of Nepal, Pretoria's official 2083 holiday notice (published 03 March 2026) independently confirms selected dates and weekday anchors, including Nepali New Year, Buddha Jayanti, Republic Day, Dashain, Tihar, Christmas and Maghe Sankranti. Nepal Clearing House Ltd.'s gazetted-holiday summary is retained only as a secondary cross-check, not as the source of the data. Full URLs and checked dates are stored with the annual holiday JSON.

The Gazette's special-community Dura event is not entered because its printed name could not be confidently transcribed from the available page image. Siruwa Pawani is recorded without a date because the inspected Gazette passage names eligible districts but does not show a date. Eid ul-Fitr and Bakr Eid are recorded as awaiting official announcement. These are deliberate accuracy safeguards, not missing implementation.

## Rights and reuse notice\n\nThis document records provenance; it does not grant a licence to the official source publications or establish that the bundled dataset is free of copyright/database restrictions. The project does not claim endorsement by any cited government body. See [DATA_RIGHTS.md](DATA_RIGHTS.md) and the root [DATA_LICENSE](../DATA_LICENSE) notice for the current rights status.\n\n## Evidence and change control

- The bundled 2083 row is marked verified because its month lengths are mathematically reconstructed from the official MoHA gazette and its final month is bounded by the official Embassy year-span notice; multiple dated anchors are regression-tested.
- The NPNS official Panchanga remains the preferred reference for tithi, festival muhurta and religious observances. Do not infer tithi or festival observance dates from month-length data.
- Do not copy or scrape existing patro apps/sites. For future years, preserve exact title, publisher, publication date, URL, checked date, derivation and discrepancies for every accepted source.
