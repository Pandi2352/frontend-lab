# Input – Checklist

Code: `src/components/form/input/`

## 1. Basic structure
- Reusable Input component
- TypeScript props – `InputProps`
- All native input attributes passed through
- Types: text, email, number, tel, url, date...
- id auto-generated when not given
- Ref to the `<input>` element
- `className` for the wrapper, `inputClassName` for the input

## 2. Label & text
- Label linked to the input
- Hidden label for screen readers – `hideLabel`
- Required star – `required`
- Optional marker – `optional`
- Placeholder – readable color (slate-500)
- Helper text below – `helperText`

## 3. Messages below the field
- Error message below the field – `error`
- Red border + light red text (no icon)
- `error={true}` – red border without text
- Warning message – `warning`
- Success message – `success`
- Priority: error > warning > success > helper text
- Character counter – `showCount` + `maxLength`

## 4. Inside the field
- Left icon – `leftIcon`
- Right icon – `rightIcon`
- Prefix text – `prefix="https://"`
- Suffix text – `suffix="kg"`
- Click anywhere in the box focuses the input

## 5. Sizes & layout
- sm, md, lg
- Full width by default, `fullWidth={false}` to fit
- 16px text on phones (no iOS zoom)
- Custom icon size – `<HiEnvelope className="size-5" />`

## 6. States
- Default, hover
- Focus: blue border (no glow)
- Disabled
- Read-only
- Error, warning, success colors

## 7. Value handling
- Controlled – `value` + `onChange`
- Uncontrolled – `defaultValue`
- onChange, onFocus, onBlur
- React Hook Form – `{...register('name')}`

## 8. Accessibility
- `aria-invalid` on error
- `aria-describedby` links message and counter
- Native `required`
- Icons hidden from screen readers
- Keyboard: normal Tab order

## 9. Quality
- Tailwind classes only
- Standalone: no other field component used
- Props documented in `Input.tsx`
- Usage examples – top of `Input.tsx`
