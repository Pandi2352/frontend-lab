# Checkbox – Checklist

Code: `src/components/form/checkbox/`

## 1. Basic
- Standalone `Checkbox` component
- Native checkbox, so Space, labels and forms work
- All native input attributes passed through
- Ref to the `<input>` element
- Checked / unchecked, controlled and uncontrolled
- React Hook Form – `{...register('terms')}`

## 2. Look
- Custom box with Tailwind (`appearance-none`)
- Blue box with a white tick when checked
- Indeterminate (dash) – `indeterminate`
- Sizes sm, md
- Hover border, focus outline for keyboard

## 3. Text
- Label (click it to toggle)
- Description under the label
- Required star
- Error message below, red border

## 4. States
- Disabled (box and label faded, not-allowed cursor)
- `aria-invalid`, `aria-describedby` for description and error
