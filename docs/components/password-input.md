# Password Input – Checklist

Code: `src/components/form/password-input/`

## 1. Basic
- Standalone `PasswordInput` component (does not use Input)
- Label, required star, optional marker, hidden label
- Error, warning, success, helper text below the field
- Left icon, e.g. a lock
- Sizes sm, md, lg
- Disabled, read-only
- Ref to the `<input>` element
- Controlled and uncontrolled

## 2. Show / hide
- Eye button toggles visibility
- `aria-label` changes: Show password / Hide password
- `aria-controls` links button to the input
- Start visible – `defaultVisible`
- Button disabled when the input is disabled
- Edge's own reveal button hidden

## 3. Helpers
- Caps Lock warning below the field
- Strength meter – `showStrength`
- Strength: Too weak, Weak, Fair, Good, Strong
- Strength announced to screen readers
- `getPasswordStrength()` exported for validation

## 4. Browser behaviour
- `autoComplete="current-password"` by default
- `autoComplete="new-password"` for sign-up
- No spell check, auto-capitalise or auto-correct

## 5. Forms
- Error message below the field – `error`
- React Hook Form – `{...register('password')}`
