# Locality Autocomplete – Checklist

Code: `src/components/form/locality-autocomplete/`

## Basic
- Standalone `LocalityAutocomplete` component
- Free text: suggestions help but any area can be typed
- `search(query)` gives suggestions (async), e.g. from an API
- "Popular areas" on focus (empty text)
- Picking one fills the text and calls `onSelect(item)` – the form fills the PIN code

## Searching
- Waits after typing – `debounceMs` (250 ms)
- Letters needed first – `minChars`
- Only the latest search is used
- Spinner while searching, match highlighted
- "No suggestions – you can keep typing your own"
- Inline `search` functions are fine (kept in a ref)

## Keyboard & accessibility
- Arrow keys move, -1 goes back to the typed text, Enter picks, Escape closes
- `combobox` with `aria-activedescendant`, suggestion count announced

## Field
- Building icon, label, required star, error and helper below
- Disabled until a city is picked (in the form), read-only
