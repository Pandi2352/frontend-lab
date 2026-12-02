# Employment Type Select – Checklist

Code: `src/components/form/employment-type-select/`

## Basic
- Full-time, Part-time, Contract, Internship, Freelance, Temporary, Apprenticeship
- Descriptions (e.g. "Fixed term, through a company")
- Pick from the list only

## List & keyboard
- Search, highlight, thin scrollbar, opens upwards near the bottom, border only
- Arrows (wrap), Page Up / Down, Enter picks, Escape clears the search then closes
- Typing on the closed field starts the search, clear (X), hidden input `name`
- Label, required / optional, error and helper below, React Hook Form `Controller`
