# Data format

bs_calendar.json: schema_version, timezone, month names, years[]. Each year: year, month_lengths (12 integers), ad_start (ISO date), days_in_year, source, verified boolean, notes. Only verified rows are usable. Holiday year files require source, verified, notes, and entries. Festivals require tentative/confirmed status.