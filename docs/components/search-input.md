# Search Input – Checklist

Code: `src/components/form/search-input/`

## 1. Basic
- Standalone `SearchInput` component (does not use Input)
- Search icon on the left
- `type="search"`, Enter key shows "search" on phones
- Hidden "Search" label for screen readers by default
- Ref to the `<input>` element

## 2. Clear (X)
- X button shows only when there is text
- X clears the text and focuses the input
- Escape key clears the text
- Browser's own clear button hidden
- No X when disabled or read-only
- `onClear` callback

## 3. Value
- Controlled – `value` + `onValueChange`
- Uncontrolled – `defaultValue`
- `onValueChange` on every change and on clear

## 4. Searching
- `onSearch` after typing stops (debounce)
- `debounceMs` – default 300ms
- Enter searches right away
- Clear searches with ""
- Pending search cancelled on unmount
- Loading spinner – `loading`

## 5. Field
- Sizes sm, md, lg
- Disabled, read-only
- Error message below the field
- Helper text below the field
