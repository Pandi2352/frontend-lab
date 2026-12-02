# Textarea – Checklist

Code: `src/components/form/textarea/`

## 1. Basic
- Standalone `Textarea` component
- All native textarea attributes passed through
- Controlled – `value` + `onChange`
- Uncontrolled – `defaultValue`
- Ref to the `<textarea>` element
- React Hook Form – `{...register('aboutMe')}`

## 2. Height
- Grows with the text – `autoResize` (default on)
- Starting rows – `minRows` (default 3)
- Most rows, then it scrolls – `maxRows` (default 10)
- Shrinks again when text is deleted
- Fits again when the window width changes
- Drag handle – `resize`: none, vertical, both
- Thin scrollbar

## 3. Counter
- Character counter – `showCount` + `maxLength`, e.g. "120/500"
- Word counter – `countMode="words"` + `maxWords` (soft limit)
- Amber near the limit (90%), red when over
- "8 more needed" while under `minLength`
- Screen readers hear "50 characters left" near the limit only

## 4. Field
- Label, required star, optional marker, hidden label
- Placeholder
- Error, warning, success, helper text below
- Sizes sm, md, lg (16px text on phones, no iOS zoom)
- Disabled, read-only
- Border only on focus, no glow
- `aria-invalid`, `aria-describedby` for message and counter

## 5. Keyboard
- Ctrl + Enter / ⌘ + Enter – `onSubmitShortcut`
