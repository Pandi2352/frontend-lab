# Country Code Select – Checklist

Code: `src/components/form/country-code-select/` · Country data: `src/lib/phoneCountries.ts`

## 1. Basic
- Standalone `CountryCodeSelect` component
- Value is the ISO code ("IN"), `onChange(iso, country)`
- Small trigger: "IN +91"
- Screen readers hear "Country code: India +91"
- 226 countries, names from the browser
- Hidden input – `name`, React Hook Form `Controller`

## 2. List
- Suggested countries first – `preferred` (India, US, UK, UAE …)
- Each row: ISO code, name, +code, tick on the selected one
- Opens on the selected country
- Wide list (wider than the trigger), thin scrollbar
- Opens upwards when there is no room below
- Border only, no shadow

## 3. Search
- By name ("ind"), ISO code ("gb"), or calling code ("+44", "44")
- "uk" finds the United Kingdom
- Exact code matches first
- Typing on the closed trigger starts the search
- "No country for …", result count announced

## 4. Keyboard
- Enter, Space, arrows open
- Arrows (wrap), Page Up / Down, Enter picks
- Escape clears the search then closes, Tab closes

## 5. Field
- Label, required star, error and helper text below
- Sizes, disabled
