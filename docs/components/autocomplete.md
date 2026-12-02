# Autocomplete – Checklist

Code: `src/components/form/autocomplete/`

## Basic
- Standalone `Autocomplete` component (generic)
- Free text with async suggestions – `search(query)` returns a Promise
- Suggestions carry extra data – `onSelect(item)` gets `item.data`
- Inline search functions are fine (kept in a ref)
- Controlled and uncontrolled, ref, React Hook Form `Controller`

## Searching
- Letters needed first – `minChars` (default 2), helper says so
- Waits after typing – `debounceMs` (250 ms)
- Only the latest answer is used
- Spinner while searching
- "Couldn't load suggestions" with Try again
- "No matches – “…” will be used as typed"

## Look
- Field icon – `icon`, icon per suggestion – `itemIcon`
- Label and description per suggestion, match highlighted
- Clear (X) button, border only, thin scrollbar

## Keyboard & accessibility
- Arrows move, -1 back to the typed text, Enter picks, Escape closes
- `combobox` with `aria-activedescendant`, suggestion count announced

## In the form
- Institution name: colleges or schools (by level); picking one fills the university / board
- University / board: universities, or boards (CBSE, State Board …) for school levels
