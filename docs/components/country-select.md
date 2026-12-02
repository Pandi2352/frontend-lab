# Country Select – Checklist

Code: `src/components/form/country-select/`

## Basic
- Standalone `CountrySelect` component
- All countries (names from the browser), value = ISO code ("IN")
- ISO code tag on every row
- Suggested first – `preferred` (India, US, UK, UAE …)
- Search by name or code, "UK" and "USA" work
- Own list – `options`

## List & search
- Search ignores case and accents, best matches first, match highlighted
- Thin scrollbar, opens upwards near the bottom, border only
- Enter / Space / arrows open, typing on the closed field starts the search
- Arrows (wrap), Page Up / Down, Enter picks, Escape clears the search then closes, Tab closes
- Clear (X) – `clearable`, Backspace / Delete on the field clears too

## Field
- Label, required star, optional marker, error and helper text below
- Disabled, `onBlur`, hidden input – `name`, ref for React Hook Form
- `combobox` + `listbox`, result count and loading announced
