# Radio Group – Checklist

Code: `src/components/form/radio-group/`

## 1. Basic
- Standalone `RadioGroup` component
- Native radios, so arrow keys move between options
- `fieldset` + `legend` for the group label
- Options with label, description, disabled
- Controlled – `value` + `onChange`
- Uncontrolled – `defaultValue`
- Shared `name` for normal form posts
- React Hook Form – `Controller`, ref focuses on error

## 2. Look
- Round radio drawn with Tailwind
- Checked: thick blue ring with a white dot
- Horizontal or vertical – `orientation`
- Hover border, focus outline for keyboard

## 3. Field
- Required star, optional marker, hidden label
- Error message below, red circles
- Helper text below
- Disabled group or single option
- `onBlur` when focus leaves the whole group
