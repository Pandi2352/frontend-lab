# Department Select – Checklist

Code: `src/components/form/department-select/`

## Basic
- 18 common departments (Engineering, Product, Design, HR, Finance …)
- Any other department can be typed ("Use “…”")

## List & keyboard
- Search, highlight, thin scrollbar, opens upwards near the bottom, border only
- Arrows (wrap), Page Up / Down, Enter picks, Escape clears the search then closes
- Typing on the closed field starts the search, clear (X), hidden input `name`
- Label, required / optional, error and helper below, React Hook Form `Controller`
