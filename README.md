# KRB NEPALI-PATRO

Created and maintained by **Khemraj Bhattarai**.

A local-first Nepali Bikram Sambat calendar with a pure Python library, desktop app and future offline PWA.

## Calendar data

Verified BS 2083 data is included, covering 14 April 2026 through 13 April 2027. Its month lengths are reconstructed from the Government of Nepal's official 2083 Gazette Saturday-date table and cross-checked against the official Embassy of Nepal, Pretoria 2083 notice. Source derivation and coverage are documented in [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md).

Official 2083 holidays are included with national, regional, community and restricted scopes. Dates not yet announced by the Government are explicitly kept undated. Other tithi-dependent festivals are not guessed and remain unlisted until confirmed by an official source.

## Quick start

Python 3.12+:

```bash
python -m pip install -e .
python -m krb_nepali_patro --help
python -m krb_nepali_patro convert --bs 2083-01-01
python -m krb_nepali_patro convert --ad 2026-04-14
python -m krb_nepali_patro month 2083 1
python -m krb_nepali_patro holidays 2083 1
```

## Desktop calendar

Install the optional desktop interface:

```bash
python -m pip install -e ".[desktop]"
python -m krb_nepali_patro desktop
```

Or run the installed `krb-patro-desktop` command. The desktop opens in Nepali with English switching, light/dark themes, a BS month grid with Gregorian date labels, holiday details and keyboard navigation. CustomTkinter is optional; the core library remains dependency-free.

## Library example

```python
from krb_nepali_patro import NepaliDate, add_days, format_bs_date, load_holidays

new_year = NepaliDate(2083, 1, 1)
print(format_bs_date(new_year))
print(add_days(new_year, 17))
print(load_holidays(2083).for_date(new_year))
```

See [docs/PROGRESS.md](docs/PROGRESS.md). Calendar and holiday information is provided for convenience; official Government of Nepal notices remain authoritative. Religious and astrological information, if added, is informational only.

## Contact
Khemraj Bhattarai · Khemraj73@gmail.com

---
Created and maintained by **Khemraj Bhattarai**.
