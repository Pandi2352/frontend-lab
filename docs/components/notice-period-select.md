# Notice Period Select – Checklist

Code: `src/components/form/notice-period-select/`

## Basic
- Immediate joiner, 15 / 30 / 45 / 60 / 90 days, more than 90 days, serving notice
- Descriptions ("1 month", "Already resigned")
- Only shown when working (form)

## List & keyboard
- Search, highlight, thin scrollbar, opens upwards near the bottom, border only
- Arrows (wrap), Page Up / Down, Enter picks, Escape clears the search then closes
- Typing on the closed field starts the search, clear (X), hidden input `name`
- Label, required / optional, error and helper below, React Hook Form `Controller`
