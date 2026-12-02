# Multi Select – Checklist

Code: `src/components/form/multi-select/`

## 1. Basic
- Standalone `MultiSelect` component (pick many)
- Value is `string[]`, `onChange(values, options)`
- Controlled and uncontrolled
- Hidden inputs `name[]` for normal form posts
- React Hook Form – `Controller`, ref focuses on error

## 2. Chips in the field
- Picked options show as chips, in the order picked
- X on each chip removes it
- "+N more" after `maxVisibleChips` (default 3)
- Clear all (X) button
- Backspace removes the last chip
- Screen readers hear "3 selected: India, Japan, …"

## 3. Picking
- Checkbox look in the list
- Enter toggles and keeps the list open
- Most picks – `max`, other options disabled when reached
- Note when the max is reached
- Counter "2/3 selected"
- Select all (or "Select results" while searching), respects `max`
- Clear

## 4. Search
- Ignores case and accents, matches `keywords`
- Starts-with results first, match highlighted
- "No results for …", result count announced
- Server search – `onSearchChange`, `filterOptions={false}`, `loading`
- Typing on the closed field opens the search

## 5. List & keyboard
- Group headings, disabled options, `renderOption`
- Arrow keys (wrap), Page Up / Down, Home / End without search
- Escape clears the search then closes, Tab closes
- Opens upwards when there is no room below
- Border only, no shadow

## 6. Field
- Label, required star, optional marker, hidden label
- Placeholder, error and helper text below
- Sizes sm, md, lg
- Disabled, read-only
- `listbox` with `aria-multiselectable`
