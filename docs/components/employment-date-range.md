# Employment Date Range – Checklist

Code: `src/components/form/employment-date-range/`

## Basic
- Joining date + last working date + "I currently work here"
- Two DatePickers and a CurrentlyWorkingCheckbox in one section
- Each part has its own value, error and ref, so the form checks them separately
- Currently working: the end shows "Present"
- Duration chip: "2 years, 3 months so far"

## Limits
- Joining can't be after the end or in the future
- End after joining, not in the future
- Earliest joining – `minStart` (the day you turned 14 in the form)
- Range highlighted in both calendars

## In the form
- Current job dates, and each previous job's dates (without "currently working")
- Previous jobs must end before the current job started
