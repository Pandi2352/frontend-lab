# Duration Input – Checklist

Code: `src/components/form/duration-input/`

## Basic
- Years + months boxes, value `{ years, months }` or null
- 14 months becomes 1 year 2 months
- Arrow Up / Down step each box
- Most years – `maxYears`
- `formatDurationValue()` – "3 years 4 months"

## Suggestion
- `suggestion` + "Use this": one click fills a computed value

## In the form
- Total experience, suggested from the job dates (overlaps counted once)
- Can't be more than the time since you turned 14
