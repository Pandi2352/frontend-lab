# Select – Checklist

Code: `src/components/form/select/`

## 1. Basic
- Standalone `Select` component (pick one)
- Options: label, description, icon, disabled, group, keywords
- Controlled – `value` + `onChange(value, option)`
- Uncontrolled – `defaultValue`
- Hidden input for normal form posts – `name`
- React Hook Form – `Controller`, ref focuses on error

## 2. Search
- Search box in the list – `searchable` (on by default for 8+ options)
- Ignores case and accents ("cote" finds Côte d'Ivoire)
- Also matches `keywords` (e.g. country code)
- Labels that start with the search come first
- Matching text highlighted
- "No results for …" message
- Result count announced to screen readers
- Server search – `onSearchChange`, `filterOptions={false}`, `loading`
- Typing on the closed select opens the search with that letter

## 3. List
- Group headings – `group`
- Selected option has a tick
- Disabled options skipped by the keyboard
- Scrolls the active option into view
- Max height with thin scrollbar
- Opens upwards when there is no room below
- Custom option content – `renderOption`
- Border only, no shadow

## 4. Keyboard
- Enter, Space, Arrow Up / Down open the list
- Arrow Up / Down move (wraps around)
- Home / End (without search), Page Up / Down jump 10
- Enter picks, Escape clears the search then closes
- Tab closes, focus returns to the select after picking
- Type-ahead without search ("ma" jumps to the first match)

## 5. Field
- Label, required star, optional marker, hidden label
- Placeholder, error and helper text below
- Clear (X) button – `clearable`, Backspace / Delete clears too
- Sizes sm, md, lg
- Disabled, read-only
- `onBlur` when focus leaves the whole select

## 6. Accessibility
- Trigger is a `combobox` with `aria-expanded`, `aria-controls`
- List is a `listbox`, options have `aria-selected`, `aria-disabled`
- Search box uses `aria-activedescendant`
