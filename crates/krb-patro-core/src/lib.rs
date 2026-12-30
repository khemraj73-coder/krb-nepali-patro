// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Khemraj Bhattarai
//! Zero-dependency Bikram Sambat (BS) <-> Gregorian (AD) conversion engine.
//!
//! Uses verified, MIT-attributed BS 2080–2089 month-length records matching
//! `src/krb_nepali_patro/data/bs_calendar.json`. Never extrapolates outside
//! verified coverage.

use std::fmt;

/// A Gregorian calendar date (proleptic, year/month/day).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub struct GregorianDate {
    pub year: i32,
    pub month: u8,
    pub day: u8,
}

impl GregorianDate {
    pub const fn new(year: i32, month: u8, day: u8) -> Self {
        Self { year, month, day }
    }

    /// Convert to days since Unix epoch (1970-01-01) using Howard Hinnant's algorithm.
    pub const fn to_epoch_days(self) -> i64 {
        let y = self.year as i64 - if self.month <= 2 { 1 } else { 0 };
        let era = if y >= 0 { y } else { y - 399 } / 400;
        let yoe = (y - era * 400) as u64;
        let m = self.month as u64;
        let d = self.day as u64;
        let doy = (153 * (if m > 2 { m - 3 } else { m + 9 }) + 2) / 5 + d - 1;
        let doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
        era * 146_097 + doe as i64 - 719_468
    }

    /// Convert from days since Unix epoch (1970-01-01) using Howard Hinnant's algorithm.
    pub const fn from_epoch_days(z: i64) -> Self {
        let z = z + 719_468;
        let era = if z >= 0 { z } else { z - 146_096 } / 146_097;
        let doe = (z - era * 146_097) as u64;
        let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146_096) / 365;
        let y = yoe as i64 + era * 400;
        let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
        let mp = (5 * doy + 2) / 153;
        let d = (doy - (153 * mp + 2) / 5 + 1) as u8;
        let m = (if mp < 10 { mp + 3 } else { mp - 9 }) as u8;
        let year = (y + if m <= 2 { 1 } else { 0 }) as i32;
        Self { year, month: m, day: d }
    }
}

impl fmt::Display for GregorianDate {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{:04}-{:02}-{:02}", self.year, self.month, self.day)
    }
}

/// A Bikram Sambat calendar date.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub struct NepaliDate {
    pub year: u16,
    pub month: u8,
    pub day: u8,
}

impl NepaliDate {
    pub const fn new(year: u16, month: u8, day: u8) -> Self {
        Self { year, month, day }
    }
}

impl fmt::Display for NepaliDate {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{:04}-{:02}-{:02}", self.year, self.month, self.day)
    }
}

/// Age breakdown in completed BS years, months, and days.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct BsAge {
    pub years: u16,
    pub months: u8,
    pub days: u8,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum CalendarError {
    OutOfRange(String),
    InvalidDate(String),
}

impl fmt::Display for CalendarError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            CalendarError::OutOfRange(msg) | CalendarError::InvalidDate(msg) => f.write_str(msg),
        }
    }
}

impl std::error::Error for CalendarError {}

/// Verified BS year record.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct YearRecord {
    pub year: u16,
    pub month_lengths: [u8; 12],
    pub ad_start: GregorianDate,
    pub ad_start_epoch: i64,
    pub days_in_year: u16,
}

impl YearRecord {
    const fn new(year: u16, month_lengths: [u8; 12], ad_start: GregorianDate) -> Self {
        let mut days: u16 = 0;
        let mut i = 0;
        while i < 12 {
            days += month_lengths[i] as u16;
            i += 1;
        }
        Self {
            year,
            month_lengths,
            ad_start,
            ad_start_epoch: ad_start.to_epoch_days(),
            days_in_year: days,
        }
    }

    pub const fn ad_end_epoch(&self) -> i64 {
        self.ad_start_epoch + self.days_in_year as i64 - 1
    }
}

/// Verified BS 2080–2089 records mirrored from `src/krb_nepali_patro/data/bs_calendar.json`.
/// Source: NepDate open-source calendar data (MIT License).
pub const VERIFIED_YEARS: [YearRecord; 10] = [
    YearRecord::new(2080, [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30], GregorianDate::new(2023, 4, 14)),
    YearRecord::new(2081, [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31], GregorianDate::new(2024, 4, 13)),
    YearRecord::new(2082, [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], GregorianDate::new(2025, 4, 14)),
    YearRecord::new(2083, [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], GregorianDate::new(2026, 4, 14)),
    YearRecord::new(2084, [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30], GregorianDate::new(2027, 4, 14)),
    YearRecord::new(2085, [31, 32, 31, 32, 30, 31, 30, 30, 29, 30, 30, 30], GregorianDate::new(2028, 4, 13)),
    YearRecord::new(2086, [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30], GregorianDate::new(2029, 4, 14)),
    YearRecord::new(2087, [31, 31, 32, 31, 31, 31, 30, 30, 30, 30, 30, 30], GregorianDate::new(2030, 4, 14)),
    YearRecord::new(2088, [30, 31, 32, 32, 30, 31, 30, 30, 29, 30, 30, 30], GregorianDate::new(2031, 4, 16)),
    YearRecord::new(2089, [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30], GregorianDate::new(2032, 4, 15)),
];

pub fn year_record(year: u16) -> Result<&'static YearRecord, CalendarError> {
    let idx = VERIFIED_YEARS
        .binary_search_by_key(&year, |r| r.year)
        .map_err(|_| CalendarError::OutOfRange(format!("BS year {year} outside verified coverage (2080-2089)")))?;
    Ok(&VERIFIED_YEARS[idx])
}

/// Convert a verified BS date to its Gregorian equivalent.
pub fn bs_to_ad(bs: NepaliDate) -> Result<GregorianDate, CalendarError> {
    let rec = year_record(bs.year)?;
    if !(1..=12).contains(&bs.month) {
        return Err(CalendarError::InvalidDate("BS month must be 1..=12".into()));
    }
    let len = rec.month_lengths[(bs.month - 1) as usize];
    if bs.day < 1 || bs.day > len {
        return Err(CalendarError::InvalidDate(format!("BS day must be 1..={len}")));
    }
    let mut offset = (bs.day - 1) as i64;
    for m in 0..(bs.month - 1) as usize {
        offset += rec.month_lengths[m] as i64;
    }
    Ok(GregorianDate::from_epoch_days(rec.ad_start_epoch + offset))
}

/// Convert a Gregorian date within verified coverage to its BS equivalent via binary search.
pub fn ad_to_bs(ad: GregorianDate) -> Result<NepaliDate, CalendarError> {
    let epoch = ad.to_epoch_days();
    let idx = VERIFIED_YEARS.partition_point(|r| r.ad_start_epoch <= epoch);
    if idx > 0 {
        let rec = &VERIFIED_YEARS[idx - 1];
        if epoch <= rec.ad_end_epoch() {
            let mut offset = (epoch - rec.ad_start_epoch) as u16;
            for (m, &len) in rec.month_lengths.iter().enumerate() {
                if offset < len as u16 {
                    return Ok(NepaliDate::new(rec.year, (m + 1) as u8, (offset + 1) as u8));
                }
                offset -= len as u16;
            }
        }
    }
    Err(CalendarError::OutOfRange(format!(
        "AD date {ad} outside verified coverage (2023-04-14 to 2033-04-14)"
    )))
}

/// Signed day difference `end - start`.
pub fn date_difference(start: NepaliDate, end: NepaliDate) -> Result<i64, CalendarError> {
    Ok(bs_to_ad(end)?.to_epoch_days() - bs_to_ad(start)?.to_epoch_days())
}

/// Add signed days to a BS date within verified coverage.
pub fn add_days(bs: NepaliDate, days: i64) -> Result<NepaliDate, CalendarError> {
    let target = bs_to_ad(bs)?.to_epoch_days() + days;
    ad_to_bs(GregorianDate::from_epoch_days(target))
}

/// Compute completed BS age between `birth` and `as_of`.
pub fn bs_age(birth: NepaliDate, as_of: NepaliDate) -> Result<BsAge, CalendarError> {
    if date_difference(birth, as_of)? < 0 {
        return Err(CalendarError::InvalidDate("as_of earlier than birth".into()));
    }
    let mut years = as_of.year as i32 - birth.year as i32;
    let mut months = as_of.month as i32 - birth.month as i32;
    let mut days = as_of.day as i32 - birth.day as i32;
    if days < 0 {
        let (py, pm) = if as_of.month == 1 { (as_of.year - 1, 12) } else { (as_of.year, as_of.month - 1) };
        let prev_len = year_record(py)?.month_lengths[(pm - 1) as usize] as i32;
        days += prev_len;
        months -= 1;
    }
    if months < 0 {
        months += 12;
        years -= 1;
    }
    Ok(BsAge { years: years as u16, months: months as u8, days: days as u8 })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn round_trips_all_verified_years() {
        let mut count = 0usize;
        for rec in &VERIFIED_YEARS {
            for (m_idx, &len) in rec.month_lengths.iter().enumerate() {
                for d in 1..=len {
                    let bs = NepaliDate::new(rec.year, (m_idx + 1) as u8, d);
                    let ad = bs_to_ad(bs).unwrap();
                    assert_eq!(ad_to_bs(ad).unwrap(), bs);
                    count += 1;
                }
            }
        }
        assert_eq!(count, 3654);
    }

    #[test]
    fn known_new_year_anchors_match_python_core() {
        assert_eq!(bs_to_ad(NepaliDate::new(2080, 1, 1)).unwrap(), GregorianDate::new(2023, 4, 14));
        assert_eq!(bs_to_ad(NepaliDate::new(2081, 1, 1)).unwrap(), GregorianDate::new(2024, 4, 13));
        assert_eq!(bs_to_ad(NepaliDate::new(2082, 1, 1)).unwrap(), GregorianDate::new(2025, 4, 14));
        assert_eq!(bs_to_ad(NepaliDate::new(2083, 1, 1)).unwrap(), GregorianDate::new(2026, 4, 14));
        assert_eq!(bs_to_ad(NepaliDate::new(2089, 12, 30)).unwrap(), GregorianDate::new(2033, 4, 14));
    }

    #[test]
    fn rejects_out_of_range_dates() {
        assert!(year_record(2079).is_err());
        assert!(year_record(2090).is_err());
        assert!(ad_to_bs(GregorianDate::new(2023, 4, 13)).is_err());
        assert!(ad_to_bs(GregorianDate::new(2033, 4, 15)).is_err());
    }

    #[test]
    fn computes_date_diff_and_age() {
        assert_eq!(date_difference(NepaliDate::new(2083, 1, 1), NepaliDate::new(2083, 1, 11)).unwrap(), 10);
        assert_eq!(add_days(NepaliDate::new(2083, 1, 1), 10).unwrap(), NepaliDate::new(2083, 1, 11));
        assert_eq!(
            bs_age(NepaliDate::new(2080, 1, 15), NepaliDate::new(2083, 1, 15)).unwrap(),
            BsAge { years: 3, months: 0, days: 0 }
        );
    }
}
