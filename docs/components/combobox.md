# Combobox – Checklist

Code: `src/components/form/combobox/`

## Basic
- Standalone `Combobox` component: a text field with a list
- Type anything, or pick from the list
- Value is the text
- Options: strings, or `{ label, description, group }`
- Controlled and uncontrolled, ref, React Hook Form `Controller`

## List
- Filters while typing, starts-with matches first, match highlighted
- Chevron or Arrow Down shows the whole list
- Group headings (when not filtering)
- Selected option has a tick
- "No suggestions – “…” will be used"
- Most results – `maxResults`

## Strict mode
- `strict`: only list values; other text is cleared on blur
- Helper "Pick one from the list"
- Matching text gets the list spelling ("computer science" -> "Computer Science")

## Keyboard
- Arrows move, -1 goes back to the typed text
- Enter picks, Escape closes
- Spaces trimmed on blur

## Field
- Clear (X) button, label, required star, optional marker, error and helper below
- Disabled, read-only, border only, thin scrollbar

## In the form
- Specialization / major (Stream / group for school), suggestions per qualification
