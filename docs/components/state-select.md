# State Select – Checklist

Code: `src/components/form/state-select/`

## Basic
- Standalone `StateSelect` component, needs a `country`
- "Select a country first" (disabled) until there is one
- Loads the states again when the country changes
- India: 28 states + 8 union territories (tagged), US: 50 states
- Other countries: type the state (allowCustom)
- Label in the form: "State / union territory" (India) or "State / province"

## Loading
- `options` (a list) or `loadOptions` (async, e.g. an API)
- Spinner in the field and "Loading …" in the list
- "Couldn't load …" with Try again
- Old answers ignored when the parent changes fast
- Type your own when there is no list – `allowCustom` ("Use “…”")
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
