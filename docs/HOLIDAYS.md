# 2083 holidays and observances

The annual dataset is stored in `src/krb_nepali_patro/data/holidays/2083.json`.

## Source hierarchy

- Primary: Ministry of Home Affairs, Government of Nepal, Nepal Gazette Khanda 75, Sankhya 67, Part 5, dated 2082/11/18. Its notice lists national holidays, special community/region/employee/education holidays, and holidays whose dates will be announced separately.
- Official cross-check: Embassy of Nepal, Pretoria, public-holiday notice for 2083. It independently confirms selected dates such as New Year, Buddha Jayanti, Republic Day, Dashain, Tihar, Christmas and Maghe Sankranti.
- Secondary cross-check only: Nepal Clearing House Ltd. 2083 gazetted-holiday summary. It is not the source of the stored dates.

All source URLs and checked dates are recorded in the JSON source metadata.

## Scope values

- `national`: general nationwide holiday.
- `regional`: applies to named geographical regions, such as the two Holi dates.
- `community`: applies to named cultural or religious communities.
- `restricted`: applies only to a stated employee group or institution type.

A scoped holiday must not be displayed as a universal day off. The UI should show its audience and region alongside the event.

## Date status

- `confirmed`: a fixed date or range appears in an official notice.
- `awaiting_announcement`: the official notice says the date will be announced separately (Eid ul-Fitr and Bakr Eid).
- `awaiting_date`: the notice identifies an event and eligible districts but the inspected source does not specify its date (Siruwa Pawani).

Undated records are available through `HolidayCalendar.pending()`; they are never returned by a date lookup as if they happened on that date.

## Tithi and festival caution

The official Nepal Panchanga Nirnayak Development Committee's 2083 Panchanga page is recorded as a source for future festival work. Its attached calendar is not currently machine-readable in the available source interface. Tithi-dependent festival dates not explicitly fixed by the official annual notice remain absent or tentative. Never fill missing dates from another calendar app or website.

## CLI

```bash
python -m krb_nepali_patro holidays 2083 1
python -m krb_nepali_patro holidays 2083 12 --include-pending
python -m krb_nepali_patro holidays 2083 5 --scope community
```
